import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';

function checkAuth(request: Request) {
  const token = request.headers.get('x-admin-token');
  return token === (process.env.ADMIN_TOKEN || 'zerraland_admin');
}

const createSchema = z.object({
  code:         z.string().min(2).toUpperCase(),
  description:  z.string().optional(),
  discountType: z.enum(['PERCENT', 'FIXED']),
  amount:       z.number().int().positive(),
  isActive:     z.boolean().default(true),
  maxUses:      z.number().int().positive().nullable().optional(),
  expiresAt:    z.string().nullable().optional(),
});

export async function GET(request: Request) {
  if (!checkAuth(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const promos = await prisma.promoCode.findMany({ orderBy: { createdAt: 'desc' } });
  return NextResponse.json(promos);
}

export async function POST(request: Request) {
  if (!checkAuth(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = createSchema.parse(await request.json());
    const promo = await prisma.promoCode.create({
      data: {
        code:         body.code,
        description:  body.description,
        discountType: body.discountType,
        amount:       body.amount,
        isActive:     body.isActive,
        maxUses:      body.maxUses ?? null,
        expiresAt:    body.expiresAt ? new Date(body.expiresAt) : null,
      },
    });
    return NextResponse.json(promo);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Ошибка' }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  if (!checkAuth(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await request.json() as { id: string; isActive?: boolean; maxUses?: number | null };
    const promo = await prisma.promoCode.update({
      where: { id: body.id },
      data: {
        ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
        ...(body.maxUses !== undefined  ? { maxUses: body.maxUses }   : {}),
      },
    });
    return NextResponse.json(promo);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Ошибка' }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  if (!checkAuth(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  await prisma.promoCode.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
