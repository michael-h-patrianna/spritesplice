import React, { useRef } from 'react';

interface ImagePreviewProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  imageUrl: string;
  imageDimensions: { width: number; height: number } | null;
  onClear: () => void;
}

const ImagePreview: React.FC<ImagePreviewProps> = ({ 
  canvasRef, 
  imageUrl, 
  imageDimensions, 
  onClear 
}) => {
  return (
    <div className="relative">
      <canvas ref={canvasRef} className="w-full h-auto border border-gray-600 rounded" />
      {/* Fallback image for debugging */}
      <img 
        src={imageUrl} 
        alt="Sprite sheet" 
        className="w-full h-auto border border-blue-600 rounded mt-2"
        style={{ display: 'none' }} // Hidden by default, change to 'block' for debugging
      />
      {imageDimensions && (
        <div className="absolute top-2 left-2 bg-black bg-opacity-75 px-2 py-1 rounded text-xs">
          {imageDimensions.width} × {imageDimensions.height}
        </div>
      )}
      <div className="absolute top-2 right-2">
        <button
          onClick={onClear}
          className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-sm"
        >
          Clear
        </button>
      </div>
    </div>
  );
};

export default ImagePreview; 