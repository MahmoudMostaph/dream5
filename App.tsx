
import React, { useState, useEffect, useCallback } from 'react';
import { Product, Notification, SiteSettings } from './types';
import { INITIAL_PRODUCTS, ADMIN_PASSWORD, CONTACT_WHATSAPP } from './constants';
import Header from './components/Header';
import Hero from './components/Hero';
import ProductGrid from './components/ProductGrid';
import Footer from './components/Footer';
import WhatsAppButton from './components/WhatsAppButton';
import PasswordModal from './components/PasswordModal';
import AdminPanel from './components/AdminPanel';
import ShoppingCart from './components/ShoppingCart';
import DeleteConfirmModal from './components/DeleteConfirmModal';
import NotificationCenter from './components/NotificationCenter';
import Dashboard from './components/Dashboard';
import ProductDetailModal from './components/ProductDetailModal';
import { CheckCircleIcon, InformationCircleIcon, CodeBracketIcon } from './components/Icons';
import { GoogleGenAI, GenerateContentResponse } from '@google/genai';
import Chatbot from './components/Chatbot';

const getApiKey = () => {
  try {
    return (window as any).process?.env?.API_KEY || '';
  } catch {
    return '';
  }
};

const DEFAULT_SETTINGS: SiteSettings = {
  heroTitle: "مرحباً بكم في حلم الوزن والرشاقة",
  heroSubtitle: "مركزكم المتكامل لعلاج السمنة والنحافة وتغذية الرياضيين في تبوك.",
  heroBannerText: "نضمن لكم نزولاً في الوزن يتراوح بين 4 إلى 12 كيلوغراماً شهرياً ببرامجنا المتخصصة."
};

