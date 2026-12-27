import cytoscape from 'cytoscape';

export function getCytoscapeStylesheet(isDark: boolean): cytoscape.StylesheetStyle[] {
  const nodeBg = isDark ? '#1e293b' : '#ffffff';
  const nodeBorder = isDark ? '#94a3b8' : '#1e293b';
  const textColor = isDark ? '#f1f5f9' : '#0f172a';
  const edgeColor = isDark ? '#64748b' : '#475569';
  const edgeTextBg = isDark ? '#0f172a' : '#ffffff';

  return [
    // Standard state node
    {
      selector: 'node',
      style: {
        'label': 'data(label)',
        'text-valign': 'center',
        'text-halign': 'center',
        'background-color': nodeBg,
        'color': textColor,
        'font-family': 'Fira Code, monospace',
        'font-size': '13px',
        'font-weight': 600,
        'border-width': '2.5px',
        'border-color': nodeBorder,
        'border-style': 'solid',
        'width': '52px',
        'height': '52px',
        'text-wrap': 'wrap',
        'text-max-width': '80px',
        'transition-property': 'background-color, border-color, border-width, color, shadow-blur',
        'transition-duration': 0.25,
      },
    },

    // Accept states: Canonical textbook double circle
    {
      selector: 'node[?isAccept]',
      style: {
        'border-style': 'double',
        'border-width': '7px',
        'border-color': isDark ? '#34d399' : '#059669', // Emerald accent border
      },
    },

    // Start state indicator dummy node
    {
      selector: 'node#__start_indicator__',
      style: {
        'width': '1px',
        'height': '1px',
        'opacity': 0,
        'label': '',
      },
    },

    // TM Split Start Node: [ L# | R ]
    {
      selector: 'node[kind = "start_split"]',
      style: {
        'shape': 'roundrectangle',
        'width': '104px',
        'height': '48px',
        'border-color': isDark ? '#64748b' : '#334155',
        'border-width': '2px',
        'background-color': isDark ? '#1e293b' : '#f8fafc',
        'color': isDark ? '#f8fafc' : '#0f172a',
        'font-family': 'Fira Code, monospace',
        'font-size': '14px',
        'font-weight': 700,
        'label': 'data(label)',
      },
    },

    // TM Direction Node: L (Left Movement) - Clean rounded dark-gray box
    {
      selector: 'node[kind = "L"]',
      style: {
        'shape': 'roundrectangle',
        'width': '52px',
        'height': '46px',
        'border-color': '#71717a',
        'border-width': '2.5px',
        'background-color': '#27272a',
        'color': '#ffffff',
        'font-family': 'Fira Code, monospace',
        'font-size': '18px',
        'font-weight': 700,
        'label': 'data(label)',
      },
    },

    // TM Direction Node: R (Right Movement) - Clean rounded dark-gray box
    {
      selector: 'node[kind = "R"]',
      style: {
        'shape': 'roundrectangle',
        'width': '52px',
        'height': '46px',
        'border-color': '#71717a',
        'border-width': '2.5px',
        'background-color': '#27272a',
        'color': '#ffffff',
        'font-family': 'Fira Code, monospace',
        'font-size': '18px',
        'font-weight': 700,
        'label': 'data(label)',
      },
    },

    // TM Terminal Node: EYR / E Ⓨ R (Accepting - green/emerald box)
    {
      selector: 'node[kind = "EYR"]',
      style: {
        'shape': 'roundrectangle',
        'width': '88px',
        'height': '48px',
        'border-style': 'solid',
        'border-width': '2.5px',
        'border-color': '#10b981',
        'background-color': '#064e3b',
        'color': '#ecfdf5',
        'font-family': 'Fira Code, monospace',
        'font-weight': 700,
        'font-size': '15px',
        'label': 'data(label)',
      },
    },

    // TM Terminal Node: ENR / E Ⓝ R (Non-accepting - dark red/brown box)
    {
      selector: 'node[kind = "ENR"]',
      style: {
        'shape': 'roundrectangle',
        'width': '100px',
        'height': '48px',
        'border-style': 'solid',
        'border-width': '2.5px',
        'border-color': '#ef4444',
        'background-color': '#450a0a',
        'color': '#fee2e2',
        'font-family': 'Fira Code, monospace',
        'font-weight': 700,
        'font-size': '14px',
        'label': 'data(label)',
      },
    },

    // TM Macro Block: standard move/scan (blue border)
    {
      selector: 'node[kind = "macro"]',
      style: {
        'shape': 'roundrectangle',
        'width': 'label',
        'height': '42px',
        'padding': '14px',
        'text-max-width': '240px',
        'text-wrap': 'none',
        'border-color': '#38bdf8',
        'border-width': '2.5px',
        'background-color': isDark ? '#0f172a' : '#f0f9ff',
        'color': isDark ? '#f8fafc' : '#0f172a',
        'font-family': 'Fira Code, monospace',
        'font-size': '14px',
        'font-weight': 700,
        'label': 'data(label)',
      },
    },

    // TM Macro Action Block: shift/copy/write-action (amber/gold border)
    {
      selector: 'node[kind = "macro_action"]',
      style: {
        'shape': 'roundrectangle',
        'width': 'label',
        'height': '42px',
        'padding': '14px',
        'text-max-width': '240px',
        'text-wrap': 'none',
        'border-color': '#f59e0b',
        'border-width': '2.5px',
        'background-color': isDark ? '#451a03' : '#fffbeb',
        'color': isDark ? '#fef3c7' : '#78350f',
        'font-family': 'Fira Code, monospace',
        'font-size': '14px',
        'font-weight': 700,
        'label': 'data(label)',
      },
    },

    // TM Macro Accept Terminal: e.g. R (Y) R (emerald green)
    {
      selector: 'node[kind = "macro_accept"]',
      style: {
        'shape': 'roundrectangle',
        'width': 'label',
        'height': '42px',
        'padding': '14px',
        'text-max-width': '240px',
        'text-wrap': 'none',
        'border-style': 'solid',
        'border-color': '#10b981',
        'border-width': '2.5px',
        'background-color': isDark ? '#064e3b' : '#ecfdf5',
        'color': isDark ? '#ecfdf5' : '#065f46',
        'font-family': 'Fira Code, monospace',
        'font-size': '14px',
        'font-weight': 700,
        'label': 'data(label)',
      },
    },

    // TM Macro Reject Terminal: e.g. R_# E (N) R (rose red)
    {
      selector: 'node[kind = "macro_reject"]',
      style: {
        'shape': 'roundrectangle',
        'width': 'label',
        'height': '42px',
        'padding': '14px',
        'text-max-width': '260px',
        'text-wrap': 'none',
        'border-style': 'solid',
        'border-color': '#f43f5e',
        'border-width': '2.5px',
        'background-color': isDark ? '#4c0519' : '#fff1f2',
        'color': isDark ? '#ffe4e6' : '#881337',
        'font-family': 'Fira Code, monospace',
        'font-size': '14px',
        'font-weight': 700,
        'label': 'data(label)',
      },
    },

    // TM Macro Halt Terminal: e.g. HALT (teal/cyan)
    {
      selector: 'node[kind = "macro_halt"]',
      style: {
        'shape': 'roundrectangle',
        'width': 'label',
        'height': '42px',
        'padding': '14px',
        'text-max-width': '240px',
        'text-wrap': 'none',
        'border-style': 'solid',
        'border-color': '#14b8a6',
        'border-width': '2.5px',
        'background-color': isDark ? '#134e4a' : '#f0fdfa',
        'color': isDark ? '#ccfbf1' : '#115e59',
        'font-family': 'Fira Code, monospace',
        'font-size': '14px',
        'font-weight': 700,
        'label': 'data(label)',
      },
    },

    // CFG Terminal leaf node
    {
      selector: 'node[kind = "terminal"]',
      style: {
        'shape': 'round-rectangle',
        'width': '38px',
        'height': '38px',
        'background-color': isDark ? '#14532d' : '#f0fdf4',
        'border-color': '#22c55e',
        'border-width': '2px',
        'color': isDark ? '#86efac' : '#166534',
        'font-size': '14px',
        'font-weight': 700,
      },
    },

    // Active state highlighted during step simulation
    {
      selector: 'node.active-state',
      style: {
        'background-color': isDark ? '#0284c7' : '#38bdf8',
        'border-color': '#0369a1',
        'border-width': '5px',
        'color': '#ffffff',
      },
    },

    // Edges (orthogonal rounded-corner taxi routing + horizontal pill badges)
    {
      selector: 'edge',
      style: {
        'curve-style': 'taxi',
        'taxi-direction': 'auto',
        'taxi-turn': '50%',
        'taxi-radius': 12,
        'loop-direction': '-45deg',
        'loop-sweep': '-90deg',
        'target-arrow-shape': 'triangle',
        'target-arrow-color': edgeColor,
        'line-color': edgeColor,
        'width': 2.5,
        'arrow-scale': 1.2,
        'label': 'data(label)',
        'font-family': 'Fira Code, monospace',
        'font-size': '11px',
        'font-weight': 600,
        'text-background-color': edgeTextBg,
        'text-background-opacity': 0.96,
        'text-background-padding': '4px',
        'text-background-shape': 'roundrectangle',
        'text-border-color': edgeColor,
        'text-border-width': 1,
        'text-border-opacity': 0.55,
        'text-margin-y': -8,
        'color': textColor,
        'text-rotation': 'none',
      },
    },

    // Compact self-loops fixed on top side (~16-18px radius) so they never create giant loops
    {
      selector: 'edge.self-loop-edge',
      style: {
        'curve-style': 'bezier',
        'loop-direction': '-20deg',
        'loop-sweep': '-42deg',
        'control-point-step-size': 18,
        'text-margin-y': -8,
      },
    },

    // Channel-routed orthogonal Manhattan segments with rounded corners (r = 6px)
    {
      selector: 'edge.segmented-edge',
      style: {
        'curve-style': 'segments',
        'edge-distances': 'node-position',
        'segment-weights': 'data(segmentWeights)',
        'segment-distances': 'data(segmentDistances)',
        'segment-radii': ((ele: any) => (ele.data('segmentWeights') || []).map(() => 6)) as any,
        'text-margin-y': ((ele: any) => ele.data('badgeMarginY') ?? -9) as any,
      },
    },

    // Return / feedback edges routed through outer perimeter bus tracks
    {
      selector: 'edge.return-edge',
      style: {
        'line-color': '#f59e0b',
        'target-arrow-color': '#f59e0b',
        'text-border-color': '#f59e0b',
        'text-margin-y': ((ele: any) => ele.data('badgeMarginY') ?? -10) as any,
      },
    },

    // Reject bus edges routed along dedicated bottom/outer sink rail
    {
      selector: 'edge.reject-bus-edge',
      style: {
        'line-color': '#e11d48',
        'target-arrow-color': '#e11d48',
        'color': '#fda4af',
        'text-border-color': '#e11d48',
        'text-border-width': 1.5,
        'text-border-opacity': 0.9,
        'text-background-padding': '4px',
        'text-margin-y': ((ele: any) => ele.data('badgeMarginY') ?? -10) as any,
      },
    },

    // Start arrow edge from indicator
    {
      selector: 'edge#edge__start_arrow',
      style: {
        'curve-style': 'straight',
        'width': 3,
        'line-color': isDark ? '#38bdf8' : '#0284c7',
        'target-arrow-color': isDark ? '#38bdf8' : '#0284c7',
        'target-arrow-shape': 'triangle',
        'arrow-scale': 1.5,
        'label': 'start',
        'color': isDark ? '#38bdf8' : '#0284c7',
        'font-size': '11px',
        'font-weight': 700,
      },
    },

    // Semantic edge colors for TM macro diagrams
    {
      selector: 'edge[edgeKind = "accept"]',
      style: {
        'line-color': '#10b981',
        'target-arrow-color': '#10b981',
        'color': '#6ee7b7',
        'text-border-color': '#10b981',
        'text-border-width': 1.5,
        'text-border-opacity': 0.9,
        'text-background-padding': '5px',
      },
    },
    {
      selector: 'edge[edgeKind = "reject"]',
      style: {
        'line-color': '#e11d48',
        'target-arrow-color': '#e11d48',
        'color': '#fda4af',
        'text-border-color': '#e11d48',
        'text-border-width': 1.5,
        'text-border-opacity': 0.9,
        'text-background-padding': '5px',
      },
    },
    {
      selector: 'edge[edgeKind = "loop"]',
      style: {
        'line-color': '#f59e0b',
        'target-arrow-color': '#f59e0b',
        'text-margin-y': ((ele: any) => ele.data('badgeMarginY') ?? -9) as any,
      },
    },

    // Active edge traversed during simulation
    {
      selector: 'edge.active-edge',
      style: {
        'line-color': '#06b6d4',
        'target-arrow-color': '#06b6d4',
        'width': 4.5,
        'color': '#0891b2',
        'font-weight': 700,
      },
    },

    // Selected elements on drag or click
    {
      selector: ':selected',
      style: {
        'border-color': '#f59e0b',
        'line-color': '#f59e0b',
        'target-arrow-color': '#f59e0b',
      },
    },
  ];
}
