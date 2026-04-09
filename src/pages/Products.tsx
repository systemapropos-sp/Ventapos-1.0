import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  Package,
  Barcode,
  DollarSign,
  Layers,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Camera,
  Image as ImageIcon,
  X,
  Heart,
  Star,
  FileImage,
  Download,
  Upload,
  MoreHorizontal,
  Printer,
  ChevronDown,
  FileSpreadsheet,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { Product, Category, Vendor } from '@/types';

interface ProductsProps {
  products: Product[];
  categories: Category[];
  vendors: Vendor[];
  onAddProduct: (product: Omit<Product, 'id' | 'createdAt'>) => void;
  onUpdateProduct: (id: string, updates: Partial<Product>) => void;
  onDeleteProduct: (id: string) => void;
  onToggleStatus: (id: string) => void;
  onToggleFavorite: (id: string) => void;
}

export function Products({
  products,
  categories,
  vendors,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onToggleStatus,
  onToggleFavorite,
}: ProductsProps) {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeTab, setActiveTab] = useState('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [isExportDialogOpen, setIsExportDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const importFileRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: 0,
    cost: 0,
    stock: 0,
    minStock: 5,
    category: '',
    categoryId: '',
    barcode: '',
    image: '',
    supplierId: '',
    supplierName: '',
    isActive: true,
    isFavorite: false,
  });

  const filteredProducts = products.filter((product) => {
    const matchesSearch = 
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.barcode.includes(searchQuery);
    const matchesCategory = selectedCategory === 'all' || product.categoryId === selectedCategory;
    const matchesTab = activeTab === 'all' || (activeTab === 'favorites' && product.isFavorite);
    return matchesSearch && matchesCategory && matchesTab;
  });

  const favoriteProducts = products.filter(p => p.isFavorite);
  const lowStockProducts = products.filter(p => p.stock <= p.minStock && p.isActive);
  const activeProducts = products.filter(p => p.isActive);
  const inactiveProducts = products.filter(p => !p.isActive);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        alert('Por favor selecciona una imagen en formato PNG, JPEG o WEBP');
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('La imagen no debe superar los 5MB');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, image: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddProduct = () => {
    const category = categories.find(c => c.id === formData.categoryId);
    const vendor = vendors.find(v => v.id === formData.supplierId);
    
    onAddProduct({
      ...formData,
      category: category?.name || '',
      supplierName: vendor?.name || '',
    });
    setIsAddDialogOpen(false);
    resetForm();
  };

  const handleUpdateProduct = () => {
    if (selectedProduct) {
      const category = categories.find(c => c.id === formData.categoryId);
      const vendor = vendors.find(v => v.id === formData.supplierId);
      
      onUpdateProduct(selectedProduct.id, {
        ...formData,
        category: category?.name || '',
        supplierName: vendor?.name || '',
      });
      setIsEditDialogOpen(false);
      resetForm();
    }
  };

  const handleDeleteProduct = (product: Product) => {
    if (confirm(t('products.confirmDelete'))) {
      onDeleteProduct(product.id);
    }
  };

  const openEditDialog = (product: Product) => {
    setSelectedProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price,
      cost: product.cost,
      stock: product.stock,
      minStock: product.minStock,
      category: product.category,
      categoryId: product.categoryId,
      barcode: product.barcode,
      image: product.image || '',
      supplierId: product.supplierId || '',
      supplierName: product.supplierName || '',
      isActive: product.isActive,
      isFavorite: product.isFavorite,
    });
    setIsEditDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: 0,
      cost: 0,
      stock: 0,
      minStock: 5,
      category: '',
      categoryId: '',
      barcode: '',
      image: '',
      supplierId: '',
      supplierName: '',
      isActive: true,
      isFavorite: false,
    });
    setSelectedProduct(null);
  };

  const ProductForm = ({ isEdit = false }: { isEdit?: boolean }) => (
    <div className="space-y-4 py-4">
      {/* Image Upload */}
      <div className="flex flex-col items-center">
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="relative w-32 h-32 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-primary-400 dark:hover:border-primary-500 cursor-pointer flex items-center justify-center bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all overflow-hidden group"
        >
          {formData.image ? (
            <>
              <img src={formData.image} alt="Product" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="w-8 h-8 text-white" />
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center text-gray-400 dark:text-gray-500">
              <ImageIcon className="w-10 h-10 mb-2" />
              <span className="text-xs">Agregar imagen</span>
              <span className="text-xs text-gray-400 mt-1">PNG, JPEG, WEBP</span>
            </div>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".png,.jpg,.jpeg,.webp"
          onChange={handleImageUpload}
          className="hidden"
        />
        {formData.image && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setFormData({ ...formData, image: '' })}
            className="mt-2 text-red-500"
          >
            <X className="w-4 h-4 mr-1" />
            Eliminar imagen
          </Button>
        )}
      </div>

      <div>
        <Label className="text-gray-700 dark:text-gray-300 font-medium">{t('products.name')} *</Label>
        <Input
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Nombre del producto"
          className="mt-1"
        />
      </div>
      
      <div>
        <Label className="text-gray-700 dark:text-gray-300 font-medium">{t('products.description')}</Label>
        <Input
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Descripción opcional"
          className="mt-1"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="text-gray-700 dark:text-gray-300 font-medium">{t('products.price')} *</Label>
          <div className="relative mt-1">
            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              type="number"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
              className="pl-9"
              placeholder="0.00"
            />
          </div>
        </div>
        <div>
          <Label className="text-gray-700 dark:text-gray-300 font-medium">{t('products.cost')}</Label>
          <div className="relative mt-1">
            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              type="number"
              value={formData.cost}
              onChange={(e) => setFormData({ ...formData, cost: parseFloat(e.target.value) || 0 })}
              className="pl-9"
              placeholder="0.00"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="text-gray-700 dark:text-gray-300 font-medium">{t('products.stock')} *</Label>
          <Input
            type="number"
            value={formData.stock}
            onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })}
            className="mt-1"
          />
        </div>
        <div>
          <Label className="text-gray-700 dark:text-gray-300 font-medium">{t('products.minStock')}</Label>
          <Input
            type="number"
            value={formData.minStock}
            onChange={(e) => setFormData({ ...formData, minStock: parseInt(e.target.value) || 0 })}
            className="mt-1"
          />
        </div>
      </div>

      <div>
        <Label className="text-gray-700 dark:text-gray-300 font-medium">{t('products.category')} *</Label>
        <Select
          value={formData.categoryId}
          onValueChange={(value) => setFormData({ ...formData, categoryId: value })}
        >
          <SelectTrigger className="mt-1">
            <SelectValue placeholder="Seleccionar categoría" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-gray-700 dark:text-gray-300 font-medium">{t('products.barcode')}</Label>
        <div className="relative mt-1">
          <Barcode className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            value={formData.barcode}
            onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
            placeholder="Código de barras"
            className="pl-9"
          />
        </div>
      </div>

      <div>
        <Label className="text-gray-700 dark:text-gray-300 font-medium">{t('products.supplier')}</Label>
        <Select
          value={formData.supplierId}
          onValueChange={(value) => setFormData({ ...formData, supplierId: value })}
        >
          <SelectTrigger className="mt-1">
            <SelectValue placeholder="Seleccionar proveedor" />
          </SelectTrigger>
          <SelectContent>
            {vendors.map((v) => (
              <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Favorite Toggle - Amber/Gold Color */}
      <div className="flex items-center gap-3 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
        <button
          onClick={() => setFormData({ ...formData, isFavorite: !formData.isFavorite })}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
            formData.isFavorite 
              ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/30' 
              : 'bg-white dark:bg-gray-700 text-gray-400 border-2 border-gray-200 dark:border-gray-600 hover:border-amber-300 dark:hover:border-amber-600'
          }`}
        >
          <Heart className={`w-5 h-5 ${formData.isFavorite ? 'fill-current' : ''}`} />
        </button>
        <div>
          <p className="font-medium text-gray-800 dark:text-gray-200">Producto Favorito</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Aparecerá primero en el Punto de Venta</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6"
      >
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent">
            {t('products.title')}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">{products.length} productos registrados</p>
        </div>
        <div className="flex items-center gap-2">
          {/* Import Button */}
          <Button 
            variant="outline" 
            onClick={() => setIsImportDialogOpen(true)}
            className="gap-2"
          >
            <Download className="w-4 h-4" />
            Import
          </Button>
          
          {/* Export Button */}
          <Button 
            variant="outline" 
            onClick={() => setIsExportDialogOpen(true)}
            className="gap-2"
          >
            <Upload className="w-4 h-4" />
            Export
          </Button>
          
          {/* More Options Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2">
                More options
                <ChevronDown className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => alert('Print labels feature coming soon!')}>
                <Printer className="w-4 h-4 mr-2" />
                Print labels
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => {
                  if (selectedProducts.length > 0) {
                    if (confirm(`¿Eliminar ${selectedProducts.length} productos seleccionados?`)) {
                      selectedProducts.forEach(id => onDeleteProduct(id));
                      setSelectedProducts([]);
                    }
                  } else {
                    alert('Selecciona productos primero');
                  }
                }}
                className="text-red-600"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete selected
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          <Button 
            onClick={() => setIsAddDialogOpen(true)} 
            className="gap-2 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700"
          >
            <Plus className="w-4 h-4" />
            {t('products.addProduct')}
          </Button>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6"
      >
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200 dark:border-blue-800">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500 flex items-center justify-center shadow-lg shadow-blue-500/30">
              <Package className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-blue-700 dark:text-blue-400 font-medium">Total</p>
              <p className="text-2xl font-bold text-blue-900 dark:text-blue-300">{products.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-800/20 border-amber-200 dark:border-amber-800">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-500 flex items-center justify-center shadow-lg shadow-amber-500/30">
              <Heart className="w-6 h-6 text-white fill-current" />
            </div>
            <div>
              <p className="text-sm text-amber-700 dark:text-amber-400 font-medium">Favoritos</p>
              <p className="text-2xl font-bold text-amber-900 dark:text-amber-300">{favoriteProducts.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200 dark:border-green-800">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-500 flex items-center justify-center shadow-lg shadow-green-500/30">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-green-700 dark:text-green-400 font-medium">Activos</p>
              <p className="text-2xl font-bold text-green-900 dark:text-green-300">{activeProducts.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 border-red-200 dark:border-red-800">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-red-500 flex items-center justify-center shadow-lg shadow-red-500/30">
              <XCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-red-700 dark:text-red-400 font-medium">Inactivos</p>
              <p className="text-2xl font-bold text-red-900 dark:text-red-300">{inactiveProducts.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 border-orange-200 dark:border-orange-800">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/30">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-orange-700 dark:text-orange-400 font-medium">Stock Bajo</p>
              <p className="text-2xl font-bold text-orange-900 dark:text-orange-300">{lowStockProducts.length}</p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-6"
      >
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-white dark:bg-gray-800 border shadow-sm p-1">
            <TabsTrigger 
              value="all" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary-500 data-[state=active]:to-primary-600 data-[state=active]:text-white hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
            >
              <Package className="w-4 h-4 mr-2" />
              Todos
            </TabsTrigger>
            <TabsTrigger 
              value="favorites"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-500 data-[state=active]:to-amber-600 data-[state=active]:text-white hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-all"
            >
              <Heart className="w-4 h-4 mr-2" />
              Favoritos
              {favoriteProducts.length > 0 && (
                <Badge className="ml-2 bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">{favoriteProducts.length}</Badge>
              )}
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="flex flex-col md:flex-row gap-4 mb-6"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input
            placeholder={t('products.search')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-48">
            <Layers className="w-4 h-4 mr-2 text-gray-400" />
            <SelectValue placeholder={t('products.filterByCategory')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('products.allCategories')}</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </motion.div>

      {/* Products Grid */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
      >
        <AnimatePresence>
          {filteredProducts.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: index * 0.03 }}
            >
              <Card className={`hover:shadow-xl transition-all duration-300 overflow-hidden ${!product.isActive ? 'opacity-60' : ''} ${product.isFavorite ? 'ring-2 ring-amber-400 dark:ring-amber-600 ring-offset-2' : ''}`}>
                {/* Product Image */}
                <div className="relative h-40 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 overflow-hidden">
                  {product.image ? (
                    <img 
                      src={product.image} 
                      alt={product.name} 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="w-16 h-16 text-gray-300 dark:text-gray-600" />
                    </div>
                  )}
                  
                  {/* Favorite Button - Amber/Gold Color */}
                  <button
                    onClick={() => onToggleFavorite(product.id)}
                    className={`absolute top-2 left-2 w-9 h-9 rounded-full flex items-center justify-center transition-all shadow-lg ${
                      product.isFavorite 
                        ? 'bg-amber-500 text-white hover:bg-amber-600' 
                        : 'bg-white/90 dark:bg-gray-800/90 text-gray-400 hover:text-amber-500 hover:bg-white dark:hover:bg-gray-800'
                    }`}
                  >
                    <Heart className={`w-5 h-5 ${product.isFavorite ? 'fill-current' : ''}`} />
                  </button>

                  {product.stock <= product.minStock && product.isActive && (
                    <div className="absolute top-2 right-2">
                      <Badge variant="destructive" className="shadow-lg">
                        <AlertTriangle className="w-3 h-3 mr-1" />
                        Bajo stock
                      </Badge>
                    </div>
                  )}
                  <div className="absolute bottom-2 left-2">
                    <Badge variant="secondary" className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm">
                      {product.category}
                    </Badge>
                  </div>
                </div>

                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 dark:text-white truncate">{product.name}</h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{product.barcode || 'Sin código'}</p>
                    </div>
                    <div className="flex gap-1 ml-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(product)}
                        className="h-8 w-8 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteProduct(product)}
                        className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-lg p-2">
                      <p className="text-xs text-green-600 dark:text-green-400">Precio</p>
                      <p className="font-bold text-green-800 dark:text-green-300">${product.price.toLocaleString()}</p>
                    </div>
                    <div className={`rounded-lg p-2 ${product.stock <= product.minStock ? 'bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20' : 'bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20'}`}>
                      <p className={`text-xs ${product.stock <= product.minStock ? 'text-red-600 dark:text-red-400' : 'text-blue-600 dark:text-blue-400'}`}>Stock</p>
                      <p className={`font-bold ${product.stock <= product.minStock ? 'text-red-800 dark:text-red-300' : 'text-blue-800 dark:text-blue-300'}`}>
                        {product.stock}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => onToggleStatus(product.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                        product.isActive
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50'
                          : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50'
                      }`}
                    >
                      {product.isActive ? t('products.active') : t('products.inactive')}
                    </button>
                    {product.supplierName && (
                      <span className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[100px]">
                        {product.supplierName}
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Empty State */}
      {filteredProducts.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-16"
        >
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 flex items-center justify-center mx-auto mb-4">
            <Package className="w-12 h-12 text-gray-400 dark:text-gray-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">{t('products.noProducts')}</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4">Agregue un producto para comenzar</p>
          <Button onClick={() => setIsAddDialogOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Agregar Producto
          </Button>
        </motion.div>
      )}

      {/* Add Product Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                <Plus className="w-4 h-4 text-primary-600 dark:text-primary-400" />
              </div>
              {t('products.addProduct')}
            </DialogTitle>
          </DialogHeader>
          <ProductForm />
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button 
              onClick={handleAddProduct}
              disabled={!formData.name || !formData.categoryId}
              className="bg-gradient-to-r from-primary-500 to-primary-600"
            >
              {t('products.saveProduct')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Product Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <Edit2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              </div>
              {t('products.editProduct')}
            </DialogTitle>
          </DialogHeader>
          <ProductForm isEdit />
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button 
              onClick={handleUpdateProduct}
              disabled={!formData.name || !formData.categoryId}
              className="bg-gradient-to-r from-blue-500 to-blue-600"
            >
              {t('products.updateProduct')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Import Dialog */}
      <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <Download className="w-4 h-4 text-green-600 dark:text-green-400" />
              </div>
              Import products from CSV
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
              <h4 className="font-medium mb-2">Sample CSV file</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                To ensure a smooth products import process, please make sure your CSV file is formatted as demonstrated below.
              </p>
              <div className="bg-white dark:bg-gray-900 border rounded-lg p-3 overflow-x-auto">
                <code className="text-xs text-gray-600 dark:text-gray-400">
                  name,description,price,cost,stock,minStock,category,barcode<br/>
                  Product A,Description,100,50,10,5,Category A,123456<br/>
                  Product B,Description,200,100,20,10,Category B,789012
                </code>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                className="mt-3 gap-2"
                onClick={() => {
                  const csvContent = 'name,description,price,cost,stock,minStock,category,barcode\nProduct A,Description,100,50,10,5,Category A,123456\nProduct B,Description,200,100,20,10,Category B,789012';
                  const blob = new Blob([csvContent], { type: 'text/csv' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'sample_products.csv';
                  a.click();
                }}
              >
                <Download className="w-4 h-4" />
                Download sample file
              </Button>
            </div>
            
            <div>
              <Label>Upload file</Label>
              <div 
                className="mt-2 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                onClick={() => importFileRef.current?.click()}
              >
                <FileSpreadsheet className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                <p className="text-sm text-gray-500">Click to upload CSV file</p>
                <input
                  ref={importFileRef}
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (event) => {
                        const csv = event.target?.result as string;
                        const lines = csv.split('\n');
                        const headers = lines[0].split(',');
                        let imported = 0;
                        for (let i = 1; i < lines.length; i++) {
                          const values = lines[i].split(',');
                          if (values.length >= 4) {
                            onAddProduct({
                              name: values[0] || 'Producto sin nombre',
                              description: values[1] || '',
                              price: parseFloat(values[2]) || 0,
                              cost: parseFloat(values[3]) || 0,
                              stock: parseInt(values[4]) || 0,
                              minStock: parseInt(values[5]) || 5,
                              category: values[6] || 'General',
                              categoryId: categories[0]?.id || '',
                              barcode: values[7] || '',
                              image: '',
                              supplierId: '',
                              supplierName: '',
                              isActive: true,
                              isFavorite: false,
                            });
                            imported++;
                          }
                        }
                        alert(`${imported} productos importados exitosamente`);
                        setIsImportDialogOpen(false);
                      };
                      reader.readAsText(file);
                    }
                  }}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsImportDialogOpen(false)}>
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Export Dialog */}
      <Dialog open={isExportDialogOpen} onOpenChange={setIsExportDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <Upload className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              </div>
              Export Products
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label className="text-sm font-medium mb-2 block">Select export preferences</Label>
              <div className="space-y-2">
                <label className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                  <input type="radio" name="exportType" defaultChecked className="w-4 h-4" />
                  <span>All products ({products.length})</span>
                </label>
                <label className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                  <input type="radio" name="exportType" className="w-4 h-4" />
                  <span>Current page ({filteredProducts.length})</span>
                </label>
                <label className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                  <input type="radio" name="exportType" className="w-4 h-4" />
                  <span>Selected only ({selectedProducts.length})</span>
                </label>
              </div>
            </div>
            
            <div>
              <Label className="text-sm font-medium mb-2 block">Export as</Label>
              <div className="space-y-2">
                <label className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                  <input type="radio" name="exportFormat" defaultChecked className="w-4 h-4" />
                  <span>CSV for Excel, Numbers, or other spreadsheet programs</span>
                </label>
                <label className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                  <input type="radio" name="exportFormat" className="w-4 h-4" />
                  <span>Plain CSV file</span>
                </label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsExportDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={() => {
                const headers = ['name', 'description', 'price', 'cost', 'stock', 'minStock', 'category', 'barcode', 'status'];
                const rows = products.map(p => [
                  p.name,
                  p.description,
                  p.price,
                  p.cost,
                  p.stock,
                  p.minStock,
                  p.category,
                  p.barcode,
                  p.isActive ? 'active' : 'inactive'
                ]);
                const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
                const blob = new Blob([csv], { type: 'text/csv' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `products_export_${new Date().toISOString().split('T')[0]}.csv`;
                a.click();
                setIsExportDialogOpen(false);
              }}
            >
              Export
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
