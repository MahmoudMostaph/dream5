
import React from 'react';
import { Product } from '../types';
import { XMarkIcon, PlusIcon, MinusIcon, TrashIcon, ShoppingCartIcon, WhatsAppIcon } from './Icons';
import { CONTACT_WHATSAPP } from '../constants';

interface ShoppingCartProps {
  isOpen: boolean;
  onClose: () => void;
  cart: Map<string, number>;
  products: Product[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onClearCart: () => void;
}

const ShoppingCart: React.FC<ShoppingCartProps> = ({ isOpen, onClose, cart, products, onUpdateQuantity, onClearCart }) => {
  if (!isOpen) return null;

  const cartItems = Array.from(cart.entries())
    .map(([productId, quantity]) => {
      const product = products.find(p => p.id === productId);
      if (!product) return null;
      return { product, quantity };
    })
    .filter(Boolean) as { product: Product; quantity: number }[];

  const totalPrice = cartItems.reduce((total, item) => {
    const price = item.product.salePrice || item.product.price;
    return total + price * item.quantity;
  }, 0);

  const getOrderMessage = () => {
    let message = 'مرحباً، أرغب في طلب المنتجات التالية:\n\n';
    cartItems.forEach(item => {
      const price = item.product.salePrice || item.product.price;
      message += `* ${item.product.name}\n`;
      message += `  (الكمية: ${item.quantity}) - السعر: ${price * item.quantity} ريال\n\n`;
    });
    message += `*الإجمالي: ${totalPrice} ريال*`;
    return message;
  };

  const handleWhatsAppCheckout = () => {
    const message = getOrderMessage();
    const whatsappUrl = `https://wa.me/${CONTACT_WHATSAPP}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    onClearCart();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-end z-50" onClick={onClose}>
      <div className="bg-gray-800 shadow-xl w-full max-w-md h-full flex flex-col" onClick={e => e.stopPropagation()}>
        <header className="p-4 flex justify-between items-center border-b border-gray-700">
          <h2 className="text-xl font-bold text-white">سلة المشتريات</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-700">
            <XMarkIcon className="w-6 h-6 text-gray-400" />
          </button>
        </header>

        {cartItems.length === 0 ? (
          <div className="flex-grow flex flex-col justify-center items-center text-gray-400 p-4 text-center">
            <ShoppingCartIcon className="w-24 h-24 mb-4 text-gray-600" />
            <p className="text-xl font-semibold">سلتك فارغة!</p>
            <p>أضف بعض المنتجات لتبدأ.</p>
          </div>
        ) : (
          <div className="flex-grow overflow-y-auto p-4 space-y-4">
            {cartItems.map(({ product, quantity }) => {
              const price = product.salePrice || product.price;
              const hasSale = product.salePrice && product.salePrice < product.price;
              const isMaxed = quantity >= product.stock;

              return (
              <div key={product.id} className="flex items-start bg-gray-900 rounded-lg p-3">
                <img src={product.imageUrl} alt={product.name} className="w-20 h-20 rounded-md object-cover mr-4" />
                <div className="flex-grow">
                  <h4 className="font-semibold text-white mb-1">{product.name}</h4>
                  <div className="flex items-baseline space-x-2 rtl:space-x-reverse text-sm">
                    {hasSale ? (
                        <>
                          <p className="text-yellow-400">{product.salePrice} ريال</p>
                          <p className="text-gray-500 line-through">{product.price} ريال</p>
                        </>
                    ) : (
                         <p className="text-yellow-400">{product.price} ريال</p>
                    )}
                  </div>
                  <div className="flex items-center mt-3">
                    <button onClick={() => onUpdateQuantity(product.id, quantity - 1)} className="p-1 rounded-full bg-gray-700 hover:bg-gray-600 transition-colors"><MinusIcon className="w-4 h-4" /></button>
                    <span className="px-4 font-bold text-lg">{quantity}</span>
                    <button 
                        onClick={() => onUpdateQuantity(product.id, Math.min(product.stock, quantity + 1))} 
                        disabled={isMaxed}
                        className={`p-1 rounded-full bg-gray-700 transition-colors ${isMaxed ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-600'}`}
                    >
                        <PlusIcon className="w-4 h-4" />
                    </button>
                  </div>
                  {isMaxed && <p className="text-[10px] text-orange-400 mt-1">الحد الأقصى المتوفر في المخزن</p>}
                </div>
                <div className="text-right flex flex-col items-end h-full">
                  <p className="font-bold text-white mb-2 flex-grow">{price * quantity} ريال</p>
                   <button onClick={() => onUpdateQuantity(product.id, 0)} className="p-1 text-gray-500 hover:text-red-500 transition-colors" aria-label={`حذف ${product.name}`}>
                      <TrashIcon className="w-5 h-5" />
                   </button>
                </div>
              </div>
            )})}
          </div>
        )}

        {cartItems.length > 0 && (
          <footer className="p-4 border-t border-gray-700 bg-gray-800">
            <div className="flex justify-between items-center mb-4">
              <span className="text-lg font-semibold text-gray-300">الإجمالي</span>
              <span className="text-2xl font-bold text-yellow-400">{totalPrice} ريال</span>
            </div>
             <div>
                <button
                    onClick={handleWhatsAppCheckout}
                    className="w-full flex justify-center items-center space-x-2 rtl:space-x-reverse bg-green-500 hover:bg-green-600 text-white font-bold py-3 rounded-lg transition-colors duration-300"
                >
                    <WhatsAppIcon className="w-6 h-6" />
                    <span>إتمام الشراء عبر واتساب</span>
                </button>
            </div>
          </footer>
        )}
      </div>
    </div>
  );
};

export default ShoppingCart;
