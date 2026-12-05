import React, { useEffect, useRef, useState } from 'react';
import cytoscape from 'cytoscape';
// @ts-ignore
import dagre from 'cytoscape-dagre';
import { GraphPayload } from '../../types';
import { getCytoscapeStylesheet } from './cytoscapeStyles';
import { exportCytoscapeToSvg } from '../../utils/exportSvg';
import CanvasControls from './CanvasControls';

// Register dagre layout plugin once
if (typeof cytoscape('core', 'dagre') === 'undefined') {
  cytoscape.use(dagre);
}

interface DiagramCanvasProps {
  graph: GraphPayload;
  activeStates: string[];
  lastTraversedEdgeId?: string;
  isDark: boolean;
  modelType: string;
}

export default function DiagramCanvas({
  graph,
  activeStates,
  lastTraversedEdgeId,
  isDark,
  modelType,
}: DiagramCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<cytoscape.Core | null>(null);
  const [isTransparent, setIsTransparent] = useState(false);
  const [zoomLevel, setZoomLevel] = useState<number>(100);

  // Initialize and update Cytoscape instance
  useEffect(() => {
    if (!containerRef.current) return;

    // Convert graph nodes & edges to cytoscape element definitions
    const elements: cytoscape.ElementDefinition[] = [
      ...graph.nodes.map(n => ({
        data: {
          id: n.id,
          label: n.label,
          isStart: n.isStart,
          isAccept: n.isAccept,
          shape: n.shape || 'ellipse',
          kind: n.kind || 'normal',
        },
      })),
      ...graph.edges.map(e => ({
        data: {
          id: e.id,
          source: e.source,
          target: e.target,
          label: e.label,
          isEpsilon: e.isEpsilon,
          edgeKind: e.edgeKind || 'normal',
        },
      })),
    ];

    if (!cyRef.current) {
      cyRef.current = cytoscape({
        container: containerRef.current,
        elements,
        style: getCytoscapeStylesheet(isDark),
        boxSelectionEnabled: false,
        autounselectify: false,
        wheelSensitivity: 0.25,
      });

      cyRef.current.on('zoom', () => {
        if (cyRef.current) {
          setZoomLevel(Math.round(cyRef.current.zoom() * 100));
        }
      });
    } else {
      cyRef.current.elements().remove();
      cyRef.current.add(elements);
      cyRef.current.style(getCytoscapeStylesheet(isDark));
    }

    // Run Dagre auto-layout
    runAutoLayout();

    return () => {
      // Cy instance persists or cleans up
    };
  }, [graph, isDark]);

  // Update styles on dark mode change
  useEffect(() => {
    if (cyRef.current) {
      cyRef.current.style(getCytoscapeStylesheet(isDark));
    }
  }, [isDark]);

  // Resize & fit Cytoscape when container visibility/dimensions change (e.g. mobile tab switch or rotation)
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    let wasHidden = el.clientWidth === 0 || el.clientHeight === 0;
    const observer = new ResizeObserver(() => {
      if (!cyRef.current) return;
      if (el.clientWidth > 0 && el.clientHeight > 0) {
        cyRef.current.resize();
        if (wasHidden) {
          cyRef.current.fit(undefined, 36);
          setZoomLevel(Math.round(cyRef.current.zoom() * 100));
          wasHidden = false;
        }
      } else {
        wasHidden = true;
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Highlight active states and active edge during simulation
  useEffect(() => {
    if (!cyRef.current) return;
    const cy = cyRef.current;

    // Remove active classes
    cy.nodes().removeClass('active-state');
    cy.edges().removeClass('active-edge');

    // Add active class to active states
    activeStates.forEach(stId => {
      const node = cy.getElementById(stId);
      if (node && node.length > 0) {
        node.addClass('active-state');
      }
    });

    // Add active class to traversed edge
    if (lastTraversedEdgeId) {
      const edge = cy.getElementById(lastTraversedEdgeId);
      if (edge && edge.length > 0) {
        edge.addClass('active-edge');
      }
    }
  }, [activeStates, lastTraversedEdgeId]);

  const runAutoLayout = () => {
    if (!cyRef.current) return;
    const isTree = modelType === 'cfg';

    const layout = cyRef.current.layout({
      name: 'dagre',
      // @ts-ignore
      rankDir: isTree ? 'TB' : 'LR',
      nodeSep: isTree ? 40 : 60,
      rankSep: isTree ? 60 : 80,
      edgeSep: 25,
      animate: true,
      animationDuration: 350,
      padding: 50,
    } as any);

    layout.run();
  };

  const handleZoomIn = () => {
    if (cyRef.current) {
      cyRef.current.zoom({
        level: cyRef.current.zoom() * 1.25,
        renderedPosition: { x: cyRef.current.width() / 2, y: cyRef.current.height() / 2 },
      });
      setZoomLevel(Math.round(cyRef.current.zoom() * 100));
    }
  };

  const handleZoomOut = () => {
    if (cyRef.current) {
      cyRef.current.zoom({
        level: cyRef.current.zoom() * 0.8,
        renderedPosition: { x: cyRef.current.width() / 2, y: cyRef.current.height() / 2 },
      });
      setZoomLevel(Math.round(cyRef.current.zoom() * 100));
    }
  };

  const handleFit = () => {
    if (cyRef.current) {
      cyRef.current.fit(undefined, 50);
      setZoomLevel(Math.round(cyRef.current.zoom() * 100));
    }
  };

  const handleResetZoom = () => {
    if (cyRef.current) {
      cyRef.current.zoom(1);
      cyRef.current.center();
      setZoomLevel(100);
    }
  };

  // High-Resolution PNG Export (scale: 3 for crisp print / presentation quality)
  const handleExportPNG = () => {
    if (!cyRef.current) return;
    const bg = isTransparent ? undefined : isDark ? '#0f172a' : '#ffffff';

    const pngData = cyRef.current.png({
      full: true,
      scale: 3,
      bg,
    });

    const link = document.createElement('a');
    link.download = `AutomataViz_${modelType.toUpperCase()}_diagram.png`;
    link.href = pngData;
    link.click();
  };

  // Crisp Vector SVG Export
  const handleExportSVG = () => {
    if (!cyRef.current) return;
    const svgString = exportCytoscapeToSvg(cyRef.current, { isTransparent, isDark });
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.download = `AutomataViz_${modelType.toUpperCase()}_diagram.svg`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-slate-950/60 overflow-hidden select-none">
      {/* Top Floating Controls Bar */}
      <CanvasControls
        onAutoLayout={runAutoLayout}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onFit={handleFit}
        onResetZoom={handleResetZoom}
        zoomLevel={zoomLevel}
        onExportPNG={handleExportPNG}
        onExportSVG={handleExportSVG}
        isTransparent={isTransparent}
        setIsTransparent={setIsTransparent}
        nodeCount={graph.nodes.filter(n => n.id !== '__start_indicator__').length}
        edgeCount={graph.edges.filter(e => e.id !== 'edge__start_arrow').length}
      />

      {/* Main Canvas Workspace */}
      <div
        ref={containerRef}
        className="w-full flex-1 cytoscape-canvas cursor-grab active:cursor-grabbing"
      />

      {/* Canvas Watermark / Hint */}
      <div className="absolute bottom-2 right-4 text-[11px] font-mono text-slate-500 pointer-events-none opacity-60">
        Drag nodes to reposition • Scroll to zoom • Double-click canvas to center
      </div>
    </div>
  );
}
