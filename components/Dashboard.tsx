
import React, { useState, useMemo, useRef } from 'react';
import { Product, SiteSettings } from '../types';
import { XMarkIcon, EyeIcon, ChartBarIcon, ShoppingCartIcon, ArrowDownTrayIcon, ArrowUpTrayIcon, FireIcon, TagIcon, ChevronUpIcon, ChevronDownIcon, SparklesIcon, PencilIcon, CheckCircleIcon } from './Icons';

interface DashboardStats {
    visitorCount: number;
    productCount: number;
    products: Product[];
    productViews: Record<string, number>;
}

interface DashboardProps {
  onClose: () => void;
  stats: DashboardStats;
  onExport: () => void;
  onImport: (event: React.ChangeEvent<HTMLInputElement>) => void;
  settings: SiteSettings;
  onSaveSettings: (settings: SiteSettings) => void;
  hasUnsavedChanges: boolean;
  onDiscardChanges: () => void;
}

type ProductWithViews = Product & { views: number };

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode }> = ({ title, value, icon }) => (
    <div className="bg-gray-800 p-6 rounded-lg flex items-center space-x-4 rtl:space-x-reverse border border-gray-700">
        <div className="bg-gray-700 p-3 rounded-full">
            {icon}
        </div>
        <div>
            <p className="text-sm text-gray-400">{title}</p>
            <p className="text-2xl font-bold text-white">{value}</p>
        </div>
    </div>
);


