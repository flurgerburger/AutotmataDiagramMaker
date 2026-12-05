import React, { useState, useRef, useCallback } from 'react';

interface SplitPaneProps {
  left: React.ReactNode;
  right: React.ReactNode;
  defaultLeftWidth?: number; // in percentage, e.g. 38%
}

export default function SplitPane({
  left,
  right,
  defaultLeftWidth = 38,
}: SplitPaneProps) {
  const [leftWidth, setLeftWidth] = useState(defaultLeftWidth);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const startDragging = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const newWidth = ((moveEvent.clientX - rect.left) / rect.width) * 100;

      // Restrict minimum and maximum width
      if (newWidth >= 20 && newWidth <= 75) {
        setLeftWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  }, []);

  return (
    <div ref={containerRef} className="relative flex-1 flex w-full h-full overflow-hidden select-none">
      {/* Left Pane */}
      <div
        style={{ width: `${leftWidth}%` }}
        className="h-full flex flex-col shrink-0 overflow-hidden"
      >
        {left}
      </div>

      {/* Draggable Divider */}
      <div
        onMouseDown={startDragging}
        className={`relative w-2 h-full cursor-col-resize z-20 flex items-center justify-center transition-colors group ${
          isDragging ? 'bg-blue-600' : 'bg-slate-800 hover:bg-blue-500'
        }`}
      >
        <div className="w-0.5 h-8 bg-slate-600 group-hover:bg-white rounded-full transition" />
      </div>

      {/* Right Pane */}
      <div
        style={{ width: `${100 - leftWidth}%` }}
        className="h-full flex flex-col flex-1 overflow-hidden"
      >
        {right}
      </div>
    </div>
  );
}
