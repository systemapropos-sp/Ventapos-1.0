import { useState, useCallback, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

export interface InventoryMovement {
  id: string;
  productId: string;
  productName: string;
  type: 'add' | 'remove' | 'sale' | 'purchase' | 'adjustment';
  quantity: number;
  previousStock: number;
  newStock: number;
  reason?: string;
  employeeId: string;
  employeeName: string;
  date: string;
  createdAt: string;
}

const INVENTORY_MOVEMENTS_STORAGE_KEY = 'ventapro_inventory_movements';

export function useInventoryMovements() {
  const [movements, setMovements] = useState<InventoryMovement[]>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(INVENTORY_MOVEMENTS_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem(INVENTORY_MOVEMENTS_STORAGE_KEY, JSON.stringify(movements));
  }, [movements]);

  const addMovement = useCallback((
    productId: string,
    productName: string,
    type: InventoryMovement['type'],
    quantity: number,
    previousStock: number,
    newStock: number,
    employeeId: string,
    employeeName: string,
    reason?: string
  ) => {
    const newMovement: InventoryMovement = {
      id: uuidv4(),
      productId,
      productName,
      type,
      quantity,
      previousStock,
      newStock,
      reason,
      employeeId,
      employeeName,
      date: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    setMovements((prev) => [newMovement, ...prev]);
    return newMovement;
  }, []);

  const getMovementsByProduct = useCallback((productId: string) => {
    return movements.filter((m) => m.productId === productId);
  }, [movements]);

  const getRecentMovements = useCallback((limit: number = 50) => {
    return movements.slice(0, limit);
  }, [movements]);

  const getMovementsByDateRange = useCallback((startDate: string, endDate: string) => {
    return movements.filter((m) => {
      const movementDate = new Date(m.date);
      return movementDate >= new Date(startDate) && movementDate <= new Date(endDate);
    });
  }, [movements]);

  const deleteMovement = useCallback((id: string) => {
    setMovements((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const clearMovements = useCallback(() => {
    setMovements([]);
  }, []);

  return {
    movements,
    addMovement,
    getMovementsByProduct,
    getRecentMovements,
    getMovementsByDateRange,
    deleteMovement,
    clearMovements,
  };
}
