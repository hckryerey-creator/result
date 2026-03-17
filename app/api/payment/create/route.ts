import { NextResponse } from 'next/server';
import { PaymentMethod } from '@prisma/client';
import { z } from 'zod';
import { createOrder } from '@/lib/order';

const bodySchema = z.object({
  productSlug: z.string().min(1),
  playerNickname: z.string().min(2),
  email: z.string().email().optional().or(z.literal('')),
  promoCode: z.string().optional().nullable(),
  paymentMethod: z.nativeEnum(PaymentMethod),
});

export async function POST(request: Request) {
  try {
    const body = bodySchema.parse(await request.json());
    const result = await createOrder({
      productSlug: body.productSlug,
      playerNickname: body.playerNickname,
      email: body.email || null,
      promoCode: body.promoCode || null,
      paymentMethod: body.paymentMethod,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Не удалось создать заказ.' },
      { status: 400 },
    );
  }
}
