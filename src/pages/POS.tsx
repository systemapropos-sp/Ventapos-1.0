import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  User,
  CreditCard,
  Banknote,
  ArrowRightLeft,
  Receipt,
  X,
  CheckCircle,
  AlertCircle,
  Calendar,
  Package,
  Heart,
  Star,
  Printer,
  Archive,
  RotateCcw,
  Pause,
  Play,
  MoreHorizontal,
  History,
  Inbox,
  Scan,
  ScanBarcode,
  DollarSign,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { BarcodeScanner } from '@/components/BarcodeScanner';
import type { Product, Customer, OrderItem, Order } from '@/types';
import { addDays, format } from 'date-fns';

interface POSProps {
  products: Product[];
  customers: Customer[];
  categories: { id: string; name: string; color: string }[];
  onCreateOrder: (order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateCustomerDebt: (customerId: string, amount: number) => void;
  currentUserId: string;
  currentUserName: string;
}

interface HeldOrder {
  id: string;
  items: OrderItem[];
  customer: Customer | null;
  total: number;
  timestamp: string;
  name: string;
}

export function POS({
  products,
  customers,
  categories,
  onCreateOrder,
  onUpdateCustomerDebt,
  currentUserId,
  currentUserName,
}: POSProps) {
  const { t } = useTranslation();
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isCustomerSelectOpen, setIsCustomerSelectOpen] = useState(false);
  const [isQuickActionsOpen, setIsQuickActionsOpen] = useState(false);
  const [isHeldOrdersOpen, setIsHeldOrdersOpen] = useState(false);
  const [isBarcodeScannerOpen, setIsBarcodeScannerOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<Order['paymentMethod']>('cash');
  const [isCredit, setIsCredit] = useState(false);
  const [dueDate, setDueDate] = useState(addDays(new Date(), 30).toISOString().split('T')[0]);
  const [amountReceived, setAmountReceived] = useState('');
  const [discount, setDiscount] = useState(0);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [heldOrders, setHeldOrders] = useState<HeldOrder[]>([]);
  const [showLastReceipt, setShowLastReceipt] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const TAX_RATE = 0.16;

  // Get products based on category selection
  const getFilteredProducts = () => {
    const availableProducts = products.filter(p => p.isActive && p.stock > 0);
    
    // If "favorites" category is selected
    if (selectedCategory === 'favorites') {
      return availableProducts.filter(p => p.isFavorite);
    }
    
    // If a regular category is selected
    if (selectedCategory) {
      return availableProducts.filter(p => p.categoryId === selectedCategory);
    }
    
    // If searching
    if (searchQuery) {
      return availableProducts.filter(p => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.barcode.includes(searchQuery)
      );
    }
    
    // Default: show favorites first, then others
    const favorites = availableProducts.filter(p => p.isFavorite);
    const regular = availableProducts.filter(p => !p.isFavorite);
    return [...favorites, ...regular];
  };

  const filteredProducts = getFilteredProducts();
  const favoriteProducts = products.filter(p => p.isActive && p.stock > 0 && p.isFavorite);

  const subtotal = cart.reduce((sum, item) => sum + item.subtotal, 0);
  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax - discount;

  const addToCart = (product: Product) => {
    const existingItem = cart.find((item) => item.productId === product.id);
    if (existingItem) {
      setCart(cart.map((item) =>
        item.productId === product.id
          ? { ...item, quantity: item.quantity + 1, subtotal: (item.quantity + 1) * item.price }
          : item
      ));
    } else {
      setCart([...cart, {
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: 1,
        subtotal: product.price,
      }]);
    }
  };

  const handleBarcodeScan = (barcode: string) => {
    const product = products.find(p => p.barcode === barcode && p.isActive && p.stock > 0);
    if (product) {
      addToCart(product);
      // Show success feedback
      const audio = new Audio();
      audio.play().catch(() => {}); // Silent fail if audio not supported
    } else {
      alert(`Producto no encontrado con código: ${barcode}`);
    }
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(cart.map((item) => {
      if (item.productId === productId) {
        const newQuantity = Math.max(0, item.quantity + delta);
        return { ...item, quantity: newQuantity, subtotal: newQuantity * item.price };
      }
      return item;
    }).filter((item) => item.quantity > 0));
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter((item) => item.productId !== productId));
  };

