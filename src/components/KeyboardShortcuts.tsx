import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Keyboard, X, Command } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Shortcut {
  key: string;
  label: string;
  action: () => void;
}

interface KeyboardShortcutsProps {
  shortcuts: Shortcut[];
  onNavigate: (view: string) => void;
}

export function KeyboardShortcutsHelp({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const shortcuts = [
    { key: 'D', label: 'Dashboard / Panel Principal' },
    { key: 'V', label: 'POS / Punto de Venta' },
    { key: 'P', label: 'Productos' },
    { key: 'O', label: 'Órdenes' },
    { key: 'C', label: 'Clientes' },
    { key: 'E', label: 'Empleados' },
    { key: 'G', label: 'Categorías' },
    { key: 'R', label: 'Proveedores' },
    { key: 'X', label: 'Gastos' },
    { key: 'T', label: 'Transacciones' },
    { key: 'S', label: 'Configuración' },
    { key: '?', label: 'Mostrar ayuda' },
    { key: 'Esc', label: 'Cerrar diálogo' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 m-auto w-full max-w-lg h-fit max-h-[80vh] bg-white dark:bg-gray-900 rounded-2xl shadow-2xl z-50 overflow-hidden"
          >
            <div className="p-6 border-b flex items-center justify-between bg-gradient-to-r from-primary-500 to-primary-600">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                  <Keyboard className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Atajos de Teclado</h2>
                  <p className="text-white/80 text-sm">Navega más rápido con el teclado</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose} className="text-white hover:bg-white/20">
                <X className="w-5 h-5" />
              </Button>
            </div>
            <div className="p-6 overflow-y-auto">
              <div className="grid gap-2">
                {shortcuts.map((shortcut) => (
                  <div
                    key={shortcut.key}
                    className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <span className="text-gray-700 dark:text-gray-300">{shortcut.label}</span>
                    <kbd className="px-3 py-1.5 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-lg font-mono text-sm font-bold text-gray-700 dark:text-gray-300 shadow-sm">
                      {shortcut.key}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export function useKeyboardShortcuts(onNavigate: (view: string) => void) {
  const [showHelp, setShowHelp] = useState(false);

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // Don't trigger shortcuts when typing in inputs
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
      return;
    }

    const key = event.key.toLowerCase();

    switch (key) {
      case 'd':
        onNavigate('dashboard');
        break;
      case 'v':
        onNavigate('pos');
        break;
      case 'p':
        onNavigate('products');
        break;
      case 'o':
        onNavigate('orders');
        break;
      case 'c':
        onNavigate('customers');
        break;
      case 'e':
        onNavigate('employees');
        break;
      case 'g':
        onNavigate('categories');
        break;
      case 'r':
        onNavigate('vendors');
        break;
      case 'x':
        onNavigate('expenses');
        break;
      case 't':
        onNavigate('transactions');
        break;
      case 's':
        onNavigate('settings');
        break;
      case '?':
      case 'h':
        setShowHelp(true);
        break;
      case 'escape':
        setShowHelp(false);
        break;
    }
  }, [onNavigate]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return { showHelp, setShowHelp };
}

export function ShortcutIndicator() {
  const [isVisible, setIsVisible] = useState(() => {
    if (typeof window !== 'undefined') {
      const dismissed = localStorage.getItem('ventapro_shortcuts_dismissed');
      return dismissed !== 'true';
    }
    return true;
  });

  const handleDismiss = () => {
    setIsVisible(false);
    localStorage.setItem('ventapro_shortcuts_dismissed', 'true');
  };

  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed bottom-4 right-4 z-40"
    >
      <div className="flex items-center gap-2 px-3 py-2 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm rounded-full shadow-lg border border-gray-200 dark:border-gray-700">
        <Command className="w-4 h-4 text-gray-500 dark:text-gray-400" />
        <span className="text-xs text-gray-600 dark:text-gray-400">Presiona</span>
        <kbd className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded font-mono text-xs font-bold text-gray-700 dark:text-gray-300">?</kbd>
        <span className="text-xs text-gray-600 dark:text-gray-400">para atajos</span>
        <button
          onClick={handleDismiss}
          className="ml-1 p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors"
          title="Ocultar"
        >
          <X className="w-3 h-3 text-gray-400" />
        </button>
      </div>
    </motion.div>
  );
}
