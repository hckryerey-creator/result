import Link from 'next/link';
import { LifeBuoy, Mail, MessageCircleQuestion } from 'lucide-react';
import { SectionHeading } from '@/components/section-heading';

const supportDiscord = process.env.NEXT_PUBLIC_SUPPORT_DISCORD || 'https://discord.gg/example';
const supportTelegram = process.env.NEXT_PUBLIC_SUPPORT_TELEGRAM || 'https://t.me/example';

const faqs = [
  {
    question: 'Когда приходит покупка?',
    answer: 'После подтверждения оплаты заказ переводится в статус PAID, а команда выдачи отправляется на сервер через RCON.',
  },
  {
    question: 'Что делать, если не пришел товар?',
    answer: 'Напиши в поддержку и укажи ник, email и примерное время покупки. Администратор проверит историю заказов.',
  },
  {
    question: 'Можно ли использовать промокоды несколько раз?',
    answer: 'Это зависит от настроек промокода. Лимиты задаются в базе данных через Prisma.',
  },
];

export default function SupportPage() {
  return (
    <section className="container-shell py-10 md:py-14">
      <div className="space-y-10">
        <SectionHeading
          eyebrow="Поддержка"
          title="Связь с администрацией"
          description="Если покупка не пришла, нужна ручная проверка или есть вопрос по серверу — используй один из каналов ниже."
        />

        <div className="grid gap-6 md:grid-cols-3">
          <Link href={supportDiscord} className="panel bone-frame p-6 transition hover:-translate-y-1">
            <LifeBuoy className="h-6 w-6 text-bone" />
            <h3 className="mt-5 font-display text-2xl uppercase tracking-[0.12em] text-bone">Discord</h3>
            <p className="mt-3 text-sm leading-7 text-dune-100/72">Оперативная поддержка, тикеты и объявления сервера.</p>
          </Link>
          <Link href={supportTelegram} className="panel bone-frame p-6 transition hover:-translate-y-1">
            <MessageCircleQuestion className="h-6 w-6 text-bone" />
            <h3 className="mt-5 font-display text-2xl uppercase tracking-[0.12em] text-bone">Telegram</h3>
            <p className="mt-3 text-sm leading-7 text-dune-100/72">Быстрые вопросы, помощь по оплате и обратная связь по магазину.</p>
          </Link>
          <div className="panel bone-frame p-6">
            <Mail className="h-6 w-6 text-bone" />
            <h3 className="mt-5 font-display text-2xl uppercase tracking-[0.12em] text-bone">Email</h3>
            <p className="mt-3 text-sm leading-7 text-dune-100/72">support@zerraland.net — для чеков, разбирательств и юридических вопросов.</p>
          </div>
        </div>

        <div className="panel bone-frame p-8">
          <div className="space-y-5">
            {faqs.map((faq) => (
              <div key={faq.question} className="rounded-2xl border border-dune-300/10 bg-white/5 p-5">
                <div className="font-medium text-bone">{faq.question}</div>
                <p className="mt-2 text-sm leading-7 text-dune-100/72">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
