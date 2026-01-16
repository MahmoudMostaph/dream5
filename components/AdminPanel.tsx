
import React, { useState, useEffect } from 'react';
import { Product, ProductCategory } from '../types';
import { SparklesIcon } from './Icons';

interface AdminPanelProps {
  product: Product | null;
  onClose: () => void;
  onSave: (product: Omit<Product, 'id'> & { id?: string }) => void;
  onGenerateDescription: (productName: string) => Promise<string>;
  isGeneratingDescription: boolean;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ product, onClose, onSave, onGenerateDescription, isGeneratingDescription }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [price, setPrice] = useState<number | ''>('');
  const [salePrice, setSalePrice] = useState<number | ''>('');
  const [category, setCategory] = useState<ProductCategory>('athlete');
  const [stock, setStock] = useState<number | ''>(0);


  useEffect(() => {
    if (product) {
      setName(product.name);
      setDescription(product.description);
      setImageUrl(product.imageUrl);
      setPrice(product.price);
      setSalePrice(product.salePrice || '');
      setCategory(product.category);
      setStock(product.stock);
    } else {
      setName('');
      setDescription('');
      setImageUrl('');
      setPrice('');
      setSalePrice('');
      setCategory('athlete');
      setStock(0);
    }
  }, [product]);
  
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (price === '') return;
    onSave({
      id: product?.id,
      name,
      description,
      imageUrl,
      price: Number(price),
      salePrice: salePrice ? Number(salePrice) : undefined,
      category,
      stock: Number(stock) || 0,
    });
  };

  const handleGenerateClick = async () => {
    const generatedDesc = await onGenerateDescription(name);
    if(generatedDesc) {
      setDescription(generatedDesc);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg shadow-xl p-8 w-full max-w-lg max-h-full overflow-y-auto">
        <h2 className="text-2xl font-bold text-white mb-6 text-center">
          {product ? 'تعديل المنتج' : 'إضافة منتج جديد'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-1">اسم المنتج</label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                required
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1">
                 <label htmlFor="description" className="block text-sm font-medium text-gray-300">وصف المنتج</label>
                 <button 
                  type="button" 
                  onClick={handleGenerateClick}
                  disabled={isGeneratingDescription}
                  className="flex items-center space-x-2 rtl:space-x-reverse text-xs bg-yellow-500/20 text-yellow-300 px-2 py-1 rounded-md hover:bg-yellow-500/40 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                 >
                   <SparklesIcon className="w-4 h-4" />
                   <span>{isGeneratingDescription ? 'جاري الإنشاء...' : 'إنشاء بالذكاء الاصطناعي'}</span>
                 </button>
              </div>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                rows={4}
                required
              />
            </div>
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="price" className="block text-sm font-medium text-gray-300 mb-1">السعر (ريال)</label>
                <input
                  id="price"
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  required
                  min="0"
                  placeholder="السعر الأصلي"
                />
              </div>
              <div>
                <label htmlFor="salePrice" className="block text-sm font-medium text-gray-300 mb-1">سعر الخصم (اختياري)</label>
                <input
                  id="salePrice"
                  type="number"
                  value={salePrice}
                  onChange={(e) => setSalePrice(e.target.value ? Number(e.target.value) : '')}
                  className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  min="0"
                  placeholder="السعر بعد الخصم"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-300 mb-1">الفئة</label>
                <select
                  id="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ProductCategory)}
                  className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                  <option value="athlete">منتجات رياضيين</option>
                  <option value="slimming">منتجات تنحيف</option>
                </select>
              </div>
              <div>
                <label htmlFor="stock" className="block text-sm font-medium text-gray-300 mb-1">الكمية المتاحة (المخزون)</label>
                <input
                  id="stock"
                  type="number"
                  value={stock}
                  onChange={(e) => setStock(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  required
                  min="0"
                  placeholder="مثلاً: 10"
                />
              </div>
            </div>
            <div>
              <label htmlFor="imageUpload" className="block text-sm font-medium text-gray-300 mb-1">صورة المنتج</label>
              <input
                id="imageUpload"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-yellow-500 file:text-gray-900 hover:file:bg-yellow-600"
              />
               {imageUrl && <img src={imageUrl} alt="Preview" className="mt-4 rounded-lg max-h-40 mx-auto" />}
            </div>
          
          <div className="mt-8 flex flex-col sm:flex-row gap-4">
            <button
              type="button"
              onClick={onClose}
              className="w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="w-full bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-bold py-2 px-4 rounded-lg transition-colors duration-300"
            >
              {product ? 'حفظ التعديلات' : 'إضافة المنتج'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminPanel;
