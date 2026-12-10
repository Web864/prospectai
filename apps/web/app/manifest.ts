import type { MetadataRoute } from 'next';
import { siteDescription, siteName, siteTagline } from '../lib/site-metadata';

/** Web app manifest: gives browsers and search engines a consistent name and icon for the brand. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${siteName}: ${siteTagline}`,
    short_name: siteName,
    description: siteDescription,
    start_url: '/',
    display: 'browser',
    background_color: '#ffffff',
    theme_color: '#079681',
    icons: [
      { src: '/brand/prospectai-logo-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/brand/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
      { src: '/brand/favicon.svg', type: 'image/svg+xml', sizes: 'any' },
    ],
  };
}
