import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Keyboard,
  X,
  Home,
  ShoppingCart,
  Package,
  Users,
  UserCircle,
  Layers,
  Truck,
  Receipt,
  CreditCard,
  BarChart3,
  Settings,
  Moon,
  Sun,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface FloatingShortcutsProps {
  currentView: string;
  onViewChange: (view: string) => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

const shortcuts = [
  { key: 'D', view: 'dashboard', label: 'Dashboard', icon: Home },
  { key: 'V', view: 'pos', label: 'POS', icon: ShoppingCart },
  { key: 'P', view: 'products', label: 'Productos', icon: Package },
  { key: 'O', view: 'orders', label: 'Órdenes', icon: Receipt },
  { key: 'C', view: 'customers', label: 'Clientes', icon: Users },
  { key: 'E', view: 'employees', label: 'Empleados', icon: UserCircle },
  { key: 'G', view: 'categories', label: 'Categorías', icon: Layers },
  { key: 'R', view: 'vendors', label: 'Proveedores', icon: Truck },
  { key: 'X', view: 'expenses', label: 'Gastos', icon: CreditCard },
  { key: 'T', view: 'transactions', label: 'Transacciones', icon: BarChart3 },
  { key: 'S', view: 'settings', label: 'Configuración', icon: Settings },
];

export function FloatingShortcuts({ currentView, onViewChange, isDark, onToggleTheme }: FloatingShortcutsProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Floating Button */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all ${
          isOpen
            ? 'bg-red-500 hover:bg-red-600 text-white'
            : 'bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white'
        }`}
      >
        {isOpen ? <X className="w-6 h-6" /> : <Keyboard className="w-6 h-6" />}
      </motion.button>

      {/* Shortcuts Menu */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
            />

            {/* Menu Panel */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 20 }}
              className="fixed bottom-24 right-6 z-50 w-80 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden"
            >
              {/* Header */}
              <div className="p-4 bg-gradient-to-r from-primary-500 to-primary-600">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Keyboard className="w-5 h-5 text-white" />
                    <span className="font-semibold text-white">Atajos Rápidos</span>
                  </div>
                  <button
                    onClick={onToggleTheme}
                    className="p-2 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors"
                  >
                    {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-xs text-white/80 mt-1">
                  Presiona la tecla para navegar
                </p>
              </div>

              {/* Shortcuts Grid */}
              <div className="p-4 grid grid-cols-3 gap-2 max-h-80 overflow-y-auto">
                {shortcuts.map((shortcut) => {
                  const Icon = shortcut.icon;
                  const isActive = currentView === shortcut.view;
                  return (
                    <motion.button
                      key={shortcut.view}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        onViewChange(shortcut.view);
                        setIsOpen(false);
                      }}
                      className={`flex flex-col items-center gap-1 p-3 rounded-xl transition-all ${
                        isActive
                          ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400'
                          : 'bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="text-xs font-medium text-center">{shortcut.label}</span>
                      <kbd className="px-1.5 py-0.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded text-xs font-bold">
                        {shortcut.key}
                      </kbd>
                    </motion.button>
                  );
                })}
              </div>

              {/* Footer */}
              <div className="p-3 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 text-center">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Presiona <kbd className="px-1.5 py-0.5 bg-white dark:bg-gray-900 border rounded text-xs">?</kbd> en cualquier lugar para abrir
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
