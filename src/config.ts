import { SupportedFormat, SUPPORTED_FORMATS, SUPPORTED_MIME_TYPES } from './renderer/types';

export const APP_CONFIG = {
  // App metadata
  name: 'SpriteSlice Pro',
  version: '1.0.0',
  description: 'Professional sprite sheet slicer',
  
  // Window configuration
  window: {
    width: 1280,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    backgroundColor: '#1a1a1a',
    title: 'SpriteSlice Pro',
  },
  
  // File handling
  files: {
    supportedFormats: SUPPORTED_FORMATS,
    supportedMimeTypes: SUPPORTED_MIME_TYPES,
    maxFileSize: 50 * 1024 * 1024, // 50MB
    defaultExportFormat: 'png' as const,
  },
  
  // Sprite detection
  detection: {
    minSensitivity: 1,
    maxSensitivity: 20,
    defaultSensitivity: 10,
    minSpriteSize: 8, // pixels
    minPixelCount: 64,
    alphaThresholdBase: 25,
    alphaThresholdScale: 10, // sensitivity multiplier
  },
  
  // Export settings
  export: {
    defaultQuality: 90,
    minQuality: 1,
    maxQuality: 100,
    formats: {
      png: {
        lossless: true,
        supportsQuality: false,
      },
      jpg: {
        lossless: false,
        supportsQuality: true,
        defaultQuality: 90,
      },
      webp: {
        lossless: false,
        supportsQuality: true,
        defaultQuality: 80,
      },
    },
  },
  
  // Development settings
  development: {
    devTools: process.env.NODE_ENV === 'development',
    debug: process.env.NODE_ENV === 'development',
    port: 3000,
    portRange: {
      min: 3000,
      max: 3010,
    },
  },
} as const;

// Validation functions
export function isValidFileType(filename: string): boolean {
  const extension = filename.toLowerCase().split('.').pop();
  return extension ? SUPPORTED_FORMATS.includes(extension as SupportedFormat) : false;
}

export function getFileMimeType(filename: string): string | undefined {
  const extension = filename.toLowerCase().split('.').pop() as SupportedFormat;
  return extension ? SUPPORTED_MIME_TYPES[extension] : undefined;
}

export function validateExportQuality(quality: number, format: string): number {
  if (!APP_CONFIG.export.formats[format as keyof typeof APP_CONFIG.export.formats]?.supportsQuality) {
    return 100;
  }
  return Math.max(APP_CONFIG.export.minQuality,
    Math.min(APP_CONFIG.export.maxQuality, quality));
}

export function validateSensitivity(sensitivity: number): number {
  return Math.max(APP_CONFIG.detection.minSensitivity,
    Math.min(APP_CONFIG.detection.maxSensitivity, sensitivity));
}

// Type exports
export type AppConfig = typeof APP_CONFIG;
export type ExportFormat = keyof typeof APP_CONFIG.export.formats; 