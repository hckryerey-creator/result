import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { calculatePromoDiscount } from '@/lib/promos';
import { productMap } from '@/lib/products';

const bodySchema = z.object({
  code: z.string().min(1),
  productSlug: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = bodySchema.parse(await request.json());
    const product = productMap.get(body.productSlug);

    if (!product) {
      return NextResponse.json({ message: 'Товар не найден.', isValid: false, discountAmount: 0, finalAmount: 0 }, { status: 404 });
    }

    const promo = await prisma.promoCode.findUnique({
      where: { code: body.code.trim().toUpperCase() },
    });

    const result = calculatePromoDiscount(promo, product.price);

    return NextResponse.json(result, { status: result.isValid ? 200 : 400 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: 'Некорректный запрос.', isValid: false, discountAmount: 0, finalAmount: 0 }, { status: 400 });
  }
}
