import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { I18nextProvider } from 'react-i18next';
import i18n from './i18n';
import { PinLogin } from './components/PinLogin';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './pages/Dashboard';
import { POS } from './pages/POS';
import { Products } from './pages/Products';
import { Orders } from './pages/Orders';
import { Customers } from './pages/Customers';
import { Employees } from './pages/Employees';
import { Categories } from './pages/Categories';
import { Vendors } from './pages/Vendors';
import { PurchaseOrders } from './pages/PurchaseOrders';
import { Expenses } from './pages/Expenses';
import { Transactions } from './pages/Transactions';
import { Reports } from './pages/Reports';
import { Settings } from './pages/Settings';
import { LanguageSelector } from './components/LanguageSelector';
import { KeyboardShortcutsHelp, useKeyboardShortcuts, ShortcutIndicator } from './components/KeyboardShortcuts';
import { FloatingShortcuts } from './components/FloatingShortcuts';
import { AnimatedBackground } from './components/AnimatedBackground';
import { useAuth } from './hooks/useAuth';
import { useProducts } from './hooks/useProducts';
import { useOrders } from './hooks/useOrders';
import { useCustomers } from './hooks/useCustomers';
import { useCategories } from './hooks/useCategories';
import { useVendors } from './hooks/useVendors';
import { useEmployees } from './hooks/useEmployees';
import { useExpenses } from './hooks/useExpenses';
import { useTransactions } from './hooks/useTransactions';
import { usePurchaseOrders } from './hooks/usePurchaseOrders';
import { useInventoryMovements } from './hooks/useInventoryMovements';
import type { ViewType } from './types';
import { Store, Bell, User, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

function App() {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  
  // Dark mode state
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('ventapro_theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // Apply dark mode
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('ventapro_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('ventapro_theme', 'light');
    }
  }, [isDark]);

  const {
    user,
    isAuthenticated,
    employees,
    login,
    logout,
    register,
    resetPassword,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    toggleEmployeeStatus,
    updateUser,
  } = useAuth();

  const { products, addProduct, updateProduct, deleteProduct, toggleProductStatus, toggleFavorite, getFavoriteProducts, adjustStock } = useProducts();
  const { 
    loans: employeeLoans,
    payrolls,
    addLoan,
    payLoan,
    getEmployeeLoans,
    processPayroll,
    markPayrollAsPaid,
    getEmployeePayrolls,
  } = useEmployees();
  const { orders, createOrder, updateOrderStatus, updateCreditPayment } = useOrders();
  const { 
    customers, 
    creditPayments, 
    addCustomer, 
    updateCustomer, 
    deleteCustomer, 
    addCreditPayment, 
    getCustomerPayments,
    addDebt,
  } = useCustomers();
  const { categories, addCategory, updateCategory, deleteCategory } = useCategories();
  const { vendors, addVendor, updateVendor, deleteVendor } = useVendors();
  const { expenses, addExpense, updateExpense, deleteExpense } = useExpenses();
  const { transactions, addIncomeFromOrder, addExpenseTransaction, addCustomerPayment } = useTransactions();
  const { purchaseOrders, createPurchaseOrder, updatePurchaseOrderStatus, deletePurchaseOrder } = usePurchaseOrders();
  const { movements: inventoryMovements, addMovement: addInventoryMovement, getRecentMovements } = useInventoryMovements();

  // Wrap adjustStock to also record inventory movement
  const handleAdjustStock = (productId: string, newStock: number, reason: string) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const previousStock = product.stock;
    const quantity = newStock - previousStock;
    const type = quantity >= 0 ? 'add' : 'remove';
    
    // Update the product stock
    adjustStock(productId, newStock, reason);
    
    // Record the movement
    addInventoryMovement(
      productId,
      product.name,
      type,
      Math.abs(quantity),
      previousStock,
      newStock,
      user?.id || '',
      user?.name || 'Sistema',
      reason
    );
  };

  // Keyboard shortcuts
  const { showHelp, setShowHelp } = useKeyboardShortcuts((view) => setCurrentView(view as ViewType));

  // Wrap createOrder to also create transaction
  const handleCreateOrder = (orderData: Parameters<typeof createOrder>[0]) => {
    const order = createOrder(orderData);
    
    // Create transaction for the order
    if (order.status === 'completed' && !order.isCredit) {
      addIncomeFromOrder(
        order.id,
        order.total,
        order.paymentMethod,
        order.employeeId,
        order.employeeName,
        `Venta completada - ${order.customerName}`
      );
    }
    
    return order;
  };

  // Wrap addCreditPayment to also create transaction
  const handleAddCreditPayment = (paymentData: Parameters<typeof addCreditPayment>[0]) => {
    const payment = addCreditPayment(paymentData);
    
    // Create transaction for the payment
    addCustomerPayment(
      paymentData.customerName,
      paymentData.amount,
      paymentData.method,
      paymentData.employeeId,
      paymentData.employeeName,
      paymentData.notes
    );
    
    return payment;
  };

  // Wrap addExpense to also create transaction
  const handleAddExpense = (expenseData: Parameters<typeof addExpense>[0]) => {
    const expense = addExpense(expenseData);
    
    // Create transaction for the expense
    addExpenseTransaction(
      expense.id,
      expense.description,
      expense.amount,
      expense.employeeId,
      expense.employeeName,
      expense.notes
    );
    
    return expense;
  };

  // Wrap createPurchaseOrder to support attachments
  const handleCreatePurchaseOrder = (
    vendorId: string,
    vendorName: string,
    items: any[],
    tax: number,
    expectedDate: string,
    notes?: string,
    attachments?: string[]
  ) => {
    return createPurchaseOrder(vendorId, vendorName, items, tax, expectedDate, notes, attachments);
  };

  if (!isAuthenticated) {
    return (
      <I18nextProvider i18n={i18n}>
        <PinLogin
          onLogin={login}
          onRegister={(userData) => {
            return register({
              ...userData,
              role: 'owner',
              language: 'es',
            });
          }}
          onResetPassword={resetPassword}
        />
      </I18nextProvider>
    );
  }

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <Dashboard
            products={products}
            orders={orders}
            customers={customers}
            onViewChange={(view) => setCurrentView(view as ViewType)}
            onUpdateProductStock={handleAdjustStock}
            userRole={user?.role}
            inventoryMovements={inventoryMovements}
          />
        );
      case 'pos':
        return (
          <POS
            products={products}
            customers={customers}
            categories={categories}
            onCreateOrder={handleCreateOrder}
            onUpdateCustomerDebt={addDebt}
            currentUserId={user?.id || ''}
            currentUserName={user?.name || ''}
          />
        );
      case 'products':
        return (
          <Products
            products={products}
            categories={categories}
            vendors={vendors}
            onAddProduct={addProduct}
            onUpdateProduct={updateProduct}
            onDeleteProduct={deleteProduct}
            onToggleStatus={toggleProductStatus}
            onToggleFavorite={toggleFavorite}
          />
        );
      case 'orders':
        return (
          <Orders
            orders={orders}
            onUpdateOrderStatus={updateOrderStatus}
            onUpdateCreditPayment={updateCreditPayment}
            getCustomerPayments={getCustomerPayments}
            currentUserId={user?.id || ''}
          />
        );
      case 'customers':
        return (
          <Customers
            customers={customers}
            creditPayments={creditPayments}
            onAddCustomer={addCustomer}
            onUpdateCustomer={updateCustomer}
            onDeleteCustomer={deleteCustomer}
            onAddPayment={handleAddCreditPayment}
            getCustomerPayments={getCustomerPayments}
            currentUserId={user?.id || ''}
            currentUserName={user?.name || ''}
          />
        );
      case 'employees':
        return (
          <Employees
            employees={employees}
            loans={employeeLoans}
            payrolls={payrolls}
            onAddEmployee={addEmployee}
            onUpdateEmployee={updateEmployee}
            onDeleteEmployee={deleteEmployee}
            onToggleStatus={toggleEmployeeStatus}
            onAddLoan={addLoan}
            onPayLoan={payLoan}
            onProcessPayroll={processPayroll}
            onMarkPayrollPaid={markPayrollAsPaid}
            getEmployeeLoans={getEmployeeLoans}
            getEmployeePayrolls={getEmployeePayrolls}
          />
        );
      case 'categories':
        return (
          <Categories
            categories={categories}
            onAddCategory={addCategory}
            onUpdateCategory={updateCategory}
            onDeleteCategory={deleteCategory}
          />
        );
      case 'vendors':
        return (
          <Vendors
            vendors={vendors}
            onAddVendor={addVendor}
            onUpdateVendor={updateVendor}
            onDeleteVendor={deleteVendor}
          />
        );
      case 'purchase-orders':
        return (
          <PurchaseOrders
            purchaseOrders={purchaseOrders}
            vendors={vendors}
            onCreateOrder={handleCreatePurchaseOrder}
            onUpdateStatus={updatePurchaseOrderStatus}
            onDeleteOrder={deletePurchaseOrder}
          />
        );
      case 'expenses':
        return (
          <Expenses
            expenses={expenses}
            onAddExpense={handleAddExpense}
            onUpdateExpense={updateExpense}
            onDeleteExpense={deleteExpense}
            currentUserId={user?.id || ''}
            currentUserName={user?.name || ''}
          />
        );
      case 'transactions':
        return (
          <Transactions
            transactions={transactions}
          />
        );
      case 'reports':
        return (
          <Reports
            orders={orders}
            customers={customers}
            products={products}
            expenses={expenses}
            transactions={transactions}
          />
        );
      case 'settings':
        return (
          <Settings
            user={user}
            onUpdateUser={updateUser}
          />
        );
      default:
        return (
          <Dashboard
            products={products}
            orders={orders}
            customers={customers}
            onViewChange={(view) => setCurrentView(view as ViewType)}
          />
        );
    }
  };

  return (
    <I18nextProvider i18n={i18n}>
      <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
        <AnimatedBackground />
        <Sidebar
          currentView={currentView}
          onViewChange={(view) => setCurrentView(view as ViewType)}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          onLogout={logout}
          storeName={user?.storeName}
        />
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <header className="h-16 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                <Store className="w-5 h-5" />
                <span className="font-medium">{user?.storeName || 'Mi Tienda'}</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {/* Language Selector */}
              <LanguageSelector />
              
              {/* Notifications */}
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </Button>
              
              {/* User Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white font-semibold">
                      {user?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <span className="hidden sm:inline text-sm font-medium dark:text-white">{user?.name}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onClick={() => setCurrentView('settings')}>
                    <User className="w-4 h-4 mr-2" />
                    Perfil
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setShowHelp(true)}>
                    <span className="w-4 h-4 mr-2 flex items-center justify-center font-bold text-xs">?</span>
                    Atajos de teclado
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={logout} className="text-red-600">
                    <LogOut className="w-4 h-4 mr-2" />
                    Cerrar sesión
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 overflow-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentView}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                {renderView()}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>

      {/* Keyboard Shortcuts Help */}
      <KeyboardShortcutsHelp isOpen={showHelp} onClose={() => setShowHelp(false)} />
      
      {/* Shortcut Indicator - Dismissible */}
      <ShortcutIndicator />
      
      {/* Floating Shortcuts Button */}
      <FloatingShortcuts
        currentView={currentView}
        onViewChange={(view) => setCurrentView(view as ViewType)}
        isDark={isDark}
        onToggleTheme={() => setIsDark(!isDark)}
      />
    </I18nextProvider>
  );
}

export default App;
