import React from 'react';
import { GraduationCap, BookOpen } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg text-white">
            <GraduationCap size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">الأستاذ العراقي</h1>
            <p className="text-xs text-gray-500">مساعدك الجامعي الذكي</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-blue-700 bg-blue-50 px-3 py-1 rounded-full">
            <BookOpen size={16} />
            <span className="text-sm font-medium">النسخة التجريبية</span>
        </div>
      </div>
    </header>
  );
};