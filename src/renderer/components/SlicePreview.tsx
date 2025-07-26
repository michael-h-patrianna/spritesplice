import React from 'react';
import { SpriteSlice } from '../types';

interface SlicePreviewProps {
  slices: SpriteSlice[];
}

const SlicePreview: React.FC<SlicePreviewProps> = ({ slices }) => {
  if (slices.length === 0) {
    return null;
  }

  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <h2 className="text-xl font-semibold mb-4">Sprite Preview</h2>
      <p className="text-sm text-gray-400 mb-4">Found {slices.length} sprites</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {slices.map((slice) => (
          <div
            key={slice.id}
            className="relative bg-gray-700 rounded p-2 flex items-center justify-center"
          >
            {slice.dataUrl ? (
              <img
                src={slice.dataUrl}
                alt={`Sprite ${slice.id + 1}`}
                className="max-w-full max-h-full object-contain"
              />
            ) : (
              <div className="text-gray-400 text-sm">Loading...</div>
            )}
            <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 text-center">
              {slice.width}×{slice.height}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SlicePreview; 