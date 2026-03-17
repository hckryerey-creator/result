export type ProductCategory = 'Привилегии' | 'Предметы' | 'Прочее';

export type Product = {
  slug: string;
  icon: string;
  title: string;
  shortDescription: string;
  description: string;
  category: ProductCategory;
  price: number;
  popular?: boolean;
  duration?: string;
  commandTemplate: string;
  features: string[];
};

export const products: Product[] = [
  {
    slug: 'pikmi',
    icon: '🦂',
    title: 'Пикми',
    shortDescription: 'Стартовая привилегия для первых странников.',
    description: 'Базовая привилегия для комфортного выживания в суровой пустыне ZerraLand.',
    category: 'Привилегии',
    price: 149,
    popular: true,
    duration: '30 дней',
    commandTemplate: 'lp user {nickname} parent addtemp pikmi 30d',
    features: ['Набор цветных сообщений', '2 дома /home', 'Кит странника каждые 24 часа'],
  },
  {
    slug: 'keeper',
    icon: '🦴',
    title: 'Хранитель',
    shortDescription: 'Надежный страж древних руин и караванов.',
    description: 'Сбалансированная привилегия для активной игры, ивентов и торговли.',
    category: 'Привилегии',
    price: 499,
    popular: true,
    duration: '30 дней',
    commandTemplate: 'lp user {nickname} parent addtemp keeper 30d',
    features: ['5 домов /home', 'Расширенный набор /kit', 'Цветной префикс в табе'],
  },
  {
    slug: 'heir',
    icon: '👑',
    title: 'Наследник',
    shortDescription: 'Привилегия для тех, кто претендует на трон пустыни.',
    description: 'Премиальный статус с расширенным набором команд и бонусов.',
    category: 'Привилегии',
    price: 899,
    popular: true,
    duration: '30 дней',
    commandTemplate: 'lp user {nickname} parent addtemp heir 30d',
    features: ['10 домов /home', 'Приоритетный доступ на сервер', 'Эксклюзивный кит правителя'],
  },
  {
    slug: 'traveler',
    icon: '🐪',
    title: 'Путник',
    shortDescription: 'Легкая привилегия для караванов и дальних походов.',
    description: 'Хороший вариант для новичков и игроков, которым важен стиль и удобство.',
    category: 'Привилегии',
    price: 299,
    popular: true,
    duration: '30 дней',
    commandTemplate: 'lp user {nickname} parent addtemp traveler 30d',
    features: ['3 дома /home', 'Бонус к опыту', 'Песчаный косметический след'],
  },
  {
    slug: 'vip',
    icon: '⭐',
    title: 'VIP',
    shortDescription: 'Классический статус с полезными привилегиями.',
    description: 'Надежный набор преимуществ для активного выживания.',
    category: 'Привилегии',
    price: 199,
    duration: '30 дней',
    commandTemplate: 'lp user {nickname} parent addtemp vip 30d',
    features: ['3 дома /home', 'Доступ к /hat', 'Мини-набор косметики'],
  },
  {
    slug: 'premium',
    icon: '🔥',
    title: 'Premium',
    shortDescription: 'Продвинутый пакет с расширенным доступом.',
    description: 'Отличный выбор для постоянных игроков и строителей.',
    category: 'Привилегии',
    price: 449,
    duration: '30 дней',
    commandTemplate: 'lp user {nickname} parent addtemp premium 30d',
    features: ['5 домов /home', 'Расширенный /kit', 'Повышенный лимит аукциона'],
  },
  {
    slug: 'lite',
    icon: '🌵',
    title: 'Lite',
    shortDescription: 'Доступный пакет для комфортного старта.',
    description: 'Легкая привилегия без перегруза лишними командами.',
    category: 'Привилегии',
    price: 99,
    duration: '14 дней',
    commandTemplate: 'lp user {nickname} parent addtemp lite 14d',
    features: ['1 дом /home', 'Бонусный стартовый набор', 'Небольшой XP-буст'],
  },
  {
    slug: 'prefix-case',
    icon: '🎁',
    title: 'Кейс с Префиксами',
    shortDescription: 'Собери редкие титулы и выделись в чате.',
    description: 'Случайный кейс с уникальными пустынными и костяными префиксами.',
    category: 'Предметы',
    price: 149,
    commandTemplate: 'crate key give {nickname} prefix 1',
    features: ['1 кейс', 'Редкие визуальные титулы', 'Шанс на легендарный префикс'],
  },
  {
    slug: 'suffix-case',
    icon: '📦',
    title: 'Кейс с Суффиксами',
    shortDescription: 'Коллекция атмосферных суффиксов для профиля.',
    description: 'Случайный набор суффиксов в стиле руин, костей и песчаных бурь.',
    category: 'Предметы',
    price: 149,
    commandTemplate: 'crate key give {nickname} suffix 1',
    features: ['1 кейс', 'Косметические суффиксы', 'Можно комбинировать с префиксами'],
  },
  {
    slug: 'tokens-100',
    icon: '🪙',
    title: 'Токены x100',
    shortDescription: 'Валюта для магазина сервера и редких предметов.',
    description: 'Пакет из 100 токенов для внутриигрового магазина и улучшений.',
    category: 'Предметы',
    price: 129,
    commandTemplate: 'tokens add {nickname} 100',
    features: ['100 токенов', 'Мгновенная выдача', 'Можно копить на кейсы и косметику'],
  },
  {
    slug: 'unban',
    icon: '🔓',
    title: 'Разбан',
    shortDescription: 'Подача разбана через автоматическую покупку.',
    description: 'Снимает текущую блокировку после проверки и подтверждения оплаты.',
    category: 'Прочее',
    price: 799,
    commandTemplate: 'unban {nickname}',
    features: ['Разовая услуга', 'Требуется отсутствие критических нарушений', 'Проверка командой модерации'],
  },
  {
    slug: 'nick-change',
    icon: '✍️',
    title: 'Смена ника',
    shortDescription: 'Безопасная смена ника через админ-команду.',
    description: 'Сервис для изменения никнейма игрока после оплаты и модерации.',
    category: 'Прочее',
    price: 249,
    commandTemplate: 'voucher give {nickname} nickchange 1',
    features: ['Разовая услуга', 'Поддержка при переносе данных', 'Подтверждение через администрацию'],
  },
  {
    slug: 'rename',
    icon: '🏷️',
    title: '/RENAME',
    shortDescription: 'Позволяет переименовать предмет в игре.',
    description: 'Открывает одноразовое право на использование команды /rename.',
    category: 'Прочее',
    price: 99,
    commandTemplate: 'voucher give {nickname} rename 1',
    features: ['1 ваучер', 'Мгновенная выдача', 'Подходит для редких предметов'],
  },
];

export const shopCategories: ProductCategory[] = ['Привилегии', 'Предметы', 'Прочее'];

export const productMap = new Map(products.map((product) => [product.slug, product]));

export const popularProducts = products.filter((product) => product.popular).slice(0, 4);
