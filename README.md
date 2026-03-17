# ZerraLand Store

Полностью готовый шаблон магазина для Minecraft-сервера на **Next.js (App Router) + TypeScript + Tailwind CSS + Framer Motion + Prisma + SQLite**.

## Что внутри

- Главная страница с hero-блоком, кнопкой копирования IP и live-панелью покупок
- Каталог магазина с переключаемыми категориями без перезагрузки страницы
- Страница товара / оформления заказа
- Промокоды с расчетом скидки
- Моковый платежный поток: создание платежа и подтверждение оплаты
- Автоматическая выдача товара через **RCON**
- Prisma-схема с заказами, промокодами и историей покупок
- API для recent purchases, validate promo, create payment, confirm payment, execute command
- Пустынный UI в стиле костей динозавров / western / post-apocalypse

## Стек

- **Next.js 15**
- **React 19**
- **TypeScript**
- **Tailwind CSS**
- **Framer Motion**
- **Prisma ORM**
- **SQLite**
- **rcon-client**

## Установка

```bash
npm install
cp .env.example .env
npx prisma migrate dev --name init
npm run seed
npm run dev
```

После запуска открой:

```bash
http://localhost:3000
```

## Настройка `.env`

Скопируй `.env.example` в `.env` и задай значения:

```env
DATABASE_URL="file:./dev.db"
RCON_HOST="127.0.0.1"
RCON_PORT="25575"
RCON_PASSWORD="change_me"
RCON_TIMEOUT_MS="7000"
NEXT_PUBLIC_SERVER_IP="play.zerraland.net"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
PAYMENT_PROVIDER="mock"
YOOKASSA_SHOP_ID=""
YOOKASSA_SECRET_KEY=""
CRYPTOCLOUD_API_KEY=""
CRYPTOCLOUD_SHOP_ID=""
NEXT_PUBLIC_SUPPORT_DISCORD="https://discord.gg/example"
NEXT_PUBLIC_SUPPORT_TELEGRAM="https://t.me/example"
```

## Prisma

### Основные модели

- `Order` — заказ и его статус
- `PromoCode` — промокоды, скидки, лимиты
- `PurchaseHistory` — история покупок для live-панели

### Seed

Сид создаёт:

- тестовые промокоды `WELCOME10` и `SAND50`
- несколько записей истории покупок для стартовой live-ленты

## Платежи

Сейчас используется **mock payment flow**:

1. Пользователь заполняет форму
2. `POST /api/payment/create` создаёт заказ в БД
3. На странице появляется кнопка `Оплатить (симуляция)`
4. `POST /api/payment/confirm` переводит заказ в статус `PAID`
5. После этого вызывается RCON-выдача и в `PurchaseHistory` создаётся запись

### Где подключать реальную платежку

Смотри файл:

```bash
lib/payments.ts
```

Там оставлен комментарий, куда вставлять реальный вызов:

- **YooKassa**
- **CryptoCloud**
- любая другая платежная система

Обычно там нужно:

- отправить `amount`, `orderId`, `email`, `description`
- сохранить внешний `paymentId`
- на webhook от платежной системы вызвать подтверждение оплаты

## RCON

### API-роут ручного исполнения

```bash
POST /api/execute/command
```

Пример body:

```json
{
  "nickname": "BoneWalker",
  "command": "lp user {nickname} parent add keeper"
}
```

`{nickname}` автоматически подставится в команду.

### Автоматическая выдача после оплаты

Основная логика находится в:

```bash
lib/order.ts
```

При подтверждении оплаты:

- берётся товар по `slug`
- собирается `commandTemplate`
- команда отправляется через `rcon-client`

## Live-панель покупок

Данные берутся из:

```bash
GET /api/recent-purchases
```

На клиенте настроен polling раз в **10 секунд**.

## Структура проекта

```bash
app/
  api/
    execute/command/route.ts
    payment/create/route.ts
    payment/confirm/route.ts
    promocode/validate/route.ts
    recent-purchases/route.ts
  product/[slug]/page.tsx
  rules/page.tsx
  shop/page.tsx
  support/page.tsx
  globals.css
  layout.tsx
  page.tsx
components/
  catalog-tabs.tsx
  copy-ip-button.tsx
  desert-particles.tsx
  footer.tsx
  header.tsx
  hero.tsx
  live-purchases.tsx
  order-form.tsx
  product-card.tsx
  section-heading.tsx
lib/
  db.ts
  order.ts
  payments.ts
  products.ts
  promos.ts
  rcon.ts
  utils.ts
prisma/
  schema.prisma
  seed.ts
.env.example
README.md
```

## Важные замечания перед продом

1. Закрой `POST /api/execute/command` авторизацией, webhook signature или internal token.
2. Замени mock payment flow на реальную платежную интеграцию.
3. Для production лучше перейти на PostgreSQL.
4. Вынеси каталог товаров в БД или CMS, если планируется частое изменение состава магазина.
5. Добавь rate limit и аудит-лог для оплаты и RCON-выдачи.

## Команды

```bash
npm run dev
npm run build
npm run start
npm run seed
```

## Деплой

Подойдёт для:

- Vercel
- VPS / Docker
- Node.js hosting

Для деплоя с SQLite удобнее VPS. Для облачного production-сценария лучше заменить SQLite на PostgreSQL.
