import { Rcon } from 'rcon-client';

const timeout = Number(process.env.RCON_TIMEOUT_MS || 7000);
const maxRetries = 3;

export async function executeRconCommand(command: string) {
  const host = process.env.RCON_HOST;
  const port = Number(process.env.RCON_PORT || 25575);
  const password = process.env.RCON_PASSWORD;

  if (!host || !password) {
    throw new Error(
      'RCON credentials are not configured. Ensure RCON_HOST and RCON_PASSWORD are set in your .env file. ' +
      'RCON_HOST should be the actual server IP/hostname (e.g., 192.168.1.100 or example.com), not localhost.'
    );
  }

  if (host === 'localhost' || host === '127.0.0.1') {
    console.warn(
      `⚠️  RCON_HOST is set to ${host}. If you need to connect to a remote RCON server, ` +
      'use the actual server IP or hostname in your .env file.'
    );
  }

  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`🔌 RCON connection attempt ${attempt}/${maxRetries} to ${host}:${port}`);

      const rcon = new Rcon({ host, port, password, timeout });
      await rcon.connect();

      try {
        console.log(`✅ RCON connected. Executing command...`);
        console.log(`📋 RCON command: ${command}`);
        const response = await rcon.send(command);
        console.log(`✅ RCON command executed successfully. Response: ${response || '(empty)'}`);
        return response;
      } finally {
        await rcon.end();
      }
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      console.error(`❌ RCON attempt ${attempt} failed:`, lastError.message);
      if (attempt < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
      }
    }
  }

  throw new Error(
    `Failed to connect to RCON server at ${host}:${port} after ${maxRetries} attempts. ` +
    `Last error: ${lastError?.message || 'Unknown error'}. ` +
    'Verify RCON_HOST, RCON_PORT, and RCON_PASSWORD are correct and the server is accessible.'
  );
}

export function fillCommandTemplate(template: string, nickname: string) {
  return template.replaceAll('{nickname}', nickname.trim());
}