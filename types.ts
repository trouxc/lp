export interface SlideData {
  id: string;
  file: File;
  previewUrl: string;
  explanation?: ProfessorResponse;
  isLoading: boolean;
  error?: string;
}

export interface ProfessorResponse {
  greeting: string;
  explanation: string;
  analogy: string;
  keyPoints: string[];
}

export enum AppState {
  UPLOAD = 'UPLOAD',
  STUDY = 'STUDY',
}