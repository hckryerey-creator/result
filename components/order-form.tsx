'use client';

import { useMemo, useState } from 'react';
import { CheckCircle2, AlertTriangle, Loader2, TicketPercent, Wallet2 } from 'lucide-react';
import { Product } from '@/lib/products';
import { formatCurrency } from '@/lib/utils';

type PaymentMethodKey = 'RU_CARD' | 'LAVA_CARD' | 'CRYPTO';

type PromoState = {
  code: string;
  message: string;
  discountAmount: number;
  finalAmount: number;
  applied: boolean;
};

const paymentOptions: { key: PaymentMethodKey; label: string; description: string }[] = [
  { key: 'RU_CARD',   label: 'Карты РФ',    description: 'ЮMoney — банковские карты и СБП' },
  { key: 'LAVA_CARD', label: 'Lava',        description: 'Карты РФ, СБП, кошельки' },
  { key: 'CRYPTO',    label: 'Крипта',      description: 'CryptoCloud — BTC, USDT, LTC и др.' },
];

export function OrderForm({ product }: { product: Product }) {
  const [playerNickname, setPlayerNickname] = useState('');
  const [email, setEmail] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodKey>('RU_CARD');
  const [promoState, setPromoState] = useState<PromoState>({
    code: '', message: '', discountAmount: 0, finalAmount: product.price, applied: false,
  });
  const [busy, setBusy] = useState(false);
  const [paymentCreated, setPaymentCreated] = useState<null | { orderId: string; amount: number }>(null);
  const [paymentMessage, setPaymentMessage] = useState('');
  const [paid, setPaid] = useState(false);
  const [rconWarning, setRconWarning] = useState('');

  const totalAmount = useMemo(
    () => promoState.finalAmount || product.price,
    [promoState, product.price],
  );

  async function handlePromoApply() {
    if (!promoCode.trim()) {
      setPromoState({ code: '', message: 'Введите промокод.', discountAmount: 0, finalAmount: product.price, applied: false });
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/promocode/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: promoCode, productSlug: product.slug }),
      });
      const data = await res.json() as { message: string; discountAmount: number; finalAmount: number; isValid: boolean };
      setPromoState({ code: promoCode.toUpperCase(), message: data.message, discountAmount: data.discountAmount, finalAmount: data.finalAmount, applied: data.isValid });
    } catch {
      setPromoState({ code: '', message: 'Не удалось проверить промокод.', discountAmount: 0, finalAmount: product.price, applied: false });
    } finally {
      setBusy(false);
    }
  }

  async function handleCreatePayment() {
    if (!playerNickname.trim()) { setPaymentMessage('Ник игрока обязателен.'); return; }
    setBusy(true); setPaymentMessage(''); setRconWarning('');
    try {
      const res = await fetch('/api/payment/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productSlug: product.slug,
          playerNickname,
          email,
          promoCode: promoState.applied ? promoState.code : promoCode,
          paymentMethod,
        }),
      });
      const data = await res.json() as { orderId?: string; amount?: number; error?: string };
      if (!res.ok || !data.orderId) { setPaymentMessage(data.error || 'Не удалось создать платеж.'); return; }
      setPaymentCreated({ orderId: data.orderId, amount: data.amount || totalAmount });
    } catch {
      setPaymentMessage('Ошибка сети. Повторите позже.');
    } finally {
      setBusy(false);
    }
  }

  async function handleConfirmPayment() {
    if (!paymentCreated?.orderId) return;
    setBusy(true); setPaymentMessage(''); setRconWarning('');
    try {
      const res = await fetch('/api/payment/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: paymentCreated.orderId }),
      });
      const data = await res.json() as { success?: boolean; error?: string; alreadyPaid?: boolean; rconError?: string };
      if (!res.ok || !data.success) { setPaymentMessage(data.error || 'Оплата не была подтверждена.'); return; }
      setPaid(true);
      setPaymentMessage(data.alreadyPaid ? 'Этот заказ уже был оплачен.' : 'Оплата подтверждена!');
      // RCON недоступен — предупреждение, но оплата прошла
      if (data.rconError) {
        setRconWarning('Сервер временно недоступен. Товар будет выдан вручную администратором в течение 15 минут.');
      }
    } catch {
      setPaymentMessage('Ошибка подтверждения платежа.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-[28px] border border-dune-400/20 bg-dune-900/35 backdrop-blur-xl shadow-panel p-6 md:p-7">
      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">

        {/* LEFT — форма */}
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="text-xs uppercase tracking-[0.34em] text-dune-300/65">Оформление заказа</div>
            <h3 className="font-display text-3xl uppercase tracking-[0.15em] text-bone">Данные игрока</h3>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <label className="space-y-2 md:col-span-2">
              <span className="text-sm text-dune-50/75">Ник игрока *</span>
              <input
                value={playerNickname}
                onChange={(e) => setPlayerNickname(e.target.value)}
                placeholder="Например, BoneWalker"
                className="w-full rounded-2xl border border-dune-300/15 bg-black/20 px-4 py-3 text-dune-50 outline-none transition placeholder:text-dune-200/35 focus:border-dune-200/35"
              />
            </label>
            <label className="space-y-2 md:col-span-2">
              <span className="text-sm text-dune-50/75">Email (необязательно)</span>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-2xl border border-dune-300/15 bg-black/20 px-4 py-3 text-dune-50 outline-none transition placeholder:text-dune-200/35 focus:border-dune-200/35"
              />
            </label>
          </div>

          <div className="rounded-[24px] border border-dune-300/15 bg-black/20 p-5">
            <div className="mb-4 flex items-center gap-3">
              <TicketPercent className="h-5 w-5 text-dune-300" />
              <div className="font-medium text-bone">Промокод / купон</div>
            </div>
            <div className="flex flex-col gap-3 md:flex-row">
              <input
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                placeholder="WELCOME10"
                className="flex-1 rounded-2xl border border-dune-300/15 bg-black/20 px-4 py-3 text-dune-50 outline-none placeholder:text-dune-200/35 focus:border-dune-200/35"
              />
              <button type="button" onClick={handlePromoApply} className="ghost-button whitespace-nowrap">
                Применить
              </button>
            </div>
            {promoState.message ? (
              <div className={`mt-3 text-sm ${promoState.applied ? 'text-emerald-300' : 'text-amber-200'}`}>
                {promoState.message}
              </div>
            ) : null}
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Wallet2 className="h-5 w-5 text-dune-300" />
              <h4 className="font-medium text-bone">Способ оплаты</h4>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {paymentOptions.map((option) => {
                const active = paymentMethod === option.key;
                return (
                  <button
                    type="button"
                    key={option.key}
                    onClick={() => setPaymentMethod(option.key)}
                    className={`rounded-[22px] border px-4 py-4 text-left transition ${
                      active
                        ? 'border-dune-200/35 bg-dune-200/10 shadow-sand'
                        : 'border-dune-300/15 bg-white/5 hover:border-dune-200/25'
                    }`}
                  >
                    <div className="font-medium text-bone">{option.label}</div>
                    <div className="mt-1 text-sm text-dune-100/65">{option.description}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT — итог */}
        <div className="flex flex-col gap-4">
          <div className="rounded-[28px] border border-dune-300/15 bg-black/20 p-6">
            <div className="text-xs uppercase tracking-[0.32em] text-dune-300/65">Итог</div>
            <div className="mt-4 rounded-[24px] border border-dune-300/10 bg-white/5 p-5 space-y-3">
              <div className="flex items-center justify-between gap-3 text-sm text-dune-100/70">
                <span>Товар</span>
                <span className="text-bone text-right">{product.title}</span>
              </div>
              <div className="flex items-center justify-between gap-3 text-sm text-dune-100/70">
                <span>Базовая цена</span>
                <span>{formatCurrency(product.price)}</span>
              </div>
              <div className="flex items-center justify-between gap-3 text-sm text-dune-100/70">
                <span>Скидка</span>
                <span>- {formatCurrency(promoState.discountAmount)}</span>
              </div>
              <div className="border-t border-dune-300/10 pt-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm uppercase tracking-[0.26em] text-dune-300/70">К оплате</span>
                  <span className="text-3xl font-semibold text-bone">{formatCurrency(totalAmount)}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={handleCreatePayment}
              className="sand-button mt-5 w-full"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Перейти к оплате
            </button>
          </div>

          {paymentCreated ? (
            <div className="rounded-[28px] border border-dune-300/10 bg-black/20 p-5 space-y-4">
              <div className="text-sm text-dune-50/75">
                Заказ <span className="text-bone">#{paymentCreated.orderId.slice(-6)}</span> на сумму{' '}
                <span className="text-bone">{formatCurrency(paymentCreated.amount)}</span>
              </div>
              <button
                type="button"
                disabled={busy || paid}
                onClick={handleConfirmPayment}
                className="ghost-button w-full"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {paid ? 'Оплачено ✓' : 'Оплатить (симуляция)'}
              </button>
            </div>
          ) : null}

          {paymentMessage ? (
            <div className={`text-sm px-1 ${paid ? 'text-emerald-300' : 'text-dune-100/75'}`}>
              {paymentMessage}
            </div>
          ) : null}

          {rconWarning ? (
            <div className="flex items-start gap-3 rounded-[24px] border border-amber-300/20 bg-amber-500/10 p-4 text-sm text-amber-100">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>{rconWarning}</div>
            </div>
          ) : null}

          {paid && !rconWarning ? (
            <div className="flex items-start gap-3 rounded-[24px] border border-emerald-300/20 bg-emerald-500/10 p-4 text-sm text-emerald-100">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
              <div>Платеж подтвержден. Привилегия выдана через RCON.</div>
            </div>
          ) : null}
        </div>

      </div>
    </div>
  );
}
