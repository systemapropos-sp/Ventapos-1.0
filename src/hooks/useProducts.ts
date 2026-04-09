import { useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useLocalStorage } from './useLocalStorage';
import type { Product } from '@/types';

const SAMPLE_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Laptop HP 15"',
    description: 'Laptop HP con procesador Intel i5, 8GB RAM, 256GB SSD',
    price: 12500,
    cost: 9800,
    stock: 10,
    minStock: 3,
    category: 'Electrónicos',
    categoryId: '1',
    barcode: '7501234567890',
    supplierId: '1',
    supplierName: 'Tecnología Mayorista S.A.',
    isActive: true,
    isFavorite: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    name: 'Mouse Inalámbrico Logitech',
    description: 'Mouse óptico inalámbrico USB',
    price: 350,
    cost: 220,
    stock: 25,
    minStock: 10,
    category: 'Electrónicos',
    categoryId: '1',
    barcode: '7501234567891',
    supplierId: '1',
    supplierName: 'Tecnología Mayorista S.A.',
    isActive: true,
    isFavorite: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    name: 'Camiseta Básica',
    description: 'Camiseta de algodón 100%',
    price: 199,
    cost: 85,
    stock: 50,
    minStock: 20,
    category: 'Ropa',
    categoryId: '2',
    barcode: '7501234567892',
    supplierId: '2',
    supplierName: 'Distribuidora Textil del Norte',
    isActive: true,
    isFavorite: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: '4',
    name: 'Jeans Clásico',
    description: 'Jeans de mezclilla azul',
    price: 599,
    cost: 320,
    stock: 30,
    minStock: 10,
    category: 'Ropa',
    categoryId: '2',
    barcode: '7501234567893',
    supplierId: '2',
    supplierName: 'Distribuidora Textil del Norte',
    isActive: true,
    isFavorite: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: '5',
    name: 'Lámpara de Mesa',
    description: 'Lámpara LED moderna para escritorio',
    price: 450,
    cost: 280,
    stock: 15,
    minStock: 5,
    category: 'Hogar',
    categoryId: '3',
    barcode: '7501234567894',
    supplierId: '1',
    supplierName: 'Tecnología Mayorista S.A.',
    isActive: true,
    isFavorite: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: '6',
    name: 'Coca-Cola 600ml',
    description: 'Refresco de cola',
    price: 18,
    cost: 12,
    stock: 100,
    minStock: 30,
    category: 'Bebidas',
    categoryId: '5',
    barcode: '7501234567895',
    supplierId: '3',
    supplierName: 'Alimentos Frescos S.A. de C.V.',
    isActive: true,
    isFavorite: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: '7',
    name: 'Galletas Oreo',
    description: 'Galletas de chocolate con crema',
    price: 25,
    cost: 16,
    stock: 80,
    minStock: 25,
    category: 'Alimentos',
    categoryId: '4',
    barcode: '7501234567896',
    supplierId: '3',
    supplierName: 'Alimentos Frescos S.A. de C.V.',
    isActive: true,
    isFavorite: false,
    createdAt: new Date().toISOString(),
  },
];

export function useProducts() {
  const [products, setProducts] = useLocalStorage<Product[]>('ventapro_products', SAMPLE_PRODUCTS);

  const addProduct = useCallback((productData: Omit<Product, 'id' | 'createdAt'>) => {
    const newProduct: Product = {
      ...productData,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
    };
    setProducts(prev => [...prev, newProduct]);
    return newProduct;
  }, [setProducts]);

  const updateProduct = useCallback((id: string, updates: Partial<Product>) => {
    setProducts(prev => prev.map(p => 
      p.id === id ? { ...p, ...updates } : p
    ));
  }, [setProducts]);

  const deleteProduct = useCallback((id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  }, [setProducts]);

  const getProductById = useCallback((id: string) => {
    return products.find(p => p.id === id);
  }, [products]);

  const getProductByBarcode = useCallback((barcode: string) => {
    return products.find(p => p.barcode === barcode);
  }, [products]);

  const updateStock = useCallback((id: string, quantity: number) => {
    setProducts(prev => prev.map(p => 
      p.id === id ? { ...p, stock: Math.max(0, p.stock + quantity) } : p
    ));
  }, [setProducts]);

  const adjustStock = useCallback((id: string, newStock: number, reason?: string) => {
    setProducts(prev => prev.map(p => 
      p.id === id ? { ...p, stock: Math.max(0, newStock) } : p
    ));
    // Here you could also log the adjustment reason to a separate storage
    console.log(`Stock adjusted for product ${id}: ${reason}`);
  }, [setProducts]);

  const searchProducts = useCallback((query: string) => {
    const lowerQuery = query.toLowerCase();
    return products.filter(p => 
      p.name.toLowerCase().includes(lowerQuery) ||
      p.barcode.includes(lowerQuery) ||
      p.category.toLowerCase().includes(lowerQuery)
    );
  }, [products]);

  const getLowStockProducts = useCallback(() => {
    return products.filter(p => p.stock <= p.minStock && p.isActive);
  }, [products]);

  const getProductsByCategory = useCallback((categoryId: string) => {
    return products.filter(p => p.categoryId === categoryId && p.isActive);
  }, [products]);

  const toggleProductStatus = useCallback((id: string) => {
    setProducts(prev => prev.map(p => 
      p.id === id ? { ...p, isActive: !p.isActive } : p
    ));
  }, [setProducts]);

  const toggleFavorite = useCallback((id: string) => {
    setProducts(prev => prev.map(p => 
      p.id === id ? { ...p, isFavorite: !p.isFavorite } : p
    ));
  }, [setProducts]);

  const getFavoriteProducts = useCallback(() => {
    return products.filter(p => p.isFavorite && p.isActive && p.stock > 0);
  }, [products]);

  return {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    getProductById,
    getProductByBarcode,
    updateStock,
    adjustStock,
    searchProducts,
    getLowStockProducts,
    getProductsByCategory,
    toggleProductStatus,
    toggleFavorite,
    getFavoriteProducts,
  };
}
