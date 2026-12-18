export const INCOME_CATEGORIES = ["Gaji", "Freelance", "Investasi", "Lainnya"] as const;

export const EXPENSE_CATEGORIES = [
  "Makanan",
  "Transport",
  "Hiburan",
  "Belanja",
  "Tagihan",
  "Kesehatan",
  "Pendidikan",
  "Lainnya",
] as const;

export const ALL_CATEGORIES = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES] as const;

export type IncomeCategory = (typeof INCOME_CATEGORIES)[number];
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];
export type Category = (typeof ALL_CATEGORIES)[number];

export function isIncomeCategory(category: string): category is IncomeCategory {
  return INCOME_CATEGORIES.includes(category as IncomeCategory);
}

export function isExpenseCategory(category: string): category is ExpenseCategory {
  return EXPENSE_CATEGORIES.includes(category as ExpenseCategory);
}
