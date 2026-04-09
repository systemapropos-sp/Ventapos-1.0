import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  ArrowDownLeft,
  ArrowUpRight,
  RefreshCcw,
  DollarSign,
  Calendar,
  Filter,
  Search,
  TrendingUp,
  TrendingDown,
  Wallet,
  CreditCard,
  Banknote,
  ArrowRightLeft,
  FileText,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Transaction } from '@/types';

interface TransactionsProps {
  transactions: Transaction[];
}

const typeConfig: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  income: { label: 'Ingreso', color: 'bg-green-100 text-green-700', icon: ArrowDownLeft },
  expense: { label: 'Gasto', color: 'bg-red-100 text-red-700', icon: ArrowUpRight },
  refund: { label: 'Reembolso', color: 'bg-blue-100 text-blue-700', icon: RefreshCcw },
  transfer: { label: 'Transferencia', color: 'bg-purple-100 text-purple-700', icon: ArrowRightLeft },
};

const paymentMethodIcons: Record<string, React.ElementType> = {
  cash: Banknote,
  card: CreditCard,
  transfer: ArrowRightLeft,
};

export function Transactions({ transactions }: TransactionsProps) {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [dateRange, setDateRange] = useState('7');

  const dateRanges = [
    { value: '7', label: 'Últimos 7 días' },
    { value: '30', label: 'Últimos 30 días' },
    { value: '90', label: 'Últimos 3 meses' },
    { value: 'all', label: 'Todo el tiempo' },
  ];

  const getStartDate = (days: string) => {
    if (days === 'all') return '2000-01-01';
    const date = new Date();
    date.setDate(date.getDate() - parseInt(days));
    return date.toISOString();
  };

  const filteredTransactions = useMemo(() => {
    const startDate = getStartDate(dateRange);
    
    return transactions.filter((transaction) => {
      const matchesSearch = 
        transaction.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        transaction.notes?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = typeFilter === 'all' || transaction.type === typeFilter;
      const matchesDate = transaction.date >= startDate;
      return matchesSearch && matchesType && matchesDate;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, searchTerm, typeFilter, dateRange]);

  const stats = useMemo(() => {
    const income = filteredTransactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expenses = filteredTransactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const refunds = filteredTransactions
      .filter((t) => t.type === 'refund')
      .reduce((sum, t) => sum + t.amount, 0);
    
    return {
      income,
      expenses,
      refunds,
      balance: income - expenses - refunds,
      count: filteredTransactions.length,
    };
  }, [filteredTransactions]);

  const transactionsByType = useMemo(() => {
    const grouped: Record<string, Transaction[]> = {
      income: [],
      expense: [],
      refund: [],
      transfer: [],
    };
    
    filteredTransactions.forEach((t) => {
      if (grouped[t.type]) {
        grouped[t.type].push(t);
      }
    });
    
    return grouped;
  }, [filteredTransactions]);

  const getTypeBadge = (type: string) => {
    const config = typeConfig[type] || typeConfig.expense;
    const Icon = config.icon;
    return (
      <Badge className={config.color}>
        <Icon className="w-3 h-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  const getPaymentMethodIcon = (method?: string) => {
    const Icon = paymentMethodIcons[method || 'cash'] || Banknote;
    return <Icon className="w-4 h-4" />;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('transactions.title')}</h1>
          <p className="text-gray-500">{t('transactions.subtitle')}</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Ingresos</p>
                <p className="text-xl font-bold text-green-600">${stats.income.toFixed(2)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Gastos</p>
                <p className="text-xl font-bold text-red-600">${stats.expenses.toFixed(2)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <RefreshCcw className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Reembolsos</p>
                <p className="text-xl font-bold text-blue-600">${stats.refunds.toFixed(2)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <Wallet className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Balance</p>
                <p className={`text-xl font-bold ${stats.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ${stats.balance.toFixed(2)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder={t('transactions.search')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-40">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder={t('transactions.filterType')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los tipos</SelectItem>
            <SelectItem value="income">Ingresos</SelectItem>
            <SelectItem value="expense">Gastos</SelectItem>
            <SelectItem value="refund">Reembolsos</SelectItem>
            <SelectItem value="transfer">Transferencias</SelectItem>
          </SelectContent>
        </Select>
        <Select value={dateRange} onValueChange={setDateRange}>
          <SelectTrigger className="w-44">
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
      </div>

      {/* Transactions List */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5 lg:w-auto">
          <TabsTrigger value="all">
            Todos ({filteredTransactions.length})
          </TabsTrigger>
          <TabsTrigger value="income">
            Ingresos ({transactionsByType.income.length})
          </TabsTrigger>
          <TabsTrigger value="expense">
            Gastos ({transactionsByType.expense.length})
          </TabsTrigger>
          <TabsTrigger value="refund">
            Reembolsos ({transactionsByType.refund.length})
          </TabsTrigger>
          <TabsTrigger value="transfer">
            Transferencias ({transactionsByType.transfer.length})
          </TabsTrigger>
        </TabsList>

        {['all', 'income', 'expense', 'refund', 'transfer'].map((tabType) => (
          <TabsContent key={tabType} value={tabType} className="space-y-3">
            <AnimatePresence>
              {(tabType === 'all' ? filteredTransactions : transactionsByType[tabType] || [])
                .map((transaction) => (
                  <motion.div
                    key={transaction.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${typeConfig[transaction.type]?.color.split(' ')[0] || 'bg-gray-100'}`}>
                          {React.createElement(typeConfig[transaction.type]?.icon || DollarSign, {
                            className: `w-6 h-6 ${typeConfig[transaction.type]?.color.split(' ')[1] || 'text-gray-600'}`,
                          })}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-gray-900">{transaction.description}</h3>
                            {getTypeBadge(transaction.type)}
                          </div>
                          <p className="text-xs text-gray-400">
                            {new Date(transaction.date).toLocaleDateString('es', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })} • {transaction.employeeName}
                          </p>
                          {transaction.relatedType && (
                            <p className="text-xs text-gray-500">
                              {transaction.relatedType === 'order' && 'Venta'}
                              {transaction.relatedType === 'expense' && 'Gasto'}
                              {transaction.relatedType === 'customer_payment' && 'Pago de cliente'}
                              {transaction.relatedId && ` #${transaction.relatedId}`}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        {transaction.paymentMethod && (
                          <div className="flex items-center gap-1 text-gray-500">
                            {getPaymentMethodIcon(transaction.paymentMethod)}
                            <span className="text-sm capitalize">{t(`payment.${transaction.paymentMethod}`)}</span>
                          </div>
                        )}
                        <div className="text-right">
                          <p className={`text-lg font-bold ${
                            transaction.type === 'income' ? 'text-green-600' :
                            transaction.type === 'expense' ? 'text-red-600' :
                            transaction.type === 'refund' ? 'text-blue-600' :
                            'text-purple-600'
                          }`}>
                            {transaction.type === 'income' ? '+' : transaction.type === 'expense' ? '-' : ''}
                            ${transaction.amount.toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </div>
                    {transaction.notes && (
                      <div className="mt-3 pt-3 border-t text-sm text-gray-500">
                        <span className="font-medium">Notas:</span> {transaction.notes}
                      </div>
                    )}
                  </motion.div>
                ))}
            </AnimatePresence>
            
            {(tabType === 'all' ? filteredTransactions : transactionsByType[tabType] || []).length === 0 && (
              <div className="text-center py-12">
                <ArrowRightLeft className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900">No hay transacciones</h3>
                <p className="text-gray-500">No se encontraron transacciones en este período</p>
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
