import { useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useLocalStorage } from './useLocalStorage';
import type { Customer, CreditPayment } from '@/types';

const SAMPLE_CUSTOMERS: Customer[] = [
  {
    id: '1',
    name: 'Juan Pérez García',
    email: 'juan.perez@email.com',
    phone: '555-1001',
    address: 'Calle Principal 123',
    city: 'Ciudad de México',
    state: 'CDMX',
    zipCode: '01000',
    country: 'México',
    language: 'es',
    orders: 5,
    totalSpent: 2500,
    debt: 450,
    creditLimit: 2000,
    lastOrder: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    notes: 'Cliente frecuente',
  },
  {
    id: '2',
    name: 'María González López',
    email: 'maria.gonzalez@email.com',
    phone: '555-1002',
    address: 'Av. Reforma 456',
    city: 'Ciudad de México',
    state: 'CDMX',
    zipCode: '06600',
    country: 'México',
    language: 'es',
    orders: 3,
    totalSpent: 1200,
    debt: 0,
    creditLimit: 1500,
    lastOrder: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    name: 'Carlos Rodríguez Martínez',
    email: 'carlos.rodriguez@email.com',
    phone: '555-1003',
    address: 'Calle Hidalgo 789',
    city: 'Guadalajara',
    state: 'Jalisco',
    zipCode: '44100',
    country: 'México',
    language: 'es',
    orders: 8,
    totalSpent: 5600,
    debt: 1200,
    creditLimit: 3000,
    lastOrder: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    notes: 'Paga puntual',
  },
  {
    id: '4',
    name: 'Ana López Hernández',
    email: 'ana.lopez@email.com',
    phone: '555-1004',
    address: 'Blvd. Insurgentes 321',
    city: 'Monterrey',
    state: 'Nuevo León',
    zipCode: '64000',
    country: 'México',
    language: 'es',
    orders: 2,
    totalSpent: 800,
    debt: 0,
    creditLimit: 1000,
    lastOrder: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  },
];

export function useCustomers() {
  const [customers, setCustomers] = useLocalStorage<Customer[]>('ventapro_customers', SAMPLE_CUSTOMERS);
  const [creditPayments, setCreditPayments] = useLocalStorage<CreditPayment[]>('ventapro_credit_payments', []);

  const addCustomer = useCallback((customerData: Omit<Customer, 'id' | 'orders' | 'totalSpent' | 'debt' | 'lastOrder' | 'createdAt'>) => {
    const newCustomer: Customer = {
      ...customerData,
      id: uuidv4(),
      orders: 0,
      totalSpent: 0,
      debt: 0,
      lastOrder: null,
      createdAt: new Date().toISOString(),
    };
    setCustomers(prev => [...prev, newCustomer]);
    return newCustomer;
  }, [setCustomers]);

  const updateCustomer = useCallback((id: string, updates: Partial<Customer>) => {
    setCustomers(prev => prev.map(c => 
      c.id === id ? { ...c, ...updates } : c
    ));
  }, [setCustomers]);

  const deleteCustomer = useCallback((id: string) => {
    setCustomers(prev => prev.filter(c => c.id !== id));
  }, [setCustomers]);

  const getCustomerById = useCallback((id: string) => {
    return customers.find(c => c.id === id);
  }, [customers]);

  const searchCustomers = useCallback((query: string) => {
    const lowerQuery = query.toLowerCase();
    return customers.filter(c => 
      c.name.toLowerCase().includes(lowerQuery) ||
      c.email.toLowerCase().includes(lowerQuery) ||
      c.phone.includes(lowerQuery)
    );
  }, [customers]);

  const updateCustomerStats = useCallback((customerId: string, orderTotal: number) => {
    setCustomers(prev => prev.map(c => 
      c.id === customerId 
        ? { 
            ...c, 
            orders: c.orders + 1, 
            totalSpent: c.totalSpent + orderTotal,
            lastOrder: new Date().toISOString(),
          }
        : c
    ));
  }, [setCustomers]);

  // Credit and debt management
  const addCreditPayment = useCallback((payment: Omit<CreditPayment, 'id'>) => {
    const newPayment: CreditPayment = {
      ...payment,
      id: uuidv4(),
    };
    setCreditPayments(prev => [...prev, newPayment]);
    
    // Update customer debt
    setCustomers(prev => prev.map(c => 
      c.id === payment.customerId 
        ? { ...c, debt: Math.max(0, c.debt - payment.amount) }
        : c
    ));
    
    return newPayment;
  }, [setCreditPayments, setCustomers]);

  const getCustomerPayments = useCallback((customerId: string) => {
    return creditPayments.filter(p => p.customerId === customerId);
  }, [creditPayments]);

  const getCustomersWithDebt = useCallback(() => {
    return customers.filter(c => c.debt > 0).sort((a, b) => b.debt - a.debt);
  }, [customers]);

  const getTotalDebt = useCallback(() => {
    return customers.reduce((total, c) => total + c.debt, 0);
  }, [customers]);

  const addDebt = useCallback((customerId: string, amount: number) => {
    setCustomers(prev => prev.map(c => 
      c.id === customerId 
        ? { ...c, debt: c.debt + amount }
        : c
    ));
  }, [setCustomers]);

  return {
    customers,
    creditPayments,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    getCustomerById,
    searchCustomers,
    updateCustomerStats,
    addCreditPayment,
    getCustomerPayments,
    getCustomersWithDebt,
    getTotalDebt,
    addDebt,
  };
}
