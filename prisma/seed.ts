import { PrismaClient, DiscountType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const promos = [
    {
      code: 'WELCOME10',
      description: 'Welcome discount 10%',
      discountType: DiscountType.PERCENT,
      amount: 10,
    },
    {
      code: 'SAND50',
      description: 'Fixed 50 rub off',
      discountType: DiscountType.FIXED,
      amount: 50,
    },
  ];

  for (const promo of promos) {
    await prisma.promoCode.upsert({
      where: { code: promo.code },
      update: promo,
      create: promo,
    });
  }

  const existing = await prisma.purchaseHistory.count();

  if (existing === 0) {
    const demoHistory = [
      { playerNickname: 'SaharaFox', productSlug: 'keeper', productName: 'Привилегия - Хранитель', category: 'Привилегии', amount: 499 },
      { playerNickname: 'DustRider', productSlug: 'prefix-case', productName: 'Кейс с Префиксами', category: 'Предметы', amount: 149 },
      { playerNickname: 'BoneWalker', productSlug: 'rename', productName: 'Команда /RENAME', category: 'Прочее', amount: 99 },
      { playerNickname: 'OasisKid', productSlug: 'traveler', productName: 'Привилегия - Путник', category: 'Привилегии', amount: 299 },
    ];

    for (let index = 0; index < demoHistory.length; index += 1) {
      const item = demoHistory[index];
      await prisma.purchaseHistory.create({
        data: {
          ...item,
          createdAt: new Date(Date.now() - (index + 1) * 1000 * 60 * 2),
        },
      });
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
