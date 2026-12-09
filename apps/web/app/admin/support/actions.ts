'use server';

import { revalidatePath } from 'next/cache';
import { writeAudit } from '../../../lib/audit';
import { requireSiteAdmin } from '../../../lib/site-admin';
import { setSupportRequestStatus } from '../../../lib/support';

export async function updateSupportRequestStatus(id: string, status: 'open' | 'resolved') {
  const admin = await requireSiteAdmin();
  if (await setSupportRequestStatus(id, status)) {
    await writeAudit({
      action: `support.request.${status}`,
      resourceType: 'SupportRequest',
      resourceId: id,
      actorUserId: admin.userId,
    });
  }
  revalidatePath('/admin/support');
}
