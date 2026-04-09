import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  Plus,
  Search,
  Filter,
  DollarSign,
  Calendar,
  TrendingDown,
  Receipt,
  Building,
  Zap,
  Users,
  Package,
  Megaphone,
  Wrench,
  MoreHorizontal,
  Edit,
  Trash2,
  FileText,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Expense } from '@/types';

interface ExpensesProps {
  expenses: Expense[];
  onAddExpense: (expense: Omit<Expense, 'id' | 'createdAt' | 'categoryName'>) => void;
  onUpdateExpense: (id: string, updates: Partial<Expense>) => void;
  onDeleteExpense: (id: string) => void;
  currentUserId: string;
  currentUserName: string;
}

const categoryIcons: Record<string, React.ElementType> = {
  rent: Building,
  utilities: Zap,
  salary: Users,
  supplies: Package,
  marketing: Megaphone,
  maintenance: Wrench,
  other: MoreHorizontal,
};

const categoryColors: Record<string, string> = {
  rent: 'bg-red-100 text-red-700',
  utilities: 'bg-blue-100 text-blue-700',
  salary: 'bg-green-100 text-green-700',
  supplies: 'bg-yellow-100 text-yellow-700',
  marketing: 'bg-purple-100 text-purple-700',
  maintenance: 'bg-orange-100 text-orange-700',
  other: 'bg-gray-100 text-gray-700',
};

const categoryNames: Record<string, string> = {
  rent: 'Alquiler',
  utilities: 'Servicios',
  salary: 'Salarios',
  supplies: 'Suministros',
  marketing: 'Marketing',
  maintenance: 'Mantenimiento',
  other: 'Otros',
};

