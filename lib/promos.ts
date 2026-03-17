import { DiscountType, PromoCode } from '@prisma/client';

export type PromoCalculation = {
  isValid: boolean;
  discountAmount: number;
  finalAmount: number;
  message: string;
  normalizedCode?: string;
};

export function calculatePromoDiscount(promo: PromoCode | null, amount: number): PromoCalculation {
  if (!promo) {
    return {
      isValid: false,
      discountAmount: 0,
      finalAmount: amount,
      message: 'Промокод не найден.',
    };
  }

  if (!promo.isActive) {
    return {
      isValid: false,
      discountAmount: 0,
      finalAmount: amount,
      message: 'Промокод выключен.',
    };
  }

  if (promo.expiresAt && promo.expiresAt.getTime() < Date.now()) {
    return {
      isValid: false,
      discountAmount: 0,
      finalAmount: amount,
      message: 'Срок действия промокода истек.',
    };
  }

  if (promo.maxUses && promo.usedCount >= promo.maxUses) {
    return {
      isValid: false,
      discountAmount: 0,
      finalAmount: amount,
      message: 'Лимит применений промокода исчерпан.',
    };
  }

  const discountAmount =
    promo.discountType === DiscountType.PERCENT
      ? Math.floor((amount * promo.amount) / 100)
      : promo.amount;

  const finalAmount = Math.max(0, amount - discountAmount);

  return {
    isValid: true,
    discountAmount,
    finalAmount,
    normalizedCode: promo.code,
    message:
      promo.discountType === DiscountType.PERCENT
        ? `Скидка ${promo.amount}% применена.`
        : `Скидка ${promo.amount} ₽ применена.`,
  };
}
