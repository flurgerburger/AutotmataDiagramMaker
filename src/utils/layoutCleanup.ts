import type cytoscape from 'cytoscape';

interface Rect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface Point {
  x: number;
  y: number;
}

const LANE_PITCH = 9;
const MAX_BUS_DEPTH = 48;
const NODE_CLEARANCE_PAD = 10;

/** Check if segment (p1 -> p2) intersects rect inflated by pad */
function segmentIntersectsRect(p1: Point, p2: Point, rect: Rect, pad = NODE_CLEARANCE_PAD): boolean {
  const rx1 = rect.x1 - pad;
  const ry1 = rect.y1 - pad;
  const rx2 = rect.x2 + pad;
  const ry2 = rect.y2 + pad;

  const minX = Math.min(p1.x, p2.x);
  const maxX = Math.max(p1.x, p2.x);
  const minY = Math.min(p1.y, p2.y);
  const maxY = Math.max(p1.y, p2.y);

  if (maxX < rx1 || minX > rx2 || maxY < ry1 || minY > ry2) return false;

  const steps = 12;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const x = p1.x + (p2.x - p1.x) * t;
    const y = p1.y + (p2.y - p1.y) * t;
    if (x >= rx1 && x <= rx2 && y >= ry1 && y <= ry2) return true;
  }
  return false;
}

/** Check if any segment of polyline hits any intermediate node rect */
function pathHitsAnyNode(
  pts: Point[],
  srcId: string,
  tgtId: string,
  nodeRects: Map<string, Rect>,
): boolean {
  for (let i = 0; i < pts.length - 1; i++) {
    for (const [nid, rect] of nodeRects.entries()) {
      if (nid === srcId || nid === tgtId) continue;
      if (segmentIntersectsRect(pts[i], pts[i + 1], rect, NODE_CLEARANCE_PAD)) {
        return true;
      }
    }
  }
  return false;
}

/** Convert world-space intermediate waypoints into Cytoscape segment-weights & segment-distances */
function waypointsToCytoscapeSegments(
  srcPos: Point,
  tgtPos: Point,
  waypoints: Point[],
): { weights: number[]; distances: number[] } {
  const dx = tgtPos.x - srcPos.x;
  const dy = tgtPos.y - srcPos.y;
  const lenSq = dx * dx + dy * dy;
  const len = Math.sqrt(lenSq);

  if (len < 1 || waypoints.length === 0) {
    return { weights: [], distances: [] };
  }

  const weights: number[] = [];
  const distances: number[] = [];

  for (const pt of waypoints) {
    const vx = pt.x - srcPos.x;
    const vy = pt.y - srcPos.y;
    const w = (vx * dx + vy * dy) / lenSq;
    const d = (vx * (-dy) + vy * dx) / len;
    weights.push(Number(w.toFixed(4)));
    distances.push(Number(d.toFixed(2)));
  }

  return { weights, distances };
}

/** Classify TM node into logical sub-cluster for compact lane/cluster grouping */
function getClusterOrder(node: cytoscape.NodeSingular): number {
  const id = node.id().toLowerCase();
  const kind = String(node.data('kind') || '');
  if (kind === 'macro_accept' || kind === 'EYR') return 5;
  if (kind === 'macro_reject' || kind === 'ENR') return 6;
  if (node.data('isStart') || id.startsWith('n0') || id.includes('start') || id.includes('init')) return 0;
  if (id.includes('0') || id.includes('_a') || id.includes('x') || id.includes('skip0')) return 1;
  if (id.includes('1') || id.includes('_b') || id.includes('y') || id.includes('skip1')) return 2;
  if (id.includes('chk') || id.includes('cmp') || id.includes('clr') || id.includes('rst') || id.includes('out')) return 3;
  return 2;
}

/**
 * Compact Channel-Routed Orthogonal Layout & Verification Pass.
 * Targets ~65-85% readable zoom with clamped perimeter bus tracks and zero node-box overlaps.
 */
