export interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  category?: string;
}

export interface Sale {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  totalPrice: number;
  date: string;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: 'Rent' | 'Supplies' | 'Utilities' | 'Salary' | 'Others';
  date: string;
}

export interface BusinessData {
  products: Product[];
  sales: Sale[];
  expenses: Expense[];
}