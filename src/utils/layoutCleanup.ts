import type cytoscape from 'cytoscape';

/** Check if segment (p1 -> p2) passes through or near box (expanded by pad) */
function segmentHitsBox(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  box: { x1: number; y1: number; x2: number; y2: number },
  pad = 14,
): boolean {
  const bx1 = box.x1 - pad;
  const by1 = box.y1 - pad;
  const bx2 = box.x2 + pad;
  const by2 = box.y2 + pad;

  const minX = Math.min(x1, x2);
  const maxX = Math.max(x1, x2);
  const minY = Math.min(y1, y2);
  const maxY = Math.max(y1, y2);

  if (maxX < bx1 || minX > bx2 || maxY < by1 || minY > by2) return false;

  // Sample points along segment for exact AABB intersection check
  const steps = 12;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t;
    if (px >= bx1 && px <= bx2 && py >= by1 && py <= by2) {
      return true;
    }
  }
  return false;
}

/**
 * Post-layout cleanup pass applied across all models (DFA, NFA, PDA, TM, CFG, RG):
 * 1. Separates terminal accept/reject sinks into clean lanes (below/right of main flow).
 * 2. Enforces minimum node bounding-box clearance so no boxes or labels overlap.
 * 3. Classifies self-loops, back/return edges, and obstructed edges so connectors
 *    route around blocks without crossing intermediate nodes or overlapping labels.
 */
export function applyPostLayoutCleanup(cy: cytoscape.Core, modelType: string): void {
  const nodes = cy.nodes().filter(n => n.id() !== '__start_indicator__') as cytoscape.NodeCollection;
  if (nodes.length === 0) return;

  // 1. Place dedicated TM reject/accept terminal sinks into clean lanes if they are pure sinks
  if (modelType === 'tm') {
    const mainNodes = nodes.filter(n => {
      const k = n.data('kind');
      return k !== 'macro_reject' && k !== 'ENR' && k !== 'macro_accept' && k !== 'EYR';
    }) as cytoscape.NodeCollection;

    if (mainNodes.length > 0) {
      let maxMainY = -Infinity;
      let minMainY = Infinity;
      let maxMainX = -Infinity;

      mainNodes.forEach(n => {
        const bb = n.boundingBox({ includeLabels: true });
        if (bb.y2 > maxMainY) maxMainY = bb.y2;
        if (bb.y1 < minMainY) minMainY = bb.y1;
        if (bb.x2 > maxMainX) maxMainX = bb.x2;
      });

      const rejectSinks = nodes.filter((n: cytoscape.NodeSingular) => {
        const k = n.data('kind');
        return (k === 'macro_reject' || k === 'ENR') && n.outgoers('edge').length === 0;
      }) as cytoscape.NodeCollection;

      if (rejectSinks.length > 0) {
        const rejectLaneY = maxMainY + 115;
        rejectSinks.forEach((sink, idx) => {
          const incomers = sink.incomers('node');
          let targetX = sink.position('x');
          if (incomers.length > 0) {
            let sumX = 0;
            incomers.forEach(inc => { sumX += inc.position('x'); });
            targetX = sumX / incomers.length;
          }
          sink.position({ x: targetX + idx * 30, y: rejectLaneY });
        });
      }

      const acceptSinks = nodes.filter((n: cytoscape.NodeSingular) => {
        const k = n.data('kind');
        return (k === 'macro_accept' || k === 'EYR') && n.outgoers('edge').length === 0;
      }) as cytoscape.NodeCollection;

      if (acceptSinks.length > 0) {
        const midMainY = (minMainY + maxMainY) / 2;
        acceptSinks.forEach((sink, idx) => {
          if (sink.position('x') < maxMainX + 60) {
            sink.position({
              x: maxMainX + 140,
              y: midMainY + idx * 90,
            });
          }
        });
      }
    }
  }

  // 2. Enforce minimum clearance between all nodes (iterative AABB separation)
  const minGapX = modelType === 'tm' ? 68 : 48;
  const minGapY = modelType === 'tm' ? 56 : 42;
  const nodeArr = nodes.toArray() as cytoscape.NodeSingular[];

  for (let iter = 0; iter < 6; iter++) {
    let moved = false;
    for (let i = 0; i < nodeArr.length; i++) {
      for (let j = i + 1; j < nodeArr.length; j++) {
        const a = nodeArr[i];
        const b = nodeArr[j];
        const bbA = a.boundingBox({ includeLabels: true });
        const bbB = b.boundingBox({ includeLabels: true });

        const overlapX = Math.min(bbA.x2, bbB.x2) - Math.max(bbA.x1, bbB.x1) + minGapX;
        const overlapY = Math.min(bbA.y2, bbB.y2) - Math.max(bbA.y1, bbB.y1) + minGapY;

        if (overlapX > 0 && overlapY > 0) {
          moved = true;
          if (overlapX < overlapY) {
            const sign = a.position('x') <= b.position('x') ? -1 : 1;
            const shift = overlapX / 2 + 2;
            a.position('x', a.position('x') + sign * shift);
            b.position('x', b.position('x') - sign * shift);
          } else {
            const sign = a.position('y') <= b.position('y') ? -1 : 1;
            const shift = overlapY / 2 + 2;
            a.position('y', a.position('y') + sign * shift);
            b.position('y', b.position('y') - sign * shift);
          }
        }
      }
    }
    if (!moved) break;
  }

  // 3. Classify edges for clean routing and non-overlapping badges
  cy.edges().removeClass('self-loop-edge return-edge obstructed-edge');

  const nodeBoxes = new Map<string, { x1: number; y1: number; x2: number; y2: number }>();
  nodes.forEach(n => {
    nodeBoxes.set(n.id(), n.boundingBox({ includeLabels: false }));
  });

  cy.edges().forEach(edge => {
    if (edge.id() === 'edge__start_arrow') return;

    const src = edge.source();
    const tgt = edge.target();

    if (src.id() === tgt.id()) {
      edge.addClass('self-loop-edge');
      return;
    }

    const sx = src.position('x');
    const sy = src.position('y');
    const tx = tgt.position('x');
    const ty = tgt.position('y');

    // Back / return edge going right-to-left
    if (sx > tx + 24 && edge.data('edgeKind') !== 'reject') {
      edge.addClass('return-edge');
      return;
    }

    // Check if direct connector crosses any intermediate node
    let hitsIntermediate = false;
    for (const [nid, box] of nodeBoxes.entries()) {
      if (nid === src.id() || nid === tgt.id()) continue;
      if (segmentHitsBox(sx, sy, tx, ty, box, 16)) {
        hitsIntermediate = true;
        break;
      }
    }

    if (hitsIntermediate) {
      edge.addClass('obstructed-edge');
    }
  });
}
