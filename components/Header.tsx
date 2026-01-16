
import React from 'react';
import { LockClosedIcon, ArrowRightOnRectangleIcon, ShoppingCartIcon, WarriorLogoIcon, ChartBarIcon, EyeIcon, ArrowPathIcon, CheckCircleIcon, PencilIcon } from './Icons';


interface HeaderProps {
  onAdminClick: () => void;
  isAdmin: boolean;
  onLogout: () => void;
  cartItemCount: number;
  onCartClick: () => void;
  visitorCount: number;
  onDashboardClick: () => void;
  isDevMode: boolean;
  isSyncing?: boolean;
  logoUrl?: string;
  hasUnsavedChanges?: boolean;
}

const Header: React.FC<HeaderProps> = ({ 
  onAdminClick, 
  isAdmin, 
  onLogout, 
  cartItemCount, 
  onCartClick, 
  visitorCount, 
  onDashboardClick, 
  isDevMode, 
  isSyncing,
  logoUrl,
  hasUnsavedChanges
}) => {
  return (
    <header className="bg-gray-800 shadow-lg sticky top-0 z-40 border-b border-gray-700">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-4 rtl:space-x-reverse">
          {logoUrl ? (
            <img src={logoUrl} alt="Logo" className="w-10 h-10 sm:w-12 sm:h-12 object-contain rounded-md" />
          ) : (
            <WarriorLogoIcon className="w-10 h-10 sm:w-12 sm:h-12 text-yellow-400" />
          )}
          <div className="flex flex-col">
            <h1 className="text-xl sm:text-2xl font-bold tracking-wider text-white">حلم الوزن والرشاقة</h1>
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
                {isSyncing ? (
                  <div className="flex items-center space-x-1 rtl:space-x-reverse text-[10px] text-yellow-500 animate-pulse">
                    <ArrowPathIcon className="w-3 h-3 animate-spin" />
                    <span>جاري التزامن...</span>
                  </div>
                ) : hasUnsavedChanges ? (
                  <div className="flex items-center space-x-1 rtl:space-x-reverse text-[10px] text-orange-400">
                    <PencilIcon className="w-3 h-3" />
                    <span>وضع المعاينة (مسودة لم تُنشر)</span>
                  </div>
                ) : (
                   <div className="flex items-center space-x-1 rtl:space-x-reverse text-[10px] text-green-400">
                    <CheckCircleIcon className="w-3 h-3" />
                    <span>النسخة العالمية المحدثة</span>
                  </div>
                )}
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2 sm:space-x-4">
          <button
            onClick={onCartClick}
            className="relative p-2 text-gray-300 hover:text-white transition-colors duration-300 rounded-full hover:bg-gray-700"
            aria-label={`سلة المشتريات، ${cartItemCount} منتجات`}
          >
            <ShoppingCartIcon className="w-7 h-7" />
            {cartItemCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-yellow-500 text-xs font-bold text-gray-900">
                {cartItemCount}
              </span>
            )}
          </button>

          {isDevMode && (
            isAdmin ? (
               <div className="flex items-center space-x-2 sm:space-x-4">
                  <div className="hidden lg:flex items-center space-x-2 rtl:space-x-reverse text-sm bg-gray-700 px-3 py-1 rounded-full">
                      <EyeIcon className="w-5 h-5 text-gray-400" />
                      <span className="font-semibold text-white">{visitorCount}</span>
                      <span className="text-gray-400">زائر</span>
                  </div>
                   <button
                      onClick={onDashboardClick}
                      className="flex items-center space-x-2 rtl:space-x-reverse bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-3 rounded-lg shadow transition-colors duration-300"
                    >
                      <ChartBarIcon className="w-5 h-5" />
                      <span className="hidden sm:inline">لوحة التحكم</span>
                    </button>
                   <button
                    onClick={onLogout}
                    className="flex items-center space-x-2 rtl:space-x-reverse bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-3 rounded-lg shadow transition-colors duration-300"
                  >
                    <ArrowRightOnRectangleIcon className="w-5 h-5" />
                    <span className="hidden sm:inline">خروج</span>
                  </button>
               </div>
            ) : (
              <button
                onClick={onAdminClick}
                className="flex items-center space-x-2 rtl:space-x-reverse bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-semibold py-2 px-4 rounded-lg shadow transition-colors duration-300"
              >
                <LockClosedIcon className="w-5 h-5" />
                <span className="hidden sm:inline">إدارة المتجر</span>
                <span className="sm:hidden">مشرف</span>
              </button>
            )
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
