import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  UserCircle,
  Mail,
  Phone,
  DollarSign,
  Percent,
  MapPin,
  CheckCircle,
  XCircle,
  Shield,
  User,
  Users,
  Briefcase,
  Calendar,
  Wallet,
  TrendingUp,
  HandCoins,
  Receipt,
  CreditCard,
  History,
  ArrowRightLeft,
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
import { ScrollArea } from '@/components/ui/scroll-area';
import type { Employee, EmployeeLoan, Payroll, SalaryType } from '@/types';
import { format } from 'date-fns';

interface EmployeesProps {
  employees: Employee[];
  loans: EmployeeLoan[];
  payrolls: Payroll[];
  onAddEmployee: (employee: Omit<Employee, 'id' | 'createdAt'>) => void;
  onUpdateEmployee: (id: string, updates: Partial<Employee>) => void;
  onDeleteEmployee: (id: string) => void;
  onToggleStatus: (id: string) => void;
  onAddLoan: (employeeId: string, amount: number, reason?: string) => void;
  onPayLoan: (loanId: string, amount: number, notes?: string) => void;
  onProcessPayroll: (employeeId: string, period: string, commissionAmount?: number, deductions?: number) => void;
  onMarkPayrollPaid: (payrollId: string) => void;
  getEmployeeLoans: (employeeId: string) => EmployeeLoan[];
  getEmployeePayrolls: (employeeId: string) => Payroll[];
}

const ROLE_COLORS = {
  owner: 'bg-purple-100 text-purple-700 border-purple-200',
  manager: 'bg-blue-100 text-blue-700 border-blue-200',
  cashier: 'bg-green-100 text-green-700 border-blue-200',
  staff: 'bg-gray-100 text-gray-700 border-gray-200',
};

const ROLE_ICONS = {
  owner: Shield,
  manager: Briefcase,
  cashier: DollarSign,
  staff: User,
};

const SALARY_TYPE_LABELS: Record<SalaryType, string> = {
  hourly: 'Por Hora',
  daily: 'Por Día',
  biweekly: 'Por Quincena',
  monthly: 'Por Mes',
};

const SALARY_TYPE_COLORS: Record<SalaryType, string> = {
  hourly: 'bg-blue-50 text-blue-700 border-blue-200',
  daily: 'bg-green-50 text-green-700 border-green-200',
  biweekly: 'bg-orange-50 text-orange-700 border-orange-200',
  monthly: 'bg-purple-50 text-purple-700 border-purple-200',
};

