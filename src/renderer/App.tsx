import React, { useState, useRef, useEffect } from 'react';
import './App.css';
import {
  FileUpload,
  ImagePreview,
  SliceConfiguration,
  SlicePreview,
  MessageToast,
  InteractiveCanvas,
} from './components';
import { SpriteSlice, DetectionResult, ExportFormat, DetectionMode, BoundingRectangle } from './types';

function App() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedFilePath, setSelectedFilePath] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [imagePath, setImagePath] = useState<string>('');
  const [rows, setRows] = useState<number>(4);
  const [columns, setColumns] = useState<number>(4);
  const [slices, setSlices] = useState<SpriteSlice[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [detectionMode, setDetectionMode] = useState<DetectionMode>('grid');
  const [sensitivity, setSensitivity] = useState<number>(10);
  const [exportFormat, setExportFormat] = useState<ExportFormat>('png');
  const [exportQuality, setExportQuality] = useState<number>(90);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');
  const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number } | null>(
    null,
  );
  const [boundingRect, setBoundingRect] = useState<BoundingRectangle>({ x: 0, y: 0, width: 0, height: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageElement = useRef<HTMLImageElement | null>(null);

  // Clear messages after 5 seconds
  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError('');
        setSuccess('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);

  // Add this useEffect to set up the image element when imageUrl changes
  useEffect(() => {
    if (imageUrl) {
      const img = new Image();
      img.onload = () => {
        imageElement.current = img;
        // Trigger slice generation after image is loaded
        generateSlices();
      };
      img.src = imageUrl;
    } else {
      imageElement.current = null;
    }
  }, [imageUrl]);

  // Auto-generate grid when image is loaded (but not while dragging)
  useEffect(() => {
    console.log('imageUrl changed:', imageUrl);
    console.log('Current state:', { detectionMode, rows, columns, boundingRect, isDragging });
    if (imageUrl && detectionMode === 'grid' && rows > 0 && columns > 0 && boundingRect.width > 0 && boundingRect.height > 0 && !isDragging) {
      console.log('Auto-triggering grid generation...');
      generateGridSlices();
    } else {
      console.log('Not auto-triggering because:', {
        hasImageUrl: !!imageUrl,
        detectionMode,
        rows,
        columns,
        hasBoundingRect: boundingRect.width > 0 && boundingRect.height > 0,
        isDragging
      });
    }
  }, [imageUrl, detectionMode, rows, columns, boundingRect, isDragging]);

  const handleFileSelect = async () => {
    try {
      const result = await window.electronAPI.selectFile();
      if (!result) return;

      const { fileName, mimeType, base64Data, filePath } = result;
      
      // Create a File object from the base64 data
      const byteCharacters = atob(base64Data);
      const byteArrays = [];
      
      for (let offset = 0; offset < byteCharacters.length; offset += 512) {
        const slice = byteCharacters.slice(offset, offset + 512);
        const byteNumbers = new Array(slice.length);
        for (let i = 0; i < slice.length; i++) {
          byteNumbers[i] = slice.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        byteArrays.push(byteArray);
      }
      
      const blob = new Blob(byteArrays, { type: mimeType });
      const file = new File([blob], fileName, { type: mimeType });
      
      setSelectedFile(file);
      setSelectedFilePath(filePath);

      // Clear the current image element before setting new URL
      imageElement.current = null;
      const objectUrl = URL.createObjectURL(file);
      setImageUrl(objectUrl);
      
      // Reset to default values
      setRows(4);
      setColumns(4);
      setBoundingRect({ x: 0, y: 0, width: 0, height: 0 }); // Will be set properly when image loads
      
      console.log('File loaded successfully:', file);
    } catch (error) {
      console.error('Error selecting file:', error);
      setError('Failed to load file: ' + (error as Error).message);
    }
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    console.log('File drop detected:', files.length, 'files');
    
    if (files.length > 0) {
      const file = files[0];
      console.log('File details:', {
        name: file.name,
        type: file.type,
        size: file.size
      });
      
      // Check for image types including WebP
      const validImageTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp', 'image/bmp', 'image/tiff'];
      const isValidImage = validImageTypes.includes(file.type) || file.name.toLowerCase().match(/\.(png|jpg|jpeg|gif|webp|bmp|tiff)$/);
      
      console.log('Validation result:', {
        isValidImage,
        fileType: file.type,
        fileName: file.name,
        validTypes: validImageTypes
      });
      
      if (isValidImage) {
        console.log('File accepted, creating object URL...');
        setSelectedFile(file);
        const url = URL.createObjectURL(file);
        setImageUrl(url);
        setImagePath(''); // Clear path since we're using a file object
        setError('');
        setSuccess('');
        setSlices([]);
        // Reset to defaults for new image
        setRows(4);
        setColumns(4);
        setBoundingRect({ x: 0, y: 0, width: 0, height: 0 }); // Will be set by InteractiveCanvas
        console.log('File loaded successfully');
      } else {
        console.log('File rejected:', file.name, file.type);
        setError('Please select a valid image file (PNG, JPG, GIF, WebP, BMP, TIFF)');
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const loadImage = (url: string): Promise<HTMLImageElement> => {
    console.log('loadImage called with URL:', url);
    console.log('URL type:', typeof url);
    console.log('URL length:', url.length);
    console.log('URL starts with blob:', url.startsWith('blob:'));
    
    return new Promise((resolve, reject) => {
      const img = new Image();
      
      img.onload = () => {
        console.log('Image onload triggered');
        console.log('Image dimensions:', { width: img.width, height: img.height });
        console.log('Image natural dimensions:', { width: img.naturalWidth, height: img.naturalHeight });
        console.log('Image complete:', img.complete);
        resolve(img);
      };
      
      img.onerror = (error) => {
        console.error('Image onerror triggered');
        console.error('Error loading image:', error);
        console.error('Image error details:', {
          src: img.src,
          srcLength: img.src.length,
          complete: img.complete,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight
        });
        reject(error);
      };
      
      console.log('Setting image src to:', url);
      img.src = url;
      console.log('Image src set, complete:', img.complete);
    });
  };

  const generateGridSlices = async () => {
    console.log('generateGridSlices called');
    console.log('imageUrl:', imageUrl);
    console.log('canvasRef.current:', canvasRef.current);
    
    if (!imageUrl || !canvasRef.current) {
      console.log('Early return - missing imageUrl or canvasRef');
      return;
    }

    console.log('Starting grid slice generation...');
    setIsProcessing(true);
    setError('');

    try {
      console.log('Calling loadImage with URL:', imageUrl);
      const img = await loadImage(imageUrl);
      console.log('Image loaded in generateGridSlices:', {
        width: img.width,
        height: img.height,
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight
      });
      setImageDimensions({ width: img.width, height: img.height });

      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Could not get canvas context');

      console.log('Canvas context obtained, setting dimensions...');
      canvas.width = img.width;
      canvas.height = img.height;
      console.log('Canvas dimensions set:', { width: canvas.width, height: canvas.height });
      
      console.log('Drawing image to canvas...');
      ctx.drawImage(img, 0, 0);
      console.log('Image drawn to canvas successfully');

      // Use bounding rectangle for slicing
      const sliceWidth = Math.floor(boundingRect.width / columns);
      const sliceHeight = Math.floor(boundingRect.height / rows);

      console.log('Slice dimensions:', { 
        boundingRect, 
        rows, 
        columns, 
        sliceWidth, 
        sliceHeight 
      });

      const newSlices: SpriteSlice[] = [];
      let sliceId = 0;

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < columns; col++) {
          const x = boundingRect.x + col * sliceWidth;
          const y = boundingRect.y + row * sliceHeight;

          // Create a temporary canvas for each slice
          const sliceCanvas = document.createElement('canvas');
          const sliceCtx = sliceCanvas.getContext('2d');
          if (!sliceCtx) continue;

          sliceCanvas.width = sliceWidth;
          sliceCanvas.height = sliceHeight;

          // Draw the slice from the main canvas
          sliceCtx.drawImage(
            canvas,
            x,
            y,
            sliceWidth,
            sliceHeight,
            0,
            0,
            sliceWidth,
            sliceHeight,
          );

          newSlices.push({
            id: sliceId++,
            x,
            y,
            width: sliceWidth,
            height: sliceHeight,
            dataUrl: sliceCanvas.toDataURL('image/png'),
          });
        }
      }

      setSlices(newSlices);
      setSuccess(`Generated ${newSlices.length} sprites`);
    } catch (error) {
      console.error('Error generating slices:', error);
      setError('Failed to generate slices: ' + (error as Error).message);
    } finally {
      setIsProcessing(false);
    }
  };

  const detectSprites = async () => {
    console.log('detectSprites called with:', {
      imageUrl: !!imageUrl,
      selectedFilePath,
      imageElementExists: !!imageElement.current,
      sensitivity
    });

    if (!imageUrl || !selectedFilePath || !imageElement.current) {
      setError('No image loaded');
      return;
    }

    setIsProcessing(true);
    setError('');

    try {
      console.log('Calling detectSprites IPC with:', selectedFilePath, sensitivity);
      const result = await window.electronAPI.detectSprites(selectedFilePath, sensitivity);
      console.log('Detection result:', result);
      
      if (result.success && result.sprites) {
        console.log(`Creating slices for ${result.sprites.length} detected sprites`);
        // Convert detected sprites to slice format
        const newSlices = result.sprites.map((sprite, index) => ({
          id: index,
          dataUrl: '', // Will be filled in by drawSlice
          x: sprite.x,
          y: sprite.y,
          width: sprite.width,
          height: sprite.height,
        }));

        // Create a temporary canvas for drawing slices
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');

        if (!tempCtx) {
          throw new Error('Could not create canvas context');
        }

        // Draw each slice
        const slicesWithDataUrls = await Promise.all(
          newSlices.map(async (slice) => {
            // Set canvas size to match slice
            tempCanvas.width = slice.width;
            tempCanvas.height = slice.height;
            
            // Clear the canvas
            tempCtx.clearRect(0, 0, tempCanvas.width, tempCanvas.height);
            
            // Draw the slice
            tempCtx.drawImage(
              imageElement.current!,
              slice.x,
              slice.y,
              slice.width,
              slice.height,
              0,
              0,
              slice.width,
              slice.height
            );

            // Get the data URL
            return {
              ...slice,
              dataUrl: tempCanvas.toDataURL('image/png'),
            };
          })
        );

        console.log('Setting slices:', slicesWithDataUrls);
        setSlices(slicesWithDataUrls);
        setSuccess(result.message || 'Sprites detected successfully');
      } else {
        console.error('Detection failed:', result.message);
        setError(result.message || 'Failed to detect sprites');
      }
    } catch (error) {
      console.error('Detection error:', error);
      setError('Detection failed: ' + (error as Error).message);
    } finally {
      setIsProcessing(false);
    }
  };

  const generateSlices = async () => {
    console.log('generateSlices called, mode:', detectionMode);
    if (detectionMode === 'auto') {
      console.log('Using auto-detection mode');
      await detectSprites();
    } else {
      console.log('Using grid mode');
      await generateGridSlices();
    }
  };

  // Update useEffect to handle both modes
  useEffect(() => {
    if (imageUrl && !isDragging && !isProcessing) {
      generateSlices();
    }
  }, [imageUrl, rows, columns, boundingRect, detectionMode, sensitivity, isDragging]);

  const exportSprites = async () => {
    if (slices.length === 0) {
      setError('No slices to export');
      return;
    }

    setIsExporting(true);
    setError('');

    try {
      // First get the save location
      const zipPath = await window.electronAPI.saveDialog();
      if (!zipPath) {
        setIsExporting(false);
        return; // User cancelled
      }

      // Then export with the correct property name and zipPath
      const result = await window.electronAPI.exportSprites({
        sprites: slices, // Changed from 'slices' to 'sprites'
        format: exportFormat,
        quality: exportQuality,
        zipPath,
      });

      if (result.success) {
        setSuccess(result.message);
      } else {
        setError(result.message);
      }
    } catch (error) {
      console.error('Export error:', error);
      setError('Export failed: ' + (error as Error).message);
    } finally {
      setIsExporting(false);
    }
  };

  const clearImage = () => {
    setSelectedFile(null);
    setSelectedFilePath(null);
    setImageUrl('');
    setImagePath('');
    setSlices([]);
    setImageDimensions(null);
    setBoundingRect({ x: 0, y: 0, width: 0, height: 0 });
    setRows(4);
    setColumns(4);
    setIsDragging(false);
    setError('');
    setSuccess('');
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="container mx-auto p-6">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-neon-teal mb-2">SpriteSlice Pro</h1>
          <p className="text-gray-400">Slice your sprite sheets with ease</p>
        </header>

        <MessageToast error={error} success={success} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Panel - Image Preview */}
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Image Preview</h2>

            {!imageUrl ? (
              <FileUpload
                onFileSelect={handleFileSelect}
                onFileDrop={handleFileDrop}
                onDragOver={handleDragOver}
              />
            ) : (
              <InteractiveCanvas
                canvasRef={canvasRef}
                imageUrl={imageUrl}
                imageDimensions={imageDimensions}
                boundingRect={boundingRect}
                onBoundingRectChange={setBoundingRect}
                rows={rows}
                columns={columns}
                onClear={clearImage}
                onDragStateChange={setIsDragging}
              />
            )}
          </div>

          {/* Right Panel - Controls */}
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Slice Configuration</h2>

            <SliceConfiguration
              detectionMode={detectionMode}
              setDetectionMode={setDetectionMode}
              rows={rows}
              setRows={setRows}
              columns={columns}
              setColumns={setColumns}
              sensitivity={sensitivity}
              setSensitivity={setSensitivity}
              exportFormat={exportFormat}
              setExportFormat={setExportFormat}
              exportQuality={exportQuality}
              setExportQuality={setExportQuality}
              onGenerateSlices={generateSlices}
              onExportSprites={exportSprites}
              isProcessing={isProcessing}
              isExporting={isExporting}
              boundingRect={boundingRect}
            />
          </div>
        </div>

        {/* Bottom Panel - Slice Preview */}
        <div className="mt-8">
          <SlicePreview slices={slices} />
        </div>
      </div>
    </div>
  );
}

export default App;
