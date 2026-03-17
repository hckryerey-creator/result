import crypto from 'crypto';
import { PaymentMethod } from '@prisma/client';

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────

export type PaymentGatewayPayload = {
  orderId: string;
  amount: number; // рубли, целое число
  email?: string | null;
  nickname: string;
  paymentMethod: PaymentMethod;
  productName: string;
};

export type CreatedPayment = {
  paymentId: string;
  checkoutUrl: string;
  provider: string;
};

// ─────────────────────────────────────────────────────────────────────────────
// ROUTER — выбирает провайдер по методу оплаты
//
// RU_CARD       → ЮMoney
// LAVA_CARD     → Lava.ru
// CRYPTO        → CryptoCloud (BTC / USDT / LTC — выбор на стороне CryptoCloud)
//
// .env:
//   YUMONEY_SHOP_ID=ваш_id
//   YUMONEY_SECRET_KEY=ваш_ключ
//   LAVA_API_KEY=ВашAPIКлюч
//   LAVA_SHOP_ID=ВашShopId
//   CRYPTOCLOUD_API_KEY=cc-xxxxxxxxxxxxxxxx
//   CRYPTOCLOUD_SHOP_ID=SHOP-xxxxxxxx
// ─────────────────────────────────────────────────────────────────────────────

export async function createMockPayment(payload: PaymentGatewayPayload): Promise<CreatedPayment> {
  switch (payload.paymentMethod) {
    case 'RU_CARD':
      return createYumoneyPayment(payload);
    case 'LAVA_CARD':
      return createLavaPayment(payload);
    case 'CRYPTO':
      return createCryptocloudPayment(payload);
    default:
      return createInternalMockPayment(payload);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// MOCK
// ─────────────────────────────────────────────────────────────────────────────

function createInternalMockPayment(payload: PaymentGatewayPayload): CreatedPayment {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  return {
    paymentId: `mock_${payload.orderId}`,
    checkoutUrl: `${siteUrl}/shop?order=${payload.orderId}&mock=1`,
    provider: 'mock',
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// ЮMONEY
// Документация: https://yoomoney.ru/docs/payment-buttons
//
// .env:
//   YUMONEY_SHOP_ID=ваш_id          (receiver — номер кошелька или идентификатор магазина)
//   YUMONEY_SECRET_KEY=ваш_ключ     (для проверки уведомлений)
//
// Вебхук: POST /api/webhooks/yumoney
// В ЛК ЮMoney → Настройки → HTTP-уведомления:
//   https://ВАШ_ДОМЕН/api/webhooks/yumoney
// ─────────────────────────────────────────────────────────────────────────────

async function createYumoneyPayment(payload: PaymentGatewayPayload): Promise<CreatedPayment> {
  const shopId = process.env.YUMONEY_SHOP_ID;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  if (!shopId) {
    throw new Error('ЮMoney: YUMONEY_SHOP_ID обязателен.');
  }

  const params = new URLSearchParams({
    receiver: shopId,
    'quickpay-form': 'shop',
    targets: `${payload.productName} / ${payload.nickname}`,
    paymentType: 'AC',
    sum: payload.amount.toFixed(2),
    label: payload.orderId,
    successURL: `${siteUrl}/shop?order=${payload.orderId}&status=success`,
    ...(payload.email ? { 'buyer-email': payload.email } : {}),
  });

  return {
    paymentId: `ym_${payload.orderId}`,
    checkoutUrl: `https://yoomoney.ru/quickpay/confirm?${params.toString()}`,
    provider: 'yumoney',
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// LAVA.RU — карты РФ, СБП, электронные кошельки
// Документация: https://dev.lava.ru
//
// .env:
//   LAVA_API_KEY=ВашAPIКлюч
//   LAVA_SHOP_ID=ВашShopId
//
// Вебхук: POST /api/webhooks/lava
// В ЛК Lava → Настройки проекта → Webhook URL:
//   https://ВАШ_ДОМЕН/api/webhooks/lava
// ─────────────────────────────────────────────────────────────────────────────

async function createLavaPayment(payload: PaymentGatewayPayload): Promise<CreatedPayment> {
  const apiKey = process.env.LAVA_API_KEY;
  const shopId = process.env.LAVA_SHOP_ID;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  if (!apiKey || !shopId) {
    throw new Error('Lava: LAVA_API_KEY и LAVA_SHOP_ID обязательны.');
  }

  const body = {
    sum: payload.amount,
    orderId: payload.orderId,
    shopId,
    hookUrl: `${siteUrl}/api/webhooks/lava`,
    successUrl: `${siteUrl}/shop?order=${payload.orderId}&status=success`,
    failUrl: `${siteUrl}/shop?order=${payload.orderId}&status=fail`,
    comment: `${payload.productName} / ${payload.nickname}`,
    ...(payload.email ? { customFields: { email: payload.email, nickname: payload.nickname } } : {}),
  };

  const sign = crypto
    .createHmac('sha256', apiKey)
    .update(JSON.stringify(body))
    .digest('hex');

  const res = await fetch('https://gate.lava.ru/business/invoice/create', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Signature: sign,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Lava error ${res.status}: ${text}`);
  }

  const data = await res.json() as {
    status: string;
    data?: { id: string; url: string };
  };

  if (data.status !== 'success' || !data.data?.url) {
    throw new Error(`Lava: неожиданный ответ — ${JSON.stringify(data)}`);
  }

  return {
    paymentId: data.data.id,
    checkoutUrl: data.data.url,
    provider: 'lava',
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// CRYPTOCLOUD  (USDT, LTC)
// Документация: https://cryptocloud.plus/docs/api
//
// .env:
//   CRYPTOCLOUD_API_KEY=cc-xxxxxxxxxxxxxxxx
//   CRYPTOCLOUD_SHOP_ID=SHOP-xxxxxxxx
//
// Вебхук: POST /api/webhooks/cryptocloud
// В ЛК CryptoCloud укажи: https://ВАШ_ДОМЕН/api/webhooks/cryptocloud
// ─────────────────────────────────────────────────────────────────────────────

async function createCryptocloudPayment(payload: PaymentGatewayPayload): Promise<CreatedPayment> {
  const apiKey = process.env.CRYPTOCLOUD_API_KEY;
  const shopId = process.env.CRYPTOCLOUD_SHOP_ID;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  if (!apiKey || !shopId) {
    throw new Error('CryptoCloud: CRYPTOCLOUD_API_KEY и CRYPTOCLOUD_SHOP_ID обязательны.');
  }

  // Валюту не указываем — CryptoCloud покажет все доступные (BTC, USDT, LTC и др.)
  const body = {
    shop_id: shopId,
    amount: payload.amount,
    currency: 'RUB',
    order_id: payload.orderId,
    email: payload.email ?? undefined,
    description: `${payload.productName} / ${payload.nickname}`,
    success_url: `${siteUrl}/shop?order=${payload.orderId}&status=success`,
    fail_url: `${siteUrl}/shop?order=${payload.orderId}&status=fail`,
  };

  const res = await fetch('https://api.cryptocloud.plus/v2/invoice/create', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Token ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`CryptoCloud error ${res.status}: ${text}`);
  }

  const data = await res.json() as {
    status: string;
    result?: { uuid: string; link: string };
  };

  if (data.status !== 'success' || !data.result?.link) {
    throw new Error(`CryptoCloud: неожиданный ответ — ${JSON.stringify(data)}`);
  }

  return {
    paymentId: data.result.uuid,
    checkoutUrl: data.result.link,
    provider: 'cryptocloud',
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// УТИЛИТЫ ДЛЯ ВЕБХУКОВ
// ─────────────────────────────────────────────────────────────────────────────

/** Верификация уведомления ЮMoney */
export function verifyYumoneyWebhook(params: {
  notification_type: string;
  operation_id: string;
  amount: string;
  currency: string;
  datetime: string;
  sender: string;
  codepro: string;
  label: string;
  sha1_hash: string;
}): boolean {
  const secret = process.env.YUMONEY_SECRET_KEY;
  if (!secret) return false;
  const str = [
    params.notification_type,
    params.operation_id,
    params.amount,
    params.currency,
    params.datetime,
    params.sender,
    params.codepro,
    secret,
    params.label,
  ].join('&');
  const expected = crypto.createHash('sha1').update(str).digest('hex');
  return expected === params.sha1_hash;
}

/** Верификация вебхука Lava */
export function verifyLavaWebhook(rawBody: string, signatureHeader: string): boolean {
  const apiKey = process.env.LAVA_API_KEY;
  if (!apiKey) return false;
  const expected = crypto.createHmac('sha256', apiKey).update(rawBody).digest('hex');
  return expected === signatureHeader;
}

/** Верификация вебхука CryptoCloud */
export function verifyCryptocloudWebhook(rawBody: string, signatureHeader: string): boolean {
  const apiKey = process.env.CRYPTOCLOUD_API_KEY;
  if (!apiKey) return false;
  const expected = crypto.createHmac('sha256', apiKey).update(rawBody).digest('hex');
  return expected === signatureHeader;
}