export function Employees({
  employees,
  loans,
  payrolls,
  onAddEmployee,
  onUpdateEmployee,
  onDeleteEmployee,
  onToggleStatus,
  onAddLoan,
  onPayLoan,
  onProcessPayroll,
  onMarkPayrollPaid,
  getEmployeeLoans,
  getEmployeePayrolls,
}: EmployeesProps) {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isLoanDialogOpen, setIsLoanDialogOpen] = useState(false);
  const [isPayLoanDialogOpen, setIsPayLoanDialogOpen] = useState(false);
  const [isPayrollDialogOpen, setIsPayrollDialogOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [selectedLoan, setSelectedLoan] = useState<EmployeeLoan | null>(null);
  const [activeTab, setActiveTab] = useState('employees');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'staff' as Employee['role'],
    pin: '',
    salaryType: 'hourly' as SalaryType,
    salaryAmount: 0,
    hourlyRate: 0,
    dailyRate: 0,
    biweeklyRate: 0,
    commissionRate: 0,
    isActive: true,
    address: '',
    emergencyContact: '',
    startDate: new Date().toISOString().split('T')[0],
  });

  const [loanData, setLoanData] = useState({ amount: 0, reason: '' });
  const [payLoanData, setPayLoanData] = useState({ amount: 0, notes: '' });
  const [payrollData, setPayrollData] = useState({
    period: format(new Date(), 'yyyy-MM'),
    commissionAmount: 0,
    deductions: 0,
  });

  const filteredEmployees = employees.filter((employee) =>
    employee.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    employee.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    employee.phone.includes(searchQuery)
  );

  const activeEmployees = employees.filter(e => e.isActive);
  const inactiveEmployees = employees.filter(e => !e.isActive);

  const handleAddEmployee = () => {
    onAddEmployee(formData);
    setIsAddDialogOpen(false);
    resetForm();
  };

  const handleUpdateEmployee = () => {
    if (selectedEmployee) {
      onUpdateEmployee(selectedEmployee.id, formData);
      setIsEditDialogOpen(false);
      resetForm();
    }
  };

  const handleDeleteEmployee = (employee: Employee) => {
    if (confirm(t('employees.confirmDelete'))) {
      onDeleteEmployee(employee.id);
    }
  };

  const openEditDialog = (employee: Employee) => {
    setSelectedEmployee(employee);
    setFormData({
      name: employee.name,
      email: employee.email,
      phone: employee.phone,
      role: employee.role,
      pin: employee.pin,
      salaryType: employee.salaryType || 'hourly',
      salaryAmount: employee.salaryAmount || 0,
      hourlyRate: employee.hourlyRate || 0,
      dailyRate: employee.dailyRate || 0,
      biweeklyRate: employee.biweeklyRate || 0,
      commissionRate: employee.commissionRate || 0,
      isActive: employee.isActive,
      address: employee.address || '',
      emergencyContact: employee.emergencyContact || '',
      startDate: employee.startDate.split('T')[0],
    });
    setIsEditDialogOpen(true);
  };

  const openLoanDialog = (employee: Employee) => {
    setSelectedEmployee(employee);
    setLoanData({ amount: 0, reason: '' });
    setIsLoanDialogOpen(true);
  };

  const openPayLoanDialog = (employee: Employee, loan: EmployeeLoan) => {
    setSelectedEmployee(employee);
    setSelectedLoan(loan);
    setPayLoanData({ amount: 0, notes: '' });
    setIsPayLoanDialogOpen(true);
  };

  const openPayrollDialog = (employee: Employee) => {
    setSelectedEmployee(employee);
    setPayrollData({
      period: format(new Date(), 'yyyy-MM'),
      commissionAmount: 0,
      deductions: 0,
    });
    setIsPayrollDialogOpen(true);
  };

  const handleAddLoan = () => {
    if (selectedEmployee && loanData.amount > 0) {
      onAddLoan(selectedEmployee.id, loanData.amount, loanData.reason);
      setIsLoanDialogOpen(false);
      setLoanData({ amount: 0, reason: '' });
    }
  };

  const handlePayLoan = () => {
    if (selectedLoan && payLoanData.amount > 0) {
      onPayLoan(selectedLoan.id, payLoanData.amount, payLoanData.notes);
      setIsPayLoanDialogOpen(false);
      setPayLoanData({ amount: 0, notes: '' });
      setSelectedLoan(null);
    }
  };

  const handleProcessPayroll = () => {
    if (selectedEmployee) {
      onProcessPayroll(
        selectedEmployee.id,
        payrollData.period,
        payrollData.commissionAmount,
        payrollData.deductions
      );
      setIsPayrollDialogOpen(false);
      setPayrollData({ period: format(new Date(), 'yyyy-MM'), commissionAmount: 0, deductions: 0 });
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      role: 'staff',
      pin: '',
      salaryType: 'hourly',
      salaryAmount: 0,
      hourlyRate: 0,
      dailyRate: 0,
      biweeklyRate: 0,
      commissionRate: 0,
      isActive: true,
      address: '',
      emergencyContact: '',
      startDate: new Date().toISOString().split('T')[0],
    });
    setSelectedEmployee(null);
  };

  const getSalaryDisplay = (employee: Employee) => {
    const type = employee.salaryType || 'hourly';
    const amount = employee.salaryAmount || employee.hourlyRate || 0;
    return `${SALARY_TYPE_LABELS[type]}: $${amount}`;
  };

  const EmployeeForm = ({ isEdit = false }: { isEdit?: boolean }) => (
    <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto pr-2">
      <div className="bg-gray-50 rounded-xl p-4">
        <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
          <User className="w-4 h-4" />
          Información Personal
        </h4>
        <div className="space-y-3">
          <div>
            <Label className="text-gray-700">{t('employees.name')} *</Label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Nombre completo"
              className="mt-1"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-gray-700">{t('employees.email')} *</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="correo@ejemplo.com"
                className="mt-1"
              />
            </div>
            <div>
              <Label className="text-gray-700">{t('employees.phone')} *</Label>
              <Input
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="555-0000"
                className="mt-1"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gray-50 rounded-xl p-4">
        <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
          <Shield className="w-4 h-4" />
          Rol y Acceso
        </h4>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-gray-700">{t('employees.role')} *</Label>
            <Select
              value={formData.role}
              onValueChange={(value: Employee['role']) => setFormData({ ...formData, role: value })}
            >
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="owner">{t('employees.owner')}</SelectItem>
                <SelectItem value="manager">{t('employees.manager')}</SelectItem>
                <SelectItem value="cashier">{t('employees.cashier')}</SelectItem>
                <SelectItem value="staff">{t('employees.staff')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-gray-700">{t('employees.pin')} *</Label>
            <Input
              type="password"
              value={formData.pin}
              onChange={(e) => setFormData({ ...formData, pin: e.target.value })}
              placeholder="PIN de acceso"
              className="mt-1"
            />
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
        <h4 className="text-sm font-semibold text-green-800 mb-3 flex items-center gap-2">
          <Wallet className="w-4 h-4" />
          Información Salarial
        </h4>
        <div className="space-y-3">
          <div>
            <Label className="text-green-700">Tipo de Salario *</Label>
            <Select
              value={formData.salaryType}
              onValueChange={(value: SalaryType) => setFormData({ ...formData, salaryType: value })}
            >
              <SelectTrigger className="mt-1 bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="hourly">Por Hora</SelectItem>
                <SelectItem value="daily">Por Día</SelectItem>
                <SelectItem value="biweekly">Por Quincena</SelectItem>
                <SelectItem value="monthly">Por Mes</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-green-700">
                {formData.salaryType === 'hourly' && 'Sueldo por Hora *'}
                {formData.salaryType === 'daily' && 'Sueldo por Día *'}
                {formData.salaryType === 'biweekly' && 'Sueldo Quincenal *'}
                {formData.salaryType === 'monthly' && 'Sueldo Mensual *'}
              </Label>
              <div className="relative mt-1">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-600" />
                <Input
                  type="number"
                  value={formData.salaryAmount}
                  onChange={(e) => setFormData({ ...formData, salaryAmount: parseFloat(e.target.value) || 0 })}
                  className="pl-9 bg-white"
                  placeholder="0.00"
                />
              </div>
            </div>
            <div>
              <Label className="text-green-700">Comisión (%)</Label>
              <div className="relative mt-1">
                <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-600" />
                <Input
                  type="number"
                  value={formData.commissionRate}
                  onChange={(e) => setFormData({ ...formData, commissionRate: parseFloat(e.target.value) || 0 })}
                  className="pl-9 bg-white"
                  placeholder="0"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gray-50 rounded-xl p-4">
        <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
          <MapPin className="w-4 h-4" />
          Información Adicional
        </h4>
        <div className="space-y-3">
          <div>
            <Label className="text-gray-700">{t('employees.address')}</Label>
            <Input
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="Dirección opcional"
              className="mt-1"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-gray-700">{t('employees.emergencyContact')}</Label>
              <Input
                value={formData.emergencyContact}
                onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
                placeholder="Contacto de emergencia"
                className="mt-1"
              />
            </div>
            <div>
              <Label className="text-gray-700">{t('employees.startDate')} *</Label>
              <Input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="mt-1"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent">
              {t('employees.title')}
            </h1>
            <p className="text-gray-500 mt-1">{employees.length} empleados registrados</p>
          </div>
          <div className="flex gap-2">
            <TabsList>
              <TabsTrigger value="employees">Empleados</TabsTrigger>
              <TabsTrigger value="loans">Préstamos</TabsTrigger>
              <TabsTrigger value="payroll">Nómina</TabsTrigger>
            </TabsList>
            <Button onClick={() => setIsAddDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              {t('employees.addEmployee')}
            </Button>
          </div>
        </div>

        <TabsContent value="employees" className="space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-500 flex items-center justify-center shadow-lg shadow-blue-500/30">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-blue-700 font-medium">Total Empleados</p>
                  <p className="text-2xl font-bold text-blue-900">{employees.length}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-green-500 flex items-center justify-center shadow-lg shadow-green-500/30">
                  <CheckCircle className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-green-700 font-medium">Activos</p>
                  <p className="text-2xl font-bold text-green-900">{activeEmployees.length}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-red-500 flex items-center justify-center shadow-lg shadow-red-500/30">
                  <XCircle className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-red-700 font-medium">Inactivos</p>
                  <p className="text-2xl font-bold text-red-900">{inactiveEmployees.length}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder={t('employees.search')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Employees Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredEmployees.map((employee) => {
              const RoleIcon = ROLE_ICONS[employee.role];
              const salaryType = employee.salaryType || 'hourly';
              const employeeLoans = getEmployeeLoans(employee.id);
              const activeLoans = employeeLoans.filter(l => l.status === 'active');
              
              return (
                <motion.div
                  key={employee.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                  <Card className={`hover:shadow-xl transition-all duration-300 overflow-hidden ${!employee.isActive ? 'opacity-60' : ''}`}>
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg ${
                            employee.role === 'owner' ? 'bg-gradient-to-br from-purple-500 to-purple-600' :
                            employee.role === 'manager' ? 'bg-gradient-to-br from-blue-500 to-blue-600' :
                            employee.role === 'cashier' ? 'bg-gradient-to-br from-green-500 to-green-600' : 
                            'bg-gradient-to-br from-gray-500 to-gray-600'
                          }`}>
                            <RoleIcon className="w-7 h-7" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900">{employee.name}</h3>
                            <Badge className={`text-xs ${ROLE_COLORS[employee.role]}`}>
                              {t(`employees.${employee.role}`)}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEditDialog(employee)}>
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteEmployee(employee)} className="text-red-500">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2 text-sm">
                          <Mail className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600 truncate">{employee.email}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Phone className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600">{employee.phone}</span>
                        </div>
                      </div>

                      <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-3 mb-4 border border-green-200">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Wallet className="w-4 h-4 text-green-600" />
                            <span className="text-sm font-medium text-green-800">{getSalaryDisplay(employee)}</span>
                          </div>
                          <Badge className={`text-xs ${SALARY_TYPE_COLORS[salaryType]}`}>
                            {SALARY_TYPE_LABELS[salaryType]}
                          </Badge>
                        </div>
                        {employee.commissionRate > 0 && (
                          <div className="flex items-center gap-2 mt-1 text-xs text-green-600">
                            <TrendingUp className="w-3 h-3" />
                            <span>Comisión: {employee.commissionRate}%</span>
                          </div>
                        )}
                      </div>

                      {/* Loan Balance */}
                      {(employee.loanBalance || 0) > 0 && (
                        <div className="bg-red-50 rounded-lg p-2 mb-3 border border-red-200">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <HandCoins className="w-4 h-4 text-red-600" />
                              <span className="text-sm text-red-700">Saldo de préstamo:</span>
                            </div>
                            <span className="font-bold text-red-600">${employee.loanBalance?.toLocaleString()}</span>
                          </div>
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => openLoanDialog(employee)} className="flex-1">
                          <HandCoins className="w-4 h-4 mr-1" />
                          Préstamo
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => openPayrollDialog(employee)} className="flex-1">
                          <Receipt className="w-4 h-4 mr-1" />
                          Nómina
                        </Button>
                      </div>

                      <div className="flex items-center justify-between mt-4 pt-3 border-t">
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <Calendar className="w-3 h-3" />
                          <span>Desde: {new Date(employee.startDate).toLocaleDateString('es-ES')}</span>
                        </div>
                        <button
                          onClick={() => onToggleStatus(employee.id)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                            employee.isActive
                              ? 'bg-green-100 text-green-700 hover:bg-green-200'
                              : 'bg-red-100 text-red-700 hover:bg-red-200'
                          }`}
                        >
                          {employee.isActive ? t('employees.active') : t('employees.inactive')}
                        </button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="loans" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HandCoins className="w-5 h-5" />
                {t('employees.loans')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {loans.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No hay préstamos registrados</p>
                ) : (
                  loans.map((loan) => (
                    <div key={loan.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium">{loan.employeeName}</p>
                        <p className="text-sm text-gray-500">
                          {format(new Date(loan.date), 'dd/MM/yyyy')} - {loan.reason || 'Sin motivo'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">${loan.amount.toLocaleString()}</p>
                        <p className={`text-sm ${loan.status === 'active' ? 'text-red-600' : 'text-green-600'}`}>
                          Saldo: ${loan.remainingBalance.toLocaleString()}
                        </p>
                      </div>
                      {loan.status === 'active' && (
                        <Button size="sm" onClick={() => {
                          const employee = employees.find(e => e.id === loan.employeeId);
                          if (employee) openPayLoanDialog(employee, loan);
                        }}>
                          {t('employees.payLoan')}
                        </Button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payroll" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Receipt className="w-5 h-5" />
                {t('employees.payroll')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {payrolls.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No hay nóminas registradas</p>
                ) : (
                  payrolls.map((payroll) => (
                    <div key={payroll.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium">{payroll.employeeName}</p>
                        <p className="text-sm text-gray-500">Período: {payroll.period}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-lg">${payroll.totalAmount.toLocaleString()}</p>
                        <p className="text-sm text-gray-500">
                          Sueldo: ${payroll.salaryAmount.toLocaleString()}
                          {payroll.commissionAmount > 0 && ` + Comisión: $${payroll.commissionAmount.toLocaleString()}`}
                          {payroll.loanDeduction > 0 && ` - Préstamo: $${payroll.loanDeduction.toLocaleString()}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={payroll.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}>
                          {payroll.status === 'paid' ? 'Pagada' : 'Pendiente'}
                        </Badge>
                        {payroll.status === 'pending' && (
                          <Button size="sm" onClick={() => onMarkPayrollPaid(payroll.id)}>
                            Marcar Pagada
                          </Button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add Employee Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary-100 flex items-center justify-center">
                <Plus className="w-4 h-4 text-primary-600" />
              </div>
              {t('employees.addEmployee')}
            </DialogTitle>
          </DialogHeader>
          <EmployeeForm />
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button 
              onClick={handleAddEmployee}
              disabled={!formData.name || !formData.email || !formData.phone || !formData.pin}
              className="bg-gradient-to-r from-primary-500 to-primary-600"
            >
              {t('employees.saveEmployee')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Employee Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                <Edit2 className="w-4 h-4 text-blue-600" />
              </div>
              {t('employees.editEmployee')}
            </DialogTitle>
          </DialogHeader>
          <EmployeeForm isEdit />
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button 
              onClick={handleUpdateEmployee}
              disabled={!formData.name || !formData.email || !formData.phone}
              className="bg-gradient-to-r from-blue-500 to-blue-600"
            >
              {t('employees.updateEmployee')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Loan Dialog */}
      <Dialog open={isLoanDialogOpen} onOpenChange={setIsLoanDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <HandCoins className="w-5 h-5" />
              {t('employees.addLoan')}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {selectedEmployee && (
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="font-medium">{selectedEmployee.name}</p>
                <p className="text-sm text-gray-500">
                  Saldo actual: ${(selectedEmployee.loanBalance || 0).toLocaleString()}
                </p>
              </div>
            )}
            <div>
              <Label>{t('employees.loanAmount')}</Label>
              <Input
                type="number"
                value={loanData.amount}
                onChange={(e) => setLoanData({ ...loanData, amount: parseFloat(e.target.value) || 0 })}
                placeholder="0.00"
              />
            </div>
            <div>
              <Label>Motivo</Label>
              <Input
                value={loanData.reason}
                onChange={(e) => setLoanData({ ...loanData, reason: e.target.value })}
                placeholder="Motivo del préstamo"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsLoanDialogOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button onClick={handleAddLoan} disabled={loanData.amount <= 0}>
              {t('employees.addLoan')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Pay Loan Dialog */}
      <Dialog open={isPayLoanDialogOpen} onOpenChange={setIsPayLoanDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ArrowRightLeft className="w-5 h-5" />
              {t('employees.loanPayment')}
            </DialogTitle>
          </DialogHeader>
          {selectedLoan && (
            <div className="space-y-4 py-4">
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="font-medium">{selectedLoan.employeeName}</p>
                <p className="text-sm text-gray-500">
                  Saldo pendiente: ${selectedLoan.remainingBalance.toLocaleString()}
                </p>
              </div>
              <div>
                <Label>Monto a pagar</Label>
                <Input
                  type="number"
                  value={payLoanData.amount}
                  onChange={(e) => setPayLoanData({ ...payLoanData, amount: parseFloat(e.target.value) || 0 })}
                  placeholder="0.00"
                  max={selectedLoan.remainingBalance}
                />
              </div>
              <div>
                <Label>Notas</Label>
                <Input
                  value={payLoanData.notes}
                  onChange={(e) => setPayLoanData({ ...payLoanData, notes: e.target.value })}
                  placeholder="Notas opcionales"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPayLoanDialogOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button onClick={handlePayLoan} disabled={payLoanData.amount <= 0}>
              {t('employees.payLoan')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payroll Dialog */}
      <Dialog open={isPayrollDialogOpen} onOpenChange={setIsPayrollDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Receipt className="w-5 h-5" />
              {t('employees.processPayroll')}
            </DialogTitle>
          </DialogHeader>
          {selectedEmployee && (
            <div className="space-y-4 py-4">
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="font-medium">{selectedEmployee.name}</p>
                <p className="text-sm text-gray-500">
                  {getSalaryDisplay(selectedEmployee)}
                </p>
                {(selectedEmployee.loanBalance || 0) > 0 && (
                  <p className="text-sm text-red-600 mt-1">
                    Préstamo pendiente: ${selectedEmployee.loanBalance?.toLocaleString()}
                  </p>
                )}
              </div>
              <div>
                <Label>{t('employees.payrollPeriod')}</Label>
                <Input
                  type="month"
                  value={payrollData.period}
                  onChange={(e) => setPayrollData({ ...payrollData, period: e.target.value })}
                />
              </div>
              <div>
                <Label>Comisión</Label>
                <Input
                  type="number"
                  value={payrollData.commissionAmount}
                  onChange={(e) => setPayrollData({ ...payrollData, commissionAmount: parseFloat(e.target.value) || 0 })}
                  placeholder="0.00"
                />
              </div>
              <div>
                <Label>Otras deducciones</Label>
                <Input
                  type="number"
                  value={payrollData.deductions}
                  onChange={(e) => setPayrollData({ ...payrollData, deductions: parseFloat(e.target.value) || 0 })}
                  placeholder="0.00"
                />
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <p className="text-sm text-green-700">
                  Total a pagar: <span className="font-bold text-lg">
                    ${(
                      selectedEmployee.salaryAmount + 
                      payrollData.commissionAmount - 
                      payrollData.deductions - 
                      Math.min(selectedEmployee.loanBalance || 0, selectedEmployee.salaryAmount * 0.2)
                    ).toLocaleString()}
                  </span>
                </p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPayrollDialogOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button onClick={handleProcessPayroll}>
              {t('employees.processPayroll')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
