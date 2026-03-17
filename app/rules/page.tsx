import { Scale, ShieldAlert, Sparkles } from 'lucide-react';
import { SectionHeading } from '@/components/section-heading';

const ruleCards = [
  {
    icon: Scale,
    title: 'Честная игра',
    description: 'Запрещены читы, дюпы, макросы с преимуществом и любые способы нечестного усиления аккаунта.',
  },
  {
    icon: ShieldAlert,
    title: 'Поведение в чате',
    description: 'Оскорбления, травля, политические провокации и спам — под санкциями. Уважай других игроков.',
  },
  {
    icon: Sparkles,
    title: 'Донат и возвраты',
    description: 'Покупки выдаются автоматически после оплаты. Возвраты возможны только по решению администрации.',
  },
];

export default function RulesPage() {
  return (
    <section className="container-shell py-10 md:py-14">
      <div className="space-y-10">
        <SectionHeading
          eyebrow="Устав сервера"
          title="Правила сервера"
          description="Краткий свод правил для комфортной и честной игры в суровом мире ZerraLand."
        />

        <div className="grid gap-6 md:grid-cols-3">
          {ruleCards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className="panel bone-frame p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-dune-300/15 bg-white/5 text-bone">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-2xl uppercase tracking-[0.12em] text-bone">{card.title}</h3>
                <p className="mt-3 text-sm leading-7 text-dune-100/72">{card.description}</p>
              </div>
            );
          })}
        </div>

        <div className="panel bone-frame p-8">
          <ol className="space-y-4 text-sm leading-7 text-dune-50/78 md:text-base">
            <li>1. Администрация оставляет за собой право пересмотреть наказание в особых ситуациях.</li>
            <li>2. Донат не освобождает от соблюдения правил и может быть ограничен при злоупотреблениях.</li>
            <li>3. Возврат средств за уже выданные цифровые товары возможен только после ручной проверки.</li>
            <li>4. Покупая услугу «Разбан», ты подтверждаешь, что нарушение не было критическим.</li>
          </ol>
        </div>
      </div>
    </section>
  );
}
