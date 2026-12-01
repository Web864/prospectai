import { SolutionsPage } from '../../components/solutions-page';
import { PublicPage } from '../../components/public-page';
import { listPublishedPages } from '../../lib/site-content';
import { publicPageMetadata } from '../../lib/site-metadata';

export const metadata = publicPageMetadata('/solutions') ?? {};
// Landing pages published in /admin appear here within a minute without a redeploy.
export const revalidate = 60;

export default async function SolutionsRoute() {
  const guides = await listPublishedPages('LANDING_PAGE');
  return (
    <PublicPage path="/solutions">
      <SolutionsPage
        guides={guides.map(({ slug, title, excerpt }) => ({ slug, title, excerpt }))}
      />
    </PublicPage>
  );
}