  const clearCart = () => {
    setCart([]);
    setSelectedCustomer(null);
    setDiscount(0);
    setAmountReceived('');
  };

  const holdOrder = () => {
    if (cart.length === 0) return;
    
    const heldOrder: HeldOrder = {
      id: Date.now().toString(),
      items: [...cart],
      customer: selectedCustomer,
      total: total,
      timestamp: new Date().toISOString(),
      name: selectedCustomer ? selectedCustomer.name : `Venta #${heldOrders.length + 1}`,
    };
    
    setHeldOrders([...heldOrders, heldOrder]);
    clearCart();
    setIsQuickActionsOpen(false);
  };

  const resumeOrder = (heldOrder: HeldOrder) => {
    setCart(heldOrder.items);
    setSelectedCustomer(heldOrder.customer);
    setHeldOrders(heldOrders.filter(o => o.id !== heldOrder.id));
    setIsHeldOrdersOpen(false);
  };

  const deleteHeldOrder = (orderId: string) => {
    setHeldOrders(heldOrders.filter(o => o.id !== orderId));
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;

    const order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'> = {
      customerId: selectedCustomer?.id || '',
      customerName: selectedCustomer?.name || 'Cliente General',
      items: cart,
      subtotal,
      tax,
      discount,
      total,
      status: 'completed',
      paymentMethod,
      isCredit,
      creditStatus: isCredit ? 'pending' : 'paid',
      amountPaid: isCredit ? 0 : total,
      amountDue: isCredit ? total : 0,
      dueDate: isCredit ? dueDate : null,
      employeeId: currentUserId,
      employeeName: currentUserName,
    };

    onCreateOrder(order);
    setLastOrder(order as Order);

    if (isCredit && selectedCustomer) {
      onUpdateCustomerDebt(selectedCustomer.id, total);
    }

