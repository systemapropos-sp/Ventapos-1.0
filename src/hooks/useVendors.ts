import { useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useLocalStorage } from './useLocalStorage';
import type { Vendor } from '@/types';

const SAMPLE_VENDORS: Vendor[] = [
  {
    id: '1',
    name: 'Tecnología Mayorista S.A.',
    contact: 'Juan Pérez',
    email: 'ventas@tecmay.com',
    phone: '555-0101',
    address: 'Av. Tecnología 123',
    city: 'Ciudad de México',
    country: 'México',
    taxId: 'TCM123456789',
    paymentTerms: '30 días',
    products: [],
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    name: 'Distribuidora Textil del Norte',
    contact: 'María González',
    email: 'pedidos@dtnorte.com',
    phone: '555-0202',
    address: 'Calle Textil 456',
    city: 'Monterrey',
    country: 'México',
    taxId: 'DTN987654321',
    paymentTerms: '15 días',
    products: [],
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    name: 'Alimentos Frescos S.A. de C.V.',
    contact: 'Carlos Rodríguez',
    email: 'contacto@alfrescos.com',
    phone: '555-0303',
    address: 'Blvd. Alimentos 789',
    city: 'Guadalajara',
    country: 'México',
    taxId: 'ALF456789123',
    paymentTerms: '7 días',
    products: [],
    isActive: true,
    createdAt: new Date().toISOString(),
  },
];

export function useVendors() {
  const [vendors, setVendors] = useLocalStorage<Vendor[]>('ventapro_vendors', SAMPLE_VENDORS);

  const addVendor = useCallback((vendorData: Omit<Vendor, 'id' | 'createdAt'>) => {
    const newVendor: Vendor = {
      ...vendorData,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
    };
    setVendors(prev => [...prev, newVendor]);
    return newVendor;
  }, [setVendors]);

  const updateVendor = useCallback((id: string, updates: Partial<Vendor>) => {
    setVendors(prev => prev.map(v => 
      v.id === id ? { ...v, ...updates } : v
    ));
  }, [setVendors]);

  const deleteVendor = useCallback((id: string) => {
    setVendors(prev => prev.filter(v => v.id !== id));
  }, [setVendors]);

  const getVendorById = useCallback((id: string) => {
    return vendors.find(v => v.id === id);
  }, [vendors]);

  const addProductToVendor = useCallback((vendorId: string, productId: string) => {
    setVendors(prev => prev.map(v => 
      v.id === vendorId 
        ? { ...v, products: [...v.products, productId] }
        : v
    ));
  }, [setVendors]);

  const removeProductFromVendor = useCallback((vendorId: string, productId: string) => {
    setVendors(prev => prev.map(v => 
      v.id === vendorId 
        ? { ...v, products: v.products.filter(p => p !== productId) }
        : v
    ));
  }, [setVendors]);

  return {
    vendors,
    addVendor,
    updateVendor,
    deleteVendor,
    getVendorById,
    addProductToVendor,
    removeProductFromVendor,
  };
}
