import { lookup } from 'node:dns/promises';
import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { Readable, Transform } from 'node:stream';
import { createGunzip, createInflate, createBrotliDecompress } from 'node:zlib';
import { isIP } from 'node:net';
import * as cheerio from 'cheerio';
import { AppError } from '@prospectai/shared';
export { crawlSite, type SiteCrawl } from './site';

const allowedPorts = new Set(['', '80', '443']);
const metadataHosts = new Set([
  'metadata.google.internal',
  'metadata.goog',
  'instance-data.ec2.internal',
]);
const metadataAddresses = new Set(['169.254.169.254', '100.100.100.200']);
const maxRedirects = 5;
const defaultTimeoutMs = 15_000;
const defaultMaxBytes = 2_000_000;
const defaultMaxText = 120_000;

function isPrivateIpv4(address: string) {
  const octets = address.split('.').map(Number);
  if (
    octets.length !== 4 ||
    octets.some((value) => !Number.isInteger(value) || value < 0 || value > 255)
  )
    return true;
  const [a = 0, b = 0, c = 0] = octets;
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 192 && b === 0) ||
    (a === 192 && b === 88 && c === 99) ||
    (a === 198 && (b === 18 || b === 19)) ||
    (a === 198 && b === 51 && c === 100) ||
    (a === 203 && b === 0 && c === 113) ||
    a >= 224
  );
}

/** Expands any valid IPv6 spelling into eight 16-bit groups (null when invalid). */
function ipv6Groups(address: string): number[] | null {
  let canonical: string;
  try {
    // The WHATWG URL parser canonicalizes compression, case, zero padding and dotted-quad tails.
    canonical = new URL(`http://[${address.split('%')[0] ?? ''}]/`).hostname.slice(1, -1);
  } catch {
    return null;
  }
  const [head = '', tail] = canonical.split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const missing = 8 - left.length - right.length;
  if (missing < 0 || (tail === undefined && missing !== 0)) return null;
  const groups = [
    ...left,
    ...Array<string>(tail === undefined ? 0 : missing).fill('0'),
    ...right,
  ].map((group) => parseInt(group, 16));
  return groups.length === 8 && groups.every((group) => Number.isInteger(group)) ? groups : null;
}

function embeddedIpv4(high: number, low: number) {
  return `${high >> 8}.${high & 255}.${low >> 8}.${low & 255}`;
}

function isPrivateIpv6(address: string) {
  const g = ipv6Groups(address);
  if (!g) return true;
  const [g0, g1, g2, g3, g4, g5, g6, g7] = g as [
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
  ];
  // ::/96 (unspecified, loopback and deprecated IPv4-compatible addresses).
  if (g0 === 0 && g1 === 0 && g2 === 0 && g3 === 0 && g4 === 0 && g5 === 0) return true;
  // ::ffff:0:0/96 IPv4-mapped: judge the embedded IPv4 address.
  if (g0 === 0 && g1 === 0 && g2 === 0 && g3 === 0 && g4 === 0 && g5 === 0xffff)
    return isPrivateIpv4(embeddedIpv4(g6, g7));
  // 2002::/16 6to4: judge the embedded IPv4 address.
  if (g0 === 0x2002) return isPrivateIpv4(embeddedIpv4(g1, g2));
  return (
    (g0 & 0xfe00) === 0xfc00 || // fc00::/7 unique local
    (g0 & 0xffc0) === 0xfe80 || // fe80::/10 link local
    (g0 & 0xffc0) === 0xfec0 || // fec0::/10 deprecated site local
    (g0 & 0xff00) === 0xff00 || // ff00::/8 multicast
    (g0 === 0x64 && g1 === 0xff9b) || // 64:ff9b::/32 NAT64 (incl. local-use /48)
    g0 === 0x100 || // 100::/16 discard-only and reserved
    (g0 === 0x2001 && (g1 === 0 || g1 === 0xdb8)) // 2001::/32 Teredo, 2001:db8::/32 documentation
  );
}

/** URL.hostname wraps IPv6 literals in brackets, which isIP() and DNS lookups reject. */
function bareHostname(hostname: string) {
  return hostname.startsWith('[') && hostname.endsWith(']') ? hostname.slice(1, -1) : hostname;
}

export function isBlockedAddress(address: string) {
  if (metadataAddresses.has(address)) return true;
  const version = isIP(address);
  return version === 4 ? isPrivateIpv4(address) : version === 6 ? isPrivateIpv6(address) : true;
}

