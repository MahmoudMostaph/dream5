import React from 'react';
import { MapPinIcon } from './Icons';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-800 text-gray-400 mt-12 py-8">
      <div className="container mx-auto px-4 text-center">
        <div className="flex justify-center items-center mb-4">
          <MapPinIcon className="w-6 h-6 text-yellow-400 ml-3" />
          <h5 className="font-bold text-lg text-white">موقعنا</h5>
        </div>
        <p className="mb-2">
          المملكة العربية السعودية - تبوك - حي المروج - شارع أبو بكر الصديق
        </p>
        <p className="mb-6">مقابل قاعة تركواز ووقت اللياقة</p>

        <div className="border-t border-gray-700 pt-6">
          <p>&copy; {new Date().getFullYear()} حلم الوزن والرشاقة. جميع الحقوق محفوظة.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;