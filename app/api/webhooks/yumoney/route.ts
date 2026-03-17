import { NextResponse } from 'next/server';
import { verifyYumoneyWebhook } from '@/lib/payments';
import { confirmOrderPayment } from '@/lib/order';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const params = {
      notification_type: formData.get('notification_type') as string,
      operation_id:      formData.get('operation_id') as string,
      amount:            formData.get('amount') as string,
      currency:          formData.get('currency') as string,
      datetime:          formData.get('datetime') as string,
      sender:            (formData.get('sender') as string) ?? '',
      codepro:           formData.get('codepro') as string,
      label:             formData.get('label') as string,
      sha1_hash:         formData.get('sha1_hash') as string,
    };

    if (!verifyYumoneyWebhook(params)) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    if (params.codepro === 'true') {
      return NextResponse.json({ ok: true });
    }

    const orderId = params.label;
    if (!orderId) {
      return NextResponse.json({ error: 'No label' }, { status: 400 });
    }

    await confirmOrderPayment(orderId, params.operation_id);

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('YuMoney webhook error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