export function normalizePublicUrl(value: string): URL {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new AppError('INVALID_URL', 'A valid public HTTP or HTTPS URL is required.', 400);
  }
  const hostname = url.hostname.toLowerCase().replace(/\.$/, '');
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password)
    throw new AppError(
      'UNSUPPORTED_URL',
      'Only public HTTP and HTTPS websites are supported.',
      400,
    );
  if (!allowedPorts.has(url.port))
    throw new AppError('UNSUPPORTED_URL', 'This network port is not supported.', 400);
  if (
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local') ||
    metadataHosts.has(hostname)
  )
    throw new AppError('PRIVATE_NETWORK_BLOCKED', 'Private network targets are not allowed.', 400);
  if (
    hostname === 'linkedin.com' ||
    hostname.endsWith('.linkedin.com') ||
    hostname === 'www.linkedin.com'
  )
    throw new AppError('UNSUPPORTED_URL', 'LinkedIn pages are not supported in V1.', 400);
  if (isIP(bareHostname(hostname)) && isBlockedAddress(bareHostname(hostname)))
    throw new AppError('PRIVATE_NETWORK_BLOCKED', 'Private network targets are not allowed.', 400);
  url.hostname = hostname;
  url.hash = '';
  return url;
}

export type DnsResolver = (hostname: string) => Promise<Array<{ address: string; family: number }>>;

const defaultResolver: DnsResolver = (hostname) => lookup(hostname, { all: true, verbatim: true });

export async function validateNetworkTarget(
  url: URL,
  resolver: DnsResolver = defaultResolver,
  timeoutMs = defaultTimeoutMs,
): Promise<string[]> {
  let records: Array<{ address: string; family: number }>;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    records = await Promise.race([
      resolver(bareHostname(url.hostname)),
      new Promise<never>((_resolve, reject) => {
        timer = setTimeout(
          () =>
            reject(new AppError('ANALYSIS_TIMEOUT', 'Website DNS resolution took too long.', 504)),
          timeoutMs,
        );
      }),
    ]);
  } catch (error) {
    if (error instanceof AppError) throw error;
    const code = error instanceof Error && 'code' in error ? String(error.code) : 'DNS_ERROR';
    throw new AppError('WEBSITE_UNREACHABLE', 'The website hostname could not be resolved.', 422, {
      retryable: code !== 'ENOTFOUND',
      reason: code === 'ENOTFOUND' ? 'dns_not_found' : 'dns_temporary',
    });
  } finally {
    clearTimeout(timer);
  }
  const addresses = records.map((record) => record.address);
  if (addresses.length === 0)
    throw new AppError('WEBSITE_UNREACHABLE', 'The website hostname could not be resolved.', 422);
  if (addresses.some(isBlockedAddress))
    throw new AppError(
      'PRIVATE_NETWORK_BLOCKED',
      'The website resolves to a private network.',
      400,
    );
  return addresses;
}

export function unreadablePageText(text: string) {
  if (!text.length) return false;
  const replacementCount = [...text].filter((character) => character === '\uFFFD').length;
  return (
    text.includes('\u001f') ||
    replacementCount / text.length > 0.02 ||
    /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(text)
  );
}

export function decodePinnedBody(
  source: Readable,
  encoding: string,
  maxBytes = defaultMaxBytes,
): Readable {
  const normalized = encoding.toLowerCase().trim();
  const decoder =
    normalized === 'gzip'
      ? createGunzip()
      : normalized === 'deflate'
        ? createInflate()
        : normalized === 'br'
          ? createBrotliDecompress()
          : null;
  if (normalized && normalized !== 'identity' && !decoder) {
    source.destroy();
    throw new AppError(
      'WEBSITE_BLOCKED_CRAWLER',
      'The website returned unsupported content encoding.',
      422,
    );
  }
  let received = 0;
  const limit = new Transform({
    transform(chunk: Buffer, _encoding, callback) {
      received += chunk.length;
      callback(
        received > maxBytes
          ? new AppError('WEBSITE_BLOCKED_CRAWLER', 'The website response is too large.', 422)
          : null,
        chunk,
      );
    },
  });
  source.on('error', (error) => limit.destroy(error));
  const bounded = source.pipe(limit);
  if (!decoder) {
    bounded.once('close', () => source.destroy());
    return bounded;
  }
  bounded.on('error', (error) => decoder.destroy(error));
  decoder.once('close', () => {
    bounded.destroy();
    source.destroy();
  });
  return bounded.pipe(decoder);
}

