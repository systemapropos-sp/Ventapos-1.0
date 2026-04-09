export interface User {
  id: string;
  name: string;
  email: string;
  pin: string;
  role: 'owner' | 'manager' | 'cashier' | 'staff';
  avatar?: string;
  language: 'es' | 'en';
  storeName?: string;
  createdAt: string;
}

export type SalaryType = 'hourly' | 'daily' | 'biweekly' | 'monthly';

export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'owner' | 'manager' | 'cashier' | 'staff';
  pin: string;
  salaryType: SalaryType;
  salaryAmount: number;
  hourlyRate: number;
  dailyRate: number;
  biweeklyRate: number;
  commissionRate: number;
  isActive: boolean;
  avatar?: string;
  address?: string;
  emergencyContact?: string;
  startDate: string;
  createdAt: string;
  loanBalance?: number;
}

export interface EmployeeLoan {
  id: string;
  employeeId: string;
  employeeName: string;
  amount: number;
  remainingBalance: number;
  date: string;
  reason?: string;
  status: 'active' | 'paid';
  payments: LoanPayment[];
  createdAt: string;
}

export interface LoanPayment {
  id: string;
  loanId: string;
  amount: number;
  date: string;
  notes?: string;
}

export interface Payroll {
  id: string;
  employeeId: string;
  employeeName: string;
  period: string;
  salaryAmount: number;
  commissionAmount: number;
  deductions: number;
  loanDeduction: number;
  totalAmount: number;
  status: 'pending' | 'paid';
  paidDate?: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  color: string;
  productCount: number;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  cost: number;
  stock: number;
  minStock: number;
  category: string;
  categoryId: string;
  barcode: string;
  image?: string;
  supplierId?: string;
  supplierName?: string;
  isActive: boolean;
  isFavorite: boolean;
  createdAt: string;
}

export interface Vendor {
  id: string;
  name: string;
  contact: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  taxId: string;
  paymentTerms: string;
  products: string[];
  isActive: boolean;
  createdAt: string;
  avatar?: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  language: string;
  orders: number;
  totalSpent: number;
  debt: number;
  creditLimit: number;
  lastOrder: string | null;
  createdAt: string;
  notes?: string;
  avatar?: string;
}

export interface CreditPayment {
  id: string;
  customerId: string;
  customerName: string;
  orderId: string;
  amount: number;
  date: string;
  method: 'cash' | 'card' | 'transfer';
  notes?: string;
  employeeId: string;
  employeeName: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  status: 'pending' | 'processing' | 'completed' | 'cancelled';
  paymentMethod: 'cash' | 'card' | 'transfer' | 'credit';
  isCredit: boolean;
  creditStatus: 'pending' | 'partial' | 'paid' | 'overdue';
  amountPaid: number;
  amountDue: number;
  dueDate: string | null;
  employeeId: string;
  employeeName: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PurchaseOrderItem {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface PurchaseOrder {
  id: string;
  vendorId: string;
  vendorName: string;
  items: PurchaseOrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  status: 'draft' | 'sent' | 'received' | 'cancelled';
  expectedDate: string;
  receivedDate?: string;
  notes?: string;
  attachments?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface StoreSettings {
  name: string;
  address: string;
  phone: string;
  email: string;
  taxId: string;
  currency: string;
  taxRate: number;
  receiptFooter: string;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: 'rent' | 'utilities' | 'salary' | 'supplies' | 'marketing' | 'maintenance' | 'other';
  categoryName: string;
  date: string;
  vendor?: string;
  receiptNumber?: string;
  notes?: string;
  employeeId: string;
  employeeName: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  type: 'income' | 'expense' | 'refund' | 'transfer';
  description: string;
  amount: number;
  relatedId?: string;
  relatedType?: 'order' | 'expense' | 'customer_payment';
  paymentMethod?: 'cash' | 'card' | 'transfer' | 'credit';
  date: string;
  employeeId: string;
  employeeName: string;
  notes?: string;
  createdAt: string;
}

export type ViewType = 
  | 'dashboard' 
  | 'pos' 
  | 'products' 
  | 'orders' 
  | 'customers' 
  | 'employees'
  | 'categories'
  | 'vendors'
  | 'purchase-orders'
  | 'expenses'
  | 'transactions'
  | 'reports'
  | 'settings';
