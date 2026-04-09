import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Eye,
  Printer,
  CreditCard,
  DollarSign,
  CheckCircle,
  Clock,
  AlertCircle,
  XCircle,
  Calendar,
  User,
  Package,
  TrendingUp,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Order, CreditPayment } from '@/types';

interface OrdersProps {
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, status: Order['status']) => void;
  onUpdateCreditPayment: (orderId: string, amount: number) => void;
  getCustomerPayments: (customerId: string) => CreditPayment[];
  currentUserId: string;
}

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-700',
  processing: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

const PAYMENT_STATUS_COLORS = {
  pending: 'bg-gray-100 text-gray-700',
  partial: 'bg-yellow-100 text-yellow-700',
  paid: 'bg-green-100 text-green-700',
  overdue: 'bg-red-100 text-red-700',
};

export function Orders({
  orders,
  onUpdateOrderStatus,
  onUpdateCreditPayment,
}: OrdersProps) {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  const filteredOrders = orders.filter((order) => {
    const matchesSearch = 
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    const matchesTab = 
      activeTab === 'all' ? true :
      activeTab === 'credit' ? order.isCredit :
      activeTab === 'cash' ? !order.isCredit :
      activeTab === 'overdue' ? (order.isCredit && order.creditStatus === 'overdue') :
      true;
    return matchesSearch && matchesStatus && matchesTab;
  });

  const creditOrders = orders.filter(o => o.isCredit);
  const pendingCredit = creditOrders.filter(o => o.creditStatus === 'pending' || o.creditStatus === 'partial');
  const overdueOrders = creditOrders.filter(o => {
    if (!o.dueDate) return false;
    return new Date(o.dueDate) < new Date() && o.creditStatus !== 'paid';
  });

  const totalCreditSales = creditOrders.reduce((sum, o) => sum + o.total, 0);
  const totalAmountDue = pendingCredit.reduce((sum, o) => sum + o.amountDue, 0);

  const openDetails = (order: Order) => {
    setSelectedOrder(order);
    setIsDetailsOpen(true);
  };

  const openPayment = (order: Order) => {
    setSelectedOrder(order);
    setPaymentAmount(order.amountDue.toString());
    setIsPaymentOpen(true);
  };

  const handlePayment = () => {
    if (selectedOrder && paymentAmount) {
      const amount = parseFloat(paymentAmount);
      if (amount > 0 && amount <= selectedOrder.amountDue) {
        onUpdateCreditPayment(selectedOrder.id, amount);
        setIsPaymentOpen(false);
        setPaymentAmount('');
      }
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6"
      >
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('orders.title')}</h1>
          <p className="text-gray-500">{orders.length} órdenes registradas</p>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6"
      >
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
              <Package className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Órdenes</p>
              <p className="text-2xl font-bold">{orders.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Ventas a Crédito</p>
              <p className="text-2xl font-bold">{creditOrders.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Por Cobrar</p>
              <p className="text-2xl font-bold">${totalAmountDue.toLocaleString()}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Vencidas</p>
              <p className="text-2xl font-bold">{overdueOrders.length}</p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col md:flex-row gap-4 mb-6"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input
            placeholder={t('orders.search')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder={t('orders.filterByStatus')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('orders.allOrders')}</SelectItem>
            <SelectItem value="pending">{t('orders.pending')}</SelectItem>
            <SelectItem value="processing">{t('orders.processing')}</SelectItem>
            <SelectItem value="completed">{t('orders.completed')}</SelectItem>
            <SelectItem value="cancelled">{t('orders.cancelled')}</SelectItem>
          </SelectContent>
        </Select>
      </motion.div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
        <TabsList>
          <TabsTrigger value="all">Todas</TabsTrigger>
          <TabsTrigger value="cash">Efectivo</TabsTrigger>
          <TabsTrigger value="credit">Crédito</TabsTrigger>
          <TabsTrigger value="overdue">Vencidas</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Orders Table */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">{t('orders.orderNumber')}</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">{t('orders.customer')}</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">{t('orders.date')}</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">{t('orders.total')}</th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-gray-500">{t('orders.status')}</th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-gray-500">{t('orders.paymentStatus')}</th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-gray-500">{t('common.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <span className="font-medium">{order.id}</span>
                      </td>
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-medium text-sm">{order.customerName}</p>
                          <p className="text-xs text-gray-500">{order.items.length} productos</p>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm">
                          {new Date(order.createdAt).toLocaleDateString('es-ES')}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <span className="font-semibold">${order.total.toLocaleString()}</span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <Badge className={STATUS_COLORS[order.status]}>
                          {t(`orders.${order.status}`)}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {order.isCredit ? (
                          <Badge className={PAYMENT_STATUS_COLORS[order.creditStatus]}>
                            {order.creditStatus === 'pending' && 'Pendiente'}
                            {order.creditStatus === 'partial' && 'Parcial'}
                            {order.creditStatus === 'paid' && 'Pagado'}
                            {order.creditStatus === 'overdue' && 'Vencido'}
                          </Badge>
                        ) : (
                          <Badge className="bg-green-100 text-green-700">Pagado</Badge>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex justify-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openDetails(order)}
                            className="h-8 w-8"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          {order.isCredit && order.amountDue > 0 && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openPayment(order)}
                              className="h-8 w-8 text-green-600"
                            >
                              <DollarSign className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Empty State */}
      {filteredOrders.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
          <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900">{t('orders.noOrders')}</h3>
          <p className="text-gray-500">No hay órdenes que coincidan con los filtros</p>
        </motion.div>
      )}

      {/* Order Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{t('orders.orderDetails')} - {selectedOrder?.id}</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="py-4">
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-500">Cliente:</span>
                  <span className="font-medium">{selectedOrder.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Fecha:</span>
                  <span>{new Date(selectedOrder.createdAt).toLocaleString('es-ES')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Empleado:</span>
                  <span>{selectedOrder.employeeName}</span>
                </div>
                
                <div className="border-t pt-4">
                  <p className="font-medium mb-2">Productos:</p>
                  <div className="space-y-2">
                    {selectedOrder.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-sm">
                        <span>{item.quantity}x {item.name}</span>
                        <span>${item.subtotal.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Subtotal:</span>
                    <span>${selectedOrder.subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Impuesto:</span>
                    <span>${selectedOrder.tax.toLocaleString()}</span>
                  </div>
                  {selectedOrder.discount > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Descuento:</span>
                      <span className="text-green-600">-${selectedOrder.discount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total:</span>
                    <span className="text-primary-600">${selectedOrder.total.toLocaleString()}</span>
                  </div>
                </div>

                {selectedOrder.isCredit && (
                  <div className="border-t pt-4 bg-amber-50 rounded-lg p-4">
                    <p className="font-medium text-amber-900 mb-2">Información de Crédito</p>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-amber-700">Monto pagado:</span>
                        <span>${selectedOrder.amountPaid.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-amber-700">Saldo pendiente:</span>
                        <span className="font-semibold">${selectedOrder.amountDue.toLocaleString()}</span>
                      </div>
                      {selectedOrder.dueDate && (
                        <div className="flex justify-between">
                          <span className="text-amber-700">Fecha de vencimiento:</span>
                          <span>{new Date(selectedOrder.dueDate).toLocaleDateString('es-ES')}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Payment Dialog */}
      <Dialog open={isPaymentOpen} onOpenChange={setIsPaymentOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Registrar Pago - {selectedOrder?.id}</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="py-4">
              <div className="bg-amber-50 rounded-lg p-4 mb-4">
                <p className="text-sm text-amber-700">Saldo pendiente</p>
                <p className="text-2xl font-bold text-amber-900">${selectedOrder.amountDue.toLocaleString()}</p>
              </div>
              <div>
                <Label>Monto del pago</Label>
                <Input
                  type="number"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  max={selectedOrder.amountDue}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPaymentOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button onClick={handlePayment} disabled={!paymentAmount || parseFloat(paymentAmount) <= 0}>
              Registrar Pago
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
