import { useState, useCallback, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { PurchaseOrder, PurchaseOrderItem } from '@/types';

const PURCHASE_ORDERS_STORAGE_KEY = 'ventapro_purchase_orders';

const defaultPurchaseOrders: PurchaseOrder[] = [
  {
    id: 'PO-001',
    vendorId: '1',
    vendorName: 'Distribuidora ABC',
    items: [
      { productId: '1', name: 'Producto A', quantity: 10, unitPrice: 50, subtotal: 500 },
      { productId: '2', name: 'Producto B', quantity: 5, unitPrice: 100, subtotal: 500 },
    ],
    subtotal: 1000,
    tax: 160,
    total: 1160,
    status: 'received',
    expectedDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    receivedDate: new Date().toISOString(),
    notes: 'Orden de prueba',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export function usePurchaseOrders() {
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(PURCHASE_ORDERS_STORAGE_KEY);
      return stored ? JSON.parse(stored) : defaultPurchaseOrders;
    }
    return defaultPurchaseOrders;
  });

  useEffect(() => {
    localStorage.setItem(PURCHASE_ORDERS_STORAGE_KEY, JSON.stringify(purchaseOrders));
  }, [purchaseOrders]);

  const generatePurchaseOrderId = useCallback(() => {
    const count = purchaseOrders.length + 1;
    return `PO-${String(count).padStart(3, '0')}`;
  }, [purchaseOrders.length]);

  const createPurchaseOrder = useCallback((
    vendorId: string,
    vendorName: string,
    items: Omit<PurchaseOrderItem, 'subtotal'>[],
    tax: number,
    expectedDate: string,
    notes?: string,
    attachments?: string[]
  ) => {
    const calculatedItems: PurchaseOrderItem[] = items.map((item) => ({
      ...item,
      subtotal: item.quantity * item.unitPrice,
    }));

    const subtotal = calculatedItems.reduce((sum, item) => sum + item.subtotal, 0);
    const total = subtotal + tax;

    const newPurchaseOrder: PurchaseOrder = {
      id: generatePurchaseOrderId(),
      vendorId,
      vendorName,
      items: calculatedItems,
      subtotal,
      tax,
      total,
      status: 'draft',
      expectedDate,
      notes,
      attachments,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setPurchaseOrders((prev) => [newPurchaseOrder, ...prev]);
    return newPurchaseOrder;
  }, [generatePurchaseOrderId]);

  const updatePurchaseOrderStatus = useCallback((
    id: string,
    status: PurchaseOrder['status'],
    receivedDate?: string
  ) => {
    setPurchaseOrders((prev) =>
      prev.map((po) =>
        po.id === id
          ? {
              ...po,
              status,
              receivedDate: status === 'received' ? (receivedDate || new Date().toISOString()) : po.receivedDate,
              updatedAt: new Date().toISOString(),
            }
          : po
      )
    );
  }, []);

  const updatePurchaseOrder = useCallback((id: string, updates: Partial<PurchaseOrder>) => {
    setPurchaseOrders((prev) =>
      prev.map((po) =>
        po.id === id
          ? { ...po, ...updates, updatedAt: new Date().toISOString() }
          : po
      )
    );
  }, []);

  const deletePurchaseOrder = useCallback((id: string) => {
    setPurchaseOrders((prev) => prev.filter((po) => po.id !== id));
  }, []);

  const getPurchaseOrdersByVendor = useCallback((vendorId: string) => {
    return purchaseOrders.filter((po) => po.vendorId === vendorId);
  }, [purchaseOrders]);

  const getPurchaseOrdersByStatus = useCallback((status: PurchaseOrder['status']) => {
    return purchaseOrders.filter((po) => po.status === status);
  }, [purchaseOrders]);

  const getTotalPendingAmount = useCallback(() => {
    return purchaseOrders
      .filter((po) => po.status === 'sent' || po.status === 'draft')
      .reduce((sum, po) => sum + po.total, 0);
  }, [purchaseOrders]);

  return {
    purchaseOrders,
    createPurchaseOrder,
    updatePurchaseOrderStatus,
    updatePurchaseOrder,
    deletePurchaseOrder,
    getPurchaseOrdersByVendor,
    getPurchaseOrdersByStatus,
    getTotalPendingAmount,
  };
}
