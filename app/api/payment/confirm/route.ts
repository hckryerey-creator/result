import { NextResponse } from 'next/server';
import { z } from 'zod';
import { confirmOrderPayment } from '@/lib/order';

const bodySchema = z.object({ orderId: z.string().min(1) });

export async function POST(request: Request) {
  try {
    const body = bodySchema.parse(await request.json());
    const result = await confirmOrderPayment(body.orderId);

    return NextResponse.json({
      success: true,
      alreadyPaid: result.alreadyPaid,
      rconResponse: result.rconResponse,
      rconError: result.rconError ?? null,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Не удалось подтвердить платеж.' },
      { status: 400 },
    );
  }
}
