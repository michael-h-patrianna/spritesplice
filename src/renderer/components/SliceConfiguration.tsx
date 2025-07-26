import React from 'react';
import { DetectionMode, ExportFormat, BoundingRectangle } from '../types';

interface SliceConfigurationProps {
  detectionMode: DetectionMode;
  setDetectionMode: (mode: DetectionMode) => void;
  rows: number;
  setRows: (rows: number) => void;
  columns: number;
  setColumns: (columns: number) => void;
  sensitivity: number;
  setSensitivity: (sensitivity: number) => void;
  exportFormat: ExportFormat;
  setExportFormat: (format: ExportFormat) => void;
  exportQuality: number;
  setExportQuality: (quality: number) => void;
  onGenerateSlices: () => void;
  onExportSprites: () => void;
  isProcessing: boolean;
  isExporting: boolean;
  boundingRect: BoundingRectangle;
}

const SliceConfiguration: React.FC<SliceConfigurationProps> = ({
  detectionMode,
  setDetectionMode,
  rows,
  setRows,
  columns,
  setColumns,
  sensitivity,
  setSensitivity,
  exportFormat,
  setExportFormat,
  exportQuality,
  setExportQuality,
  onGenerateSlices,
  onExportSprites,
  isProcessing,
  isExporting,
  boundingRect,
}) => {
  return (
    <div className="space-y-6">
      {/* Detection Mode */}
      <div className="space-y-2">
        <label className="block text-sm font-medium">Detection Mode</label>
        <div className="flex space-x-4">
          <button
            className={`px-4 py-2 rounded ${
              detectionMode === 'grid'
                ? 'bg-neon-teal text-gray-900'
                : 'bg-gray-700 text-white hover:bg-gray-600'
            }`}
            onClick={() => setDetectionMode('grid')}
          >
            Grid
          </button>
          <button
            className={`px-4 py-2 rounded ${
              detectionMode === 'auto'
                ? 'bg-neon-teal text-gray-900'
                : 'bg-gray-700 text-white hover:bg-gray-600'
            }`}
            onClick={() => setDetectionMode('auto')}
          >
            Auto-Detect
          </button>
        </div>
      </div>

      {/* Grid Controls */}
      {detectionMode === 'grid' && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Rows: {rows}
            </label>
            <input
              type="range"
              min="1"
              max="32"
              value={rows}
              onChange={(e) => setRows(parseInt(e.target.value))}
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">
              Columns: {columns}
            </label>
            <input
              type="range"
              min="1"
              max="32"
              value={columns}
              onChange={(e) => setColumns(parseInt(e.target.value))}
              className="w-full"
            />
          </div>
        </div>
      )}

      {/* Auto-Detection Controls */}
      {detectionMode === 'auto' && (
        <div>
          <label className="block text-sm font-medium mb-2">
            Detection Sensitivity: {sensitivity}
          </label>
          <input
            type="range"
            min="1"
            max="20"
            value={sensitivity}
            onChange={(e) => setSensitivity(parseInt(e.target.value))}
            className="w-full"
          />
          <p className="text-sm text-gray-400 mt-1">
            Higher values merge sprites closer together
          </p>
        </div>
      )}

      {/* Bounding Rectangle Info */}
      <div className="space-y-1 text-sm text-gray-400">
        <p>Position: ({boundingRect.x}, {boundingRect.y})</p>
        <p>Size: {boundingRect.width} × {boundingRect.height}</p>
        {detectionMode === 'grid' && (
          <p>Slice Size: {Math.floor(boundingRect.width / columns)}px × {Math.floor(boundingRect.height / rows)}px</p>
        )}
      </div>

      {/* Export Controls */}
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Export Format</label>
          <select
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value as ExportFormat)}
            className="w-full bg-gray-700 text-white rounded px-3 py-2"
          >
            <option value="png">PNG</option>
            <option value="jpg">JPG</option>
            <option value="webp">WebP</option>
          </select>
        </div>

        {(exportFormat === 'jpg' || exportFormat === 'webp') && (
          <div>
            <label className="block text-sm font-medium mb-2">
              Quality: {exportQuality}
            </label>
            <input
              type="range"
              min="1"
              max="100"
              value={exportQuality}
              onChange={(e) => setExportQuality(parseInt(e.target.value))}
              className="w-full"
            />
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="space-y-4">
        <button
          onClick={onGenerateSlices}
          disabled={isProcessing}
          className="w-full bg-neon-teal text-gray-900 py-2 rounded font-medium hover:bg-opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isProcessing ? 'Processing...' : 'Generate Slices'}
        </button>
        <button
          onClick={onExportSprites}
          disabled={isExporting}
          className="w-full bg-gray-700 text-white py-2 rounded font-medium hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isExporting ? 'Exporting...' : 'Export Sprites'}
        </button>
      </div>
    </div>
  );
};

export default SliceConfiguration; 