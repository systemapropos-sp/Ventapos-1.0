import { useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useLocalStorage } from './useLocalStorage';
import type { Category } from '@/types';

const SAMPLE_CATEGORIES: Category[] = [
  {
    id: '1',
    name: 'Electrónicos',
    description: 'Productos electrónicos y tecnología',
    color: '#3b82f6',
    productCount: 15,
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    name: 'Ropa',
    description: 'Ropa y accesorios de moda',
    color: '#ec4899',
    productCount: 25,
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    name: 'Hogar',
    description: 'Artículos para el hogar',
    color: '#10b981',
    productCount: 18,
    createdAt: new Date().toISOString(),
  },
  {
    id: '4',
    name: 'Alimentos',
    description: 'Productos alimenticios',
    color: '#f59e0b',
    productCount: 30,
    createdAt: new Date().toISOString(),
  },
  {
    id: '5',
    name: 'Bebidas',
    description: 'Bebidas y refrescos',
    color: '#8b5cf6',
    productCount: 12,
    createdAt: new Date().toISOString(),
  },
];

export function useCategories() {
  const [categories, setCategories] = useLocalStorage<Category[]>('ventapro_categories', SAMPLE_CATEGORIES);

  const addCategory = useCallback((categoryData: Omit<Category, 'id' | 'productCount' | 'createdAt'>) => {
    const newCategory: Category = {
      ...categoryData,
      id: uuidv4(),
      productCount: 0,
      createdAt: new Date().toISOString(),
    };
    setCategories(prev => [...prev, newCategory]);
    return newCategory;
  }, [setCategories]);

  const updateCategory = useCallback((id: string, updates: Partial<Category>) => {
    setCategories(prev => prev.map(cat => 
      cat.id === id ? { ...cat, ...updates } : cat
    ));
  }, [setCategories]);

  const deleteCategory = useCallback((id: string) => {
    setCategories(prev => prev.filter(cat => cat.id !== id));
  }, [setCategories]);

  const getCategoryById = useCallback((id: string) => {
    return categories.find(cat => cat.id === id);
  }, [categories]);

  const incrementProductCount = useCallback((id: string) => {
    setCategories(prev => prev.map(cat => 
      cat.id === id ? { ...cat, productCount: cat.productCount + 1 } : cat
    ));
  }, [setCategories]);

  const decrementProductCount = useCallback((id: string) => {
    setCategories(prev => prev.map(cat => 
      cat.id === id ? { ...cat, productCount: Math.max(0, cat.productCount - 1) } : cat
    ));
  }, [setCategories]);

  return {
    categories,
    addCategory,
    updateCategory,
    deleteCategory,
    getCategoryById,
    incrementProductCount,
    decrementProductCount,
  };
}