async function fetchPinned(
  url: URL,
  init: RequestInit,
  address: string,
  maxBytes: number,
): Promise<Response> {
  const transport = url.protocol === 'https:' ? httpsRequest : httpRequest;
  const headers = Object.fromEntries(new Headers(init.headers).entries());
  headers.host = url.host;
  return new Promise((resolve, reject) => {
    const request = transport(
      {
        protocol: url.protocol,
        hostname: address,
        port: url.port || (url.protocol === 'https:' ? 443 : 80),
        path: url.pathname + url.search,
        method: init.method ?? 'GET',
        headers,
        ...(url.protocol === 'https:' ? { servername: url.hostname } : {}),
      },
      (response) => {
        const responseHeaders = new Headers();
        for (const [key, value] of Object.entries(response.headers)) {
          if (value !== undefined)
            responseHeaders.set(key, Array.isArray(value) ? value.join(', ') : value);
        }
        try {
          const body = decodePinnedBody(
            response,
            responseHeaders.get('content-encoding') ?? '',
            maxBytes,
          );
          responseHeaders.delete('content-encoding');
          responseHeaders.delete('content-length');
          resolve(
            new Response(Readable.toWeb(body) as unknown as ReadableStream, {
              status: response.statusCode ?? 502,
              headers: responseHeaders,
            }),
          );
        } catch (error) {
          reject(error);
        }
      },
    );
    const abortRequest = () => request.destroy(new DOMException('Aborted', 'AbortError'));
    if (init.signal) {
      if (init.signal.aborted) {
        abortRequest();
        return;
      }
      init.signal.addEventListener('abort', abortRequest, { once: true });
      request.once('close', () => init.signal?.removeEventListener('abort', abortRequest));
    }
    request.once('error', reject);
    request.end();
  });
}

export interface ExtractedPage {
  url: string;
  title: string | null;
  description: string | null;
  headings: string[];
  links: string[];
  ctas: string[];
  forms: number;
  images: number;
  imagesWithoutAlt: number;
  language: string | null;
  hasViewport: boolean;
  openGraph: Record<string, string>;
  structuredData: unknown[];
  text: string;
  status: number;
  contentType: string;
  responseTimeMs: number;
  audit?: {
    canonical: string | null;
    robots: string | null;
    h1Count: number;
    headingSkips: number;
    unlabeledInputs: number;
    unnamedButtons: number;
    emptyLinks: number;
    missingAlt: number;
    invalidAria: number;
    hasMain: boolean;
    placeholderText: boolean;
    repeatedDescriptions: number;
    homeCtas: number;
    ctaDestinations: Array<{ label: string; url: string }>;
    emails: string[];
    phones: string[];
    securityHeaders: Record<string, string>;
    responseBytes: number;
  };
}

export interface CrawlResult {
  finalUrl: string;
  title: string | null;
  text: string;
  contentType: string;
  page: ExtractedPage;
}

export interface Crawler {
  crawl(url: URL): Promise<CrawlResult>;
}

function cleanText(value: string, limit = 500) {
  return value.replace(/\s+/g, ' ').trim().slice(0, limit);
}

