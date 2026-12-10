import { ChromeExtensionPage } from '../../components/chrome-extension-page';
import { PublicPage } from '../../components/public-page';
import { publicPageMetadata } from '../../lib/site-metadata';

export const metadata = publicPageMetadata('/chrome-extension') ?? {};

export default function ChromeExtensionRoute() {
  return (
    <PublicPage path="/chrome-extension">
      <ChromeExtensionPage />
    </PublicPage>
  );
}
