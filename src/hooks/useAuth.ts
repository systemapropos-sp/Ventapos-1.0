import { useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useLocalStorage } from './useLocalStorage';
import type { User, Employee } from '@/types';

const DEFAULT_USER: User = {
  id: '1',
  name: 'Administrador',
  email: 'admin@ventapro.com',
  pin: '1234',
  role: 'owner',
  language: 'es',
  storeName: 'Mi Tienda',
  createdAt: new Date().toISOString(),
};

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

export function useAuth() {
  const [authState, setAuthState] = useLocalStorage<AuthState>('ventapro_auth', {
    user: null,
    isAuthenticated: false,
  });
  const [users, setUsers] = useLocalStorage<User[]>('ventapro_users', [DEFAULT_USER]);
  const [employees, setEmployees] = useLocalStorage<Employee[]>('ventapro_employees', []);

  const login = useCallback((pin: string): boolean => {
    // Check in users first
    const user = users.find(u => u.pin === pin);
    if (user) {
      setAuthState({ user, isAuthenticated: true });
      return true;
    }

    // Check in employees
    const employee = employees.find(e => e.pin === pin && e.isActive);
    if (employee) {
      const userFromEmployee: User = {
        id: employee.id,
        name: employee.name,
        email: employee.email,
        pin: employee.pin,
        role: employee.role,
        language: 'es',
        createdAt: employee.createdAt,
      };
      setAuthState({ user: userFromEmployee, isAuthenticated: true });
      return true;
    }

    return false;
  }, [users, employees, setAuthState]);

  const loginWithCredentials = useCallback((email: string, password: string): boolean => {
    const user = users.find(u => u.email === email && u.pin === password);
    if (user) {
      setAuthState({ user, isAuthenticated: true });
      return true;
    }
    return false;
  }, [users, setAuthState]);

  const logout = useCallback(() => {
    setAuthState({ user: null, isAuthenticated: false });
  }, [setAuthState]);

  const register = useCallback((userData: Omit<User, 'id' | 'createdAt'>): boolean => {
    const emailExists = users.some(u => u.email === userData.email);
    if (emailExists) {
      return false;
    }

    const newUser: User = {
      ...userData,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
    };

    setUsers(prev => [...prev, newUser]);
    setAuthState({ user: newUser, isAuthenticated: true });
    return true;
  }, [users, setUsers, setAuthState]);

  const resetPassword = useCallback((email: string): boolean => {
    const user = users.find(u => u.email === email);
    return !!user;
  }, [users]);

  const updateUser = useCallback((updates: Partial<User>) => {
    if (authState.user) {
      const updatedUser = { ...authState.user, ...updates };
      setAuthState({ ...authState, user: updatedUser });
      setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    }
  }, [authState, setAuthState, setUsers]);

  // Employee management
  const addEmployee = useCallback((employeeData: Omit<Employee, 'id' | 'createdAt'>) => {
    const newEmployee: Employee = {
      ...employeeData,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
    };
    setEmployees(prev => [...prev, newEmployee]);
    return newEmployee;
  }, [setEmployees]);

  const updateEmployee = useCallback((id: string, updates: Partial<Employee>) => {
    setEmployees(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));
  }, [setEmployees]);

  const deleteEmployee = useCallback((id: string) => {
    setEmployees(prev => prev.filter(e => e.id !== id));
  }, [setEmployees]);

  const getEmployeeById = useCallback((id: string) => {
    return employees.find(e => e.id === id);
  }, [employees]);

  const toggleEmployeeStatus = useCallback((id: string) => {
    setEmployees(prev => prev.map(e => 
      e.id === id ? { ...e, isActive: !e.isActive } : e
    ));
  }, [setEmployees]);

  return {
    user: authState.user,
    isAuthenticated: authState.isAuthenticated,
    users,
    employees,
    login,
    loginWithCredentials,
    logout,
    register,
    resetPassword,
    updateUser,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    getEmployeeById,
    toggleEmployeeStatus,
  };
}
