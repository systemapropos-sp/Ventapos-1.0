import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  ShoppingBag,
  Users,
  Package,
  AlertTriangle,
  DollarSign,
  CreditCard,
  ArrowUpRight,
  ArrowDownRight,
  UserX,
  Archive,
  Plus,
  Minus,
  Edit3,
  Save,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Product, Order, Customer } from '@/types';
import type { InventoryMovement } from '@/hooks/useInventoryMovements';

interface DashboardProps {
  products: Product[];
  orders: Order[];
  customers: Customer[];
  onViewChange: (view: string) => void;
  onUpdateProductStock?: (productId: string, newStock: number, reason: string) => void;
  userRole?: 'owner' | 'manager' | 'cashier' | 'staff';
  inventoryMovements?: InventoryMovement[];
}

export function Dashboard({ products, orders, customers, onViewChange, onUpdateProductStock, userRole = 'staff', inventoryMovements = [] }: DashboardProps) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('overview');
  
  // Check if user can edit inventory (only owner and manager)
  const canEditInventory = userRole === 'owner' || userRole === 'manager';
  
  // Get recent movements (last 20)
  const recentMovements = inventoryMovements.slice(0, 20);
  const [isInventoryDialogOpen, setIsInventoryDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [stockAdjustment, setStockAdjustment] = useState({ quantity: 0, reason: '', type: 'add' });

  // Calculate stats
  const todayOrders = orders.filter(o => {
    const orderDate = new Date(o.createdAt).toDateString();
    const today = new Date().toDateString();
    return orderDate === today && o.status === 'completed';
  });

  const todaySales = todayOrders.reduce((sum, o) => sum + o.total, 0);
  const totalOrders = orders.length;
  const totalCustomers = customers.length;
  const totalProducts = products.length;
  
  const lowStockProducts = products.filter(p => p.stock <= p.minStock && p.isActive);
  
  const customersWithDebt = customers.filter(c => c.debt > 0);
  const totalDebt = customersWithDebt.reduce((sum, c) => sum + c.debt, 0);
  
  const creditOrders = orders.filter(o => o.isCredit && o.creditStatus !== 'paid');
  const overdueOrders = creditOrders.filter(o => {
    if (!o.dueDate) return false;
    return new Date(o.dueDate) < new Date();
  });

  // Recent orders
  const recentOrders = orders.slice(0, 5);

  // Top products
  const productSales: Record<string, { name: string; quantity: number; revenue: number }> = {};
  orders.forEach(order => {
    order.items.forEach(item => {
      if (!productSales[item.productId]) {
        productSales[item.productId] = { name: item.name, quantity: 0, revenue: 0 };
      }
      productSales[item.productId].quantity += item.quantity;
      productSales[item.productId].revenue += item.subtotal;
    });
  });
  
  const topProducts = Object.values(productSales)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const statCards = [
    {
      title: t('dashboard.todaySales'),
      value: `$${todaySales.toLocaleString()}`,
      icon: TrendingUp,
      color: 'bg-green-500',
      trend: '+12%',
      trendUp: true,
    },
    {
      title: t('dashboard.totalOrders'),
      value: totalOrders.toString(),
      icon: ShoppingBag,
      color: 'bg-blue-500',
      trend: '+5%',
      trendUp: true,
    },
    {
      title: t('dashboard.totalCustomers'),
      value: totalCustomers.toString(),
      icon: Users,
      color: 'bg-purple-500',
      trend: '+8%',
      trendUp: true,
    },
    {
      title: t('dashboard.totalProducts'),
      value: totalProducts.toString(),
      icon: Package,
      color: 'bg-orange-500',
      trend: '-2%',
      trendUp: false,
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  const openInventoryDialog = (product: Product) => {
    setSelectedProduct(product);
    setStockAdjustment({ quantity: 0, reason: '', type: 'add' });
    setIsInventoryDialogOpen(true);
  };

  const handleStockAdjustment = () => {
    if (!selectedProduct || !onUpdateProductStock) return;
    
    const newStock = stockAdjustment.type === 'add' 
      ? selectedProduct.stock + stockAdjustment.quantity
      : selectedProduct.stock - stockAdjustment.quantity;
    
    onUpdateProductStock(selectedProduct.id, newStock, stockAdjustment.reason);
    setIsInventoryDialogOpen(false);
    setSelectedProduct(null);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-2xl font-bold text-gray-900">{t('dashboard.title')}</h1>
        <p className="text-gray-500">{new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </motion.div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="bg-white border">
          <TabsTrigger value="overview" className="data-[state=active]:bg-primary-50 data-[state=active]:text-primary-700">
            Resumen
          </TabsTrigger>
          <TabsTrigger value="balances" className="data-[state=active]:bg-primary-50 data-[state=active]:text-primary-700">
            {t('dashboard.balances')}
            {customersWithDebt.length > 0 && (
              <Badge variant="destructive" className="ml-2 text-xs">
                {customersWithDebt.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="inventory" className="data-[state=active]:bg-primary-50 data-[state=active]:text-primary-700">
            {t('dashboard.inventory')}
            {lowStockProducts.length > 0 && (
              <Badge variant="destructive" className="ml-2 text-xs">
                {lowStockProducts.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Stats Grid */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {statCards.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <motion.div key={index} variants={itemVariants}>
                  <Card className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm text-gray-500">{stat.title}</p>
                          <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                          <div className={`flex items-center gap-1 mt-2 text-sm ${stat.trendUp ? 'text-green-600' : 'text-red-600'}`}>
                            {stat.trendUp ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                            <span>{stat.trend}</span>
                          </div>
                        </div>
                        <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center`}>
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>

          {/* Alerts & Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Low Stock Alert */}
            {lowStockProducts.length > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="lg:col-span-3"
              >
                <Card className="border-orange-200 bg-orange-50">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-orange-500 flex items-center justify-center">
                        <AlertTriangle className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-orange-900">
                          {t('dashboard.lowStock')} ({lowStockProducts.length})
                        </h3>
                        <p className="text-sm text-orange-700">
                          Algunos productos están por debajo del stock mínimo
                        </p>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setActiveTab('inventory')}
                        className="border-orange-300 text-orange-700 hover:bg-orange-100"
                      >
                        Ver inventario
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Recent Orders */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="lg:col-span-2"
            >
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-lg">{t('dashboard.recentOrders')}</CardTitle>
                  <Button variant="ghost" size="sm" onClick={() => onViewChange('orders')}>
                    {t('dashboard.viewAll')}
                  </Button>
                </CardHeader>
                <CardContent>
                  {recentOrders.length > 0 ? (
                    <div className="space-y-3">
                      {recentOrders.map((order) => (
                        <div key={order.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                              order.isCredit ? 'bg-amber-100 text-amber-600' : 'bg-green-100 text-green-600'
                            }`}>
                              {order.isCredit ? <CreditCard className="w-5 h-5" /> : <DollarSign className="w-5 h-5" />}
                            </div>
                            <div>
                              <p className="font-medium text-sm">{order.id}</p>
                              <p className="text-xs text-gray-500">{order.customerName}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">${order.total.toLocaleString()}</p>
                            <p className="text-xs text-gray-500">
                              {new Date(order.createdAt).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-8">{t('dashboard.noData')}</p>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Top Products */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">{t('dashboard.topProducts')}</CardTitle>
                </CardHeader>
                <CardContent>
                  {topProducts.length > 0 ? (
                    <div className="space-y-3">
                      {topProducts.map((product, index) => (
                        <div key={index} className="flex items-center gap-3">
                          <div className="w-6 h-6 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-bold">
                            {index + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate">{product.name}</p>
                            <p className="text-xs text-gray-500">{product.quantity} vendidos</p>
                          </div>
                          <p className="font-semibold text-sm">${product.revenue.toLocaleString()}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-8">{t('dashboard.noData')}</p>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </TabsContent>

        <TabsContent value="balances" className="space-y-6">
          {/* Debt Summary Cards */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            <motion.div variants={itemVariants}>
              <Card className="border-red-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">{t('dashboard.customersWithDebt')}</p>
                      <p className="text-3xl font-bold text-red-600">{customersWithDebt.length}</p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
                      <UserX className="w-6 h-6 text-red-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Card className="border-amber-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">{t('dashboard.totalDebt')}</p>
                      <p className="text-3xl font-bold text-amber-600">${totalDebt.toLocaleString()}</p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                      <DollarSign className="w-6 h-6 text-amber-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Card className="border-purple-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">{t('dashboard.overduePayments')}</p>
                      <p className="text-3xl font-bold text-purple-600">{overdueOrders.length}</p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                      <AlertTriangle className="w-6 h-6 text-purple-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>

          {/* Customers with Debt */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t('dashboard.customersWithDebt')}</CardTitle>
              </CardHeader>
              <CardContent>
                {customersWithDebt.length > 0 ? (
                  <div className="space-y-3">
                    {customersWithDebt.map((customer) => (
                      <div key={customer.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                            <span className="text-red-600 font-semibold">{customer.name.charAt(0)}</span>
                          </div>
                          <div>
                            <p className="font-medium">{customer.name}</p>
                            <p className="text-sm text-gray-500">{customer.phone}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-red-600">${customer.debt.toLocaleString()}</p>
                          <p className="text-xs text-gray-500">Deuda pendiente</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">No hay clientes con deuda</p>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Inventory Tab */}
        <TabsContent value="inventory" className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-lg">{t('dashboard.inventory')}</CardTitle>
                  <p className="text-sm text-gray-500">{t('dashboard.inventorySubtitle')}</p>
                </div>
                <div className="flex gap-2 items-center">
                  {!canEditInventory && (
                    <Badge variant="outline" className="text-gray-500 border-gray-300">
                      Solo lectura
                    </Badge>
                  )}
                  <Badge variant="secondary" className="bg-orange-100 text-orange-700">
                    <AlertTriangle className="w-3 h-3 mr-1" />
                    {lowStockProducts.length} stock bajo
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {products.filter(p => p.isActive).map((product) => (
                    <div 
                      key={product.id} 
                      className={`flex items-center justify-between p-4 rounded-lg border transition-colors ${
                        product.stock <= product.minStock 
                          ? 'bg-orange-50 border-orange-200' 
                          : 'bg-white border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        {product.image ? (
                          <img src={product.image} alt={product.name} className="w-12 h-12 rounded-lg object-cover" />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center">
                            <Package className="w-6 h-6 text-gray-400" />
                          </div>
                        )}
                        <div>
                          <p className="font-medium">{product.name}</p>
                          <p className="text-sm text-gray-500">{product.category} • ${product.price.toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className={`text-2xl font-bold ${
                            product.stock <= product.minStock ? 'text-red-600' : 'text-gray-900'
                          }`}>
                            {product.stock}
                          </p>
                          <p className="text-xs text-gray-500">Min: {product.minStock}</p>
                        </div>
                        {canEditInventory && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openInventoryDialog(product)}
                          >
                            <Edit3 className="w-4 h-4 mr-1" />
                            {t('dashboard.adjustStock')}
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Inventory Movements */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Movimientos de Inventario
                  <Badge variant="secondary" className="ml-2">
                    {recentMovements.length}
                  </Badge>
                </CardTitle>
                <p className="text-sm text-gray-500">Últimos movimientos registrados</p>
              </CardHeader>
              <CardContent>
                {recentMovements.length > 0 ? (
                  <div className="space-y-2 max-h-80 overflow-y-auto">
                    {recentMovements.map((movement) => (
                      <div 
                        key={movement.id} 
                        className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                            movement.type === 'add' || movement.type === 'purchase'
                              ? 'bg-green-100 text-green-600'
                              : movement.type === 'sale'
                              ? 'bg-blue-100 text-blue-600'
                              : 'bg-amber-100 text-amber-600'
                          }`}>
                            {movement.type === 'add' || movement.type === 'purchase' ? (
                              <Plus className="w-5 h-5" />
                            ) : movement.type === 'sale' ? (
                              <ShoppingBag className="w-5 h-5" />
                            ) : (
                              <Edit3 className="w-5 h-5" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-sm">{movement.productName}</p>
                            <p className="text-xs text-gray-500">
                              {movement.employeeName} • {new Date(movement.date).toLocaleString('es-ES')}
                            </p>
                            {movement.reason && (
                              <p className="text-xs text-gray-400">{movement.reason}</p>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`font-bold ${
                            movement.type === 'add' || movement.type === 'purchase'
                              ? 'text-green-600'
                              : movement.type === 'sale'
                              ? 'text-blue-600'
                              : 'text-amber-600'
                          }`}>
                            {movement.type === 'add' || movement.type === 'purchase' ? '+' : '-'}{movement.quantity}
                          </p>
                          <p className="text-xs text-gray-500">
                            {movement.previousStock} → {movement.newStock}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">No hay movimientos registrados</p>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>

      {/* Inventory Adjustment Dialog */}
      <Dialog open={isInventoryDialogOpen} onOpenChange={setIsInventoryDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Archive className="w-5 h-5" />
              {t('dashboard.adjustStock')}
            </DialogTitle>
          </DialogHeader>
          {selectedProduct && (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                {selectedProduct.image ? (
                  <img src={selectedProduct.image} alt={selectedProduct.name} className="w-12 h-12 rounded-lg object-cover" />
                ) : (
                  <div className="w-12 h-12 rounded-lg bg-gray-200 flex items-center justify-center">
                    <Package className="w-6 h-6 text-gray-400" />
                  </div>
                )}
                <div>
                  <p className="font-medium">{selectedProduct.name}</p>
                  <p className="text-sm text-gray-500">
                    {t('dashboard.currentStock')}: <span className="font-bold">{selectedProduct.stock}</span>
                  </p>
                </div>
              </div>

              <div>
                <Label>Tipo de ajuste</Label>
                <Select 
                  value={stockAdjustment.type} 
                  onValueChange={(value) => setStockAdjustment({ ...stockAdjustment, type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="add">
                      <div className="flex items-center gap-2">
                        <Plus className="w-4 h-4 text-green-600" />
                        Agregar stock
                      </div>
                    </SelectItem>
                    <SelectItem value="remove">
                      <div className="flex items-center gap-2">
                        <Minus className="w-4 h-4 text-red-600" />
                        Reducir stock
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Cantidad</Label>
                <Input
                  type="number"
                  value={stockAdjustment.quantity}
                  onChange={(e) => setStockAdjustment({ ...stockAdjustment, quantity: parseInt(e.target.value) || 0 })}
                  placeholder="0"
                />
              </div>

              <div>
                <Label>{t('dashboard.adjustmentReason')}</Label>
                <Input
                  value={stockAdjustment.reason}
                  onChange={(e) => setStockAdjustment({ ...stockAdjustment, reason: e.target.value })}
                  placeholder="Ej: Compra a proveedor, inventario físico..."
                />
              </div>

              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-700">
                  {t('dashboard.newStock')}: <span className="font-bold text-lg">
                    {stockAdjustment.type === 'add' 
                      ? selectedProduct.stock + stockAdjustment.quantity
                      : selectedProduct.stock - stockAdjustment.quantity
                    }
                  </span>
                </p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsInventoryDialogOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button 
              onClick={handleStockAdjustment}
              disabled={stockAdjustment.quantity <= 0 || !stockAdjustment.reason}
            >
              <Save className="w-4 h-4 mr-2" />
              {t('common.save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
