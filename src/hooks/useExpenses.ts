import { useState, useCallback, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { Expense } from '@/types';

const EXPENSES_STORAGE_KEY = 'ventapro_expenses';

const defaultExpenses: Expense[] = [
  {
    id: '1',
    description: 'Alquiler local comercial',
    amount: 15000,
    category: 'rent',
    categoryName: 'Alquiler',
    date: new Date().toISOString(),
    vendor: 'Inmobiliaria Central',
    notes: 'Pago mensual',
    employeeId: 'system',
    employeeName: 'Sistema',
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    description: 'Servicios eléctricos',
    amount: 2500,
    category: 'utilities',
    categoryName: 'Servicios',
    date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    vendor: 'CFE',
    notes: 'Consumo mensual',
    employeeId: 'system',
    employeeName: 'Sistema',
    createdAt: new Date().toISOString(),
  },
];

const categoryNames: Record<string, string> = {
  rent: 'Alquiler',
  utilities: 'Servicios',
  salary: 'Salarios',
  supplies: 'Suministros',
  marketing: 'Marketing',
  maintenance: 'Mantenimiento',
  other: 'Otros',
};

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(EXPENSES_STORAGE_KEY);
      return stored ? JSON.parse(stored) : defaultExpenses;
    }
    return defaultExpenses;
  });

  useEffect(() => {
    localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(expenses));
  }, [expenses]);

  const addExpense = useCallback((expenseData: Omit<Expense, 'id' | 'createdAt' | 'categoryName'>) => {
    const newExpense: Expense = {
      ...expenseData,
      id: uuidv4(),
      categoryName: categoryNames[expenseData.category] || 'Otros',
      createdAt: new Date().toISOString(),
    };
    setExpenses((prev) => [newExpense, ...prev]);
    return newExpense;
  }, []);

  const updateExpense = useCallback((id: string, updates: Partial<Expense>) => {
    setExpenses((prev) =>
      prev.map((expense) =>
        expense.id === id
          ? {
              ...expense,
              ...updates,
              categoryName: updates.category ? categoryNames[updates.category] : expense.categoryName,
            }
          : expense
      )
    );
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((expense) => expense.id !== id));
  }, []);

  const getExpensesByDateRange = useCallback((startDate: string, endDate: string) => {
    return expenses.filter(
      (expense) => expense.date >= startDate && expense.date <= endDate
    );
  }, [expenses]);

  const getExpensesByCategory = useCallback((category: string) => {
    return expenses.filter((expense) => expense.category === category);
  }, [expenses]);

  const getTotalExpenses = useCallback((startDate?: string, endDate?: string) => {
    let filtered = expenses;
    if (startDate && endDate) {
      filtered = expenses.filter(
        (expense) => expense.date >= startDate && expense.date <= endDate
      );
    }
    return filtered.reduce((sum, expense) => sum + expense.amount, 0);
  }, [expenses]);

  const getExpensesByCategorySummary = useCallback(() => {
    const summary: Record<string, { category: string; categoryName: string; total: number; count: number }> = {};
    
    expenses.forEach((expense) => {
      if (!summary[expense.category]) {
        summary[expense.category] = {
          category: expense.category,
          categoryName: expense.categoryName,
          total: 0,
          count: 0,
        };
      }
      summary[expense.category].total += expense.amount;
      summary[expense.category].count += 1;
    });
    
    return Object.values(summary).sort((a, b) => b.total - a.total);
  }, [expenses]);

  return {
    expenses,
    addExpense,
    updateExpense,
    deleteExpense,
    getExpensesByDateRange,
    getExpensesByCategory,
    getTotalExpenses,
    getExpensesByCategorySummary,
  };
}