export function extractPage(
  html: string,
  url: URL,
  metadata: {
    status: number;
    contentType: string;
    responseTimeMs: number;
    securityHeaders?: Record<string, string>;
    responseBytes?: number;
  },
): ExtractedPage {
  const $ = cheerio.load(html);
  const named = (element: Parameters<typeof $>[0]) => {
    const node = $(element);
    const labelledBy = node.attr('aria-labelledby')?.split(/\s+/).filter(Boolean) ?? [];
    return Boolean(
      // Each source is cleaned on its own: markup whitespace such as "\n\t" inside an icon button
      // is a non-empty string, and `||` on the raw values would hide a valid aria-label behind it.
      [node.text(), node.attr('aria-label'), node.attr('title')].some((value) =>
        cleanText(value ?? ''),
      ) ||
        labelledBy.some((id) =>
          cleanText(
            $('[id]')
              .filter((_, el) => $(el).attr('id') === id)
              .text(),
          ),
        ),
    );
  };
  const inputElements = $(
    'input:not([type="hidden"]):not([type="submit"]):not([type="button"]),select,textarea',
  );
  const unlabeledInputs = inputElements.filter((_, element) => {
    const node = $(element);
    const id = node.attr('id');
    return (
      !named(element) &&
      !node.closest('label').length &&
      !(id && $('label[for]').filter((_, label) => $(label).attr('for') === id).length)
    );
  }).length;
  const levels = $('h1,h2,h3,h4,h5,h6')
    .toArray()
    .map((element) => Number(element.tagName.slice(1)));
  const descriptions = $('article p, section p')
    .toArray()
    .map((element) => cleanText($(element).text(), 500))
    .filter((value) => value.length > 60);
  const ctaDestinations = $('a[href]')
    .toArray()
    .flatMap((element) => {
      const label = cleanText($(element).text(), 100);
      if (!/contact|book|start|buy|demo|quote|sign up/i.test(label)) return [];
      try {
        return [{ label, url: new URL($(element).attr('href')!, url).toString() }];
      } catch {
        return [];
      }
    })
    .slice(0, 30);
  const headings = $('h1, h2, h3')
    .map((_, element) => cleanText($(element).text(), 300))
    .get()
    .filter(Boolean)
    .slice(0, 50);
  const links = $('a[href]')
    .map((_, element) => {
      try {
        return new URL($(element).attr('href') ?? '', url).toString();
      } catch {
        return '';
      }
    })
    .get()
    .filter(Boolean)
    .slice(0, 200);
  const ctas = $('a, button, input[type="submit"]')
    .map((_, element) => cleanText($(element).text() || $(element).attr('value') || '', 100))
    .get()
    .filter((value) => /contact|book|start|get|buy|demo|quote|call|learn|sign up/i.test(value))
    .slice(0, 30);
  const openGraph: Record<string, string> = {};
  $('meta[property^="og:"]')
    .slice(0, 30)
    .each((_, element) => {
      const key = $(element).attr('property') ?? '';
      const value = cleanText($(element).attr('content') ?? '', 500);
      if (key && value) openGraph[key] = value;
    });
  const structuredData = $('script[type="application/ld+json"]')
    .map((_, element) => {
      try {
        return JSON.parse($(element).text()) as unknown;
      } catch {
        return null;
      }
    })
    .get()
    .filter((value) => value !== null)
    .slice(0, 10);
  $('script, style, noscript, template, svg').remove();
  const text = cleanText($('body').text(), defaultMaxText);
  return {
    url: url.toString(),
    title: cleanText($('title').first().text(), 300) || null,
    description: cleanText($('meta[name="description"]').attr('content') ?? '', 500) || null,
    headings,
    links,
    ctas,
    forms: $('form').length,
    images: $('img').length,
    imagesWithoutAlt: $('img:not([alt]), img[alt=""]').length,
    language: cleanText($('html').attr('lang') ?? '', 30) || null,
    hasViewport: $('meta[name="viewport"]').length > 0,
    openGraph,
    structuredData,
    text,
    audit: {
      canonical: $('link[rel="canonical"]').attr('href') ?? null,
      robots:
        $('meta[name="robots"]').attr('content') ??
        metadata.securityHeaders?.['x-robots-tag'] ??
        null,
      h1Count: $('h1').length,
      headingSkips: levels.filter((level, index) => index > 0 && level > levels[index - 1]! + 1)
        .length,
      unlabeledInputs,
      unnamedButtons: $('button').filter((_, element) => !named(element)).length,
      emptyLinks: $('a').filter(
        (_, element) => !named(element) && !$(element).find('img[alt]').length,
      ).length,
      missingAlt: $('img:not([alt])').length,
      invalidAria: $('[aria-hidden]').filter(
        (_, element) => !['true', 'false'].includes($(element).attr('aria-hidden') ?? ''),
      ).length,
      hasMain: $('main,[role="main"]').length > 0,
      placeholderText:
        /lorem ipsum|your (?:company|business) name|insert (?:text|content) here/i.test(text),
      repeatedDescriptions: descriptions.length - new Set(descriptions).size,
      homeCtas: ctaDestinations.filter((cta) => {
        const target = new URL(cta.url);
        return target.origin === url.origin && target.pathname === '/' && !target.hash;
      }).length,
      ctaDestinations,
      emails: [...new Set(text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) ?? [])].slice(
        0,
        10,
      ),
      phones: [...new Set(text.match(/\+\d[\d ()-]{7,20}\d/g) ?? [])].slice(0, 10),
      securityHeaders: metadata.securityHeaders ?? {},
      responseBytes: metadata.responseBytes ?? Buffer.byteLength(html),
    },
    ...metadata,
  };
}

