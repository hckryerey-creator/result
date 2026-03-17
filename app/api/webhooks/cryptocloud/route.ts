/**
 * POST /api/webhooks/cryptocloud
 *
 * Вебхук от CryptoCloud. В ЛК → Магазин → Webhook URL:
 *   https://ВАШ_ДОМЕН/api/webhooks/cryptocloud
 *
 * Подпись: HMAC-SHA256(rawBody, CRYPTOCLOUD_API_KEY) в заголовке "x-api-key"
 */

import { NextResponse } from 'next/server';
import { verifyCryptocloudWebhook } from '@/lib/payments';
import { confirmOrderPayment } from '@/lib/order';
import { prisma } from '@/lib/db';

type CryptocloudWebhookBody = {
  uuid: string;         // UUID инвойса
  order_id: string;     // наш orderId
  status: 'success' | 'fail' | 'overpaid' | 'partial' | string;
  invoice_sum?: number;
  currency?: string;
};

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get('x-api-key') ?? '';

  if (!verifyCryptocloudWebhook(rawBody, signature)) {
    console.warn('[CryptoCloud] Неверная подпись');
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  let body: CryptocloudWebhookBody;
  try {
    body = JSON.parse(rawBody) as CryptocloudWebhookBody;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { uuid, order_id: orderId, status } = body;

  if (status === 'success' || status === 'overpaid') {
    try {
      await prisma.order.updateMany({
        where: { id: orderId, paymentId: null },
        data: { paymentId: uuid },
      });

      await confirmOrderPayment(orderId);
    } catch (err) {
      console.error('[CryptoCloud] confirmOrderPayment error:', err);
      return NextResponse.json({ error: 'Internal error' }, { status: 500 });
    }
  }

  if (status === 'fail') {
    await prisma.order.updateMany({
      where: { id: orderId },
      data: { status: 'FAILED' },
    });
  }

  return NextResponse.json({ ok: true });
}
