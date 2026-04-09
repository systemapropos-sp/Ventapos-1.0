import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Store,
  User,
  Bell,
  Receipt,
  CreditCard,
  Globe,
  Shield,
  Palette,
  Save,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import type { User as UserType } from '@/types';

interface SettingsProps {
  user: UserType | null;
  onUpdateUser: (updates: Partial<UserType>) => void;
}

export function Settings({ user, onUpdateUser }: SettingsProps) {
  const { t, i18n } = useTranslation();
  const [activeTab, setActiveTab] = useState('store');
  
  const [storeSettings, setStoreSettings] = useState({
    name: user?.storeName || 'Mi Tienda',
    address: '',
    phone: '',
    email: '',
    taxId: '',
    currency: 'MXN',
    taxRate: 16,
    receiptFooter: '¡Gracias por su compra!',
  });

  const [receiptSettings, setReceiptSettings] = useState({
    showLogo: true,
    showTaxId: true,
    showEmployee: true,
    showCustomer: true,
    autoPrint: false,
  });

  const handleSaveStore = () => {
    onUpdateUser({ storeName: storeSettings.name });
  };

  const changeLanguage = (lang: string) => {
    i18n.changeLanguage(lang);
    onUpdateUser({ language: lang as 'es' | 'en' });
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-2xl font-bold text-gray-900">{t('common.settings')}</h1>
        <p className="text-gray-500">Configure las opciones del sistema</p>
      </motion.div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="store" className="gap-2">
            <Store className="w-4 h-4" />
            Tienda
          </TabsTrigger>
          <TabsTrigger value="receipt" className="gap-2">
            <Receipt className="w-4 h-4" />
            Recibos
          </TabsTrigger>
          <TabsTrigger value="language" className="gap-2">
            <Globe className="w-4 h-4" />
            Idioma
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2">
            <Bell className="w-4 h-4" />
            Notificaciones
          </TabsTrigger>
        </TabsList>

        <TabsContent value="store">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Store className="w-5 h-5" />
                  Información de la Tienda
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Nombre de la Tienda</Label>
                    <Input
                      value={storeSettings.name}
                      onChange={(e) => setStoreSettings({ ...storeSettings, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Teléfono</Label>
                    <Input
                      value={storeSettings.phone}
                      onChange={(e) => setStoreSettings({ ...storeSettings, phone: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <Label>Dirección</Label>
                  <Input
                    value={storeSettings.address}
                    onChange={(e) => setStoreSettings({ ...storeSettings, address: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Correo Electrónico</Label>
                    <Input
                      type="email"
                      value={storeSettings.email}
                      onChange={(e) => setStoreSettings({ ...storeSettings, email: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>RFC/ID Fiscal</Label>
                    <Input
                      value={storeSettings.taxId}
                      onChange={(e) => setStoreSettings({ ...storeSettings, taxId: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Moneda</Label>
                    <Input value={storeSettings.currency} disabled />
                  </div>
                  <div>
                    <Label>Tasa de Impuesto (%)</Label>
                    <Input
                      type="number"
                      value={storeSettings.taxRate}
                      onChange={(e) => setStoreSettings({ ...storeSettings, taxRate: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                </div>
                <div>
                  <Label>Pie de Recibo</Label>
                  <Input
                    value={storeSettings.receiptFooter}
                    onChange={(e) => setStoreSettings({ ...storeSettings, receiptFooter: e.target.value })}
                  />
                </div>
                <Button onClick={handleSaveStore} className="gap-2">
                  <Save className="w-4 h-4" />
                  Guardar Cambios
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="receipt">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Receipt className="w-5 h-5" />
                  Configuración de Recibos
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">Mostrar Logo</p>
                    <p className="text-sm text-gray-500">Incluir logo en los recibos</p>
                  </div>
                  <Switch
                    checked={receiptSettings.showLogo}
                    onCheckedChange={(checked) => setReceiptSettings({ ...receiptSettings, showLogo: checked })}
                  />
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">Mostrar RFC</p>
                    <p className="text-sm text-gray-500">Incluir RFC en los recibos</p>
                  </div>
                  <Switch
                    checked={receiptSettings.showTaxId}
                    onCheckedChange={(checked) => setReceiptSettings({ ...receiptSettings, showTaxId: checked })}
                  />
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">Mostrar Empleado</p>
                    <p className="text-sm text-gray-500">Incluir nombre del empleado</p>
                  </div>
                  <Switch
                    checked={receiptSettings.showEmployee}
                    onCheckedChange={(checked) => setReceiptSettings({ ...receiptSettings, showEmployee: checked })}
                  />
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">Mostrar Cliente</p>
                    <p className="text-sm text-gray-500">Incluir información del cliente</p>
                  </div>
                  <Switch
                    checked={receiptSettings.showCustomer}
                    onCheckedChange={(checked) => setReceiptSettings({ ...receiptSettings, showCustomer: checked })}
                  />
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">Impresión Automática</p>
                    <p className="text-sm text-gray-500">Imprimir recibos automáticamente</p>
                  </div>
                  <Switch
                    checked={receiptSettings.autoPrint}
                    onCheckedChange={(checked) => setReceiptSettings({ ...receiptSettings, autoPrint: checked })}
                  />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="language">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="w-5 h-5" />
                  Idioma del Sistema
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => changeLanguage('es')}
                    className={`p-4 rounded-xl border-2 flex items-center gap-3 transition-all ${
                      i18n.language === 'es'
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-lg">
                      🇲🇽
                    </div>
                    <div className="text-left">
                      <p className="font-medium">Español</p>
                      <p className="text-sm text-gray-500">Spanish</p>
                    </div>
                  </button>
                  <button
                    onClick={() => changeLanguage('en')}
                    className={`p-4 rounded-xl border-2 flex items-center gap-3 transition-all ${
                      i18n.language === 'en'
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-lg">
                      🇺🇸
                    </div>
                    <div className="text-left">
                      <p className="font-medium">English</p>
                      <p className="text-sm text-gray-500">Inglés</p>
                    </div>
                  </button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="notifications">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-5 h-5" />
                  Notificaciones
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">Stock Bajo</p>
                    <p className="text-sm text-gray-500">Notificar cuando el stock esté bajo</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">Pagos Vencidos</p>
                    <p className="text-sm text-gray-500">Notificar pagos de crédito vencidos</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">Nuevas Órdenes</p>
                    <p className="text-sm text-gray-500">Notificar nuevas órdenes</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">Reportes Diarios</p>
                    <p className="text-sm text-gray-500">Enviar reporte diario de ventas</p>
                  </div>
                  <Switch />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
