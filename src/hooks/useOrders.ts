import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import type { Order } from '@/types';
import { format, addDays } from 'date-fns';

const SAMPLE_ORDERS: Order[] = [
  {
    id: 'ORD-001',
    customerId: '1',
    customerName: 'Juan Pérez García',
    items: [
      { productId: '1', name: 'Laptop HP 15"', price: 12500, quantity: 1, subtotal: 12500 },
    ],
    subtotal: 12500,
    tax: 2000,
    discount: 0,
    total: 14500,
    status: 'completed',
    paymentMethod: 'card',
    isCredit: false,
    creditStatus: 'paid',
    amountPaid: 14500,
    amountDue: 0,
    dueDate: null,
    employeeId: '1',
    employeeName: 'Administrador',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'ORD-002',
    customerId: '3',
    customerName: 'Carlos Rodríguez Martínez',
    items: [
      { productId: '2', name: 'Mouse Inalámbrico Logitech', price: 350, quantity: 2, subtotal: 700 },
      { productId: '3', name: 'Camiseta Básica', price: 199, quantity: 3, subtotal: 597 },
    ],
    subtotal: 1297,
    tax: 207.52,
    discount: 0,
    total: 1504.52,
    status: 'completed',
    paymentMethod: 'credit',
    isCredit: true,
    creditStatus: 'partial',
    amountPaid: 300,
    amountDue: 1204.52,
    dueDate: addDays(new Date(), 30).toISOString(),
    employeeId: '1',
    employeeName: 'Administrador',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export function useOrders() {
  const [orders, setOrders] = useLocalStorage<Order[]>('ventapro_orders', SAMPLE_ORDERS);

  const createOrder = useCallback((orderData: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newOrder: Order = {
      ...orderData,
      id: `ORD-${String(orders.length + 1).padStart(3, '0')}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setOrders(prev => [newOrder, ...prev]);
    return newOrder;
  }, [orders.length, setOrders]);

  const updateOrderStatus = useCallback((orderId: string, status: Order['status']) => {
    setOrders(prev => prev.map(o => 
      o.id === orderId ? { ...o, status, updatedAt: new Date().toISOString() } : o
    ));
  }, [setOrders]);

  const updateCreditPayment = useCallback((orderId: string, amount: number) => {
    setOrders(prev => prev.map(o => {
      if (o.id !== orderId) return o;
      
      const newAmountPaid = o.amountPaid + amount;
      const newAmountDue = Math.max(0, o.amountDue - amount);
      const creditStatus: Order['creditStatus'] = 
        newAmountDue === 0 ? 'paid' : 
        newAmountPaid > 0 ? 'partial' : 'pending';
      
      return { 
        ...o, 
        amountPaid: newAmountPaid,
        amountDue: newAmountDue,
        creditStatus,
        updatedAt: new Date().toISOString(),
      };
    }));
  }, [setOrders]);

  const deleteOrder = useCallback((orderId: string) => {
    setOrders(prev => prev.filter(o => o.id !== orderId));
  }, [setOrders]);

  const getOrderById = useCallback((orderId: string) => {
    return orders.find(o => o.id === orderId);
  }, [orders]);

  const getTodaySales = useCallback(() => {
    const today = format(new Date(), 'yyyy-MM-dd');
    return orders.filter(o => 
      o.createdAt.startsWith(today) && o.status === 'completed'
    );
  }, [orders]);

  const getTotalSales = useCallback(() => {
    return orders
      .filter(o => o.status === 'completed')
      .reduce((total, o) => total + o.total, 0);
  }, [orders]);

  const getOrdersByStatus = useCallback((status: Order['status']) => {
    return orders.filter(o => o.status === status);
  }, [orders]);

  const getOrdersByCustomer = useCallback((customerId: string) => {
    return orders.filter(o => o.customerId === customerId);
  }, [orders]);

  // Credit-related functions
  const getCreditOrders = useCallback(() => {
    return orders.filter(o => o.isCredit);
  }, [orders]);

  const getPendingCreditOrders = useCallback(() => {
    return orders.filter(o => o.isCredit && (o.creditStatus === 'pending' || o.creditStatus === 'partial'));
  }, [orders]);

  const getOverdueOrders = useCallback(() => {
    const now = new Date().toISOString();
    return orders.filter(o => 
      o.isCredit && 
      o.dueDate && 
      o.dueDate < now && 
      o.creditStatus !== 'paid'
    );
  }, [orders]);

  const getTotalCreditSales = useCallback(() => {
    return orders
      .filter(o => o.isCredit && o.status === 'completed')
      .reduce((total, o) => total + o.total, 0);
  }, [orders]);

  const getTotalAmountDue = useCallback(() => {
    return orders
      .filter(o => o.isCredit && o.creditStatus !== 'paid')
      .reduce((total, o) => total + o.amountDue, 0);
  }, [orders]);

  return {
    orders,
    createOrder,
    updateOrderStatus,
    updateCreditPayment,
    deleteOrder,
    getOrderById,
    getTodaySales,
    getTotalSales,
    getOrdersByStatus,
    getOrdersByCustomer,
    getCreditOrders,
    getPendingCreditOrders,
    getOverdueOrders,
    getTotalCreditSales,
    getTotalAmountDue,
  };
}
