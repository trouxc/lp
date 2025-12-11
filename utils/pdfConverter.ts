import * as pdfjsLib from 'pdfjs-dist';

// Configure the worker for PDF.js
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://esm.sh/pdfjs-dist@4.0.379/build/pdf.worker.min.mjs';

/**
 * Converts a PDF file into an array of Image Files (one per page).
 */
export const convertPdfToImages = async (file: File, onProgress?: (current: number, total: number) => void): Promise<File[]> => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    
    const imageFiles: File[] = [];
    const totalPages = pdf.numPages;

    for (let i = 1; i <= totalPages; i++) {
      if (onProgress) onProgress(i, totalPages);

      const page = await pdf.getPage(i);
      
      // Scale 2.0 provides good quality for reading text on slides
      const viewport = page.getViewport({ scale: 2.0 });
      
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      
      if (!context) continue;

      canvas.height = viewport.height;
      canvas.width = viewport.width;

      const renderContext = {
        canvasContext: context,
        viewport: viewport,
      };

      await page.render(renderContext).promise;

      // Convert canvas to Blob
      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, 'image/jpeg', 0.8);
      });

      if (blob) {
        const imageFile = new File([blob], `slide_${i}.jpg`, { type: 'image/jpeg' });
        imageFiles.push(imageFile);
      }
    }

    return imageFiles;
  } catch (error) {
    console.error("PDF Conversion Error:", error);
    throw new Error("حدث خطأ أثناء معالجة ملف الـ PDF. تأكد أن الملف صالح وليس محمياً بكلمة مرور.");
  }
};