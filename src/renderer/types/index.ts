// Sprite and detection types
export interface Sprite {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  dataUrl: string;
}

export interface SpriteDetectionResult {
  success: boolean;
  sprites?: Sprite[];
  message?: string;
  error?: string;
}

export interface FileInfo {
  filePath: string;
  fileName: string;
  mimeType: string;
  base64Data: string;
  size: number;
}

export interface ExportOptions {
  format: ExportFormat;
  quality: number;
  zipPath: string;
}

export interface ExportResult {
  success: boolean;
  message: string;
  error?: string;
  zipPath?: string;
}

// Configuration types
export type ExportFormat = 'png' | 'jpg' | 'webp';

export interface BoundingRectangle {
  x: number;
  y: number;
  width: number;
  height: number;
}

// Error types
export class SpriteSliceError extends Error {
  constructor(
    message: string,
    public readonly code: ErrorCode,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = 'SpriteSliceError';
  }
}

export enum ErrorCode {
  FILE_NOT_FOUND = 'FILE_NOT_FOUND',
  INVALID_FILE_TYPE = 'INVALID_FILE_TYPE',
  EXPORT_FAILED = 'EXPORT_FAILED',
  DETECTION_FAILED = 'DETECTION_FAILED',
  INVALID_PARAMETERS = 'INVALID_PARAMETERS',
  UNKNOWN = 'UNKNOWN'
}

// Constants
export const SUPPORTED_FORMATS = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'tiff'] as const;
export type SupportedFormat = typeof SUPPORTED_FORMATS[number];

export const SUPPORTED_MIME_TYPES = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  bmp: 'image/bmp',
  tiff: 'image/tiff'
} as const;

// Electron IPC API type definitions
export interface ElectronAPI {
  selectFile: () => Promise<FileInfo | null>;
  saveDialog: () => Promise<string | undefined>;
  exportSprites: (data: {
    sprites: Sprite[];
    format: ExportFormat;
    quality: number;
    zipPath: string;
  }) => Promise<ExportResult>;
  detectSprites: (
    imagePath: string,
    sensitivity: number
  ) => Promise<SpriteDetectionResult>;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
} 