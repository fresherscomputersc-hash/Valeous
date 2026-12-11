import { NextRequest, NextResponse } from 'next/server';
import { toErrorResponse } from '@/lib/errors';
import { requireAdmin } from '@/server/permissions/rbac';
import { listMaskedAdminUsers } from '@/server/services/admin.service';

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    const users = await listMaskedAdminUsers();
    return NextResponse.json({ users });
  } catch (err) {
    return toErrorResponse(err);
  }
}