async function boundedBody(response: Response, maxBytes: number) {
  const declared = Number(response.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > maxBytes)
    throw new AppError('WEBSITE_BLOCKED_CRAWLER', 'The website response is too large.', 422);
  if (!response.body) return '';
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const part = await reader.read();
    if (part.done) break;
    total += part.value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new AppError('WEBSITE_BLOCKED_CRAWLER', 'The website response is too large.', 422);
    }
    chunks.push(part.value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

export class HttpFirstCrawler implements Crawler {
  constructor(
    private readonly options: {
      fetcher?: typeof fetch;
      resolver?: DnsResolver;
      timeoutMs?: number;
      maxBytes?: number;
      allowedOrigin?: string;
    } = {},
  ) {}

  async crawl(input: URL): Promise<CrawlResult> {
    const fetcher = this.options.fetcher ?? fetch;
    const resolver = this.options.resolver ?? defaultResolver;
    const timeoutMs = this.options.timeoutMs ?? defaultTimeoutMs;
    const maxBytes = this.options.maxBytes ?? defaultMaxBytes;
    let current = normalizePublicUrl(input.toString());

    for (let redirect = 0; redirect <= maxRedirects; redirect += 1) {
      if (this.options.allowedOrigin && current.origin !== this.options.allowedOrigin)
        throw new AppError(
          'UNSUPPORTED_URL',
          'The redirect leaves the permitted website scope.',
          422,
        );
      const addresses = await validateNetworkTarget(current, resolver, timeoutMs);
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), timeoutMs);
      const startedAt = performance.now();
      let response: Response;
      try {
        try {
          response = this.options.fetcher
            ? await fetcher(current, {
                redirect: 'manual',
                signal: controller.signal,
                headers: {
                  Accept: 'text/html,application/xhtml+xml;q=0.9,text/plain;q=0.5',
                  'User-Agent': 'ProspectAI/1.0 (+https://prospectai.local/crawler)',
                },
              })
            : await fetchPinned(
                current,
                {
                  redirect: 'manual',
                  signal: controller.signal,
                  headers: {
                    Accept: 'text/html,application/xhtml+xml;q=0.9,text/plain;q=0.5',
                    'User-Agent': 'ProspectAI/1.0 (+https://prospectai.local/crawler)',
                  },
                },
                addresses[0]!,
                maxBytes,
              );
        } catch (error) {
          if (controller.signal.aborted)
            throw new AppError('ANALYSIS_TIMEOUT', 'The website took too long to respond.', 504);
          throw new AppError('WEBSITE_UNREACHABLE', 'The website could not be reached.', 422, {
            cause: error instanceof Error ? error.name : 'network_error',
            retryable: !(
              error instanceof Error &&
              'code' in error &&
              /CERT|TLS|SSL|ENOTFOUND/.test(String(error.code))
            ),
          });
        }
        if (response.status >= 300 && response.status < 400) {
          await boundedBody(response, maxBytes);
          const location = response.headers.get('location');
          if (!location)
            throw new AppError(
              'WEBSITE_UNREACHABLE',
              'The website returned an invalid redirect.',
              422,
            );
          if (redirect === maxRedirects)
            throw new AppError(
              'WEBSITE_BLOCKED_CRAWLER',
              'The website redirected too many times.',
              422,
            );
          current = normalizePublicUrl(new URL(location, current).toString());
          continue;
        }
        if (response.status === 401 || response.status === 403 || response.status === 429)
          throw new AppError(
            'WEBSITE_BLOCKED_CRAWLER',
            'The website blocked automated analysis.',
            422,
          );
        if (!response.ok)
          throw new AppError(
            'WEBSITE_UNREACHABLE',
            `The website returned HTTP ${response.status}.`,
            422,
            { retryable: response.status >= 500 || response.status === 408 },
          );
        const contentType = response.headers.get('content-type')?.split(';')[0]?.trim() ?? '';
        if (!['text/html', 'application/xhtml+xml', 'text/plain'].includes(contentType))
          throw new AppError(
            'UNSUPPORTED_URL',
            'The website did not return supported page content.',
            422,
          );
        const html = await boundedBody(response, maxBytes);
        if (unreadablePageText(html))
          throw new AppError(
            'WEBSITE_BLOCKED_CRAWLER',
            'The website returned unreadable page content; no findings were generated.',
            422,
          );
        const page = extractPage(html, current, {
          status: response.status,
          contentType,
          responseTimeMs: Math.round(performance.now() - startedAt),
          responseBytes: Buffer.byteLength(html),
          securityHeaders: Object.fromEntries(
            [
              'strict-transport-security',
              'content-security-policy',
              'x-content-type-options',
              'x-robots-tag',
            ].flatMap((key) => {
              const value = response.headers.get(key);
              return value ? [[key, value.slice(0, 1000)]] : [];
            }),
          ),
        });
        return {
          finalUrl: current.toString(),
          title: page.title,
          text: page.text,
          contentType,
          page,
        };
      } catch (error) {
        if (controller.signal.aborted)
          throw new AppError('ANALYSIS_TIMEOUT', 'The website took too long to respond.', 504);
        throw error;
      } finally {
        clearTimeout(timeout);
      }
    }
    throw new AppError('WEBSITE_BLOCKED_CRAWLER', 'The website redirected too many times.', 422);
  }
}
