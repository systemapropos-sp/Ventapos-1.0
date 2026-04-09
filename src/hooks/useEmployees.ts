import { useCallback } from 'react';
import type { Employee, EmployeeLoan, LoanPayment, Payroll } from '@/types';
import { useLocalStorage } from './useLocalStorage';
import { v4 as uuidv4 } from 'uuid';

const SAMPLE_EMPLOYEES: Employee[] = [
  {
    id: '1',
    name: 'Juan Pérez',
    email: 'juan@ventapro.com',
    phone: '+1 555-0101',
    role: 'manager',
    pin: '1111',
    salaryType: 'monthly',
    salaryAmount: 2500,
    hourlyRate: 15.625,
    dailyRate: 125,
    biweeklyRate: 1250,
    commissionRate: 5,
    isActive: true,
    loanBalance: 0,
    address: '123 Main St, City',
    emergencyContact: '+1 555-9999',
    startDate: '2024-01-15',
    createdAt: new Date().toISOString()
  },
  {
    id: '2',
    name: 'María García',
    email: 'maria@ventapro.com',
    phone: '+1 555-0102',
    role: 'cashier',
    pin: '2222',
    salaryType: 'hourly',
    salaryAmount: 18,
    hourlyRate: 18,
    dailyRate: 144,
    biweeklyRate: 1440,
    commissionRate: 3,
    isActive: true,
    loanBalance: 0,
    address: '456 Oak Ave, City',
    emergencyContact: '+1 555-8888',
    startDate: '2024-03-01',
    createdAt: new Date().toISOString()
  },
  {
    id: '3',
    name: 'Carlos López',
    email: 'carlos@ventapro.com',
    phone: '+1 555-0103',
    role: 'staff',
    pin: '3333',
    salaryType: 'daily',
    salaryAmount: 120,
    hourlyRate: 15,
    dailyRate: 120,
    biweeklyRate: 1200,
    commissionRate: 2,
    isActive: true,
    loanBalance: 0,
    startDate: '2024-06-10',
    createdAt: new Date().toISOString()
  }
];