const App: React.FC = () => {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cart, setCart] = useState<Map<string, number>>(new Map());
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [visitorCount, setVisitorCount] = useState(0);
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  // Fix: productToDeleteId should be initialized to null, not 0, to match its type string | null.
  const [productToDeleteId, setProductToDeleteId] = useState<string | null>(null);
  const [isDevMode, setIsDevMode] = useState(() => localStorage.getItem('isDevMode') === 'true');
  const [productViews, setProductViews] = useState<Record<string, number>>({});
  const [isSyncing, setIsSyncing] = useState(false);
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);
  const [isGeneratingDescription, setIsGeneratingDescription] = useState(false);
  const [recommendations, setRecommendations] = useState<Product[]>([]);
  const [isLoadingRecs, setIsLoadingRecs] = useState(false);
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const addNotification = useCallback((message: string, type: 'success' | 'info' = 'info') => {
    const id = Date.now();
    const icon = type === 'success' ? <CheckCircleIcon className="w-6 h-6 text-green-400" /> : <InformationCircleIcon className="w-6 h-6 text-blue-400" />;
    setNotifications(prev => [...prev, { id, message, type, icon }]);
    setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 4000);
  }, []);

  const hideLoader = () => {
    const loader = document.getElementById('loader');
    if (loader) {
      loader.style.opacity = '0';
      setTimeout(() => loader.remove(), 500);
    }
  };

  const loadGlobalData = useCallback(async () => {
    setIsSyncing(true);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000); // مهلة 3 ثوانٍ فقط

      const response = await fetch('./site-data.json', { signal: controller.signal });
      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        if (data.products) setProducts(data.products);
        if (data.settings) setSettings(data.settings);
      }
    } catch (e) {
      console.warn('Sync ignored: Working with local data.');
    } finally {
      setIsSyncing(false);
      hideLoader(); // إخفاء شاشة التحميل دائماً عند النهاية
    }
  }, []);

  useEffect(() => {
    const initApp = async () => {
      try {
        const localProducts = localStorage.getItem('products');
        const localSettings = localStorage.getItem('siteSettings');
        if (localProducts) setProducts(JSON.parse(localProducts));
        if (localSettings) setSettings(JSON.parse(localSettings));
        
        const views = localStorage.getItem('productViews');
        if (views) setProductViews(JSON.parse(views));

        const storedCart = localStorage.getItem('cart');
        if (storedCart) setCart(new Map(JSON.parse(storedCart)));

        const storedVisitors = localStorage.getItem('dreamweight_total_visitors') || '0';
        setVisitorCount(parseInt(storedVisitors, 10));
      } catch (err) {}
      await loadGlobalData();
    };
    initApp();
  }, [loadGlobalData]);

  // حفظ التغييرات محلياً
  useEffect(() => {
    localStorage.setItem('isDevMode', String(isDevMode));
    if (hasUnsavedChanges) {
      localStorage.setItem('products', JSON.stringify(products));
      localStorage.setItem('siteSettings', JSON.stringify(settings));
    }
    localStorage.setItem('cart', JSON.stringify(Array.from(cart.entries())));
    localStorage.setItem('productViews', JSON.stringify(productViews));
  }, [isDevMode, products, cart, productViews, settings, hasUnsavedChanges]);

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    setCart(prev => {
      const next = new Map(prev);
      if (quantity <= 0) next.delete(productId);
      else next.set(productId, Math.min(quantity, product.stock));
      return next;
    });
  };

  const handleViewProduct = useCallback(async (product: Product) => {
    // Fix: Explicitly handle potential undefined values when updating view counts to ensure type safety.
    setProductViews(prev => {
      const currentViews = prev[product.id] || 0;
      return { ...prev, [product.id]: currentViews + 1 };
    });
    setViewingProduct(product);
  }, []);

  // Fix: Explicitly type the reduce parameters as numbers to prevent 'unknown' operator + errors.
  const cartItemCount = Array.from(cart.values()).reduce((sum: number, qty: number) => sum + qty, 0);

  return (
    <div className="bg-gray-900 text-white min-h-screen font-sans selection:bg-yellow-500 selection:text-gray-900" dir="rtl">
      <NotificationCenter notifications={notifications} />
      
      <Header 
        onAdminClick={() => setIsPasswordModalOpen(true)} 
        isAdmin={isAdmin} 
        onLogout={() => setIsAdmin(false)} 
        cartItemCount={cartItemCount} 
        onCartClick={() => setIsCartOpen(true)} 
        visitorCount={visitorCount} 
        onDashboardClick={() => setIsDashboardOpen(true)} 
        isDevMode={isDevMode} 
        isSyncing={isSyncing} 
        logoUrl={settings.logoUrl}
        hasUnsavedChanges={hasUnsavedChanges}
      />

      <main>
        <Hero title={settings.heroTitle} subtitle={settings.heroSubtitle} bannerText={settings.heroBannerText} />
        <ProductGrid 
          products={products} isAdmin={isAdmin} 
          onEdit={p => { setEditingProduct(p); setIsAdminPanelOpen(true); }} 
          onDelete={id => setProductToDeleteId(id)} 
          onAddToCart={id => handleUpdateQuantity(id, (cart.get(id) || 0) + 1)} 
          onAddNew={() => { setEditingProduct(null); setIsAdminPanelOpen(true); }} 
          cart={cart} onUpdateQuantity={handleUpdateQuantity} isDevMode={isDevMode} onView={handleViewProduct} 
        />
      </main>

      <Footer />
      {!isChatbotOpen && <WhatsAppButton phoneNumber={CONTACT_WHATSAPP} />}
      
      {isPasswordModalOpen && <PasswordModal onClose={() => setIsPasswordModalOpen(false)} onSubmit={(p) => {
        if(p === ADMIN_PASSWORD) { setIsAdmin(true); setIsPasswordModalOpen(false); addNotification('مرحباً بك أيها المشرف.', 'success'); }
        else setPasswordError('كلمة المرور غير صحيحة.');
      }} error={passwordError} />}

      <ShoppingCart isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} cart={cart} products={products} onUpdateQuantity={handleUpdateQuantity} onClearCart={() => setCart(new Map())} />
      <Chatbot products={products} isOpen={isChatbotOpen} onToggle={() => setIsChatbotOpen(!isChatbotOpen)} />
      
      {isDevMode && <div className="fixed bottom-0 left-0 bg-yellow-500 text-black text-[10px] px-2 py-0.5 font-bold z-50">وضع المطور نشط</div>}
    </div>
  );
};

export default App;
