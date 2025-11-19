export interface GeneratedImage {
  mimeType: string;
  data: string; // Base64
}

export interface RemixState {
  originalImage: string | null; // Base64 data URI
  originalMimeType: string;
  prompt: string;
  isGenerating: boolean;
  resultImage: string | null; // Base64 data URI
  error: string | null;
}

export enum AppStatus {
  IDLE = 'IDLE',
  READY = 'READY',
  GENERATING = 'GENERATING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}