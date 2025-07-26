import React, { useRef, useEffect, useState, useCallback } from 'react';
import { BoundingRectangle, GridLine } from '../types';

interface InteractiveCanvasProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  imageUrl: string;
  imageDimensions: { width: number; height: number } | null;
  boundingRect: BoundingRectangle;
  onBoundingRectChange: (rect: BoundingRectangle) => void;
  rows: number;
  columns: number;
  onClear: () => void;
  onDragStateChange: (isDragging: boolean) => void;
}

interface DragState {
  isDragging: boolean;
  dragType: 'resize-tl' | 'resize-tr' | 'resize-bl' | 'resize-br' | 'move' | null;
  startX: number;
  startY: number;
  startRect: BoundingRectangle;
}

const InteractiveCanvas: React.FC<InteractiveCanvasProps> = ({
  canvasRef,
  imageUrl,
  imageDimensions,
  boundingRect,
  onBoundingRectChange,
  rows,
  columns,
  onClear,
  onDragStateChange,
}) => {
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    dragType: null,
    startX: 0,
    startY: 0,
    startRect: { x: 0, y: 0, width: 0, height: 0 },
  });

  const [gridLines, setGridLines] = useState<GridLine[]>([]);
  const [currentCursor, setCurrentCursor] = useState<string>('crosshair');

  // Calculate grid lines based on bounding rectangle, rows, and columns
  useEffect(() => {
    if (!imageDimensions || rows <= 0 || columns <= 0) {
      setGridLines([]);
      return;
    }

    const lines: GridLine[] = [];
    const { x, y, width, height } = boundingRect;

    // Vertical lines (columns)
    for (let i = 1; i < columns; i++) {
      const lineX = x + (width / columns) * i;
      lines.push({ x: lineX, isVertical: true });
    }

    // Horizontal lines (rows)
    for (let i = 1; i < rows; i++) {
      const lineY = y + (height / rows) * i;
      lines.push({ y: lineY, isVertical: false });
    }

    setGridLines(lines);
  }, [boundingRect, rows, columns, imageDimensions]);

  // Load image and update dimensions
  const loadAndDrawImage = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imageUrl) return;

    console.log('InteractiveCanvas: Loading image...', imageUrl);
    
    const img = new Image();
    img.onload = () => {
      console.log('InteractiveCanvas: Image loaded', { width: img.width, height: img.height });
      
      // Set canvas dimensions to match image
      canvas.width = img.width;
      canvas.height = img.height;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Draw image
      ctx.drawImage(img, 0, 0);
      console.log('InteractiveCanvas: Image drawn to canvas');

      // Initialize bounding rectangle if not set (use full image size)
      if (boundingRect.width === 0 || boundingRect.height === 0) {
        console.log('InteractiveCanvas: Initializing bounding rectangle to full size');
        const newRect: BoundingRectangle = {
          x: 0,
          y: 0,
          width: img.width,
          height: img.height,
        };
        onBoundingRectChange(newRect);
      }

             // Draw overlays
       drawOverlays(ctx, img.width, img.height);
     };
     
     img.onerror = (error) => {
       console.error('InteractiveCanvas: Error loading image', error);
     };
     
     img.src = imageUrl;
   }, [canvasRef, imageUrl, boundingRect, onBoundingRectChange]);

  // Draw bounding rectangle and grid lines overlay
  const drawOverlays = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number) => {
    console.log('InteractiveCanvas: Drawing overlays', { boundingRect, gridLines: gridLines.length });
    
    if (boundingRect.width === 0 || boundingRect.height === 0) {
      console.log('InteractiveCanvas: Skipping overlays - no bounding rectangle');
      return;
    }

    // Draw bounding rectangle
    ctx.strokeStyle = '#00d4aa';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.strokeRect(boundingRect.x, boundingRect.y, boundingRect.width, boundingRect.height);
    ctx.setLineDash([]);

    // Draw grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 1;
    gridLines.forEach(line => {
      if (line.isVertical && line.x !== undefined) {
        ctx.beginPath();
        ctx.moveTo(line.x, boundingRect.y);
        ctx.lineTo(line.x, boundingRect.y + boundingRect.height);
        ctx.stroke();
      } else if (!line.isVertical && line.y !== undefined) {
        ctx.beginPath();
        ctx.moveTo(boundingRect.x, line.y);
        ctx.lineTo(boundingRect.x + boundingRect.width, line.y);
        ctx.stroke();
      }
    });

    // Draw resize handles
    const handleSize = 8;
    ctx.fillStyle = '#00d4aa';
    ctx.fillRect(boundingRect.x - handleSize/2, boundingRect.y - handleSize/2, handleSize, handleSize);
    ctx.fillRect(boundingRect.x + boundingRect.width - handleSize/2, boundingRect.y - handleSize/2, handleSize, handleSize);
    ctx.fillRect(boundingRect.x - handleSize/2, boundingRect.y + boundingRect.height - handleSize/2, handleSize, handleSize);
    ctx.fillRect(boundingRect.x + boundingRect.width - handleSize/2, boundingRect.y + boundingRect.height - handleSize/2, handleSize, handleSize);
  }, [boundingRect, gridLines]);

  // Redraw overlays when bounding rect or grid lines change
  const redrawOverlays = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imageUrl) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Redraw the image first
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      drawOverlays(ctx, canvas.width, canvas.height);
    };
    img.src = imageUrl;
  }, [canvasRef, imageUrl, drawOverlays]);

  // Load image when imageUrl changes
  useEffect(() => {
    loadAndDrawImage();
  }, [loadAndDrawImage]);

  // Redraw overlays when bounding rect or grid lines change
  useEffect(() => {
    if (boundingRect.width > 0 && boundingRect.height > 0) {
      redrawOverlays();
    }
  }, [boundingRect, gridLines, redrawOverlays]);

  const getMousePos = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const mouseX = (e.clientX - rect.left) * scaleX;
    const mouseY = (e.clientY - rect.top) * scaleY;

    console.log('Mouse position:', { 
      clientX: e.clientX, 
      clientY: e.clientY, 
      rectLeft: rect.left, 
      rectTop: rect.top, 
      scaleX, 
      scaleY, 
      mouseX, 
      mouseY 
    });

    return { x: mouseX, y: mouseY };
  };

  const isNearHandle = (mouseX: number, mouseY: number, handleX: number, handleY: number) => {
    const threshold = 15; // Increased threshold for easier grabbing
    return Math.abs(mouseX - handleX) < threshold && Math.abs(mouseY - handleY) < threshold;
  };

  const getDragType = (mouseX: number, mouseY: number): 'resize-tl' | 'resize-tr' | 'resize-bl' | 'resize-br' | 'move' | null => {
    const { x, y, width, height } = boundingRect;
    
    // Check corner handles (more specific)
    if (isNearHandle(mouseX, mouseY, x, y)) {
      return 'resize-tl'; // top-left
    }
    if (isNearHandle(mouseX, mouseY, x + width, y)) {
      return 'resize-tr'; // top-right
    }
    if (isNearHandle(mouseX, mouseY, x, y + height)) {
      return 'resize-bl'; // bottom-left
    }
    if (isNearHandle(mouseX, mouseY, x + width, y + height)) {
      return 'resize-br'; // bottom-right
    }
    
    // Check if inside rectangle for move
    if (mouseX >= x && mouseX <= x + width && mouseY >= y && mouseY <= y + height) {
      return 'move';
    }
    
    return null;
  };

  const getCursor = (mouseX: number, mouseY: number): string => {
    const dragType = getDragType(mouseX, mouseY);
    switch (dragType) {
      case 'resize-tl':
      case 'resize-br':
        return 'nw-resize';
      case 'resize-tr':
      case 'resize-bl':
        return 'ne-resize';
      case 'move':
        return 'move';
      default:
        return 'crosshair';
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const mousePos = getMousePos(e);
    const dragType = getDragType(mousePos.x, mousePos.y);
    
    if (dragType) {
      setDragState({
        isDragging: true,
        dragType,
        startX: mousePos.x,
        startY: mousePos.y,
        startRect: { ...boundingRect },
      });
      onDragStateChange(true);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const mousePos = getMousePos(e);

    if (!dragState.isDragging) {
      // Update cursor based on hover position
      const cursor = getCursor(mousePos.x, mousePos.y);
      setCurrentCursor(cursor);
      return;
    }

    const deltaX = mousePos.x - dragState.startX;
    const deltaY = mousePos.y - dragState.startY;

    let newRect = { ...dragState.startRect };

    if (dragState.dragType === 'move') {
      newRect.x = dragState.startRect.x + deltaX;
      newRect.y = dragState.startRect.y + deltaY;
    } else if (dragState.dragType?.startsWith('resize-')) {
      // Handle specific corner resizes
      switch (dragState.dragType) {
        case 'resize-tl': // top-left
          newRect.x = dragState.startRect.x + deltaX;
          newRect.y = dragState.startRect.y + deltaY;
          newRect.width = dragState.startRect.width - deltaX;
          newRect.height = dragState.startRect.height - deltaY;
          break;
        case 'resize-tr': // top-right
          newRect.y = dragState.startRect.y + deltaY;
          newRect.width = dragState.startRect.width + deltaX;
          newRect.height = dragState.startRect.height - deltaY;
          break;
        case 'resize-bl': // bottom-left
          newRect.x = dragState.startRect.x + deltaX;
          newRect.width = dragState.startRect.width - deltaX;
          newRect.height = dragState.startRect.height + deltaY;
          break;
        case 'resize-br': // bottom-right
          newRect.width = dragState.startRect.width + deltaX;
          newRect.height = dragState.startRect.height + deltaY;
          break;
      }
    }

    // Ensure rectangle stays within image bounds
    if (imageDimensions) {
      newRect.x = Math.max(0, Math.min(newRect.x, imageDimensions.width - newRect.width));
      newRect.y = Math.max(0, Math.min(newRect.y, imageDimensions.height - newRect.height));
      newRect.width = Math.max(10, Math.min(newRect.width, imageDimensions.width - newRect.x));
      newRect.height = Math.max(10, Math.min(newRect.height, imageDimensions.height - newRect.y));
    }

    onBoundingRectChange(newRect);
  };

  const handleMouseUp = () => {
    const wasDragging = dragState.isDragging;
    setDragState({
      isDragging: false,
      dragType: null,
      startX: 0,
      startY: 0,
      startRect: { x: 0, y: 0, width: 0, height: 0 },
    });
    if (wasDragging) {
      onDragStateChange(false);
    }
  };



  return (
    <div className="space-y-2">
      {/* Controls above canvas */}
      <div className="flex justify-between items-center">
        {imageDimensions && (
          <div className="bg-gray-700 px-2 py-1 rounded text-xs">
            {imageDimensions.width} × {imageDimensions.height}
          </div>
        )}
        <button
          onClick={onClear}
          className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-sm"
        >
          Clear
        </button>
      </div>
      
      {/* Canvas */}
      <div className="relative">
        <canvas
          ref={canvasRef}
          className="w-full h-auto border border-gray-600 rounded"
          style={{ cursor: currentCursor }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        />
      </div>
    </div>
  );
};

export default InteractiveCanvas; 