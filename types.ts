export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
}

export enum Category {
  FOOD = 'Alimentação',
  TRANSPORT = 'Transporte',
  HOUSING = 'Moradia',
  SALARY = 'Salário',
  ENTERTAINMENT = 'Lazer',
  HEALTH = 'Saúde',
  EDUCATION = 'Educação',
  INVESTMENT = 'Investimento',
  FREELANCE = 'Freelance',
  OTHER = 'Outros',
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  date: string; // ISO String YYYY-MM-DD
  type: TransactionType;
  category: Category;
  paid: boolean;
}

export interface Budget {
  category: Category;
  limit: number;
}

export interface DashboardMetrics {
  totalIncome: number;
  totalExpense: number;
  balance: number;
}