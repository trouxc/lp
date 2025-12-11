import React, { useState } from 'react';
import { UploadCloud, FileText, Loader2, BookOpen } from 'lucide-react';
import { convertPdfToImages } from '../utils/pdfConverter';

interface UploadZoneProps {
  onFilesSelected: (files: File[]) => void;
}

export const UploadZone: React.FC<UploadZoneProps> = ({ onFilesSelected }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState<{current: number, total: number} | null>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      const file = event.target.files[0];
      
      if (file.type !== 'application/pdf') {
        alert('الرجاء اختيار ملف PDF فقط.');
        return;
      }

      await processPdf(file);
    }
  };

  const processPdf = async (file: File) => {
    setIsProcessing(true);
    setProgress({ current: 0, total: 0 }); // Indeterminate start

    try {
      const images = await convertPdfToImages(file, (current, total) => {
        setProgress({ current, total });
      });
      onFilesSelected(images);
    } catch (error) {
      console.error(error);
      alert('حدث خطأ أثناء قراءة الملف. يرجى المحاولة مرة أخرى.');
      setIsProcessing(false);
      setProgress(null);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-4">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">هلا بيك بوي!</h2>
        <p className="text-lg text-gray-600">ارفع الملزمة مالتك (ملف PDF) وخليني اشرحلكياها صفحة صفحة.</p>
      </div>

      {isProcessing ? (
        <div className="flex flex-col items-center justify-center w-full max-w-2xl h-64 bg-white border-2 border-blue-200 rounded-2xl shadow-sm">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
          <h3 className="text-xl font-bold text-gray-800">دا اجهزلك المحاضرة...</h3>
          <p className="text-gray-500 mt-2">
            {progress && progress.total > 0 
              ? `تم تحويل الصفحة ${progress.current} من ${progress.total}`
              : 'جاري قراءة ملف الـ PDF...'}
          </p>
        </div>
      ) : (
        <label 
          className="group relative flex flex-col items-center justify-center w-full max-w-2xl h-64 bg-white border-2 border-dashed border-blue-300 rounded-2xl cursor-pointer hover:bg-blue-50 hover:border-blue-500 transition-all duration-300 shadow-sm hover:shadow-md"
        >
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <div className="bg-blue-100 p-4 rounded-full mb-4 group-hover:scale-110 transition-transform duration-300">
              <UploadCloud className="w-10 h-10 text-blue-600" />
            </div>
            <p className="mb-2 text-xl font-medium text-gray-700">اضغط هنا لرفع ملف الـ PDF</p>
            <p className="text-sm text-gray-500">نقبل ملفات PDF فقط</p>
          </div>
          <input 
            type="file" 
            className="hidden" 
            accept="application/pdf"
            onChange={handleFileChange} 
          />
        </label>
      )}

      <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-2xl text-center">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="text-red-500 mb-2 flex justify-center"><FileText /></div>
          <h3 className="font-bold text-gray-800">ملفات PDF</h3>
          <p className="text-xs text-gray-500 mt-1">ارفع الملزمة كاملة بملف واحد</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="text-blue-500 mb-2 flex justify-center"><BookOpen /></div>
          <h3 className="font-bold text-gray-800">شرح عراقي</h3>
          <p className="text-xs text-gray-500 mt-1">نشرحلك كل صفحة بالتفصيل</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
           <div className="text-amber-500 mb-2 flex justify-center">💡</div>
          <h3 className="font-bold text-gray-800">أمثلة واقعية</h3>
          <p className="text-xs text-gray-500 mt-1">تسهل عليك الفهم والحفظ</p>
        </div>
      </div>
    </div>
  );
};