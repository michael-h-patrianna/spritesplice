import React from 'react';

interface FileUploadProps {
  onFileSelect: () => void;
  onFileDrop: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, onFileDrop, onDragOver }) => {
  return (
    <div
      className="border-2 border-dashed border-gray-600 rounded-lg p-12 text-center hover:border-neon-teal transition-colors cursor-pointer"
      onDrop={onFileDrop}
      onDragOver={onDragOver}
      onClick={onFileSelect}
    >
      <div className="text-gray-400 mb-4">
        <svg
          className="w-12 h-12 mx-auto mb-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
          />
        </svg>
      </div>
      <p className="text-lg">Drop your sprite sheet here</p>
      <p className="text-sm text-gray-500 mt-2">or click to browse</p>
    </div>
  );
};

export default FileUpload; 