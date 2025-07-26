import { contextBridge, ipcRenderer } from 'electron';
import type {
  ElectronAPI,
  FileInfo,
  ExportResult,
  SpriteDetectionResult,
  Sprite,
  ExportFormat
} from '../renderer/types';

// Type-safe wrapper for IPC calls
const electronAPI: ElectronAPI = {
  selectFile: async () => {
    try {
      return await ipcRenderer.invoke('select-file') as FileInfo | null;
    } catch (error) {
      console.error('Error in selectFile:', error);
      return null;
    }
  },
  
  saveDialog: async () => {
    try {
      return await ipcRenderer.invoke('save-dialog') as string | undefined;
    } catch (error) {
      console.error('Error in saveDialog:', error);
      return undefined;
    }
  },
  
  exportSprites: async (data: {
    sprites: Sprite[];
    format: ExportFormat;
    quality: number;
    zipPath: string;
  }) => {
    try {
      return await ipcRenderer.invoke('export-sprites', data) as ExportResult;
    } catch (error) {
      console.error('Error in exportSprites:', error);
      return {
        success: false,
        message: 'Export failed',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  },
  
  detectSprites: async (imagePath: string, sensitivity: number) => {
    try {
      return await ipcRenderer.invoke('detect-sprites', imagePath, sensitivity) as SpriteDetectionResult;
    } catch (error) {
      console.error('Error in detectSprites:', error);
      return {
        success: false,
        message: 'Sprite detection failed',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }
};

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', electronAPI);
