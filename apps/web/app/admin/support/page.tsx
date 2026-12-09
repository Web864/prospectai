import { AdminTop } from '../../../components/admin/admin-top';
import { requireSiteAdmin } from '../../../lib/site-admin';
import { SUPPORT_RETENTION_DAYS, listSupportRequests, supportTopics } from '../../../lib/support';
import { updateSupportRequestStatus } from './actions';

export const metadata = { title: 'Support requests' };
export const dynamic = 'force-dynamic';

const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' });

export default async function AdminSupport() {
  const admin = await requireSiteAdmin();
  const requests = await listSupportRequests();
  const open = requests.filter((request) => request.status === 'open').length;
  return (
    <>
      <AdminTop email={admin.email} active="/admin/support" />
      <main className="admin-main">
        <div className="admin-head">
          <div>
            <h1>Support requests</h1>
            <p>
              Messages sent from the contact form. {open} open. Reply from your own mailbox to the
              sender&apos;s address. Requests are deleted automatically {SUPPORT_RETENTION_DAYS}{' '}
              days after they were sent.
            </p>
          </div>
        </div>
        {requests.length === 0 ? (
          <p className="muted">No support requests yet.</p>
        ) : (
          <ul className="admin-support-list">
            {requests.map((request) => (
              <li key={request.id} className="admin-support-item" data-status={request.status}>
                <div className="admin-support-meta">
                  <strong>{supportTopics[request.topic]}</strong>
                  <span>{request.reference}</span>
                  <span>{dateFormat.format(request.createdAt)} UTC</span>
                  <span className="admin-support-status">{request.status}</span>
                </div>
                <p className="admin-support-from">
                  {request.name ? `${request.name} · ` : ''}
                  <a
                    href={`mailto:${request.email}?subject=${encodeURIComponent(`ProspectAI support ${request.reference}`)}`}
                  >
                    {request.email}
                  </a>
                </p>
                <p className="admin-support-message">{request.message}</p>
                <form
                  action={updateSupportRequestStatus.bind(
                    null,
                    request.id,
                    request.status === 'open' ? 'resolved' : 'open',
                  )}
                >
                  <button className="button button-secondary" type="submit">
                    {request.status === 'open' ? 'Mark resolved' : 'Reopen'}
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
