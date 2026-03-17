import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  const items = await prisma.purchaseHistory.findMany({
    orderBy: { createdAt: 'desc' },
    take: 10,
    select: {
      id: true,
      playerNickname: true,
      productName: true,
      createdAt: true,
    },
  });

  return NextResponse.json(items);
}
