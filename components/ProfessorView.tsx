import React, { useEffect, useRef, useState } from 'react';
import { SlideData } from '../types';
import { 
  Lightbulb, ListChecks, MessageCircle, ChevronLeft, ChevronRight, Loader2,
  ZoomIn, ZoomOut, RotateCcw, Move
} from 'lucide-react';
import { explainSlideImage } from '../services/geminiService';

interface ProfessorViewProps {
  currentSlide: SlideData;
  totalSlides: number;
  currentIndex: number;
  onNext: () => void;
  onPrev: () => void;
  onUpdateSlide: (id: string, data: Partial<SlideData>) => void;
}

export const ProfessorView: React.FC<ProfessorViewProps> = ({
  currentSlide,
  totalSlides,
  currentIndex,
  onNext,
  onPrev,
  onUpdateSlide,
}) => {
  const hasFetchedRef = useRef<boolean>(false);
  
  // Zoom and Pan State
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    // Reset fetch ref when slide ID changes
    hasFetchedRef.current = false;
    // Reset Zoom/Pan when slide changes
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [currentSlide.id]);

  useEffect(() => {
    const fetchExplanation = async () => {
      // Only fetch if we haven't explained it yet, aren't currently loading, and haven't triggered this effect for this ID yet
      if (!currentSlide.explanation && !currentSlide.isLoading && !currentSlide.error && !hasFetchedRef.current) {
        hasFetchedRef.current = true; // Mark as fetching to prevent double-firing in strict mode
        onUpdateSlide(currentSlide.id, { isLoading: true });
        
        try {
          const result = await explainSlideImage(currentSlide.file);
          onUpdateSlide(currentSlide.id, { explanation: result, isLoading: false });
        } catch (err) {
            console.error(err);
          onUpdateSlide(currentSlide.id, { 
            error: "صار خطأ بسيط وانا ابوك، حاول مرة ثانية.", 
            isLoading: false 
          });
        }
      }
    };

    fetchExplanation();
  }, [currentSlide, onUpdateSlide]);

  // --- Zoom & Pan Handlers ---
  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.5, 5));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.5, 0.5));
  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    // Calculate start position relative to current pan to ensure smooth pickup
    dragStartRef.current = { 
      x: e.clientX - pan.x, 
      y: e.clientY - pan.y 
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    const newX = e.clientX - dragStartRef.current.x;
    const newY = e.clientY - dragStartRef.current.y;
    setPan({ x: newX, y: newY });
  };

  const handleMouseUp = () => setIsDragging(false);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 h-[calc(100vh-64px)] flex flex-col">
      
      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2 text-sm text-gray-600 font-medium">
          <span>الصفحة {currentIndex + 1} من {totalSlides}</span>
          <span>{Math.round(((currentIndex + 1) / totalSlides) * 100)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div 
            className="bg-blue-600 h-2.5 rounded-full transition-all duration-300 ease-in-out" 
            style={{ width: `${((currentIndex + 1) / totalSlides) * 100}%` }}
          ></div>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-8 min-h-0">
        
        {/* Left Column: Slide Image (Zoomable & Pannable) */}
        <div className="flex flex-col gap-4 h-full bg-white rounded-2xl shadow-sm border border-gray-200 p-4 overflow-hidden relative">
          
          {/* Image Container with Event Listeners */}
          <div 
            className={`flex-1 relative flex items-center justify-center bg-gray-50 rounded-xl overflow-hidden ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            {/* The Image Itself */}
            <div 
              style={{ 
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transition: isDragging ? 'none' : 'transform 0.2s ease-out'
              }}
              className="w-full h-full flex items-center justify-center pointer-events-none"
            >
              <img 
                src={currentSlide.previewUrl} 
                alt={`Slide ${currentIndex + 1}`} 
                className="max-w-full max-h-full object-contain select-none"
                draggable={false}
              />
            </div>

            {/* Zoom Controls Overlay */}
            <div 
              className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-white/90 backdrop-blur-sm p-1.5 rounded-full shadow-lg border border-gray-200 z-10"
              onClick={(e) => e.stopPropagation()} // Prevent drag when clicking buttons
            >
              <button 
                onClick={handleZoomOut} 
                className="p-2 hover:bg-gray-100 rounded-full text-gray-700 transition-colors"
                title="تصغير"
              >
                <ZoomOut size={18} />
              </button>
              <span className="text-xs font-bold text-gray-600 w-12 text-center select-none font-mono">
                {Math.round(zoom * 100)}%
              </span>
              <button 
                onClick={handleZoomIn} 
                className="p-2 hover:bg-gray-100 rounded-full text-gray-700 transition-colors"
                title="تكبير"
              >
                <ZoomIn size={18} />
              </button>
              <div className="w-px h-5 bg-gray-300 mx-1"></div>
              <button 
                onClick={handleReset} 
                className="p-2 hover:bg-gray-100 rounded-full text-gray-700 transition-colors"
                title="إعادة تعيين"
              >
                <RotateCcw size={16} />
              </button>
            </div>
            
            {/* Pan Hint (disappears after interaction or zoom) */}
            {zoom > 1 && !isDragging && (
               <div className="absolute top-4 right-4 bg-black/50 text-white text-[10px] px-2 py-1 rounded-md pointer-events-none backdrop-blur-sm flex items-center gap-1">
                 <Move size={10} />
                 <span>اضغط واسحب للتحريك</span>
               </div>
            )}
          </div>
          
          {/* Mobile Navigation (Visible on small screens) */}
          <div className="lg:hidden flex justify-between gap-4 mt-2">
             <button 
              onClick={onPrev} 
              disabled={currentIndex === 0}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-white border border-gray-300 rounded-xl font-medium text-gray-700 disabled:opacity-50"
            >
              <ChevronRight size={20} />
              السابق
            </button>
            <button 
              onClick={onNext} 
              disabled={currentIndex === totalSlides - 1}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-blue-600 text-white rounded-xl font-medium disabled:opacity-50"
            >
              التالي
              <ChevronLeft size={20} />
            </button>
          </div>
        </div>

        {/* Right Column: AI Professor Explanation */}
        <div className="h-full flex flex-col bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden relative">
          
          <div className="bg-blue-50/50 p-4 border-b border-gray-100 flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center border-2 border-white shadow-sm">
                <span className="text-xl">👨‍🏫</span>
             </div>
             <div>
                <h3 className="font-bold text-gray-900">د. أبو فهد</h3>
                <p className="text-xs text-blue-600 font-medium">يشرح الآن...</p>
             </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 scroll-smooth space-y-6">
            {currentSlide.isLoading ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-500 gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
                <p className="animate-pulse font-medium">دا اقرأ الصفحة، اصبرلي دقيقة بوي...</p>
              </div>
            ) : currentSlide.error ? (
              <div className="flex flex-col items-center justify-center h-full text-red-500 gap-2">
                <p className="font-bold text-lg">⚠️ {currentSlide.error}</p>
                <button 
                  onClick={() => onUpdateSlide(currentSlide.id, { isLoading: false, error: undefined, explanation: undefined })}
                  className="px-4 py-2 bg-red-100 hover:bg-red-200 rounded-lg text-sm text-red-700 font-medium transition-colors"
                >
                  حاول مرة أخرى
                </button>
              </div>
            ) : currentSlide.explanation ? (
              <>
                {/* Greeting & Intro */}
                <div className="prose prose-blue max-w-none">
                  <p className="text-lg font-bold text-blue-800 mb-2">
                    {currentSlide.explanation.greeting}
                  </p>
                </div>

                {/* Main Explanation Bubble */}
                <div className="flex gap-4">
                  <div className="flex-none mt-1">
                    <MessageCircle className="text-blue-500 w-6 h-6" />
                  </div>
                  <div>
                     <h4 className="font-bold text-gray-900 mb-1">الشرح:</h4>
                     <p className="text-gray-700 leading-relaxed whitespace-pre-line text-lg">
                       {currentSlide.explanation.explanation}
                     </p>
                  </div>
                </div>

                {/* Analogy Card (Tashbeeh) */}
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 relative overflow-hidden">
                   <div className="absolute top-0 left-0 w-2 h-full bg-amber-400"></div>
                   <div className="flex gap-3 mb-2">
                      <div className="bg-amber-100 p-1.5 rounded-lg text-amber-600">
                        <Lightbulb size={20} />
                      </div>
                      <h4 className="font-bold text-amber-800 text-lg flex items-center">
                        مثال من حياتنا (للتوضيح)
                      </h4>
                   </div>
                   <p className="text-gray-800 leading-relaxed font-medium pr-2">
                     {currentSlide.explanation.analogy}
                   </p>
                </div>

                {/* Key Points */}
                <div className="bg-gray-50 rounded-xl p-5 border border-gray-100">
                  <div className="flex items-center gap-2 mb-3 text-gray-700">
                    <ListChecks size={20} />
                    <h4 className="font-bold">الزبدة (نقاط مهمة):</h4>
                  </div>
                  <ul className="space-y-2 pr-2">
                    {currentSlide.explanation.keyPoints.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="flex-none w-1.5 h-1.5 rounded-full bg-blue-500 mt-2.5"></span>
                        <span className="text-gray-700">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            ) : null}
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex p-4 border-t border-gray-200 bg-gray-50 gap-4">
            <button 
              onClick={onPrev} 
              disabled={currentIndex === 0}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-white hover:bg-gray-50 border border-gray-300 rounded-xl font-bold text-gray-700 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight size={20} />
              الصفحة السابقة
            </button>
            <button 
              onClick={onNext} 
              disabled={currentIndex === totalSlides - 1}
              className="flex-[2] flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              الصفحة التالية
              <ChevronLeft size={20} />
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};