export function useEmployees() {
  const [employees, setEmployees] = useLocalStorage<Employee[]>('ventapro_employees', SAMPLE_EMPLOYEES);
  const [loans, setLoans] = useLocalStorage<EmployeeLoan[]>('ventapro_employee_loans', []);
  const [payrolls, setPayrolls] = useLocalStorage<Payroll[]>('ventapro_payrolls', []);

  const addEmployee = useCallback((employeeData: Omit<Employee, 'id' | 'createdAt'>) => {
    const newEmployee: Employee = {
      ...employeeData,
      loanBalance: 0,
      id: uuidv4(),
      createdAt: new Date().toISOString()
    };
    setEmployees(prev => [...prev, newEmployee]);
    return newEmployee;
  }, [setEmployees]);

  const updateEmployee = useCallback((id: string, updates: Partial<Employee>) => {
    setEmployees(prev =>
      prev.map(employee =>
        employee.id === id ? { ...employee, ...updates } : employee
      )
    );
  }, [setEmployees]);

  const deleteEmployee = useCallback((id: string) => {
    setEmployees(prev => prev.filter(employee => employee.id !== id));
  }, [setEmployees]);

  const getEmployeeById = useCallback((id: string) => {
    return employees.find(employee => employee.id === id);
  }, [employees]);

  const getEmployeeByPin = useCallback((pin: string) => {
    return employees.find(employee => employee.pin === pin && employee.isActive);
  }, [employees]);

  const toggleEmployeeStatus = useCallback((id: string) => {
    setEmployees(prev =>
      prev.map(employee =>
        employee.id === id ? { ...employee, isActive: !employee.isActive } : employee
      )
    );
  }, [setEmployees]);

  // Loan functions
  const addLoan = useCallback((employeeId: string, amount: number, reason?: string) => {
    const employee = employees.find(e => e.id === employeeId);
    if (!employee) return null;

    const newLoan: EmployeeLoan = {
      id: uuidv4(),
      employeeId,
      employeeName: employee.name,
      amount,
      remainingBalance: amount,
      date: new Date().toISOString(),
      reason,
      status: 'active',
      payments: [],
      createdAt: new Date().toISOString()
    };

    setLoans(prev => [newLoan, ...prev]);
    setEmployees(prev =>
      prev.map(e =>
        e.id === employeeId ? { ...e, loanBalance: (e.loanBalance || 0) + amount } : e
      )
    );
    return newLoan;
  }, [employees, setEmployees, setLoans]);

  const payLoan = useCallback((loanId: string, amount: number, notes?: string) => {
    const loan = loans.find(l => l.id === loanId);
    if (!loan) return false;

    const payment: LoanPayment = {
      id: uuidv4(),
      loanId,
      amount,
      date: new Date().toISOString(),
      notes
    };

    const newRemainingBalance = loan.remainingBalance - amount;
    const isPaid = newRemainingBalance <= 0;

    setLoans(prev =>
      prev.map(l =>
        l.id === loanId
          ? {
              ...l,
              remainingBalance: Math.max(0, newRemainingBalance),
              status: isPaid ? 'paid' : 'active',
              payments: [...l.payments, payment]
            }
          : l
      )
    );

    setEmployees(prev =>
      prev.map(e =>
        e.id === loan.employeeId
          ? { ...e, loanBalance: Math.max(0, (e.loanBalance || 0) - amount) }
          : e
      )
    );

    return true;
  }, [loans, setLoans, setEmployees]);

  const getEmployeeLoans = useCallback((employeeId: string) => {
    return loans.filter(l => l.employeeId === employeeId);
  }, [loans]);

  // Payroll functions
  const processPayroll = useCallback((employeeId: string, period: string, commissionAmount: number = 0, deductions: number = 0) => {
    const employee = employees.find(e => e.id === employeeId);
    if (!employee) return null;

    // Calculate loan deduction (max 20% of salary)
    const maxLoanDeduction = employee.salaryAmount * 0.2;
    const loanDeduction = Math.min(employee.loanBalance || 0, maxLoanDeduction);

    const totalAmount = employee.salaryAmount + commissionAmount - deductions - loanDeduction;

    const payroll: Payroll = {
      id: uuidv4(),
      employeeId,
      employeeName: employee.name,
      period,
      salaryAmount: employee.salaryAmount,
      commissionAmount,
      deductions,
      loanDeduction,
      totalAmount,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    setPayrolls(prev => [payroll, ...prev]);

    // If there's a loan deduction, pay the loan
    if (loanDeduction > 0) {
      const activeLoans = loans.filter(l => l.employeeId === employeeId && l.status === 'active');
      let remainingDeduction = loanDeduction;

      for (const loan of activeLoans) {
        if (remainingDeduction <= 0) break;
        const paymentAmount = Math.min(loan.remainingBalance, remainingDeduction);
        payLoan(loan.id, paymentAmount, `Deducción de nómina - ${period}`);
        remainingDeduction -= paymentAmount;
      }
    }

    return payroll;
  }, [employees, loans, setPayrolls, payLoan]);

  const markPayrollAsPaid = useCallback((payrollId: string) => {
    setPayrolls(prev =>
      prev.map(p =>
        p.id === payrollId ? { ...p, status: 'paid', paidDate: new Date().toISOString() } : p
      )
    );
  }, [setPayrolls]);

  const getEmployeePayrolls = useCallback((employeeId: string) => {
    return payrolls.filter(p => p.employeeId === employeeId);
  }, [payrolls]);

  return {
    employees,
    loans,
    payrolls,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    getEmployeeById,
    getEmployeeByPin,
    toggleEmployeeStatus,
    addLoan,
    payLoan,
    getEmployeeLoans,
    processPayroll,
    markPayrollAsPaid,
    getEmployeePayrolls
  };
}
