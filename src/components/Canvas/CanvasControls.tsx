import React from 'react';
import {
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Download,
  Image as ImageIcon,
  Sparkles,
  Layers,
} from 'lucide-react';

interface CanvasControlsProps {
  onAutoLayout: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFit: () => void;
  onResetZoom: () => void;
  zoomLevel: number;
  onExportPNG: () => void;
  onExportSVG: () => void;
  isTransparent: boolean;
  setIsTransparent: (val: boolean) => void;
  nodeCount: number;
  edgeCount: number;
}

export default function CanvasControls({
  onAutoLayout,
  onZoomIn,
  onZoomOut,
  onFit,
  onResetZoom,
  zoomLevel,
  onExportPNG,
  onExportSVG,
  isTransparent,
  setIsTransparent,
  nodeCount,
  edgeCount,
}: CanvasControlsProps) {
  return (
    <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between pointer-events-none">
      {/* Left: Graph Stats & Layout */}
      <div className="flex items-center space-x-2 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-lg p-1.5 shadow-lg pointer-events-auto">
        <button
          onClick={onAutoLayout}
          title="Auto Layout (Dagre hierarchical positioning)"
          className="flex items-center space-x-1.5 px-2.5 py-1 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded transition border border-slate-600/50"
        >
          <Sparkles className="w-3.5 h-3.5 text-blue-400" />
          <span>Auto Layout</span>
        </button>

        <div className="h-4 w-px bg-slate-700 mx-1" />

        <div className="flex items-center space-x-2 text-xs font-mono text-slate-400 px-1">
          <span className="flex items-center space-x-1">
            <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" />
            <span>{nodeCount} states</span>
          </span>
          <span className="text-slate-600">•</span>
          <span className="flex items-center space-x-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
            <span>{edgeCount} transitions</span>
          </span>
        </div>
      </div>

      {/* Right: Zoom & High-Res Export Controls */}
      <div className="flex items-center space-x-2 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-lg p-1.5 shadow-lg pointer-events-auto">
        {/* Zoom Controls */}
        <div className="flex items-center space-x-1 border-r border-slate-700 pr-2">
          <button
            onClick={onZoomOut}
            title="Zoom Out"
            className="p-1 text-slate-300 hover:text-white hover:bg-slate-800 rounded transition"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-[11px] font-mono text-slate-400 w-10 text-center">
            {zoomLevel}%
          </span>
          <button
            onClick={onZoomIn}
            title="Zoom In"
            className="p-1 text-slate-300 hover:text-white hover:bg-slate-800 rounded transition"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onFit}
            title="Fit to Screen"
            className="p-1 text-slate-300 hover:text-white hover:bg-slate-800 rounded transition"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onResetZoom}
            title="Reset Zoom to 100%"
            className="p-1 text-slate-300 hover:text-white hover:bg-slate-800 rounded transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Background Toggle */}
        <label className="flex items-center space-x-1.5 text-xs text-slate-300 cursor-pointer px-1.5 select-none">
          <input
            type="checkbox"
            checked={isTransparent}
            onChange={e => setIsTransparent(e.target.checked)}
            className="rounded border-slate-700 bg-slate-800 text-blue-500 focus:ring-0 w-3.5 h-3.5 cursor-pointer"
          />
          <span className="text-[11px]">Transparent</span>
        </label>

        {/* Export Buttons */}
        <div className="flex items-center space-x-1 pl-1">
          <button
            onClick={onExportPNG}
            title="Export High-Resolution 300 DPI PNG (Coursework/Presentation)"
            className="flex items-center space-x-1 px-2 py-1 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded transition shadow-sm"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>PNG</span>
          </button>

          <button
            onClick={onExportSVG}
            title="Export Clean Vector SVG for LaTeX, Word, or Inkscape"
            className="flex items-center space-x-1 px-2 py-1 text-xs font-semibold text-emerald-400 bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-600/60 rounded transition shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>SVG</span>
          </button>
        </div>
      </div>
    </div>
  );
}
