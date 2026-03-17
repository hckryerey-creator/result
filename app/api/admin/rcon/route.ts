import { NextResponse } from 'next/server';
import { z } from 'zod';
import { executeRconCommand, fillCommandTemplate } from '@/lib/rcon';
import { confirmOrderPayment } from '@/lib/order';

function checkAuth(request: Request) {
  const token = request.headers.get('x-admin-token');
  return token === (process.env.ADMIN_TOKEN || 'zerraland_admin');
}

const schema = z.object({
  nickname: z.string().min(2),
  command:  z.string().min(2),
  orderId:  z.string().optional(), // если нужно переотправить выдачу
});

export async function POST(request: Request) {
  if (!checkAuth(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = schema.parse(await request.json());

    if (body.orderId) {
      // Переотправка выдачи для конкретного заказа
      const result = await confirmOrderPayment(body.orderId);
      return NextResponse.json({ success: true, rconResponse: result.rconResponse, rconError: result.rconError });
    }

    const cmd = fillCommandTemplate(body.command, body.nickname);
    const response = await executeRconCommand(cmd);
    return NextResponse.json({ success: true, command: cmd, response });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : 'Ошибка' }, { status: 400 });
  }
}