    setCheckoutSuccess(true);
    setTimeout(() => {
      setCheckoutSuccess(false);
      setIsCheckoutOpen(false);
      clearCart();
    }, 2000);
  };

  const printLastReceipt = () => {
    if (!lastOrder) return;
    // Simulate printing
    alert(`Imprimiendo recibo de orden por $${lastOrder.total.toLocaleString()}`);
    setShowLastReceipt(false);
  };

  const openDrawer = () => {
    alert('Abriendo cajón de efectivo...');
    setIsQuickActionsOpen(false);
  };

  const change = parseFloat(amountReceived) - total;

  // Keyboard shortcuts for POS
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'f':
            e.preventDefault();
            searchInputRef.current?.focus();
            break;
          case 'Enter':
            if (cart.length > 0 && !isCheckoutOpen) {
              setIsCheckoutOpen(true);
            }
            break;
        }
      }
      // Barcode scanner shortcut
      if (e.key === 'F2' || (e.ctrlKey && e.key === 'b')) {
        e.preventDefault();
        setIsBarcodeScannerOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cart.length, isCheckoutOpen]);

  return (
    <div className="h-screen flex">
      {/* Products Section */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="h-16 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-6 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">{t('pos.title')}</h1>
            <Badge variant="secondary" className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
              <Heart className="w-3 h-3 mr-1 fill-current" />
              {favoriteProducts.length} {t('pos.favorites')}
            </Badge>
          </div>
          <div className="flex items-center gap-3">
            {/* Barcode Scanner Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsBarcodeScannerOpen(true)}
              className="gap-2"
            >
              <ScanBarcode className="w-4 h-4" />
              <span className="hidden sm:inline">Escanear</span>
              <kbd className="hidden md:inline px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-xs">F2</kbd>
            </Button>
            <div className="relative w-64 lg:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                ref={searchInputRef}
                placeholder={t('pos.searchProduct')}
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSelectedCategory(null);
                }}
                className="pl-10"
              />
            </div>
            {/* Quick Actions Button */}
            <Button
              variant="outline"
              size="icon"
              onClick={() => setIsQuickActionsOpen(true)}
              className="relative"
            >
              <MoreHorizontal className="w-5 h-5" />
              {heldOrders.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-orange-500 text-white text-xs rounded-full flex items-center justify-center">
                  {heldOrders.length}
                </span>
              )}
            </Button>
          </div>
        </div>

        {/* Category Filter */}
        <div className="px-6 py-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-800/80 backdrop-blur-sm">
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all border-2 ${
                selectedCategory === null
                  ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg shadow-primary-500/30 border-transparent'
                  : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 border-gray-300 dark:border-gray-600'
              }`}
            >
              {t('pos.allCategories')}
            </button>
            {/* Favorites Category */}
            <button
              onClick={() => setSelectedCategory('favorites')}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all flex items-center gap-2 ${
                selectedCategory === 'favorites'
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-lg shadow-amber-500/30'
                  : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-amber-50 dark:hover:bg-amber-900/20 border border-gray-200 dark:border-gray-600 hover:border-amber-300 dark:hover:border-amber-700'
              }`}
            >
              <Heart className={`w-4 h-4 ${selectedCategory === 'favorites' ? 'fill-current' : ''}`} />
              {t('pos.favorites')}
              <Badge className={`ml-1 text-xs ${selectedCategory === 'favorites' ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'}`}>
                {favoriteProducts.length}
              </Badge>
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  selectedCategory === cat.id
                    ? 'text-white shadow-lg'
                    : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600'
                }`}
                style={{
                  background: selectedCategory === cat.id 
                    ? `linear-gradient(135deg, ${cat.color}, ${cat.color}dd)` 
                    : undefined,
                  boxShadow: selectedCategory === cat.id ? `0 4px 14px ${cat.color}50` : undefined,
                }}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        <ScrollArea className="flex-1 p-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filteredProducts.map((product) => (
              <motion.button
                key={product.id}
                onClick={() => addToCart(product)}
                className={`bg-white dark:bg-gray-800 rounded-xl border text-left hover:shadow-xl transition-all overflow-hidden group ${
                  product.isFavorite 
                    ? 'border-amber-300 dark:border-amber-700 hover:border-amber-400 dark:hover:border-amber-600 ring-2 ring-amber-100 dark:ring-amber-900/30' 
                    : 'border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700'
                }`}
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                {/* Product Image */}
                <div className="aspect-square bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 relative overflow-hidden">
                  {product.image ? (
                    <img 
                      src={product.image} 
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="w-16 h-16 text-gray-300 dark:text-gray-600" />
                    </div>
                  )}
                  {/* Favorite Badge */}
                  {product.isFavorite && (
                    <div className="absolute top-2 left-2">
                      <Badge className="bg-amber-500 text-white border-0 shadow-lg">
                        <Heart className="w-3 h-3 mr-1 fill-current" />
                        Fav
                      </Badge>
                    </div>
                  )}
                  {/* Stock Badge */}
                  <div className="absolute bottom-2 right-2">
                    <Badge variant="secondary" className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm text-xs">
                      Stock: {product.stock}
                    </Badge>
                  </div>
                </div>
                
                {/* Product Info */}
                <div className="p-3">
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm line-clamp-2 mb-1 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                    {product.name}
                  </h3>
                  <div className="flex items-center justify-between">
                    <p className="text-lg font-bold text-primary-600 dark:text-primary-400">
                      ${product.price.toLocaleString()}
                    </p>
                    <span className="text-xs text-gray-400 dark:text-gray-500">{product.category}</span>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
          
          {filteredProducts.length === 0 && (
            <div className="text-center py-16">
              <Package className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400">{t('pos.searchProduct')}</p>
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Cart Section */}
      <div className="w-96 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm border-l border-gray-200 dark:border-gray-700 flex flex-col">
        <div className="h-16 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <span className="font-semibold dark:text-white">{t('pos.cart')}</span>
            <Badge variant="secondary">{cart.length}</Badge>
          </div>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={holdOrder}
              disabled={cart.length === 0}
              title={t('pos.holdOrder')}
            >
              <Pause className="w-4 h-4" />
            </Button>
            <button
              onClick={clearCart}
              className="text-red-500 hover:text-red-700 text-sm p-2 rounded hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Customer Selection */}
        <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setIsCustomerSelectOpen(true)}
            className="w-full flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 text-left">
              <p className="font-medium text-sm dark:text-white">
                {selectedCustomer ? selectedCustomer.name : 'Seleccionar cliente'}
              </p>
              {selectedCustomer && (
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Crédito: ${(selectedCustomer.creditLimit - selectedCustomer.debt).toLocaleString()}
                </p>
              )}
            </div>
          </button>
        </div>

        {/* Cart Items */}
        <ScrollArea className="flex-1 p-4">
          {cart.length === 0 ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              <ShoppingCart className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
              <p>{t('pos.emptyCart')}</p>
              <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Selecciona productos para comenzar</p>
            </div>
          ) : (
            <div className="space-y-3">
              {cart.map((item) => (
                <motion.div 
                  key={item.productId} 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-3 p-3 bg-gradient-to-r from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 rounded-lg border border-gray-100 dark:border-gray-700"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm dark:text-white truncate">{item.name}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">${item.price.toLocaleString()} c/u</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item.productId, -1)}
                      className="w-7 h-7 rounded-full bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                    >
                      <Minus className="w-3 h-3 dark:text-white" />
                    </button>
                    <span className="w-8 text-center font-medium dark:text-white">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.productId, 1)}
                      className="w-7 h-7 rounded-full bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                    >
                      <Plus className="w-3 h-3 dark:text-white" />
                    </button>
                  </div>
                  <p className="font-medium w-20 text-right dark:text-white">${item.subtotal.toLocaleString()}</p>
                  <button
                    onClick={() => removeFromCart(item.productId)}
                    className="text-red-500 hover:text-red-700 p-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </motion.div>
              ))}
            </div>
          )}
        </ScrollArea>

        {/* Totals */}
        <div className="border-t border-gray-200 dark:border-gray-700 p-4 space-y-2 bg-gradient-to-t from-gray-50 to-white dark:from-gray-800 dark:to-gray-900">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600 dark:text-gray-400">{t('pos.subtotal')}</span>
            <span className="font-medium dark:text-white">${subtotal.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600 dark:text-gray-400">{t('pos.tax')} (16%)</span>
            <span className="font-medium dark:text-white">${tax.toLocaleString()}</span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">{t('pos.discount')}</span>
              <span className="text-green-600 font-medium">-${discount.toLocaleString()}</span>
            </div>
          )}
          <div className="flex justify-between text-xl font-bold pt-2 border-t dark:border-gray-700">
            <span className="dark:text-white">{t('pos.total')}</span>
            <span className="text-primary-600 dark:text-primary-400">${total.toLocaleString()}</span>
          </div>
          <Button
            className="w-full h-14 text-lg font-bold bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 shadow-lg shadow-green-500/40 text-white border-2 border-green-400"
            disabled={cart.length === 0}
            onClick={() => setIsCheckoutOpen(true)}
          >
            <DollarSign className="w-6 h-6 mr-2" />
            {t('pos.checkout')}
          </Button>
        </div>
      </div>

      {/* Barcode Scanner Dialog */}
      <BarcodeScanner
        isOpen={isBarcodeScannerOpen}
        onClose={() => setIsBarcodeScannerOpen(false)}
        onScan={handleBarcodeScan}
      />

      {/* Customer Select Dialog */}
      <Dialog open={isCustomerSelectOpen} onOpenChange={setIsCustomerSelectOpen}>
        <DialogContent className="max-w-md max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Seleccionar Cliente
            </DialogTitle>
          </DialogHeader>
          <ScrollArea className="max-h-80">
            <div className="space-y-2 pr-4">
              <button
                onClick={() => {
                  setSelectedCustomer(null);
                  setIsCustomerSelectOpen(false);
                }}
                className="w-full p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-left transition-colors"
              >
                <p className="font-medium dark:text-white">Cliente General</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Sin crédito asignado</p>
              </button>
              {customers.map((customer) => (
                <button
                  key={customer.id}
                  onClick={() => {
                    setSelectedCustomer(customer);
                    setIsCustomerSelectOpen(false);
                  }}
                  className="w-full p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-left transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium dark:text-white">{customer.name}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{customer.phone}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Disponible:</p>
                      <p className={`text-sm font-medium ${
                        customer.debt >= customer.creditLimit ? 'text-red-600' : 'text-green-600'
                      }`}>
                        ${(customer.creditLimit - customer.debt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Quick Actions Dialog */}
      <Dialog open={isQuickActionsOpen} onOpenChange={setIsQuickActionsOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MoreHorizontal className="w-5 h-5" />
              {t('pos.quickActions')}
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 py-4">
            <button
              onClick={() => {
                setShowLastReceipt(true);
                setIsQuickActionsOpen(false);
              }}
              disabled={!lastOrder}
              className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-primary-300 transition-all flex flex-col items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <Receipt className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <span className="text-sm font-medium dark:text-white">{t('pos.lastReceipt')}</span>
            </button>
            
            <button
              onClick={openDrawer}
              className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-green-300 transition-all flex flex-col items-center gap-2"
            >
              <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <Inbox className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <span className="text-sm font-medium dark:text-white">{t('pos.openDrawer')}</span>
            </button>
            
            <button
              onClick={() => {
                holdOrder();
              }}
              disabled={cart.length === 0}
              className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-orange-300 transition-all flex flex-col items-center gap-2 disabled:opacity-50"
            >
              <div className="w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                <Pause className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              </div>
              <span className="text-sm font-medium dark:text-white">{t('pos.holdOrder')}</span>
            </button>
            
            <button
              onClick={() => {
                setIsHeldOrdersOpen(true);
                setIsQuickActionsOpen(false);
              }}
              disabled={heldOrders.length === 0}
              className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-purple-300 transition-all flex flex-col items-center gap-2 disabled:opacity-50 relative"
            >
              <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                <Play className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <span className="text-sm font-medium dark:text-white">{t('pos.resumeOrder')}</span>
              {heldOrders.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-purple-500 text-white text-xs rounded-full flex items-center justify-center">
                  {heldOrders.length}
                </span>
              )}
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Held Orders Dialog */}
      <Dialog open={isHeldOrdersOpen} onOpenChange={setIsHeldOrdersOpen}>
        <DialogContent className="max-w-md max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <History className="w-5 h-5" />
              Ventas Pausadas
            </DialogTitle>
          </DialogHeader>
          <ScrollArea className="max-h-80">
            <div className="space-y-2 pr-4">
              {heldOrders.length === 0 ? (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  <Pause className="w-12 h-12 mx-auto mb-2 text-gray-300 dark:text-gray-600" />
                  <p>No hay ventas pausadas</p>
                </div>
              ) : (
                heldOrders.map((order) => (
                  <div
                    key={order.id}
                    className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-medium dark:text-white">{order.name}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {format(new Date(order.timestamp), 'HH:mm')} - {order.items.length} artículos
                        </p>
                      </div>
                      <p className="font-bold text-primary-600 dark:text-primary-400">${order.total.toLocaleString()}</p>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <Button
                        size="sm"
                        onClick={() => resumeOrder(order)}
                        className="flex-1"
                      >
                        <Play className="w-4 h-4 mr-1" />
                        Reanudar
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => deleteHeldOrder(order.id)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Last Receipt Dialog */}
      <Dialog open={showLastReceipt} onOpenChange={setShowLastReceipt}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Receipt className="w-5 h-5" />
              {t('pos.lastReceipt')}
            </DialogTitle>
          </DialogHeader>
          {lastOrder ? (
            <div className="py-4">
              <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg mb-4 font-mono text-sm">
                <div className="text-center border-b border-gray-300 dark:border-gray-600 pb-2 mb-2">
                  <p className="font-bold dark:text-white">{t('app.name')}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{format(new Date(), 'dd/MM/yyyy HH:mm')}</p>
                </div>
                <p className="dark:text-white">Cliente: {lastOrder.customerName}</p>
                <p className="dark:text-white">Cajero: {lastOrder.employeeName}</p>
                <div className="border-t border-gray-300 dark:border-gray-600 my-2 pt-2">
                  {lastOrder.items.map((item, i) => (
                    <div key={i} className="flex justify-between text-xs dark:text-gray-300">
                      <span>{item.quantity}x {item.name}</span>
                      <span>${item.subtotal.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-gray-300 dark:border-gray-600 pt-2">
                  <div className="flex justify-between dark:text-gray-300">
                    <span>Subtotal:</span>
                    <span>${lastOrder.subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between dark:text-gray-300">
                    <span>Impuesto:</span>
                    <span>${lastOrder.tax.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg dark:text-white">
                    <span>TOTAL:</span>
                    <span>${lastOrder.total.toLocaleString()}</span>
                  </div>
                </div>
                <div className="text-center mt-4 text-xs text-gray-500 dark:text-gray-400">
                  <p>¡Gracias por su compra!</p>
                </div>
              </div>
              <Button onClick={printLastReceipt} className="w-full">
                <Printer className="w-4 h-4 mr-2" />
                Imprimir Recibo
              </Button>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <Receipt className="w-12 h-12 mx-auto mb-2 text-gray-300 dark:text-gray-600" />
              <p>No hay recibos recientes</p>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Checkout Dialog */}
      <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              {t('pos.checkout')}
            </DialogTitle>
          </DialogHeader>
          
          {checkoutSuccess ? (
            <div className="py-12 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4"
              >
                <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
              </motion.div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">¡Venta completada!</h3>
              <p className="text-gray-500 dark:text-gray-400 mt-1">${total.toLocaleString()}</p>
            </div>
          ) : (
            <>
              <div className="py-4">
                <div className="text-center mb-6 p-4 bg-gradient-to-br from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/20 rounded-xl">
                  <p className="text-gray-600 dark:text-gray-400">Total a pagar</p>
                  <p className="text-4xl font-bold text-primary-600 dark:text-primary-400">${total.toLocaleString()}</p>
                </div>

                {/* Credit Toggle */}
                {selectedCustomer && (
                  <div className="mb-4">
                    <label className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                      <input
                        type="checkbox"
                        checked={isCredit}
                        onChange={(e) => setIsCredit(e.target.checked)}
                        className="w-5 h-5 rounded border-gray-300 text-primary-600"
                      />
                      <div>
                        <p className="font-medium dark:text-white">{t('pos.creditSale')}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Crédito disponible: ${(selectedCustomer.creditLimit - selectedCustomer.debt).toLocaleString()}
                        </p>
                      </div>
                    </label>
                  </div>
                )}

                {/* Due Date for Credit */}
                {isCredit && (
                  <div className="mb-4">
                    <Label>{t('pos.dueDate')}</Label>
                    <Input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                )}

                {/* Payment Methods */}
                {!isCredit && (
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    {(['cash', 'card', 'transfer'] as const).map((method) => (
                      <button
                        key={method}
                        onClick={() => setPaymentMethod(method)}
                        className={`p-3 rounded-lg border-2 flex flex-col items-center gap-1 transition-all ${
                          paymentMethod === method
                            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                        }`}
                      >
                        {method === 'cash' && <Banknote className="w-5 h-5 dark:text-gray-400" />}
                        {method === 'card' && <CreditCard className="w-5 h-5 dark:text-gray-400" />}
                        {method === 'transfer' && <ArrowRightLeft className="w-5 h-5 dark:text-gray-400" />}
                        <span className="text-xs capitalize dark:text-gray-300">
                          {method === 'cash' ? 'Efectivo' : method === 'card' ? 'Tarjeta' : 'Transferencia'}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Cash Payment */}
                {paymentMethod === 'cash' && !isCredit && (
                  <div className="space-y-2">
                    <Label>{t('pos.amountReceived')}</Label>
                    <Input
                      type="number"
                      value={amountReceived}
                      onChange={(e) => setAmountReceived(e.target.value)}
                      placeholder="0.00"
                      autoFocus
                    />
                    {change >= 0 && parseFloat(amountReceived) > 0 && (
                      <div className="flex justify-between text-sm p-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
                        <span className="text-gray-600 dark:text-gray-400">{t('pos.change')}</span>
                        <span className="font-medium text-green-600 dark:text-green-400">${change.toLocaleString()}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCheckoutOpen(false)}>
                  {t('common.cancel')}
                </Button>
                <Button 
                  onClick={handleCheckout}
                  disabled={!isCredit && paymentMethod === 'cash' && (parseFloat(amountReceived) < total || !amountReceived)}
                  className="bg-gradient-to-r from-primary-500 to-primary-600"
                >
                  {t('pos.processPayment')}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