export function Expenses({ expenses, onAddExpense, onUpdateExpense, onDeleteExpense, currentUserId, currentUserName }: ExpensesProps) {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);

  type ExpenseCategory = Expense['category'];
  
  // Form state
  const [formData, setFormData] = useState<{
    description: string;
    amount: number;
    category: ExpenseCategory;
    date: string;
    vendor: string;
    receiptNumber: string;
    notes: string;
  }>({
    description: '',
    amount: 0,
    category: 'other',
    date: new Date().toISOString().split('T')[0],
    vendor: '',
    receiptNumber: '',
    notes: '',
  });

  const filteredExpenses = expenses.filter((expense) => {
    const matchesSearch = 
      expense.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      expense.vendor?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || expense.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const totalExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

  const expensesByCategory = expenses.reduce((acc, expense) => {
    if (!acc[expense.category]) {
      acc[expense.category] = { total: 0, count: 0 };
    }
    acc[expense.category].total += expense.amount;
    acc[expense.category].count += 1;
    return acc;
  }, {} as Record<string, { total: number; count: number }>);

  const handleCreate = () => {
    onAddExpense({
      ...formData,
      employeeId: currentUserId,
      employeeName: currentUserName,
    });
    resetForm();
    setIsCreateDialogOpen(false);
  };

  const handleUpdate = () => {
    if (selectedExpense) {
      onUpdateExpense(selectedExpense.id, formData);
      setIsEditDialogOpen(false);
      setSelectedExpense(null);
    }
  };

  const handleEdit = (expense: Expense) => {
    setSelectedExpense(expense);
    setFormData({
      description: expense.description,
      amount: expense.amount,
      category: expense.category,
      date: expense.date.split('T')[0],
      vendor: expense.vendor || '',
      receiptNumber: expense.receiptNumber || '',
      notes: expense.notes || '',
    });
    setIsEditDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      description: '',
      amount: 0,
      category: 'other',
      date: new Date().toISOString().split('T')[0],
      vendor: '',
      receiptNumber: '',
      notes: '',
    });
  };

  const getCategoryBadge = (category: string) => {
    const Icon = categoryIcons[category] || MoreHorizontal;
    return (
      <Badge className={categoryColors[category] || 'bg-gray-100'}>
        <Icon className="w-3 h-3 mr-1" />
        {categoryNames[category] || 'Otros'}
      </Badge>
    );
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('expenses.title')}</h1>
          <p className="text-gray-500">{t('expenses.subtitle')}</p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          {t('expenses.newExpense')}
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Gastos</p>
                <p className="text-xl font-bold text-red-600">${totalExpenses.toFixed(2)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Receipt className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Registros</p>
                <p className="text-xl font-bold">{filteredExpenses.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {Object.entries(expensesByCategory)
          .sort((a, b) => b[1].total - a[1].total)
          .slice(0, 2)
          .map(([category, data]) => {
            const Icon = categoryIcons[category] || MoreHorizontal;
            return (
              <Card key={category}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${categoryColors[category].replace('text-', 'bg-').replace('100', '100')}`}>
                      <Icon className={`w-5 h-5 ${categoryColors[category].split(' ')[1]}`} />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">{categoryNames[category]}</p>
                      <p className="text-xl font-bold">${data.total.toFixed(2)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder={t('expenses.search')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-48">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder={t('expenses.filterCategory')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las categorías</SelectItem>
            {Object.entries(categoryNames).map(([key, name]) => (
              <SelectItem key={key} value={key}>{name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Expenses List */}
      <div className="space-y-3">
        <AnimatePresence>
          {filteredExpenses.map((expense) => {
            const Icon = categoryIcons[expense.category] || MoreHorizontal;
            return (
              <motion.div
                key={expense.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${categoryColors[expense.category].split(' ')[0]}`}>
                      <Icon className={`w-6 h-6 ${categoryColors[expense.category].split(' ')[1]}`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-gray-900">{expense.description}</h3>
                        {getCategoryBadge(expense.category)}
                      </div>
                      {expense.vendor && (
                        <p className="text-sm text-gray-500">{expense.vendor}</p>
                      )}
                      <p className="text-xs text-gray-400">
                        {new Date(expense.date).toLocaleDateString('es')} • {expense.employeeName}
                        {expense.receiptNumber && ` • Recibo: ${expense.receiptNumber}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-lg font-bold text-red-600">-${expense.amount.toFixed(2)}</p>
                    </div>

                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEdit(expense)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-red-600 hover:text-red-700"
                        onClick={() => onDeleteExpense(expense.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
                {expense.notes && (
                  <div className="mt-3 pt-3 border-t text-sm text-gray-500">
                    <span className="font-medium">Notas:</span> {expense.notes}
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
        
        {filteredExpenses.length === 0 && (
          <div className="text-center py-12">
            <Receipt className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900">{t('expenses.noExpenses')}</h3>
            <p className="text-gray-500">{t('expenses.createFirst')}</p>
          </div>
        )}
      </div>

      {/* Create Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{t('expenses.newExpense')}</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label>{t('expenses.description')}</Label>
              <Input
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Ej. Alquiler mensual"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{t('expenses.amount')}</Label>
                <Input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
                  placeholder="0.00"
                />
              </div>
              <div>
                <Label>{t('expenses.category')}</Label>
                <Select 
                  value={formData.category} 
                  onValueChange={(value) => setFormData({ ...formData, category: value as ExpenseCategory })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(categoryNames).map(([key, name]) => (
                      <SelectItem key={key} value={key}>{name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>{t('expenses.date')}</Label>
              <Input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{t('expenses.vendor')}</Label>
                <Input
                  value={formData.vendor}
                  onChange={(e) => setFormData({ ...formData, vendor: e.target.value })}
                  placeholder="Proveedor (opcional)"
                />
              </div>
              <div>
                <Label>{t('expenses.receiptNumber')}</Label>
                <Input
                  value={formData.receiptNumber}
                  onChange={(e) => setFormData({ ...formData, receiptNumber: e.target.value })}
                  placeholder="Número de recibo"
                />
              </div>
            </div>

            <div>
              <Label>{t('expenses.notes')}</Label>
              <Input
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Notas adicionales..."
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button 
              onClick={handleCreate}
              disabled={!formData.description || formData.amount <= 0}
            >
              {t('expenses.save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{t('expenses.editExpense')}</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label>{t('expenses.description')}</Label>
              <Input
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{t('expenses.amount')}</Label>
                <Input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div>
                <Label>{t('expenses.category')}</Label>
                <Select 
                  value={formData.category} 
                  onValueChange={(value) => setFormData({ ...formData, category: value as ExpenseCategory })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(categoryNames).map(([key, name]) => (
                      <SelectItem key={key} value={key}>{name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>{t('expenses.date')}</Label>
              <Input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{t('expenses.vendor')}</Label>
                <Input
                  value={formData.vendor}
                  onChange={(e) => setFormData({ ...formData, vendor: e.target.value })}
                />
              </div>
              <div>
                <Label>{t('expenses.receiptNumber')}</Label>
                <Input
                  value={formData.receiptNumber}
                  onChange={(e) => setFormData({ ...formData, receiptNumber: e.target.value })}
                />
              </div>
            </div>

            <div>
              <Label>{t('expenses.notes')}</Label>
              <Input
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button onClick={handleUpdate}>
              {t('expenses.update')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
