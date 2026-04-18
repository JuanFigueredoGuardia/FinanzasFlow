export interface UserProfile {
  uid: string;
  displayName: string | null;
  photoURL: string | null;
  email: string | null;
  createdAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  name: string;
  amount: number;
  category: string;
  date: string;
  type: 'income' | 'expense';
  isRecurring: boolean;
  createdAt: string;
}

// Keep Expense for backward compatibility if needed, or alias it
export type Expense = Transaction;

export interface Subscription {
  id: string;
  userId: string;
  name: string;
  amount: number;
  currency: string;
  category: string;
  billingCycle: 'monthly' | 'annual';
  nextPaymentDate: string;
  planName: string;
  createdAt: string;
}

export type Category = 
  | 'Comida' 
  | 'Transporte' 
  | 'Compras' 
  | 'Entretenimiento' 
  | 'Salud & Gym' 
  | 'Software' 
  | 'Servicios' 
  | 'Recargas' 
  | 'Vivienda' 
  | 'Sueldo' 
  | 'Inversión' 
  | 'Otros';

export interface AIExpenseExtraction {
  name: string;
  amount: number;
  category: Category;
  type: 'income' | 'expense';
  isRecurring: boolean;
}