export function applyPostLayoutCleanup(cy: cytoscape.Core, modelType: string): void {
  const nodes = cy.nodes().filter(n => n.id() !== '__start_indicator__') as cytoscape.NodeCollection;
  if (nodes.length === 0) return;

  const isTM = modelType === 'tm';

  // ── 1. Compact Cluster & Sink-Rail Placement + Barycenter Sweeps ─────────
  if (isTM) {
    const mainNodes = nodes.filter((n: cytoscape.NodeSingular) => {
      const k = n.data('kind');
      return k !== 'macro_reject' && k !== 'ENR' && k !== 'macro_accept' && k !== 'EYR';
    }) as cytoscape.NodeCollection;

    const colThreshold = 55;
    const sortedByX = mainNodes.toArray().sort((a, b) => a.position('x') - b.position('x'));
    const columns: cytoscape.NodeSingular[][] = [];
    for (const n of sortedByX) {
      const nx = n.position('x');
      const lastCol = columns[columns.length - 1];
      if (!lastCol || Math.abs(nx - lastCol[0].position('x')) > colThreshold) {
        columns.push([n]);
      } else {
        lastCol.push(n);
      }
    }

    // Compact rank separation (56-72px gap between boxes)
    const baseX = columns[0]?.[0]?.position('x') ?? 0;
    const rankStep = 108;
    const rowStep = 66;
    columns.forEach((col, cIdx) => {
      const colX = baseX + cIdx * rankStep;
      col.forEach(n => n.position('x', colX));
    });

    for (let sweep = 0; sweep < 3; sweep++) {
      for (let cIdx = 1; cIdx < columns.length; cIdx++) {
        const col = columns[cIdx];
        col.sort((a, b) => {
          const ca = getClusterOrder(a);
          const cb = getClusterOrder(b);
          if (ca !== cb && sweep === 0) return ca - cb;
          const incA = a.incomers('node').filter(x => x.id() !== '__start_indicator__').toArray() as cytoscape.NodeSingular[];
          const incB = b.incomers('node').filter(x => x.id() !== '__start_indicator__').toArray() as cytoscape.NodeSingular[];
          const avgA = incA.length > 0 ? incA.reduce((s, x) => s + x.position('y'), 0) / incA.length : a.position('y');
          const avgB = incB.length > 0 ? incB.reduce((s, x) => s + x.position('y'), 0) / incB.length : b.position('y');
          return avgA - avgB;
        });

        const startY = -((col.length - 1) * rowStep) / 2;
        col.forEach((n, rIdx) => n.position('y', startY + rIdx * rowStep));
      }
    }

    let maxMainY = -Infinity;
    let minMainY = Infinity;
    let maxMainX = -Infinity;
    let minMainX = Infinity;
    mainNodes.forEach((n: cytoscape.NodeSingular) => {
      const bb = n.boundingBox({ includeLabels: true });
      if (bb.y2 > maxMainY) maxMainY = bb.y2;
      if (bb.y1 < minMainY) minMainY = bb.y1;
      if (bb.x2 > maxMainX) maxMainX = bb.x2;
      if (bb.x1 < minMainX) minMainX = bb.x1;
    });

    // Compact Bottom Reject Sink (just below main cluster, balanced aspect ratio)
    const rejectSinks = nodes.filter((n: cytoscape.NodeSingular) => {
      const k = n.data('kind');
      return (k === 'macro_reject' || k === 'ENR') && n.outgoers('edge').length === 0;
    }) as cytoscape.NodeCollection;

    if (rejectSinks.length > 0) {
      const rejectLaneY = maxMainY + 74;
      rejectSinks.forEach((sink: cytoscape.NodeSingular, idx: number) => {
        const incomers = sink.incomers('node');
        let targetX = (minMainX + maxMainX) / 2;
        if (incomers.length > 0) {
          let sumX = 0;
          incomers.forEach(inc => { sumX += inc.position('x'); });
          targetX = sumX / incomers.length;
        }
        sink.position({ x: targetX + idx * 110, y: rejectLaneY });
      });
    }

    // Compact Right Accept Sink (narrow 45-60px inter-cluster channel)
    const acceptSinks = nodes.filter((n: cytoscape.NodeSingular) => {
      const k = n.data('kind');
      return (k === 'macro_accept' || k === 'EYR') && n.outgoers('edge').length === 0;
    }) as cytoscape.NodeCollection;

    if (acceptSinks.length > 0) {
      const midMainY = (minMainY + maxMainY) / 2;
      acceptSinks.forEach((sink: cytoscape.NodeSingular, idx: number) => {
        sink.position({
          x: maxMainX + 95,
          y: midMainY + idx * 68,
        });
      });
    }
  }

  // ── 2. Compact Node Clearance (nodeSep 36-48px) ──────────────────────────
  const minGapX = isTM ? 44 : 38;
  const minGapY = isTM ? 38 : 34;
  const nodeArr = nodes.toArray() as cytoscape.NodeSingular[];

  for (let iter = 0; iter < 8; iter++) {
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
            const shift = overlapX / 2 + 1;
            a.position('x', a.position('x') + sign * shift);
            b.position('x', b.position('x') - sign * shift);
          } else {
            const sign = a.position('y') <= b.position('y') ? -1 : 1;
            const shift = overlapY / 2 + 1;
            a.position('y', a.position('y') + sign * shift);
            b.position('y', b.position('y') - sign * shift);
          }
        }
      }
    }
    if (!moved) break;
  }

  // Position start indicator tightly to the left of start node
  const startEdge = cy.getElementById('edge__start_arrow');
  if (startEdge.length > 0) {
    const startTarget = startEdge.target();
    const startInd = cy.getElementById('__start_indicator__');
    if (startInd.length > 0 && startTarget.length > 0) {
      const bb = startTarget.boundingBox({ includeLabels: false });
      startInd.position({ x: bb.x1 - 38, y: startTarget.position('y') });
    }
  }

  // ── 3. Build Node Rects & Clamped Perimeter Bounds ───────────────────────
  const nodeRects = new Map<string, Rect>();
  let globalMinX = Infinity;
  let globalMaxX = -Infinity;
  let globalMinY = Infinity;
  let globalMaxY = -Infinity;

  nodes.forEach((n: cytoscape.NodeSingular) => {
    const bb = n.boundingBox({ includeLabels: false });
    nodeRects.set(n.id(), { x1: bb.x1, y1: bb.y1, x2: bb.x2, y2: bb.y2 });
    if (bb.x1 < globalMinX) globalMinX = bb.x1;
    if (bb.x2 > globalMaxX) globalMaxX = bb.x2;
    if (bb.y1 < globalMinY) globalMinY = bb.y1;
    if (bb.y2 > globalMaxY) globalMaxY = bb.y2;
  });

  // ── 4. Anchor Spreading ──────────────────────────────────────────────────
  const outBySource = new Map<string, cytoscape.EdgeSingular[]>();
  const inByTarget = new Map<string, cytoscape.EdgeSingular[]>();

  cy.edges().forEach(edge => {
    if (edge.id() === 'edge__start_arrow') return;
    const sId = edge.source().id();
    const tId = edge.target().id();
    if (sId === tId) return;
    if (!outBySource.has(sId)) outBySource.set(sId, []);
    if (!inByTarget.has(tId)) inByTarget.set(tId, []);
    outBySource.get(sId)!.push(edge);
    inByTarget.get(tId)!.push(edge);
  });

  outBySource.forEach((edges, srcId) => {
    const rect = nodeRects.get(srcId);
    if (!rect || edges.length <= 1) return;
    const halfH = Math.max(8, (rect.y2 - rect.y1) * 0.32);
    edges.sort((a, b) => a.target().position('y') - b.target().position('y'));
    edges.forEach((e, idx) => {
      const offsetY = -halfH + (2 * halfH * idx) / (edges.length - 1);
      e.data('srcAnchorY', Number(offsetY.toFixed(1)));
    });
  });

  inByTarget.forEach((edges, tgtId) => {
    const rect = nodeRects.get(tgtId);
    if (!rect || edges.length <= 1) return;
    const halfH = Math.max(8, (rect.y2 - rect.y1) * 0.32);
    edges.sort((a, b) => a.source().position('y') - b.source().position('y'));
    edges.forEach((e, idx) => {
      const offsetY = -halfH + (2 * halfH * idx) / (edges.length - 1);
      e.data('tgtAnchorY', Number(offsetY.toFixed(1)));
    });
  });

  // ── 5. Compact Channel-Routed Orthogonal Pathing (Clamped Bus Depth) ─────
  cy.edges().removeClass('self-loop-edge return-edge routed-edge reject-bus-edge segmented-edge');

  let topTrackIdx = 0;
  let bottomTrackIdx = 0;
  let rejectBusIdx = 0;
  const channelTrackCount = new Map<number, number>();
  const badgeBoxes: Rect[] = [];

  const clampedTopY = (idx: number) => globalMinY - Math.min(MAX_BUS_DEPTH, 20 + (idx % 4) * LANE_PITCH);
  const clampedBottomY = (idx: number) => globalMaxY + Math.min(MAX_BUS_DEPTH, 20 + (idx % 4) * LANE_PITCH);

  cy.edges().forEach(edge => {
    if (edge.id() === 'edge__start_arrow') return;

    const src = edge.source();
    const tgt = edge.target();
    if (src.id() === tgt.id()) {
      edge.addClass('self-loop-edge');
      return;
    }

    const srcPos = { x: src.position('x'), y: src.position('y') + (Number(edge.data('srcAnchorY')) || 0) };
    const tgtPos = { x: tgt.position('x'), y: tgt.position('y') + (Number(edge.data('tgtAnchorY')) || 0) };
    const edgeKind = edge.data('edgeKind') || 'normal';
    const isReject = edgeKind === 'reject' || tgt.data('kind') === 'macro_reject' || tgt.data('kind') === 'ENR';
    const isBackward = srcPos.x > tgtPos.x + 18 || edgeKind === 'loop';

    let waypoints: Point[] = [];

    if (isReject) {
      // Local compact reject bus right above the reject sink (no canvas-wide perimeter detour)
      const sinkRect = nodeRects.get(tgt.id());
      const busY = (sinkRect ? sinkRect.y1 - 22 : globalMaxY - 24) - (rejectBusIdx % 3) * LANE_PITCH;
      rejectBusIdx++;
      waypoints = [
        { x: srcPos.x, y: busY },
        { x: tgtPos.x, y: busY },
      ];

      // If vertical drop hits an intermediate node, step sideways into nearest local inter-column channel
      if (pathHitsAnyNode([srcPos, ...waypoints, tgtPos], src.id(), tgt.id(), nodeRects)) {
        const srcRect = nodeRects.get(src.id());
        const localChanX = srcPos.x <= tgtPos.x
          ? (srcRect ? srcRect.x2 + 16 : srcPos.x + 28)
          : (srcRect ? srcRect.x1 - 16 : srcPos.x - 28);
        waypoints = [
          { x: localChanX, y: srcPos.y },
          { x: localChanX, y: busY },
          { x: tgtPos.x, y: busY },
        ];
      }
      edge.addClass('reject-bus-edge');
    } else if (isBackward) {
      // Shared compact top trunk rail (clamped <= 48px above cluster)
      const trackY = clampedTopY(topTrackIdx++);
      const exitX = srcPos.x + 18;
      const enterX = tgtPos.x - 18;
      waypoints = [
        { x: exitX, y: srcPos.y },
        { x: exitX, y: trackY },
        { x: enterX, y: trackY },
        { x: enterX, y: tgtPos.y },
      ];
      edge.addClass('return-edge');
    } else {
      const rawMidX = Math.round(((srcPos.x + tgtPos.x) / 2) / 16) * 16;
      const trackNum = channelTrackCount.get(rawMidX) || 0;
      channelTrackCount.set(rawMidX, trackNum + 1);
      const trackOffset = (trackNum % 2 === 0 ? 1 : -1) * Math.min(2, Math.ceil(trackNum / 2)) * LANE_PITCH;
      const chanX = (srcPos.x + tgtPos.x) / 2 + trackOffset;

      if (Math.abs(srcPos.y - tgtPos.y) < 4) {
        waypoints = [];
      } else {
        waypoints = [
          { x: chanX, y: srcPos.y },
          { x: chanX, y: tgtPos.y },
        ];
      }

      if (pathHitsAnyNode([srcPos, ...waypoints, tgtPos], src.id(), tgt.id(), nodeRects)) {
        const useTop = srcPos.y <= (globalMinY + globalMaxY) / 2;
        const perimY = useTop ? clampedTopY(topTrackIdx++) : clampedBottomY(bottomTrackIdx++);
        const stubOutX = (nodeRects.get(src.id())?.x2 ?? srcPos.x) + 16;
        const stubInX = (nodeRects.get(tgt.id())?.x1 ?? tgtPos.x) - 16;
        waypoints = [
          { x: stubOutX, y: srcPos.y },
          { x: stubOutX, y: perimY },
          { x: stubInX, y: perimY },
          { x: stubInX, y: tgtPos.y },
        ];
      }
      edge.addClass('routed-edge');
    }

    if (waypoints.length > 0) {
      const { weights, distances } = waypointsToCytoscapeSegments(srcPos, tgtPos, waypoints);
      edge.data('segmentWeights', weights);
      edge.data('segmentDistances', distances);
      edge.addClass('segmented-edge');
    } else {
      edge.removeClass('segmented-edge');
    }

    // ── 6. Transition Badge Overlap Avoidance ───────────────────────────────
    const label = String(edge.data('label') || '');
    let marginY = -9;
    if (label) {
      const allPts = [srcPos, ...waypoints, tgtPos];
      let bestMid: Point = { x: (srcPos.x + tgtPos.x) / 2, y: (srcPos.y + tgtPos.y) / 2 };
      let bestScore = -1;
      for (let i = 0; i < allPts.length - 1; i++) {
        const a = allPts[i];
        const b = allPts[i + 1];
        const segLen = Math.hypot(b.x - a.x, b.y - a.y);
        const isHoriz = Math.abs(b.y - a.y) < 3;
        const score = segLen * (isHoriz ? 1.5 : 1);
        if (score > bestScore) {
          bestScore = score;
          bestMid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        }
      }

      const halfW = Math.max(14, label.length * 3.8 + 6);
      const halfH = 10;
      for (let attempt = 0; attempt < 4; attempt++) {
        const candRect: Rect = {
          x1: bestMid.x - halfW,
          y1: bestMid.y + marginY - halfH,
          x2: bestMid.x + halfW,
          y2: bestMid.y + marginY + halfH,
        };
        const collides = badgeBoxes.some(
          b => !(candRect.x2 < b.x1 || candRect.x1 > b.x2 || candRect.y2 < b.y1 || candRect.y1 > b.y2),
        );
        if (!collides) {
          badgeBoxes.push(candRect);
          break;
        }
        marginY = attempt % 2 === 0 ? Math.abs(marginY) + 11 : -(Math.abs(marginY) + 12);
      }
    }
    edge.data('badgeMarginY', marginY);
  });
}
