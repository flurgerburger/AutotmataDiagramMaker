import type cytoscape from 'cytoscape';

/**
 * Clean, drag-safe edge classification.
 * Uses native Cytoscape straight lines (which recompute border anchors live on drag),
 * small perpendicular bezier offset only when a reverse B -> A edge exists,
 * and a compact fixed top arc for self-loops.
 */
export function applyPostLayoutCleanup(cy: cytoscape.Core, _modelType?: string): void {
  const edges = cy.edges();
  edges.removeClass('self-loop-edge bidirectional-edge return-edge routed-edge reject-bus-edge segmented-edge');

  const pairSet = new Set<string>();
  edges.forEach(e => {
    if (e.id() === 'edge__start_arrow') return;
    pairSet.add(`${e.source().id()}->${e.target().id()}`);
  });

  edges.forEach(e => {
    if (e.id() === 'edge__start_arrow') return;
    e.removeData('segmentWeights');
    e.removeData('segmentDistances');
    e.removeData('srcAnchorY');
    e.removeData('tgtAnchorY');
    e.removeData('badgeMarginY');

    const sId = e.source().id();
    const tId = e.target().id();

    if (sId === tId) {
      e.addClass('self-loop-edge');
    } else if (pairSet.has(`${tId}->${sId}`)) {
      e.addClass('bidirectional-edge');
    }
  });
}
