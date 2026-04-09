import { useState, useCallback, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { Transaction } from '@/types';

const TRANSACTIONS_STORAGE_KEY = 'ventapro_transactions';

const defaultTransactions: Transaction[] = [
  {
    id: '1',
    type: 'income',
    description: 'Venta #ORD-001',
    amount: 1250,
    relatedId: 'ORD-001',
    relatedType: 'order',
    paymentMethod: 'cash',
    date: new Date().toISOString(),
    employeeId: 'system',
    employeeName: 'Sistema',
    notes: 'Venta al contado',
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    type: 'income',
    description: 'Pago de crédito - Cliente Juan Pérez',
    amount: 500,
    relatedType: 'customer_payment',
    paymentMethod: 'card',
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    employeeId: 'system',
    employeeName: 'Sistema',
    notes: 'Abono a deuda',
    createdAt: new Date().toISOString(),
  },
];

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(TRANSACTIONS_STORAGE_KEY);
      return stored ? JSON.parse(stored) : defaultTransactions;
    }
    return defaultTransactions;
  });

  useEffect(() => {
    localStorage.setItem(TRANSACTIONS_STORAGE_KEY, JSON.stringify(transactions));
  }, [transactions]);

  const addTransaction = useCallback((transactionData: Omit<Transaction, 'id' | 'createdAt'>) => {
    const newTransaction: Transaction = {
      ...transactionData,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
    };
    setTransactions((prev) => [newTransaction, ...prev]);
    return newTransaction;
  }, []);

  const addIncomeFromOrder = useCallback((
    orderId: string,
    amount: number,
    paymentMethod: 'cash' | 'card' | 'transfer' | 'credit',
    employeeId: string,
    employeeName: string,
    notes?: string
  ) => {
    return addTransaction({
      type: 'income',
      description: `Venta #${orderId}`,
      amount,
      relatedId: orderId,
      relatedType: 'order',
      paymentMethod,
      date: new Date().toISOString(),
      employeeId,
      employeeName,
      notes: notes || 'Venta completada',
    });
  }, [addTransaction]);

  const addExpenseTransaction = useCallback((
    expenseId: string,
    description: string,
    amount: number,
    employeeId: string,
    employeeName: string,
    notes?: string
  ) => {
    return addTransaction({
      type: 'expense',
      description,
      amount,
      relatedId: expenseId,
      relatedType: 'expense',
      date: new Date().toISOString(),
      employeeId,
      employeeName,
      notes: notes || 'Gasto registrado',
    });
  }, [addTransaction]);

  const addCustomerPayment = useCallback((
    customerName: string,
    amount: number,
    paymentMethod: 'cash' | 'card' | 'transfer' | 'credit',
    employeeId: string,
    employeeName: string,
    notes?: string
  ) => {
    return addTransaction({
      type: 'income',
      description: `Pago de crédito - ${customerName}`,
      amount,
      relatedType: 'customer_payment',
      paymentMethod,
      date: new Date().toISOString(),
      employeeId,
      employeeName,
      notes: notes || 'Pago de deuda',
    });
  }, [addTransaction]);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions((prev) => prev.filter((transaction) => transaction.id !== id));
  }, []);

  const getTransactionsByDateRange = useCallback((startDate: string, endDate: string) => {
    return transactions.filter(
      (transaction) => transaction.date >= startDate && transaction.date <= endDate
    );
  }, [transactions]);

  const getTransactionsByType = useCallback((type: Transaction['type']) => {
    return transactions.filter((transaction) => transaction.type === type);
  }, [transactions]);

  const getBalance = useCallback((startDate?: string, endDate?: string) => {
    let filtered = transactions;
    if (startDate && endDate) {
      filtered = transactions.filter(
        (transaction) => transaction.date >= startDate && transaction.date <= endDate
      );
    }
    
    const income = filtered
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expenses = filtered
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    return {
      income,
      expenses,
      balance: income - expenses,
    };
  }, [transactions]);

  const getDailySummary = useCallback((date: string) => {
    const dayTransactions = transactions.filter((t) => t.date.startsWith(date));
    
    const income = dayTransactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expenses = dayTransactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    return {
      date,
      income,
      expenses,
      balance: income - expenses,
      transactionCount: dayTransactions.length,
    };
  }, [transactions]);

  return {
    transactions,
    addTransaction,
    addIncomeFromOrder,
    addExpenseTransaction,
    addCustomerPayment,
    deleteTransaction,
    getTransactionsByDateRange,
    getTransactionsByType,
    getBalance,
    getDailySummary,
  };
}
