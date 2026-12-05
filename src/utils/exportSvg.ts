import cytoscape from 'cytoscape';

export function exportCytoscapeToSvg(
  cy: cytoscape.Core,
  options: { isTransparent?: boolean; isDark?: boolean } = {}
): string {
  const bb = cy.elements().boundingBox();
  const padding = 50;
  const minX = Math.floor(bb.x1 - padding);
  const minY = Math.floor(bb.y1 - padding);
  const width = Math.max(200, Math.ceil(bb.w + padding * 2));
  const height = Math.max(200, Math.ceil(bb.h + padding * 2));

  const bgColor = options.isTransparent ? 'none' : options.isDark ? '#0f172a' : '#ffffff';
  const textColor = options.isDark ? '#f8fafc' : '#0f172a';
  const edgeColor = options.isDark ? '#94a3b8' : '#475569';
  const strokeColor = options.isDark ? '#cbd5e1' : '#1e293b';

  let svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX} ${minY} ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <!-- Arrowhead markers -->
    <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="${edgeColor}" />
    </marker>
    <marker id="arrow-start" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7" />
    </marker>
  </defs>
`;

  if (!options.isTransparent) {
    svg += `  <rect x="${minX}" y="${minY}" width="${width}" height="${height}" fill="${bgColor}" />\n`;
  }

  // Draw edges
  cy.edges().forEach(edge => {
    const isStartArrow = edge.id() === 'edge__start_arrow';
    const sourceNode = edge.source();
    const targetNode = edge.target();

    if (sourceNode.id() === '__start_indicator__') {
      const tPos = targetNode.position();
      const isSplitStart = targetNode.data('kind') === 'start_split';
      const offset = isSplitStart ? 52 : 26;
      const x1 = tPos.x - offset - 40;
      const y1 = tPos.y;
      const x2 = tPos.x - offset;
      const y2 = tPos.y;

      svg += `  <!-- Start Arrow -->
  <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#0284c7" stroke-width="3" marker-end="url(#arrow-start)" />
  <text x="${x1 + 10}" y="${y1 - 6}" font-family="'Fira Code', monospace" font-size="11" font-weight="700" fill="#0284c7">start</text>\n`;
      return;
    }

    const sPos = sourceNode.position();
    const tPos = targetNode.position();
    const isSelfLoop = sourceNode.id() === targetNode.id();
    const label = edge.data('label') || '';

    if (isSelfLoop) {
      // Loop path above the node
      const r = 26;
      const loopRadius = 24;
      const x = sPos.x;
      const y = sPos.y - r;
      const d = `M ${x - 12} ${y} A ${loopRadius} ${loopRadius} 0 1 1 ${x + 12} ${y}`;

      svg += `  <!-- Self Loop -->
  <path d="${d}" fill="none" stroke="${edgeColor}" stroke-width="2.5" marker-end="url(#arrow)" />
  <text x="${x}" y="${y - loopRadius - 6}" text-anchor="middle" font-family="'Fira Code', monospace" font-size="12" font-weight="600" fill="${textColor}">${label}</text>\n`;
    } else {
      // Directed edge with offset to hit boundary
      const dx = tPos.x - sPos.x;
      const dy = tPos.y - sPos.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist === 0) return;

      const normX = dx / dist;
      const normY = dy / dist;
      const offsetRadius = 26;

      const x1 = sPos.x + normX * offsetRadius;
      const y1 = sPos.y + normY * offsetRadius;
      const x2 = tPos.x - normX * (offsetRadius + 6);
      const y2 = tPos.y - normY * (offsetRadius + 6);

      // Check parallel edges for curved arc
      const parallelEdges = edge.parallelEdges();
      const hasMultiple = parallelEdges.length > 1;
      const edgeIndex = parallelEdges.toArray().indexOf(edge);
      const curveOffset = hasMultiple ? (edgeIndex === 0 ? 25 : -25) : 0;

      const midX = (x1 + x2) / 2 + (-normY) * curveOffset;
      const midY = (y1 + y2) / 2 + (normX) * curveOffset;

      const pathD = curveOffset === 0
        ? `M ${x1} ${y1} L ${x2} ${y2}`
        : `M ${x1} ${y1} Q ${midX} ${midY} ${x2} ${y2}`;

      svg += `  <!-- Transition Edge -->
  <path d="${pathD}" fill="none" stroke="${edgeColor}" stroke-width="2.5" marker-end="url(#arrow)" />
  <rect x="${midX - 16}" y="${midY - 10}" width="32" height="18" rx="4" fill="${bgColor}" opacity="0.9" />
  <text x="${midX}" y="${midY + 3}" text-anchor="middle" font-family="'Fira Code', monospace" font-size="12" font-weight="600" fill="${textColor}">${label}</text>\n`;
    }
  });

  // Draw nodes
  cy.nodes().forEach(node => {
    if (node.id() === '__start_indicator__') return;

    const pos = node.position();
    const isAccept = node.data('isAccept');
    const label = node.data('label') || node.id();
    const kind = node.data('kind') || 'normal';

    const nodeFill = options.isDark ? '#1e293b' : '#ffffff';

    if (kind === 'start_split') {
      // Split Start Node [ L# | R ]
      const w = 104;
      const h = 48;
      const leftText = node.data('splitLeft') || 'L#';
      const rightText = node.data('splitRight') || 'R';
      svg += `  <!-- Split Start Node [ ${leftText} | ${rightText} ] -->
  <rect x="${pos.x - w / 2}" y="${pos.y - h / 2}" width="${w}" height="${h}" rx="6" fill="${options.isDark ? '#1e293b' : '#f8fafc'}" stroke="${options.isDark ? '#64748b' : '#334155'}" stroke-width="2.5" />
  <line x1="${pos.x}" y1="${pos.y - h / 2}" x2="${pos.x}" y2="${pos.y + h / 2}" stroke="${options.isDark ? '#64748b' : '#334155'}" stroke-width="2" />
  <text x="${pos.x - w / 4}" y="${pos.y + 5}" text-anchor="middle" font-family="'Fira Code', monospace" font-size="14" font-weight="700" fill="${options.isDark ? '#f8fafc' : '#0f172a'}">${leftText}</text>
  <text x="${pos.x + w / 4}" y="${pos.y + 5}" text-anchor="middle" font-family="'Fira Code', monospace" font-size="14" font-weight="700" fill="${options.isDark ? '#f8fafc' : '#0f172a'}">${rightText}</text>\n`;
    } else if (kind === 'EYR') {
      // Terminal EYR (Accepting green box: E Ⓨ R)
      const w = 88;
      const h = 48;
      svg += `  <!-- Terminal EYR Node (Accepting) -->
  <rect x="${pos.x - w / 2}" y="${pos.y - h / 2}" width="${w}" height="${h}" rx="6" fill="#064e3b" stroke="#10b981" stroke-width="3" />
  <text x="${pos.x}" y="${pos.y + 5}" text-anchor="middle" font-family="'Fira Code', monospace" font-size="15" font-weight="700" fill="#ecfdf5">${label}</text>\n`;
    } else if (kind === 'ENR') {
      // Terminal ENR (Non-accepting dark red/brown box: E Ⓝ R / R# E Ⓝ R)
      const w = label.length > 8 ? 104 : 96;
      const h = 48;
      svg += `  <!-- Terminal ENR Node (Non-accepting) -->
  <rect x="${pos.x - w / 2}" y="${pos.y - h / 2}" width="${w}" height="${h}" rx="6" fill="#450a0a" stroke="#ef4444" stroke-width="3" />
  <text x="${pos.x}" y="${pos.y + 5}" text-anchor="middle" font-family="'Fira Code', monospace" font-size="${label.length > 8 ? 12 : 14}" font-weight="700" fill="#fee2e2">${label}</text>\n`;
    } else if (kind === 'L' || kind === 'R') {
      // Direction Nodes (L or R): clean rounded dark-gray boxes showing L or R
      const w = 52;
      const h = 46;
      svg += `  <!-- Direction Node ${node.id()} (${kind}) -->
  <rect x="${pos.x - w / 2}" y="${pos.y - h / 2}" width="${w}" height="${h}" rx="8" fill="#27272a" stroke="#71717a" stroke-width="2.5" />
  <text x="${pos.x}" y="${pos.y + 6}" text-anchor="middle" font-family="'Fira Code', monospace" font-size="18" font-weight="700" fill="#ffffff">${kind}</text>\n`;
    } else {
      // Standard circle state node
      const r = 26;
      svg += `  <!-- State Node ${node.id()} -->
  <circle cx="${pos.x}" cy="${pos.y}" r="${r}" fill="${nodeFill}" stroke="${strokeColor}" stroke-width="2.5" />\n`;

      if (isAccept) {
        // Inner circle for accept state
        svg += `  <circle cx="${pos.x}" cy="${pos.y}" r="${r - 5}" fill="none" stroke="${strokeColor}" stroke-width="2" />\n`;
      }

      svg += `  <text x="${pos.x}" y="${pos.y + 4}" text-anchor="middle" font-family="'Fira Code', monospace" font-size="13" font-weight="600" fill="${textColor}">${label}</text>\n`;
    }
  });

  svg += `</svg>`;
  return svg;
}
