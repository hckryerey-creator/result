import { NextResponse } from 'next/server';
import { z } from 'zod';
import { executeRconCommand, fillCommandTemplate } from '@/lib/rcon';

const bodySchema = z.object({
  nickname: z.string().min(2),
  command: z.string().min(3),
});

export async function POST(request: Request) {
  try {
    const body = bodySchema.parse(await request.json());

    // Keep this route private in production or protect it with auth/signatures.
    // It exists so payment webhooks or admin tools can trigger a выдача command explicitly.
    const preparedCommand = fillCommandTemplate(body.command, body.nickname);
    const response = await executeRconCommand(preparedCommand);

    return NextResponse.json({ success: true, command: preparedCommand, response });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Команда не выполнена.' },
      { status: 400 },
    );
  }
}
