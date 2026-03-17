import { PaymentMethod } from '@prisma/client';
import { prisma } from '@/lib/db';
import { createMockPayment } from '@/lib/payments';
import { calculatePromoDiscount } from '@/lib/promos';
import { productMap } from '@/lib/products';
import { executeRconCommand, fillCommandTemplate } from '@/lib/rcon';

export async function createOrder(params: {
  productSlug: string;
  playerNickname: string;
  email?: string | null;
  promoCode?: string | null;
  paymentMethod: PaymentMethod;
}) {
  const product = productMap.get(params.productSlug);
  if (!product) throw new Error('Product not found.');

  const promoCode = params.promoCode?.trim().toUpperCase();
  const promo = promoCode
    ? await prisma.promoCode.findUnique({ where: { code: promoCode } })
    : null;

  const promoResult = calculatePromoDiscount(promo, product.price);

  const order = await prisma.order.create({
    data: {
      playerNickname: params.playerNickname.trim(),
      email: params.email || null,
      productSlug: product.slug,
      productName: product.title,
      category: product.category,
      paymentMethod: params.paymentMethod,
      promoCode: promoResult.isValid ? promoResult.normalizedCode : null,
      originalAmount: product.price,
      discountAmount: promoResult.discountAmount,
      totalAmount: promoResult.finalAmount,
    },
  });

  const payment = await createMockPayment({
    orderId: order.id,
    amount: order.totalAmount,
    email: order.email,
    nickname: order.playerNickname,
    paymentMethod: order.paymentMethod,
    productName: order.productName,
  });

  await prisma.order.update({
    where: { id: order.id },
    data: {
      paymentId: payment.paymentId,
      externalMeta: JSON.stringify({ provider: payment.provider }),
    },
  });

  return {
    orderId: order.id,
    paymentId: payment.paymentId,
    checkoutUrl: payment.checkoutUrl,
    amount: order.totalAmount,
    promoMessage: promoResult.message,
  };
}

export async function confirmOrderPayment(orderId: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new Error('Order not found.');
  if (order.status === 'PAID') return { ok: true, alreadyPaid: true, order };

  const product = productMap.get(order.productSlug);
  if (!product) throw new Error('Product mapping was not found.');

  const command = fillCommandTemplate(product.commandTemplate, order.playerNickname);
  console.log(`[ORDER] Подтверждение оплаты для заказа ${orderId}. Игрок: ${order.playerNickname}. Команда RCON: ${command}`);

  // RCON выдача — не блокирует оплату если сервер офлайн
  let rconResponse: string | null = null;
  let rconError: string | null = null;
  try {
    rconResponse = await executeRconCommand(command);
  } catch (err) {
    rconError = err instanceof Error ? err.message : 'RCON unavailable';
    console.warn(`[RCON] Команда не выполнена: "${command}" | Ошибка: ${rconError}. Заказ всё равно помечается PAID.`);
  }

  await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: order.id },
      data: {
        status: 'PAID',
        externalMeta: JSON.stringify({
          ...(order.externalMeta ? JSON.parse(order.externalMeta) : {}),
          rconCommand: command,
          rconResponse,
          rconError,
        }),
      },
    });

    if (order.promoCode) {
      await tx.promoCode.update({
        where: { code: order.promoCode },
        data: { usedCount: { increment: 1 } },
      });
    }

    await tx.purchaseHistory.create({
      data: {
        playerNickname: order.playerNickname,
        productSlug: order.productSlug,
        productName: order.productName,
        category: order.category,
        amount: order.totalAmount,
        sourceOrderId: order.id,
      },
    });
  });

  return { ok: true, alreadyPaid: false, order, rconResponse, rconError };
}
