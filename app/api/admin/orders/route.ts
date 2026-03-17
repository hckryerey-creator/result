import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

function checkAuth(request: Request) {
  const token = request.headers.get('x-admin-token');
  return token === (process.env.ADMIN_TOKEN || 'zerraland_admin');
}

export async function GET(request: Request) {
  if (!checkAuth(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');
  const take = Number(searchParams.get('take') || 50);

  const orders = await prisma.order.findMany({
    where: status ? { status: status as 'PENDING' | 'PAID' | 'FAILED' } : undefined,
    orderBy: { createdAt: 'desc' },
    take,
  });

  return NextResponse.json(orders);
}
