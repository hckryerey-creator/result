import { NextResponse } from 'next/server';
import { verifyLavaWebhook } from '@/lib/payments';
import { confirmOrderPayment } from '@/lib/order';

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('Signature') ?? '';

    if (!verifyLavaWebhook(rawBody, signature)) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    const data = JSON.parse(rawBody) as {
      status?: string;
      order_id?: string;
      invoice_id?: string;
    };

    if (data.status !== 'success') {
      return NextResponse.json({ ok: true });
    }

    const orderId = data.order_id;
    if (!orderId) {
      return NextResponse.json({ error: 'No order_id' }, { status: 400 });
    }

    await confirmOrderPayment(orderId);

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Lava webhook error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
