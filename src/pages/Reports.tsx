import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  Calendar,
  Download,
  Filter,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Order, Customer, Product, Expense, Transaction } from '@/types';

interface ReportsProps {
  orders: Order[];
  customers: Customer[];
  products: Product[];
  expenses: Expense[];
  transactions: Transaction[];
}

export function Reports({ orders, customers, products, expenses, transactions }: ReportsProps) {
  const { t } = useTranslation();
  const [dateRange, setDateRange] = useState('7');
  const [reportType, setReportType] = useState('sales');

  const dateRanges = [
    { value: '7', label: 'Últimos 7 días' },
    { value: '30', label: 'Últimos 30 días' },
    { value: '90', label: 'Últimos 3 meses' },
    { value: '365', label: 'Último año' },
  ];

  const getStartDate = (days: string) => {
    const date = new Date();
    date.setDate(date.getDate() - parseInt(days));
    return date.toISOString();
  };

  const filteredData = useMemo(() => {
    const startDate = getStartDate(dateRange);
    
    return {
      orders: orders.filter((o) => o.createdAt >= startDate),
      expenses: expenses.filter((e) => e.date >= startDate),
      transactions: transactions.filter((t) => t.date >= startDate),
    };
  }, [orders, expenses, transactions, dateRange]);

  const stats = useMemo(() => {
    const totalSales = filteredData.orders
      .filter((o) => o.status === 'completed')
      .reduce((sum, o) => sum + o.total, 0);
    
    const totalOrders = filteredData.orders.filter((o) => o.status === 'completed').length;
    
    const totalExpenses = filteredData.expenses.reduce((sum, e) => sum + e.amount, 0);
    
    const netProfit = totalSales - totalExpenses;
    
    const avgOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;
    
    const creditSales = filteredData.orders
      .filter((o) => o.isCredit && o.status === 'completed')
      .reduce((sum, o) => sum + o.total, 0);
    
    const pendingDebt = customers.reduce((sum, c) => sum + c.debt, 0);
    
    return {
      totalSales,
      totalOrders,
      totalExpenses,
      netProfit,
      avgOrderValue,
      creditSales,
      pendingDebt,
    };
  }, [filteredData, customers]);

  const topProducts = useMemo(() => {
    const productSales: Record<string, { name: string; quantity: number; revenue: number }> = {};
    
    filteredData.orders
      .filter((o) => o.status === 'completed')
      .forEach((order) => {
        order.items.forEach((item) => {
          if (!productSales[item.productId]) {
            productSales[item.productId] = {
              name: item.name,
              quantity: 0,
              revenue: 0,
            };
          }
          productSales[item.productId].quantity += item.quantity;
          productSales[item.productId].revenue += item.subtotal;
        });
      });
    
    return Object.values(productSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [filteredData.orders]);

  const topCustomers = useMemo(() => {
    return [...customers]
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, 5);
  }, [customers]);

  const expensesByCategory = useMemo(() => {
    const categories: Record<string, { name: string; amount: number; color: string }> = {};
    const colors: Record<string, string> = {
      rent: 'bg-red-500',
      utilities: 'bg-blue-500',
      salary: 'bg-green-500',
      supplies: 'bg-yellow-500',
      marketing: 'bg-purple-500',
      maintenance: 'bg-orange-500',
      other: 'bg-gray-500',
    };
    
    filteredData.expenses.forEach((expense) => {
      if (!categories[expense.category]) {
        categories[expense.category] = {
          name: expense.categoryName,
          amount: 0,
          color: colors[expense.category] || 'bg-gray-500',
        };
      }
      categories[expense.category].amount += expense.amount;
    });
    
    return Object.values(categories).sort((a, b) => b.amount - a.amount);
  }, [filteredData.expenses]);

  const dailySales = useMemo(() => {
    const sales: Record<string, number> = {};
    const days = parseInt(dateRange);
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      sales[date.toISOString().split('T')[0]] = 0;
    }
    
    filteredData.orders
      .filter((o) => o.status === 'completed')
      .forEach((order) => {
        const date = order.createdAt.split('T')[0];
        if (sales[date] !== undefined) {
          sales[date] += order.total;
        }
      });
    
    return Object.entries(sales).map(([date, amount]) => ({
      date,
      amount,
    }));
  }, [filteredData.orders, dateRange]);

  const maxDailySale = Math.max(...dailySales.map((d) => d.amount), 1);

  const exportReport = () => {
    const reportData = {
      fecha: new Date().toISOString(),
      rango: dateRanges.find((r) => r.value === dateRange)?.label,
      estadisticas: stats,
      productosTop: topProducts,
      clientesTop: topCustomers,
    };
    
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('reports.title')}</h1>
          <p className="text-gray-500">{t('reports.subtitle')}</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-40">
              <Calendar className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {dateRanges.map((range) => (
                <SelectItem key={range.value} value={range.value}>
                  {range.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={exportReport}>
            <Download className="w-4 h-4 mr-2" />
            {t('reports.export')}
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              {t('reports.totalSales')}
            </CardTitle>
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-green-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              ${stats.totalSales.toFixed(2)}
            </div>
            <div className="flex items-center text-sm text-green-600 mt-1">
              <ArrowUpRight className="w-4 h-4 mr-1" />
              <span>{filteredData.orders.filter((o) => o.status === 'completed').length} órdenes</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              {t('reports.expenses')}
            </CardTitle>
            <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
              <TrendingDown className="w-5 h-5 text-red-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              ${stats.totalExpenses.toFixed(2)}
            </div>
            <div className="flex items-center text-sm text-red-600 mt-1">
              <ArrowDownRight className="w-4 h-4 mr-1" />
              <span>{filteredData.expenses.length} gastos</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              {t('reports.netProfit')}
            </CardTitle>
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${stats.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              ${stats.netProfit.toFixed(2)}
            </div>
            <div className="flex items-center text-sm text-gray-500 mt-1">
              <span>Margen: {stats.totalSales > 0 ? ((stats.netProfit / stats.totalSales) * 100).toFixed(1) : 0}%</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              {t('reports.avgOrder')}
            </CardTitle>
            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
              <ShoppingCart className="w-5 h-5 text-purple-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              ${stats.avgOrderValue.toFixed(2)}
            </div>
            <div className="flex items-center text-sm text-gray-500 mt-1">
              <span>Venta promedio</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={reportType} onValueChange={setReportType} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4 lg:w-auto">
          <TabsTrigger value="sales">{t('reports.salesTab')}</TabsTrigger>
          <TabsTrigger value="products">{t('reports.productsTab')}</TabsTrigger>
          <TabsTrigger value="customers">{t('reports.customersTab')}</TabsTrigger>
          <TabsTrigger value="expenses">{t('reports.expensesTab')}</TabsTrigger>
        </TabsList>

        {/* Sales Tab */}
        <TabsContent value="sales" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                {t('reports.salesChart')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dailySales.map((day, index) => (
                  <div key={day.date} className="flex items-center gap-4">
                    <div className="w-20 text-sm text-gray-500">
                      {new Date(day.date).toLocaleDateString('es', { month: 'short', day: 'numeric' })}
                    </div>
                    <div className="flex-1 h-8 bg-gray-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(day.amount / maxDailySale) * 100}%` }}
                        transition={{ duration: 0.5, delay: index * 0.05 }}
                        className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full"
                      />
                    </div>
                    <div className="w-24 text-right font-medium">
                      ${day.amount.toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>{t('reports.creditSales')}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-orange-600">
                  ${stats.creditSales.toFixed(2)}
                </div>
                <p className="text-gray-500 mt-2">
                  {t('reports.pendingDebt')}: <span className="font-semibold text-red-600">${stats.pendingDebt.toFixed(2)}</span>
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t('reports.paymentMethods')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {['cash', 'card', 'transfer', 'credit'].map((method) => {
                  const amount = filteredData.orders
                    .filter((o) => o.paymentMethod === method && o.status === 'completed')
                    .reduce((sum, o) => sum + o.total, 0);
                  const percentage = stats.totalSales > 0 ? (amount / stats.totalSales) * 100 : 0;
                  
                  return (
                    <div key={method} className="flex items-center justify-between">
                      <span className="text-sm capitalize">{t(`payment.${method}`)}</span>
                      <div className="flex items-center gap-3">
                        <div className="w-32 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary-500 rounded-full"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium w-16 text-right">
                          ${amount.toFixed(0)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Products Tab */}
        <TabsContent value="products" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="w-5 h-5" />
                {t('reports.topProducts')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topProducts.map((product, index) => (
                  <motion.div
                    key={product.name}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center font-bold text-primary-700">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{product.name}</p>
                      <p className="text-sm text-gray-500">
                        {product.quantity} unidades vendidas
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600">${product.revenue.toFixed(2)}</p>
                      <p className="text-sm text-gray-500">Ingresos</p>
                    </div>
                  </motion.div>
                ))}
                {topProducts.length === 0 && (
                  <p className="text-center text-gray-500 py-8">No hay datos de ventas</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Customers Tab */}
        <TabsContent value="customers" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                {t('reports.topCustomers')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topCustomers.map((customer, index) => (
                  <motion.div
                    key={customer.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="w-8 h-8 rounded-full bg-pink-100 flex items-center justify-center font-bold text-pink-700">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{customer.name}</p>
                      <p className="text-sm text-gray-500">
                        {customer.orders} órdenes
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600">${customer.totalSpent.toFixed(2)}</p>
                      {customer.debt > 0 && (
                        <p className="text-sm text-red-500">Deuda: ${customer.debt.toFixed(2)}</p>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Expenses Tab */}
        <TabsContent value="expenses" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="w-5 h-5" />
                {t('reports.expensesByCategory')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {expensesByCategory.map((category) => (
                  <div key={category.name} className="flex items-center gap-4">
                    <div className={`w-4 h-4 rounded-full ${category.color}`} />
                    <div className="flex-1">
                      <p className="font-medium">{category.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">${category.amount.toFixed(2)}</p>
                      <p className="text-sm text-gray-500">
                        {stats.totalExpenses > 0 ? ((category.amount / stats.totalExpenses) * 100).toFixed(1) : 0}%
                      </p>
                    </div>
                  </div>
                ))}
                {expensesByCategory.length === 0 && (
                  <p className="text-center text-gray-500 py-8">No hay gastos registrados</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
