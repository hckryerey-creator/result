'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  ShieldCheck, LogOut, Package, TicketPercent, Terminal,
  RefreshCw, Plus, Trash2, ToggleLeft, ToggleRight,
  CheckCircle2, XCircle, Clock, AlertTriangle, Send,
  ChevronDown, ChevronUp,
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

const ADMIN_TOKEN_KEY = 'zerra_admin_token';
const DEFAULT_TOKEN = 'zerraland_admin';

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────
type Order = {
  id: string; createdAt: string; status: 'PENDING' | 'PAID' | 'FAILED';
  playerNickname: string; productName: string; category: string;
  paymentMethod: string; totalAmount: number; originalAmount: number;
  discountAmount: number; promoCode: string | null; email: string | null;
  externalMeta: string | null;
};

type Promo = {
  id: string; code: string; description: string | null;
  discountType: 'PERCENT' | 'FIXED'; amount: number;
  isActive: boolean; maxUses: number | null; usedCount: number;
  expiresAt: string | null; createdAt: string;
};

type Tab = 'orders' | 'promos' | 'rcon';

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: Order['status'] }) {
  const map = {
    PAID:    { color: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/20', icon: <CheckCircle2 className="h-3 w-3" />, label: 'Оплачен' },
    PENDING: { color: 'text-amber-300 bg-amber-500/15 border-amber-400/20',       icon: <Clock className="h-3 w-3" />,         label: 'Ожидание' },
    FAILED:  { color: 'text-red-300 bg-red-500/15 border-red-400/20',             icon: <XCircle className="h-3 w-3" />,       label: 'Ошибка' },
  };
  const s = map[status];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${s.color}`}>
      {s.icon}{s.label}
    </span>
  );
}

function fmt(date: string) {
  return new Date(date).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────────────────────────────────────
export default function AdminPage() {
  const [token, setToken] = useState('');
  const [tokenInput, setTokenInput] = useState('');
  const [authed, setAuthed] = useState(false);
  const [tab, setTab] = useState<Tab>('orders');

  // Orders
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersFilter, setOrdersFilter] = useState('');
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  // Promos
  const [promos, setPromos] = useState<Promo[]>([]);
  const [promosLoading, setPromosLoading] = useState(false);
  const [showPromoForm, setShowPromoForm] = useState(false);
  const [newPromo, setNewPromo] = useState({ code: '', discountType: 'PERCENT' as 'PERCENT' | 'FIXED', amount: 10, maxUses: '', expiresAt: '', description: '' });

  // RCON
  const [rconNick, setRconNick] = useState('');
  const [rconCmd, setRconCmd] = useState('');
  const [rconResult, setRconResult] = useState('');
  const [rconLoading, setRconLoading] = useState(false);

  // Retry delivery
  const [retryOrderId, setRetryOrderId] = useState('');
  const [retryResult, setRetryResult] = useState('');
  const [retryLoading, setRetryLoading] = useState(false);

  // Toast
  const [toast, setToast] = useState('');

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }

  // ── Auth ──
  useEffect(() => {
    const saved = localStorage.getItem(ADMIN_TOKEN_KEY);
    if (saved) { setToken(saved); setAuthed(true); }
  }, []);

  function login() {
    const t = tokenInput.trim() || DEFAULT_TOKEN;
    localStorage.setItem(ADMIN_TOKEN_KEY, t);
    setToken(t); setAuthed(true);
  }

  function logout() {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setToken(''); setAuthed(false); setTokenInput('');
  }

  // ── API helpers ──
  const apiFetch = useCallback(async (url: string, options?: RequestInit) => {
    return fetch(url, { ...options, headers: { 'Content-Type': 'application/json', 'x-admin-token': token, ...(options?.headers ?? {}) } });
  }, [token]);

  // ── Orders ──
  const loadOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const res = await apiFetch('/api/admin/orders?take=100');
      if (res.ok) setOrders(await res.json() as Order[]);
    } finally { setOrdersLoading(false); }
  }, [apiFetch]);

  // ── Promos ──
  const loadPromos = useCallback(async () => {
    setPromosLoading(true);
    try {
      const res = await apiFetch('/api/admin/promos');
      if (res.ok) setPromos(await res.json() as Promo[]);
    } finally { setPromosLoading(false); }
  }, [apiFetch]);

  useEffect(() => {
    if (!authed) return;
    if (tab === 'orders') void loadOrders();
    if (tab === 'promos') void loadPromos();
  }, [authed, tab, loadOrders, loadPromos]);

  async function togglePromo(id: string, isActive: boolean) {
    await apiFetch('/api/admin/promos', { method: 'PATCH', body: JSON.stringify({ id, isActive: !isActive }) });
    void loadPromos();
  }

  async function deletePromo(id: string) {
    if (!confirm('Удалить промокод?')) return;
    await apiFetch(`/api/admin/promos?id=${id}`, { method: 'DELETE' });
    void loadPromos();
    showToast('Промокод удалён');
  }

  async function createPromo() {
    const res = await apiFetch('/api/admin/promos', {
      method: 'POST',
      body: JSON.stringify({
        code: newPromo.code.toUpperCase(),
        description: newPromo.description || undefined,
        discountType: newPromo.discountType,
        amount: Number(newPromo.amount),
        maxUses: newPromo.maxUses ? Number(newPromo.maxUses) : null,
        expiresAt: newPromo.expiresAt || null,
      }),
    });
    if (res.ok) {
      setShowPromoForm(false);
      setNewPromo({ code: '', discountType: 'PERCENT', amount: 10, maxUses: '', expiresAt: '', description: '' });
      void loadPromos();
      showToast('Промокод создан');
    } else {
      const data = await res.json() as { error?: string };
      showToast(`Ошибка: ${data.error ?? 'неизвестно'}`);
    }
  }

  async function sendRcon() {
    if (!rconNick || !rconCmd) return;
    setRconLoading(true); setRconResult('');
    try {
      const res = await apiFetch('/api/admin/rcon', { method: 'POST', body: JSON.stringify({ nickname: rconNick, command: rconCmd }) });
      const data = await res.json() as { success?: boolean; response?: string; error?: string };
      setRconResult(data.success ? `✓ ${data.response ?? 'OK'}` : `✗ ${data.error ?? 'Ошибка'}`);
    } finally { setRconLoading(false); }
  }

  async function retryDelivery() {
    if (!retryOrderId) return;
    setRetryLoading(true); setRetryResult('');
    try {
      const res = await apiFetch('/api/admin/rcon', { method: 'POST', body: JSON.stringify({ nickname: '_', orderId: retryOrderId }) });
      const data = await res.json() as { success?: boolean; rconResponse?: string; rconError?: string; error?: string };
      if (data.success) {
        setRetryResult(data.rconError ? `⚠ Оплачен, но RCON недоступен: ${data.rconError}` : `✓ Выдано: ${data.rconResponse ?? 'OK'}`);
      } else {
        setRetryResult(`✗ ${data.error ?? 'Ошибка'}`);
      }
    } finally { setRetryLoading(false); }
  }

  const filteredOrders = orders.filter(o =>
    !ordersFilter ||
    o.playerNickname.toLowerCase().includes(ordersFilter.toLowerCase()) ||
    o.productName.toLowerCase().includes(ordersFilter.toLowerCase()) ||
    o.id.includes(ordersFilter),
  );

  const stats = {
    total: orders.length,
    paid: orders.filter(o => o.status === 'PAID').length,
    pending: orders.filter(o => o.status === 'PENDING').length,
    revenue: orders.filter(o => o.status === 'PAID').reduce((s, o) => s + o.totalAmount, 0),
  };

  // ─── LOGIN SCREEN ───
  if (!authed) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-sm space-y-6">
          <div className="text-center space-y-2">
            <div className="flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-dune-300/20 bg-dune-700/40">
                <ShieldCheck className="h-8 w-8 text-bone" />
              </div>
            </div>
            <h1 className="font-display text-3xl uppercase tracking-[0.2em] text-bone">Admin</h1>
            <p className="text-sm text-dune-200/60">ZerraLand панель управления</p>
          </div>

          <div className="panel bone-frame p-6 space-y-4">
            <div className="space-y-2">
              <label className="text-sm text-dune-50/75">Токен доступа</label>
              <input
                type="password"
                value={tokenInput}
                onChange={e => setTokenInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && login()}
                placeholder="zerraland_admin"
                className="w-full rounded-2xl border border-dune-300/15 bg-black/20 px-4 py-3 text-dune-50 outline-none placeholder:text-dune-200/30 focus:border-dune-200/35"
              />
              <p className="text-xs text-dune-300/50">Задаётся через ADMIN_TOKEN в .env. По умолчанию: zerraland_admin</p>
            </div>
            <button onClick={login} className="sand-button w-full">
              Войти
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─── PANEL ───
  return (
    <div className="container-shell py-8 space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-dune-300/20 bg-dune-700/40">
            <ShieldCheck className="h-5 w-5 text-bone" />
          </div>
          <div>
            <div className="font-display text-xl uppercase tracking-[0.2em] text-bone">Админ-панель</div>
            <div className="text-xs text-dune-200/50">ZerraLand Store</div>
          </div>
        </div>
        <button onClick={logout} className="ghost-button text-sm gap-2">
          <LogOut className="h-4 w-4" /> Выйти
        </button>
      </div>

      {/* Toast */}
      {toast ? (
        <div className="fixed bottom-6 right-6 z-50 rounded-2xl border border-dune-300/20 bg-dune-900/90 px-5 py-3 text-sm text-bone shadow-panel backdrop-blur-xl">
          {toast}
        </div>
      ) : null}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: 'Всего заказов', value: stats.total, color: 'text-bone' },
          { label: 'Оплачено',      value: stats.paid,    color: 'text-emerald-300' },
          { label: 'Ожидают',       value: stats.pending, color: 'text-amber-300' },
          { label: 'Выручка',       value: formatCurrency(stats.revenue), color: 'text-dune-300' },
        ].map(s => (
          <div key={s.label} className="panel bone-frame p-5">
            <div className="text-xs uppercase tracking-[0.28em] text-dune-300/60">{s.label}</div>
            <div className={`mt-2 text-2xl font-semibold ${s.color}`}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap">
        {([
          { id: 'orders' as Tab, label: 'Заказы',    icon: <Package className="h-4 w-4" /> },
          { id: 'promos' as Tab, label: 'Промокоды', icon: <TicketPercent className="h-4 w-4" /> },
          { id: 'rcon'   as Tab, label: 'RCON',       icon: <Terminal className="h-4 w-4" /> },
        ] as const).map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-2 rounded-2xl border px-5 py-2.5 text-sm font-medium transition ${
              tab === t.id
                ? 'border-dune-200/40 bg-dune-200/12 text-bone'
                : 'border-dune-300/15 bg-white/5 text-dune-50/70 hover:border-dune-200/25'
            }`}
          >
            {t.icon}{t.label}
          </button>
        ))}
      </div>

      {/* ─── ORDERS TAB ─── */}
      {tab === 'orders' ? (
        <div className="space-y-4">
          <div className="flex items-center gap-3 flex-wrap">
            <input
              value={ordersFilter}
              onChange={e => setOrdersFilter(e.target.value)}
              placeholder="Поиск по нику, товару, ID..."
              className="flex-1 min-w-48 rounded-2xl border border-dune-300/15 bg-black/20 px-4 py-2.5 text-sm text-dune-50 outline-none placeholder:text-dune-200/30 focus:border-dune-200/35"
            />
            <button onClick={loadOrders} className="ghost-button gap-2 text-sm">
              <RefreshCw className={`h-4 w-4 ${ordersLoading ? 'animate-spin' : ''}`} />
              Обновить
            </button>
          </div>

          {ordersLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 animate-pulse rounded-2xl border border-dune-300/10 bg-white/5" />
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredOrders.length === 0 ? (
                <div className="panel p-8 text-center text-dune-200/50">Заказов не найдено</div>
              ) : filteredOrders.map(order => (
                <div key={order.id} className="panel border-dune-300/15">
                  <button
                    className="w-full flex items-center gap-3 p-4 text-left"
                    onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}
                  >
                    <StatusBadge status={order.status} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-bone">{order.playerNickname}</span>
                        <span className="text-sm text-dune-200/60">{order.productName}</span>
                        <span className="text-sm font-semibold text-dune-300">{formatCurrency(order.totalAmount)}</span>
                      </div>
                      <div className="text-xs text-dune-300/50 mt-0.5">{fmt(order.createdAt)} · #{order.id.slice(-8)}</div>
                    </div>
                    {expandedOrder === order.id ? <ChevronUp className="h-4 w-4 text-dune-300/50 shrink-0" /> : <ChevronDown className="h-4 w-4 text-dune-300/50 shrink-0" />}
                  </button>

                  {expandedOrder === order.id ? (
                    <div className="border-t border-dune-300/10 px-4 pb-4 pt-3 space-y-3">
                      <div className="grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
                        {[
                          ['Метод оплаты', order.paymentMethod],
                          ['Категория',   order.category],
                          ['Email',       order.email ?? '—'],
                          ['Промокод',    order.promoCode ?? '—'],
                          ['Базовая цена', formatCurrency(order.originalAmount)],
                          ['Скидка',      formatCurrency(order.discountAmount)],
                          ['ID заказа',   order.id.slice(-12)],
                        ].map(([label, val]) => (
                          <div key={label}>
                            <div className="text-xs text-dune-300/50">{label}</div>
                            <div className="text-dune-100 mt-0.5">{val}</div>
                          </div>
                        ))}
                      </div>

                      {order.status === 'PAID' && order.externalMeta ? (() => {
                        try {
                          const meta = JSON.parse(order.externalMeta) as { rconCommand?: string; rconError?: string };
                          return meta.rconError ? (
                            <div className="flex items-start gap-2 rounded-xl border border-amber-400/20 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                              <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                              RCON ошибка: {meta.rconError}
                              {meta.rconCommand ? <span className="ml-2 font-mono text-amber-300/70">{meta.rconCommand}</span> : null}
                            </div>
                          ) : null;
                        } catch { return null; }
                      })() : null}

                      {order.status !== 'PENDING' ? (
                        <div className="flex gap-2">
                          <button
                            onClick={async () => {
                              setRetryOrderId(order.id);
                              setTab('rcon');
                            }}
                            className="ghost-button text-xs gap-1 py-1.5 px-3"
                          >
                            <Send className="h-3 w-3" /> Переотправить выдачу
                          </button>
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* ─── PROMOS TAB ─── */}
      {tab === 'promos' ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="text-sm text-dune-200/60">{promos.length} промокодов</div>
            <div className="flex gap-2">
              <button onClick={loadPromos} className="ghost-button gap-2 text-sm">
                <RefreshCw className={`h-4 w-4 ${promosLoading ? 'animate-spin' : ''}`} />
                Обновить
              </button>
              <button onClick={() => setShowPromoForm(!showPromoForm)} className="sand-button gap-2 text-sm">
                <Plus className="h-4 w-4" /> Создать
              </button>
            </div>
          </div>

          {showPromoForm ? (
            <div className="panel bone-frame p-6 space-y-4">
              <div className="font-display text-xl uppercase tracking-[0.15em] text-bone">Новый промокод</div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs text-dune-300/60">Код *</label>
                  <input value={newPromo.code} onChange={e => setNewPromo({ ...newPromo, code: e.target.value.toUpperCase() })}
                    placeholder="SUMMER20" className="w-full rounded-xl border border-dune-300/15 bg-black/20 px-3 py-2 text-sm text-dune-50 outline-none focus:border-dune-200/35" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-dune-300/60">Описание</label>
                  <input value={newPromo.description} onChange={e => setNewPromo({ ...newPromo, description: e.target.value })}
                    placeholder="Летняя скидка" className="w-full rounded-xl border border-dune-300/15 bg-black/20 px-3 py-2 text-sm text-dune-50 outline-none focus:border-dune-200/35" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-dune-300/60">Тип скидки</label>
                  <select value={newPromo.discountType} onChange={e => setNewPromo({ ...newPromo, discountType: e.target.value as 'PERCENT' | 'FIXED' })}
                    className="w-full rounded-xl border border-dune-300/15 bg-dune-900 px-3 py-2 text-sm text-dune-50 outline-none">
                    <option value="PERCENT">Процент (%)</option>
                    <option value="FIXED">Фиксированная сумма (₽)</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-dune-300/60">Размер скидки</label>
                  <input type="number" value={newPromo.amount} onChange={e => setNewPromo({ ...newPromo, amount: Number(e.target.value) })}
                    className="w-full rounded-xl border border-dune-300/15 bg-black/20 px-3 py-2 text-sm text-dune-50 outline-none focus:border-dune-200/35" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-dune-300/60">Макс. использований (пусто = безлимит)</label>
                  <input type="number" value={newPromo.maxUses} onChange={e => setNewPromo({ ...newPromo, maxUses: e.target.value })}
                    placeholder="100" className="w-full rounded-xl border border-dune-300/15 bg-black/20 px-3 py-2 text-sm text-dune-50 outline-none focus:border-dune-200/35" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-dune-300/60">Действует до (пусто = бессрочно)</label>
                  <input type="datetime-local" value={newPromo.expiresAt} onChange={e => setNewPromo({ ...newPromo, expiresAt: e.target.value })}
                    className="w-full rounded-xl border border-dune-300/15 bg-dune-900 px-3 py-2 text-sm text-dune-50 outline-none focus:border-dune-200/35" />
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={createPromo} className="sand-button text-sm">Создать промокод</button>
                <button onClick={() => setShowPromoForm(false)} className="ghost-button text-sm">Отмена</button>
              </div>
            </div>
          ) : null}

          {promosLoading ? (
            <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-14 animate-pulse rounded-2xl border border-dune-300/10 bg-white/5" />)}</div>
          ) : (
            <div className="space-y-2">
              {promos.length === 0 ? (
                <div className="panel p-8 text-center text-dune-200/50">Промокодов нет</div>
              ) : promos.map(promo => (
                <div key={promo.id} className="panel border-dune-300/15 flex items-center gap-4 p-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="font-mono text-bone font-semibold">{promo.code}</span>
                      <span className={`text-xs rounded-full border px-2 py-0.5 ${promo.isActive ? 'border-emerald-400/20 bg-emerald-500/10 text-emerald-300' : 'border-red-400/20 bg-red-500/10 text-red-300'}`}>
                        {promo.isActive ? 'Активен' : 'Выключен'}
                      </span>
                      <span className="text-sm font-semibold text-dune-300">
                        {promo.discountType === 'PERCENT' ? `${promo.amount}%` : formatCurrency(promo.amount)}
                      </span>
                    </div>
                    <div className="text-xs text-dune-300/50 mt-0.5">
                      Использований: {promo.usedCount}{promo.maxUses ? ` / ${promo.maxUses}` : ''}
                      {promo.description ? ` · ${promo.description}` : ''}
                      {promo.expiresAt ? ` · до ${fmt(promo.expiresAt)}` : ''}
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button onClick={() => togglePromo(promo.id, promo.isActive)} className="ghost-button p-2">
                      {promo.isActive ? <ToggleRight className="h-4 w-4 text-emerald-400" /> : <ToggleLeft className="h-4 w-4 text-dune-400" />}
                    </button>
                    <button onClick={() => deletePromo(promo.id)} className="ghost-button p-2 hover:border-red-400/30 hover:text-red-300">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* ─── RCON TAB ─── */}
      {tab === 'rcon' ? (
        <div className="grid gap-6 md:grid-cols-2">

          {/* Manual command */}
          <div className="panel bone-frame p-6 space-y-4">
            <div className="font-display text-xl uppercase tracking-[0.15em] text-bone">Выполнить команду</div>
            <p className="text-sm text-dune-200/60">Отправить произвольную команду через RCON. Используй <code className="text-dune-300">{'{nickname}'}</code> для подстановки ника.</p>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs text-dune-300/60">Ник игрока</label>
                <input value={rconNick} onChange={e => setRconNick(e.target.value)}
                  placeholder="BoneWalker"
                  className="w-full rounded-xl border border-dune-300/15 bg-black/20 px-3 py-2 text-sm text-dune-50 outline-none focus:border-dune-200/35" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-dune-300/60">Команда</label>
                <input value={rconCmd} onChange={e => setRconCmd(e.target.value)}
                  placeholder="lp user {nickname} parent add vip"
                  className="w-full rounded-xl border border-dune-300/15 bg-black/20 px-3 py-2 text-sm font-mono text-dune-50 outline-none focus:border-dune-200/35" />
              </div>
              <button onClick={sendRcon} disabled={rconLoading} className="sand-button gap-2 text-sm">
                {rconLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                Отправить
              </button>
              {rconResult ? (
                <div className={`rounded-xl border px-3 py-2 font-mono text-sm ${rconResult.startsWith('✓') ? 'border-emerald-400/20 bg-emerald-500/10 text-emerald-200' : 'border-red-400/20 bg-red-500/10 text-red-200'}`}>
                  {rconResult}
                </div>
              ) : null}
            </div>
          </div>

          {/* Retry delivery */}
          <div className="panel bone-frame p-6 space-y-4">
            <div className="font-display text-xl uppercase tracking-[0.15em] text-bone">Переотправить выдачу</div>
            <p className="text-sm text-dune-200/60">Если RCON был недоступен во время оплаты — введи ID заказа для повторной отправки команды выдачи товара.</p>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs text-dune-300/60">ID заказа</label>
                <input value={retryOrderId} onChange={e => setRetryOrderId(e.target.value)}
                  placeholder="cm9abc...  (последние символы из URL или заказов)"
                  className="w-full rounded-xl border border-dune-300/15 bg-black/20 px-3 py-2 text-sm font-mono text-dune-50 outline-none focus:border-dune-200/35" />
              </div>
              <button onClick={retryDelivery} disabled={retryLoading} className="sand-button gap-2 text-sm">
                {retryLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                Отправить повторно
              </button>
              {retryResult ? (
                <div className={`rounded-xl border px-3 py-2 text-sm ${retryResult.startsWith('✓') ? 'border-emerald-400/20 bg-emerald-500/10 text-emerald-200' : retryResult.startsWith('⚠') ? 'border-amber-400/20 bg-amber-500/10 text-amber-200' : 'border-red-400/20 bg-red-500/10 text-red-200'}`}>
                  {retryResult}
                </div>
              ) : null}
            </div>

            <div className="rounded-xl border border-dune-300/10 bg-white/5 p-4 space-y-2">
              <div className="text-xs text-dune-300/50 uppercase tracking-wider">Частые команды выдачи</div>
              {[
                'lp user {nickname} parent addtemp vip 30d',
                'lp user {nickname} parent addtemp keeper 30d',
                'crate key give {nickname} prefix 1',
                'tokens add {nickname} 100',
              ].map(cmd => (
                <button key={cmd} onClick={() => setRconCmd(cmd)}
                  className="block w-full text-left rounded-lg px-3 py-1.5 font-mono text-xs text-dune-200/60 hover:bg-white/5 hover:text-dune-100 transition">
                  {cmd}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}

    </div>
  );
}
