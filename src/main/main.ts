import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import sharp from 'sharp';
import JSZip from 'jszip';
import * as http from 'http';
import { APP_CONFIG } from '../config';
import {
  SpriteSliceError,
  ErrorCode,
  FileInfo,
  ExportResult,
  SpriteDetectionResult,
  Sprite
} from '../renderer/types';

let mainWindow: BrowserWindow | null = null;

// Configure sharp for better performance
sharp.cache(false);
sharp.concurrency(1);

// Create main window
async function createWindow() {
  mainWindow = new BrowserWindow({
    ...APP_CONFIG.window,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  // Load the app
  if (process.env.NODE_ENV === 'development') {
    const port = await findVitePort();
    await mainWindow.loadURL(`http://localhost:${port}`);
    if (APP_CONFIG.development.devTools) {
      mainWindow.webContents.openDevTools();
    }
  } else {
    await mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }
}

// Find available Vite dev server port
async function findVitePort(): Promise<number> {
  const { min, max } = APP_CONFIG.development.portRange;
  
  for (let port = min; port <= max; port++) {
    try {
      await new Promise<void>((resolve, reject) => {
        const req = http.get(`http://localhost:${port}`, (res) => {
          res.destroy();
          resolve();
        });
        
        req.on('error', () => reject());
        req.setTimeout(100, () => {
          req.destroy();
          reject();
        });
      });
      
      console.log(`Found Vite server on port ${port}`);
      return port;
    } catch {
      continue;
    }
  }
  
  throw new SpriteSliceError(
    `Could not find Vite server on ports ${min}-${max}`,
    ErrorCode.UNKNOWN
  );
}

// App lifecycle
app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// IPC Handlers
ipcMain.handle('select-file', async (): Promise<FileInfo | null> => {
  try {
    if (!mainWindow) throw new Error('No active window');
    
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openFile'],
      filters: [
        { name: 'All Images', extensions: Array.from(APP_CONFIG.files.supportedFormats) },
        ...Array.from(APP_CONFIG.files.supportedFormats).map(ext => ({
          name: `${ext.toUpperCase()} Files`,
          extensions: [ext]
        }))
      ]
    });
    
    if (result.filePaths.length === 0) return null;
    
    const filePath = result.filePaths[0];
    const stats = fs.statSync(filePath);
    
    if (stats.size > APP_CONFIG.files.maxFileSize) {
      throw new SpriteSliceError(
        `File size exceeds maximum limit of ${APP_CONFIG.files.maxFileSize / 1024 / 1024}MB`,
        ErrorCode.INVALID_FILE_TYPE
      );
    }
    
    const fileBuffer = fs.readFileSync(filePath);
    const fileName = path.basename(filePath);
    const fileExtension = path.extname(filePath).toLowerCase();
    const mimeType = APP_CONFIG.files.supportedMimeTypes[fileExtension.slice(1) as keyof typeof APP_CONFIG.files.supportedMimeTypes];
    
    if (!mimeType) {
      throw new SpriteSliceError(
        'Unsupported file type',
        ErrorCode.INVALID_FILE_TYPE
      );
    }
    
    return {
      filePath,
      fileName,
      mimeType,
      base64Data: fileBuffer.toString('base64'),
      size: stats.size
    };
  } catch (error) {
    console.error('Error in select-file:', error);
    if (error instanceof SpriteSliceError) throw error;
    throw new SpriteSliceError(
      'Failed to select file',
      ErrorCode.UNKNOWN,
      error
    );
  }
});

ipcMain.handle('save-dialog', async (): Promise<string | undefined> => {
  try {
    if (!mainWindow) throw new Error('No active window');
    
    const result = await dialog.showSaveDialog(mainWindow, {
      filters: [{ name: 'ZIP files', extensions: ['zip'] }],
      properties: ['createDirectory', 'showOverwriteConfirmation']
    });
    
    return result.filePath;
  } catch (error) {
    console.error('Error in save-dialog:', error);
    throw new SpriteSliceError(
      'Failed to show save dialog',
      ErrorCode.UNKNOWN,
      error
    );
  }
});

// Sprite detection code (your existing implementation) ...

// Export handler with improved error handling
ipcMain.handle(
  'export-sprites',
  async (
    event,
    data: {
      sprites: Sprite[];
      format: keyof typeof APP_CONFIG.export.formats;
      quality: number;
      zipPath: string;
    }
  ): Promise<ExportResult> => {
    try {
      if (!data.sprites?.length) {
        throw new SpriteSliceError(
          'No sprites to export',
          ErrorCode.INVALID_PARAMETERS
        );
      }
      
      if (!data.zipPath) {
        throw new SpriteSliceError(
          'No export path specified',
          ErrorCode.INVALID_PARAMETERS
        );
      }
      
      const zip = new JSZip();
      const format = data.format;
      const quality = APP_CONFIG.export.formats[format].supportsQuality
        ? Math.min(Math.max(data.quality, APP_CONFIG.export.minQuality), APP_CONFIG.export.maxQuality)
        : undefined;
      
      // Process sprites in batches to avoid memory issues
      const BATCH_SIZE = 10;
      for (let i = 0; i < data.sprites.length; i += BATCH_SIZE) {
        const batch = data.sprites.slice(i, i + BATCH_SIZE);
        await Promise.all(batch.map(async (sprite, index) => {
          try {
            // Convert data URL to buffer
            const base64Data = sprite.dataUrl.replace(/^data:image\/\w+;base64,/, '');
            const imageBuffer = Buffer.from(base64Data, 'base64');
            
            // Process image with sharp
            const processedBuffer = await sharp(imageBuffer)
              .toFormat(format, { quality })
              .toBuffer();
            
            // Add to zip
            zip.file(`sprite_${(i + index + 1).toString().padStart(3, '0')}.${format}`, processedBuffer);
          } catch (error) {
            console.error(`Error processing sprite ${i + index}:`, error);
            throw new SpriteSliceError(
              `Failed to process sprite ${i + index}`,
              ErrorCode.EXPORT_FAILED,
              error
            );
          }
        }));
      }
      
      // Generate and save zip
      const zipBuffer = await zip.generateAsync({ type: 'nodebuffer' });
      fs.writeFileSync(data.zipPath, zipBuffer);
      
      return {
        success: true,
        message: `Successfully exported ${data.sprites.length} sprites`,
        zipPath: data.zipPath
      };
    } catch (error) {
      console.error('Export error:', error);
      if (error instanceof SpriteSliceError) throw error;
      throw new SpriteSliceError(
        'Export failed',
        ErrorCode.EXPORT_FAILED,
        error
      );
    }
  }
);
