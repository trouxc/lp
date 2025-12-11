import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { UploadZone } from './components/UploadZone';
import { ProfessorView } from './components/ProfessorView';
import { SlideData, AppState } from './types';
import { v4 as uuidv4 } from 'uuid'; // We need a simple ID generator, but I'll implement a simple one since I can't install uuid package

// Simple ID generator
const generateId = () => Math.random().toString(36).substr(2, 9);

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.UPLOAD);
  const [slides, setSlides] = useState<SlideData[]>([]);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  const handleFilesSelected = useCallback((files: File[]) => {
    const newSlides: SlideData[] = files.map(file => ({
      id: generateId(),
      file,
      previewUrl: URL.createObjectURL(file),
      isLoading: false
    }));

    setSlides(prev => [...prev, ...newSlides]);
    setAppState(AppState.STUDY);
  }, []);

  const handleNext = () => {
    if (currentSlideIndex < slides.length - 1) {
      setCurrentSlideIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentSlideIndex > 0) {
      setCurrentSlideIndex(prev => prev - 1);
    }
  };

  const handleUpdateSlide = useCallback((id: string, data: Partial<SlideData>) => {
    setSlides(prevSlides => 
      prevSlides.map(slide => 
        slide.id === id ? { ...slide, ...data } : slide
      )
    );
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      
      <main className="flex-1">
        {appState === AppState.UPLOAD ? (
          <UploadZone onFilesSelected={handleFilesSelected} />
        ) : (
          <ProfessorView 
            currentSlide={slides[currentSlideIndex]}
            totalSlides={slides.length}
            currentIndex={currentSlideIndex}
            onNext={handleNext}
            onPrev={handlePrev}
            onUpdateSlide={handleUpdateSlide}
          />
        )}
      </main>
    </div>
  );
};

export default App;