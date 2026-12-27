import React, { useEffect, useRef, useState } from 'react';
import cytoscape from 'cytoscape';
// @ts-ignore
import dagre from 'cytoscape-dagre';
import { GraphPayload } from '../../types';
import { getCytoscapeStylesheet } from './cytoscapeStyles';
import { exportCytoscapeToSvg } from '../../utils/exportSvg';
import { applyPostLayoutCleanup } from '../../utils/layoutCleanup';
import { buildMacroSubDiagram, extractCustomMacroDefinitions } from '../../features/tm/macros';
import { parseTM } from '../../features/tm/parser';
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
  const [showMacroDefs, setShowMacroDefs] = useState<boolean>(false);
  const [inspectedMacro, setInspectedMacro] = useState<string | null>(null);
  const macroCyRef = useRef<HTMLDivElement>(null);
  const macroCyInstance = useRef<cytoscape.Core | null>(null);

  const inspectedMacroData = React.useMemo(() => {
    if (!inspectedMacro) return null;
    const usingNodeIds = new Set(
      graph.nodes
        .filter(n => n.kind?.startsWith('macro') && n.label.split(/\s+/).includes(inspectedMacro))
        .map(n => n.id),
    );
    const blankIsValid = graph.edges.some(
      e =>
        usingNodeIds.has(e.source) &&
        (e.label === '#' || e.label.startsWith('# ')) &&
        e.edgeKind !== 'reject',
    );
    const sub = buildMacroSubDiagram(inspectedMacro, { blankIsValid });
    const parsed = parseTM(sub.code, { allowHalt: true });
    return { ...sub, graph: parsed.graph };
  }, [inspectedMacro, graph.nodes, graph.edges]);

  useEffect(() => {
    if (!inspectedMacroData || !macroCyRef.current) return;
    const elements: cytoscape.ElementDefinition[] = [
      ...inspectedMacroData.graph.nodes.map(n => ({
        data: { id: n.id, label: n.label, isStart: n.isStart, isAccept: n.isAccept, shape: n.shape || 'roundrectangle', kind: n.kind || 'macro' },
      })),
      ...inspectedMacroData.graph.edges.map(e => ({
        data: { id: e.id, source: e.source, target: e.target, label: e.label, edgeKind: e.edgeKind || 'normal' },
      })),
    ];
    if (macroCyInstance.current) {
      macroCyInstance.current.destroy();
    }
    const cy = cytoscape({
      container: macroCyRef.current,
      elements,
      style: getCytoscapeStylesheet(isDark),
      wheelSensitivity: 0.25,
    });
    cy.layout({ name: 'dagre', rankDir: 'LR', nodeSep: 70, rankSep: 90, padding: 30 } as any).run();
    macroCyInstance.current = cy;
    return () => {
      cy.destroy();
      macroCyInstance.current = null;
    };
  }, [inspectedMacroData, isDark]);

  const customMacroDefs = React.useMemo(() => {
    if (modelType !== 'tm') return [];
    const macroLabels = graph.nodes
      .filter(n => n.kind && n.kind.startsWith('macro'))
      .map(n => n.label);
    return extractCustomMacroDefinitions(macroLabels);
  }, [modelType, graph.nodes]);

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

  const fitReadableView = (cy: cytoscape.Core) => {
    const targetNodes = cy.nodes().filter(n => n.id() !== '__start_indicator__');
    if (targetNodes.length > 0) {
      cy.fit(targetNodes, 28);
      if (cy.zoom() < 0.62) {
        cy.zoom(0.62);
        cy.center(targetNodes);
      }
    } else {
      cy.fit(undefined, 28);
    }
    setZoomLevel(Math.round(cy.zoom() * 100));
  };

  // Resize & fit Cytoscape when container visibility/dimensions change (e.g. mobile tab switch, Hide Sim toggle, or rotation)
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    let prevW = el.clientWidth;
    let prevH = el.clientHeight;
    const observer = new ResizeObserver(() => {
      if (!cyRef.current) return;
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w > 0 && h > 0) {
        cyRef.current.resize();
        if (prevW === 0 || prevH === 0 || Math.abs(w - prevW) > 12 || Math.abs(h - prevH) > 12) {
          fitReadableView(cyRef.current);
        }
      }
      prevW = w;
      prevH = h;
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
    const cy = cyRef.current;
    const isTree = modelType === 'cfg';
    const isTM = modelType === 'tm';

    const layout = cy.layout({
      name: 'dagre',
      // @ts-ignore
      rankDir: isTree ? 'TB' : 'LR',
      ranker: isTM ? 'network-simplex' : undefined,
      acyclicer: isTM ? 'greedy' : undefined,
      nodeSep: isTree ? 40 : isTM ? 42 : 48,
      rankSep: isTree ? 56 : isTM ? 64 : 64,
      edgeSep: isTM ? 18 : 16,
      animate: false,
      padding: 24,
    } as any);

    layout.run();
    applyPostLayoutCleanup(cy, modelType);
    fitReadableView(cy);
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
      fitReadableView(cyRef.current);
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

      {/* Docked Custom Shorthand Macro Definitions Pill/Popover (top-left under toolbar so lower lanes stay clear) */}
      {modelType === 'tm' && customMacroDefs.length > 0 && (
        <div className="absolute top-14 left-3 z-20 max-w-[280px] sm:max-w-xs">
          <div className="bg-slate-900/95 backdrop-blur-md border border-slate-700/80 rounded-xl shadow-lg overflow-hidden">
            <button
              onClick={() => setShowMacroDefs(v => !v)}
              className="w-full flex items-center justify-between gap-2 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-300 bg-slate-800/85 hover:bg-slate-800 transition"
            >
              <span>Macros ({customMacroDefs.length})</span>
              <span className="text-slate-400 font-mono">{showMacroDefs ? '▲' : '▼'}</span>
            </button>
            {showMacroDefs && (
              <div className="px-2.5 py-2 space-y-1 max-h-40 overflow-y-auto text-[11px]">
                {customMacroDefs.map(item => (
                  <button
                    key={item.token}
                    onClick={() => setInspectedMacro(item.token)}
                    title={`Click to open ${item.token} Turing Machine diagram`}
                    className="w-full text-left flex items-start space-x-2 p-1 rounded-lg hover:bg-slate-800/90 transition group"
                  >
                    <code className="px-1.5 py-0.5 rounded bg-amber-950/70 border border-amber-700/60 text-amber-200 group-hover:border-amber-400 font-mono text-[10px] shrink-0">
                      {item.token}
                    </code>
                    <span className="text-slate-300 group-hover:text-white leading-tight flex-1">{item.description}</span>
                    <span className="text-[9px] text-amber-400/80 font-mono shrink-0 self-center">TM →</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Interactive Macro Sub-Diagram Modal */}
      {inspectedMacroData && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setInspectedMacro(null)}
        >
          <div
            className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 bg-slate-800/90 border-b border-slate-700">
              <div>
                <h3 className="text-sm font-bold text-amber-300 font-mono">{inspectedMacroData.title}</h3>
                <p className="text-xs text-slate-400 mt-0.5">{inspectedMacroData.description}</p>
              </div>
              <button
                onClick={() => setInspectedMacro(null)}
                className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 transition"
              >
                Close
              </button>
            </div>
            <div ref={macroCyRef} className="w-full h-64 bg-slate-950" />
            <div className="px-4 py-2.5 bg-slate-950/90 border-t border-slate-800 text-[11px] font-mono text-slate-400 whitespace-pre-wrap">
              {inspectedMacroData.code.trim()}
            </div>
          </div>
        </div>
      )}

      {/* Canvas Watermark / Hint */}
      <div className="absolute bottom-2 right-4 text-[11px] font-mono text-slate-500 pointer-events-none opacity-60">
        Drag nodes to reposition • Scroll to zoom • Double-click canvas to center
      </div>
    </div>
  );
}