const Dashboard: React.FC<DashboardProps> = ({ onClose, stats, onExport, onImport, settings, onSaveSettings, hasUnsavedChanges, onDiscardChanges }) => {
    const importInputRef = useRef<HTMLInputElement>(null);
    const logoInputRef = useRef<HTMLInputElement>(null);
    const [activeTab, setActiveTab] = useState<'stats' | 'appearance'>('stats');
    const [sortConfig, setSortConfig] = useState<{ key: keyof ProductWithViews; direction: 'asc' | 'desc' } | null>({ key: 'views', direction: 'desc' });
    
    const [tempSettings, setTempSettings] = useState<SiteSettings>(settings);

    const handleImportClick = () => {
        importInputRef.current?.click();
    };

    const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                setTempSettings(prev => ({ ...prev, logoUrl: ev.target?.result as string }));
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const productsWithViews: ProductWithViews[] = useMemo(() => stats.products.map(p => ({
        ...p,
        views: stats.productViews[p.id] || 0
    })), [stats.products, stats.productViews]);

    const totalViews = Object.values(stats.productViews).reduce((sum: number, count: number) => sum + count, 0);

    const sortedProducts = useMemo(() => {
        let sortableItems = [...productsWithViews];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                const aValue = a[sortConfig.key];
                const bValue = b[sortConfig.key];
                if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
                if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            });
        }
        return sortableItems;
    }, [productsWithViews, sortConfig]);

    const requestSort = (key: keyof ProductWithViews) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
        setSortConfig({ key, direction });
    };

    const getSortIcon = (key: keyof ProductWithViews) => {
        if (!sortConfig || sortConfig.key !== key) return <div className="w-4 h-4" />;
        return sortConfig.direction === 'asc' ? <ChevronUpIcon className="w-4 h-4" /> : <ChevronDownIcon className="w-4 h-4" />;
    };
    
    const SortableHeader: React.FC<{ sortKey: keyof ProductWithViews; className?: string; children: React.ReactNode }> = ({ sortKey, children, className }) => (
        <th scope="col" className={`px-4 py-3 text-right ${className}`}>
            <button className="flex items-center space-x-1 rtl:space-x-reverse text-gray-300 hover:text-white" onClick={() => requestSort(sortKey)}>
                <span>{children}</span>
                {getSortIcon(sortKey)}
            </button>
        </th>
    );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-lg shadow-xl w-full max-w-6xl h-full flex flex-col overflow-hidden">
        <header className="p-4 flex justify-between items-center border-b border-gray-700 flex-shrink-0">
          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            <ChartBarIcon className="w-7 h-7 text-yellow-400"/>
            <h2 className="text-xl font-bold text-white">لوحة التحكم المركزية</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-700 transition-colors">
            <XMarkIcon className="w-6 h-6 text-gray-400" />
          </button>
        </header>

        <div className="flex bg-gray-800 border-b border-gray-700">
            <button onClick={() => setActiveTab('stats')} className={`flex-1 py-3 px-4 font-bold transition-colors ${activeTab === 'stats' ? 'bg-gray-700 text-yellow-400 border-b-2 border-yellow-400' : 'text-gray-400 hover:text-white'}`}>الإحصائيات والمنتجات</button>
            <button onClick={() => setActiveTab('appearance')} className={`flex-1 py-3 px-4 font-bold transition-colors ${activeTab === 'appearance' ? 'bg-gray-700 text-yellow-400 border-b-2 border-yellow-400' : 'text-gray-400 hover:text-white'}`}>تخصيص الواجهة</button>
        </div>

        <main className="flex-grow p-6 overflow-y-auto space-y-8">
            {activeTab === 'stats' ? (
                <>
                    <section className={`${hasUnsavedChanges ? 'bg-orange-500/10 border-orange-500/30' : 'bg-green-500/10 border-green-500/30'} border p-6 rounded-lg`}>
                        <div className="flex items-center space-x-3 rtl:space-x-reverse mb-3">
                            {hasUnsavedChanges ? <PencilIcon className="w-6 h-6 text-orange-500" /> : <CheckCircleIcon className="w-6 h-6 text-green-500" />}
                            <h3 className={`text-lg font-bold ${hasUnsavedChanges ? 'text-orange-400' : 'text-green-400'}`}>
                                {hasUnsavedChanges ? 'توجد تعديلات لم تُنشر للجميع بعد!' : 'الموقع متزامن مع النسخة العالمية'}
                            </h3>
                        </div>
                        <p className="text-gray-300 text-sm mb-4">
                            عندما تقوم بإضافة منتجات أو تعديل نصوص، فإنها تظهر **لك فقط** كمعاينة. لجعلها تظهر **لكل المستخدمين**، اضغط "تصدير ملف النشر" وقم باستبدال ملف `site-data.json` في استضافتك.
                        </p>
                        <div className="flex flex-wrap gap-4">
                            <button
                                onClick={onExport}
                                className="flex items-center space-x-2 rtl:space-x-reverse bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-bold py-3 px-6 rounded-lg shadow-lg transition-all"
                            >
                                <ArrowDownTrayIcon className="w-6 h-6" />
                                <span>تصدير ملف النشر العالمي (site-data.json)</span>
                            </button>
                            {hasUnsavedChanges && (
                                <button
                                    onClick={onDiscardChanges}
                                    className="bg-gray-700 hover:bg-red-900 text-white font-bold py-3 px-6 rounded-lg transition-all"
                                >
                                    إلغاء المسودة والعودة للأصل
                                </button>
                            )}
                        </div>
                    </section>

                    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <StatCard title="إجمالي الزوار" value={stats.visitorCount} icon={<EyeIcon className="w-6 h-6 text-blue-400"/>} />
                        <StatCard title="إجمالي المشاهدات" value={totalViews} icon={<FireIcon className="w-6 h-6 text-orange-400"/>} />
                        <StatCard title="عدد المنتجات" value={stats.productCount} icon={<ShoppingCartIcon className="w-6 h-6 text-green-400"/>} />
                    </section>
                    
                    <section>
                        <h3 className="text-lg font-semibold mb-4 text-gray-300">قائمة المنتجات الحالية</h3>
                        <div className="bg-gray-800 rounded-lg overflow-hidden border border-gray-700">
                            <table className="w-full text-sm text-right text-gray-300">
                                <thead className="text-xs text-gray-400 uppercase bg-gray-700">
                                    <tr>
                                        <SortableHeader sortKey="name">المنتج</SortableHeader>
                                        <SortableHeader sortKey="stock">المخزون</SortableHeader>
                                        <SortableHeader sortKey="views">المشاهدات</SortableHeader>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sortedProducts.map(product => (
                                        <tr key={product.id} className="bg-gray-800 border-b border-gray-700 hover:bg-gray-700/50">
                                            <th className="px-4 py-3 font-medium text-white">{product.name}</th>
                                            <td className="px-4 py-3">{product.stock}</td>
                                            <td className="px-4 py-3 font-mono">{product.views}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    <section>
                        <h3 className="text-lg font-semibold mb-4 text-gray-300">مزامنة يدوية</h3>
                        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                            <input type="file" ref={importInputRef} onChange={onImport} accept=".json" className="hidden" />
                            <button onClick={handleImportClick} className="flex items-center space-x-2 rtl:space-x-reverse bg-gray-700 hover:bg-gray-600 text-white py-2 px-4 rounded-lg">
                                <ArrowUpTrayIcon className="w-5 h-5" />
                                <span>استيراد ملف بيانات (Draft)</span>
                            </button>
                        </div>
                    </section>
                </>
            ) : (
                <div className="space-y-8 animate-fadeIn">
                    <section className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                        <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                            <PencilIcon className="w-5 h-5 ml-2 text-yellow-400" />
                            تخصيص الشعار
                        </h3>
                        <div className="flex flex-col md:flex-row items-center gap-8">
                            <div className="w-32 h-32 bg-gray-900 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-600 overflow-hidden">
                                {tempSettings.logoUrl ? <img src={tempSettings.logoUrl} alt="Preview" className="w-full h-full object-contain" /> : <span className="text-gray-500 text-xs">لا شعار</span>}
                            </div>
                            <div className="flex-grow">
                                <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={handleLogoUpload} />
                                <button onClick={() => logoInputRef.current?.click()} className="bg-yellow-500 text-gray-900 font-bold py-2 px-6 rounded-lg">تغيير الشعار</button>
                            </div>
                        </div>
                    </section>

                    <section className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                        <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                            <SparklesIcon className="w-5 h-5 ml-2 text-yellow-400" />
                            نصوص الواجهة
                        </h3>
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">العنوان</label>
                                <input type="text" value={tempSettings.heroTitle} onChange={e => setTempSettings(prev => ({ ...prev, heroTitle: e.target.value }))} className="w-full bg-gray-900 border border-gray-700 text-white rounded-lg px-4 py-3 outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">الوصف</label>
                                <textarea value={tempSettings.heroSubtitle} onChange={e => setTempSettings(prev => ({ ...prev, heroSubtitle: e.target.value }))} rows={3} className="w-full bg-gray-900 border border-gray-700 text-white rounded-lg px-4 py-3 outline-none resize-none" />
                            </div>
                        </div>
                    </section>

                    <div className="flex justify-end gap-4">
                        <button onClick={() => setTempSettings(settings)} className="bg-gray-700 py-3 px-8 rounded-lg text-white font-bold">إلغاء</button>
                        <button onClick={() => onSaveSettings(tempSettings)} className="bg-green-600 py-3 px-12 rounded-lg text-white font-bold">حفظ كمسودة</button>
                    </div>
                </div>
            )}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
