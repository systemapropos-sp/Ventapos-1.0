import React from 'react';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  ClipboardList,
  Users,
  UserCircle,
  Tags,
  Truck,
  FileText,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Store,
  TrendingDown,
  ArrowRightLeft,
  Receipt,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ViewType } from '@/types';

interface SidebarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onLogout: () => void;
  storeName?: string;
}

interface NavItem {
  id: ViewType;
  label: string;
  icon: React.ElementType;
  color: string;
}

export function Sidebar({ 
  currentView, 
  onViewChange, 
  isCollapsed, 
  onToggleCollapse,
  onLogout,
  storeName = 'Mi Tienda'
}: SidebarProps) {
  const { t } = useTranslation();

  const navItems: NavItem[] = [
    { id: 'dashboard', label: t('nav.dashboard'), icon: LayoutDashboard, color: 'bg-blue-500' },
    { id: 'pos', label: t('nav.pos'), icon: ShoppingCart, color: 'bg-green-500' },
    { id: 'products', label: t('nav.products'), icon: Package, color: 'bg-purple-500' },
    { id: 'orders', label: t('nav.orders'), icon: ClipboardList, color: 'bg-orange-500' },
    { id: 'customers', label: t('nav.customers'), icon: Users, color: 'bg-pink-500' },
    { id: 'employees', label: t('nav.employees'), icon: UserCircle, color: 'bg-indigo-500' },
    { id: 'categories', label: t('nav.categories'), icon: Tags, color: 'bg-cyan-500' },
    { id: 'vendors', label: t('nav.vendors'), icon: Truck, color: 'bg-amber-500' },
    { id: 'purchase-orders', label: t('nav.purchaseOrders'), icon: FileText, color: 'bg-teal-500' },
    { id: 'expenses', label: t('nav.expenses'), icon: TrendingDown, color: 'bg-red-500' },
    { id: 'transactions', label: t('nav.transactions'), icon: ArrowRightLeft, color: 'bg-violet-500' },
    { id: 'reports', label: t('nav.reports'), icon: BarChart3, color: 'bg-rose-500' },
    { id: 'settings', label: t('nav.settings'), icon: Settings, color: 'bg-gray-500' },
  ];

  return (
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? 80 : 260 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="h-screen bg-white border-r border-gray-200 flex flex-col shadow-lg z-20"
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-gray-100">
        <motion.div 
          className="flex items-center gap-3 overflow-hidden"
          animate={{ opacity: isCollapsed ? 0 : 1 }}
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center flex-shrink-0">
            <Store className="w-5 h-5 text-white" />
          </div>
          {!isCollapsed && (
            <div className="overflow-hidden">
              <h1 className="font-bold text-gray-800 text-sm whitespace-nowrap">{t('app.name')}</h1>
              <p className="text-xs text-gray-500 whitespace-nowrap truncate">{storeName}</p>
            </div>
          )}
        </motion.div>
        
        <button
          onClick={onToggleCollapse}
          className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors"
          title={isCollapsed ? t('nav.expand') : t('nav.collapse')}
        >
          {isCollapsed ? (
            <ChevronRight className="w-5 h-5 text-gray-500" />
          ) : (
            <ChevronLeft className="w-5 h-5 text-gray-500" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            
            return (
              <li key={item.id}>
                <motion.button
                  onClick={() => onViewChange(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group ${
                    isActive 
                      ? 'bg-gradient-to-r from-primary-50 to-primary-100 text-primary-700 shadow-sm' 
                      : 'hover:bg-gray-50 text-gray-600 hover:text-gray-900'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  title={isCollapsed ? item.label : undefined}
                >
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 transition-all ${
                    isActive 
                      ? `${item.color} text-white shadow-md` 
                      : 'bg-gray-100 text-gray-500 group-hover:bg-white group-hover:shadow-sm'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  
                  {!isCollapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="font-medium text-sm whitespace-nowrap"
                    >
                      {item.label}
                    </motion.span>
                  )}
                  
                  {isActive && !isCollapsed && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-500"
                    />
                  )}
                </motion.button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Logout */}
      <div className="p-2 border-t border-gray-100">
        <motion.button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-red-600 hover:bg-red-50 transition-all group"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          title={isCollapsed ? t('auth.logout') : undefined}
        >
          <div className="w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center flex-shrink-0 group-hover:bg-red-200 transition-colors">
            <LogOut className="w-5 h-5" />
          </div>
          {!isCollapsed && (
            <span className="font-medium text-sm whitespace-nowrap">{t('auth.logout')}</span>
          )}
        </motion.button>
      </div>
    </motion.aside>
  );
}
