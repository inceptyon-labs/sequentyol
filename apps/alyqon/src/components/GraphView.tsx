/**
 * GraphView - Interactive force-directed graph visualization
 */

import { useEffect, useRef, useMemo, useState } from 'react';
import ForceGraph from 'force-graph';
import type { NodeObject, LinkObject } from 'force-graph';
import { forceLink } from 'd3-force';
import { useStore } from '../state/store';
import type { ANode } from '../core/graph';
import { isColossallyAbundant } from '../core/aliquot';

// Theme color palettes
const THEME_COLORS = {
  light: {
    bg: '#F9FAFB',
    text: '#334155',
    primary: '#4F46E5',
    accent: '#0EA5E9',
    edge: '#CBD5E1',
    perfect: '#F59E0B',
    aspiring: '#FBBF24',
    cycle: '#D946EF',
    amicable: '#EC4899',
    sociable: '#8B5CF6',
    colossallyAbundant: '#10b981',
  },
  natural: {
    bg: '#FAFAF5',
    text: '#374151',
    primary: '#65A30D',
    accent: '#F97316',
    edge: '#A8A29E',
    perfect: '#EAB308',
    aspiring: '#FBBF24',
    cycle: '#EA580C',
    amicable: '#DC2626',
    sociable: '#7C3AED',
    colossallyAbundant: '#059669',
  },
  dark: {
    bg: '#0F172A',
    text: '#E2E8F0',
    primary: '#38BDF8',
    accent: '#F472B6',
    edge: '#475569',
    perfect: '#FBBF24',
    aspiring: '#FDE047',
    cycle: '#F472B6',
    amicable: '#F472B6',
    sociable: '#A78BFA',
    colossallyAbundant: '#34d399',
  },
};

const NODE_BASE_RADIUS = 8;
const NODE_MIN_RADIUS = 6;
const NODE_MAX_RADIUS = 26;
const NODE_RADIUS_GROWTH = 3;
const NODE_HIT_PADDING = 6;
const TOOLTIP_WIDTH = 220;
const TOOLTIP_HEIGHT = 140;
const TOOLTIP_OFFSET = 12;

interface GraphNode extends NodeObject {
  id: number;
  data: ANode;
  color: string;
}

interface GraphLink extends LinkObject {
  source: number;
  target: number;
}

interface HoverInfo {
  node: GraphNode;
  position: { x: number; y: number };
  label: string;
}

interface MousePosition {
  x: number;
  y: number;
}

interface BranchHighlight {
  nodes: Set<number>;
  links: Set<string>;
}

function buildNodeLabel(node: GraphNode): string {
  const nodeData = node.data;
  const value = nodeData?.value ?? node.id;
  const s = nodeData?.s;
  const classification = nodeData?.class;
  const flags = nodeData?.flags;

  let label = `Value: ${value.toLocaleString()}\n`;
  if (typeof s === 'number') {
    label += `s(n): ${s.toLocaleString()}\n`;
  }
  if (classification) {
    label += `Class: ${classification}\n`;
  }
  // Check for colossally abundant (both flag and runtime)
  if ((flags && flags.colossallyAbundant) || isColossallyAbundant(value)) {
    label += '💎 Colossally Abundant\n';
  }
  if (flags) {
    if (flags.perfect) label += '✨ Perfect Number\n';
    if (flags.aspiring) label += '⭐ Aspiring Number\n';
    if (flags.amicable) label += '💕 Amicable Number\n';
    else if (flags.sociable) label += '🔗 Sociable Number\n';
    else if (flags.inCycle) label += '🔄 In Cycle\n';
    if (flags.terminal) label += '⚡ Terminal\n';
  }
  return label.trim();
}

type RGBColor = { r: number; g: number; b: number };

function hexToRgb(hex: string): RGBColor | null {
  const normalized = hex.replace('#', '');
  if (normalized.length !== 6 && normalized.length !== 3) return null;
  const expanded = normalized.length === 3
    ? normalized.split('').map((c) => c + c).join('')
    : normalized;
  const num = parseInt(expanded, 16);
  if (Number.isNaN(num)) return null;
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function relativeLuminance({ r, g, b }: RGBColor): number {
  const toLinear = (channel: number) => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
  };
  const sr = toLinear(r);
  const sg = toLinear(g);
  const sb = toLinear(b);
  return 0.2126 * sr + 0.7152 * sg + 0.0722 * sb;
}

function contrastRatio(l1: number, l2: number): number {
  const [bright, dark] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (bright + 0.05) / (dark + 0.05);
}

function getLabelColor(fillColor: string, colors: typeof THEME_COLORS.light): string {
  const nodeRgb = hexToRgb(fillColor);
  const textRgb = hexToRgb(colors.text);
  const bgRgb = hexToRgb(colors.bg);

  if (!nodeRgb || !textRgb || !bgRgb) {
    return colors.text;
  }

  const contrastWithText = contrastRatio(relativeLuminance(nodeRgb), relativeLuminance(textRgb));
  const contrastWithBg = contrastRatio(relativeLuminance(nodeRgb), relativeLuminance(bgRgb));

  return contrastWithText >= contrastWithBg ? colors.text : colors.bg;
}

function getNodeRadius(value: number): number {
  const safeValue = Math.max(1, Math.abs(value));
  const magnitude = Math.log10(safeValue);
  const radius = NODE_BASE_RADIUS + magnitude * NODE_RADIUS_GROWTH;
  return Math.max(NODE_MIN_RADIUS, Math.min(NODE_MAX_RADIUS, radius));
}


export function GraphView() {
  const { graph, graphVersion, theme, selectedNode, selectNode, setHighlightedSequence } = useStore();

  const containerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const graphInstance = useRef<any>(null);
  const prevNodeCountRef = useRef<number>(0);
  const hoverNodeRef = useRef<GraphNode | null>(null);
  const linkHoverRef = useRef(false);
  const [hoverInfo, setHoverInfo] = useState<HoverInfo | null>(null);
  const [highlightedBranch, setHighlightedBranch] = useState<BranchHighlight | null>(null);
  const [forceInit, setForceInit] = useState(0);
  const activeLinkKeyRef = useRef<string | null>(null);
  const mousePositionRef = useRef<MousePosition>({ x: 0, y: 0 });

  // Refs to hold current state for rendering functions (to avoid recreating them)
  const selectedNodeRef = useRef<ANode | null>(selectedNode);
  const colorsRef = useRef(THEME_COLORS[theme]);
  const highlightedBranchRef = useRef<BranchHighlight | null>(highlightedBranch);
  const connectedNodesRef = useRef<Set<number>>(new Set());
  const graphDataRef = useRef<{ nodes: GraphNode[]; links: GraphLink[] }>({ nodes: [], links: [] });
  const outgoingMapRef = useRef<Map<number, number[]>>(new Map());

  const colors = THEME_COLORS[theme];

  // Update refs when state changes
  selectedNodeRef.current = selectedNode;
  colorsRef.current = colors;
  highlightedBranchRef.current = highlightedBranch;

  // Get connected nodes for highlighting
  const getConnectedNodes = useMemo(() => {
    if (!selectedNode) return new Set<number>();

    const connected = new Set<number>([selectedNode.id]);
    const queue = [selectedNode.id];

    while (queue.length > 0) {
      const current = queue.shift()!;
      graph.edges.forEach(edge => {
        if (edge.source === current && !connected.has(edge.target)) {
          connected.add(edge.target);
          queue.push(edge.target);
        }
        if (edge.target === current && !connected.has(edge.source)) {
          connected.add(edge.source);
          queue.push(edge.source);
        }
      });
    }

    return connected;
  }, [selectedNode, graph.edges]);

  // Update connectedNodes ref
  connectedNodesRef.current = getConnectedNodes;

  const outgoingMap = useMemo(() => {
    const map = new Map<number, number[]>();
    graph.edges.forEach(edge => {
      if (!map.has(edge.source)) {
        map.set(edge.source, []);
      }
      map.get(edge.source)!.push(edge.target);
    });
    return map;
  }, [graph.edges]);

  const incomingMap = useMemo(() => {
    const map = new Map<number, number[]>();
    graph.edges.forEach(edge => {
      if (!map.has(edge.target)) {
        map.set(edge.target, []);
      }
      map.get(edge.target)!.push(edge.source);
    });
    return map;
  }, [graph.edges]);

  // Update refs
  outgoingMapRef.current = outgoingMap;
  const incomingMapRef = useRef<Map<number, number[]>>(new Map());
  incomingMapRef.current = incomingMap;

  // Function to compute branch from edge (reads from ref)
  const computeBranchFromEdge = (sourceId: number, targetId: number): BranchHighlight => {
    // Highlight the full chain: upstream from source (to heads) + clicked link + downstream from target (to terminals)
    const nodes = new Set<number>([sourceId, targetId]);
    const links = new Set<string>([`${sourceId}->${targetId}`]);

    // Traverse upstream from source to find all heads
    const upQueue = [sourceId];
    while (upQueue.length > 0) {
      const current = upQueue.shift()!;
      const incoming = incomingMapRef.current.get(current) ?? [];

      incoming.forEach(source => {
        const linkKey = `${source}->${current}`;
        if (!links.has(linkKey)) {
          links.add(linkKey);
          if (!nodes.has(source)) {
            nodes.add(source);
            upQueue.push(source);
          }
        }
      });
    }

    // Traverse downstream from target to find all terminals
    const downQueue = [targetId];
    while (downQueue.length > 0) {
      const current = downQueue.shift()!;
      const outgoing = outgoingMapRef.current.get(current) ?? [];

      outgoing.forEach(target => {
        const linkKey = `${current}->${target}`;
        if (!links.has(linkKey)) {
          links.add(linkKey);
          if (!nodes.has(target)) {
            nodes.add(target);
            downQueue.push(target);
          }
        }
      });
    }

    return { nodes, links };
  };

  // Extract linear sequence chain from a clicked edge (no side branches)
  const extractLinearChain = (sourceId: number, targetId: number): number[] => {
    const chain: number[] = [];
    const visited = new Set<number>();

    // Go upstream from source to find the head
    let head = sourceId;
    const upstreamPath = [sourceId];
    let current = sourceId;

    while (true) {
      const incoming = incomingMapRef.current.get(current) ?? [];
      if (incoming.length === 0) {
        head = current;
        break;
      }
      // Follow the first (and typically only) parent
      const parent = incoming[0];
      if (parent === undefined || visited.has(parent)) {
        head = current;
        break;
      }
      visited.add(current);
      upstreamPath.unshift(parent);
      current = parent;
    }

    // Build the chain starting from head
    visited.clear();
    current = head;

    while (current !== undefined && !visited.has(current)) {
      chain.push(current);
      visited.add(current);

      // Stop if we've gone past the targetId
      if (current === targetId) {
        // Continue to terminal or cycle
        const outgoing = outgoingMapRef.current.get(current) ?? [];
        if (outgoing.length === 0) break;
        current = outgoing[0]!;
        continue;
      }

      // Follow the outgoing edge
      const outgoing = outgoingMapRef.current.get(current) ?? [];
      if (outgoing.length === 0) break;

      // Prefer the path through targetId if we haven't reached it yet
      if (outgoing.includes(targetId)) {
        current = targetId;
      } else {
        current = outgoing[0]!;
      }
    }

    return chain;
  };

  // Convert graph data to force-graph format
  const graphData = useMemo(() => {
    const nodes: GraphNode[] = Array.from(graph.nodes.values()).map((node) => {
      let color = colors.primary;

      // Check both flag and runtime for colossally abundant (fallback for old localStorage data)
      if (node.flags?.colossallyAbundant || isColossallyAbundant(node.value)) {
        color = colors.colossallyAbundant;
      } else if (node.flags?.perfect) {
        color = colors.perfect;
      } else if (node.flags?.aspiring) {
        color = colors.aspiring;
      } else if (node.flags?.amicable) {
        color = colors.amicable;
      } else if (node.flags?.sociable) {
        color = colors.sociable;
      } else if (node.flags?.inCycle) {
        color = colors.cycle;
      } else if (node.class === 'abundant') {
        color = colors.accent;
      } else if (node.flags?.terminal) {
        color = colors.edge;
      }

      return {
        id: node.id,
        data: node,
        color,
      };
    });

    const links: GraphLink[] = graph.edges.map((edge) => ({
      source: edge.source,
      target: edge.target,
    }));

    return { nodes, links, _version: graphVersion };
  }, [graph, graphVersion, colors]);

  // Update graphData ref
  graphDataRef.current = graphData;

  // Initialize graph once and set up all rendering/event handlers
  useEffect(() => {
    if (!containerRef.current || graphInstance.current) {
      return;
    }

    const fg = new ForceGraph(containerRef.current)
      .backgroundColor(colorsRef.current.bg)
      .nodeId('id')
      .nodeRelSize(NODE_MIN_RADIUS)
      .nodeLabel(() => '')
      .linkCurvature((link: LinkObject) => {
        // Self-loops get curvature to draw as loops
        const sourceId = typeof link.source === 'object' ? (link.source as any).id : link.source;
        const targetId = typeof link.target === 'object' ? (link.target as any).id : link.target;
        return sourceId === targetId ? 0.5 : 0;
      })
      .linkColor((link: LinkObject) => {
        const graphLink = link as GraphLink;
        const sourceId = typeof graphLink.source === 'object' ? (graphLink.source as any).id : graphLink.source;
        const targetId = typeof graphLink.target === 'object' ? (graphLink.target as any).id : graphLink.target;
        const linkKey = `${sourceId}->${targetId}`;
        const inBranch = highlightedBranchRef.current?.links?.has(linkKey) ?? false;

        // Handle visibility based on selection and highlighting
        const selectedNode = selectedNodeRef.current;
        const connectedNodes = connectedNodesRef.current;
        const isConnected = !selectedNode || (connectedNodes.has(sourceId) && connectedNodes.has(targetId));
        const highlightActive = !!highlightedBranchRef.current;

        // Check for special edge types
        const graphData = graphDataRef.current;
        const sourceNode = graphData.nodes.find(n => n.id === sourceId);
        const targetNode = graphData.nodes.find(n => n.id === targetId);
        const isAmicableEdge = sourceNode?.data?.flags?.amicable && targetNode?.data?.flags?.amicable;
        const isSociableEdge = sourceNode?.data?.flags?.sociable && targetNode?.data?.flags?.sociable;

        let baseColor = colorsRef.current.edge;
        if (inBranch) {
          baseColor = colorsRef.current.accent;
        } else if (isAmicableEdge) {
          baseColor = colorsRef.current.amicable;
        } else if (isSociableEdge) {
          baseColor = colorsRef.current.sociable;
        }

        let opacity = isConnected ? 1.0 : 0.2;
        if (highlightActive) {
          opacity *= inBranch ? 1 : 0.25;
        }

        // Convert color to rgba with opacity
        const r = parseInt(baseColor.slice(1, 3), 16);
        const g = parseInt(baseColor.slice(3, 5), 16);
        const b = parseInt(baseColor.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${opacity})`;
      })
      .linkWidth((link: LinkObject) => {
        const graphLink = link as GraphLink;
        const sourceId = typeof graphLink.source === 'object' ? (graphLink.source as any).id : graphLink.source;
        const targetId = typeof graphLink.target === 'object' ? (graphLink.target as any).id : graphLink.target;
        const linkKey = `${sourceId}->${targetId}`;
        const inBranch = highlightedBranchRef.current?.links?.has(linkKey) ?? false;

        const selectedNode = selectedNodeRef.current;
        const connectedNodes = connectedNodesRef.current;
        const isConnected = !selectedNode || (connectedNodes.has(sourceId) && connectedNodes.has(targetId));

        // Check if this is an amicable or sociable edge
        const graphData = graphDataRef.current;
        const sourceNode = graphData.nodes.find(n => n.id === sourceId);
        const targetNode = graphData.nodes.find(n => n.id === targetId);
        const isAmicableEdge = sourceNode?.data?.flags?.amicable && targetNode?.data?.flags?.amicable;
        const isSociableEdge = sourceNode?.data?.flags?.sociable && targetNode?.data?.flags?.sociable;

        return (isAmicableEdge || isSociableEdge) ? 5 : (inBranch ? 4 : isConnected ? 2 : 1.5);
      })
      .d3Force('link', forceLink()
        .id((d: any) => d.id)
        .distance((link: any) => {
          const sourceId = typeof link.source === 'object' ? link.source.id : link.source;
          const targetId = typeof link.target === 'object' ? link.target.id : link.target;

          // Check if this is an amicable or sociable edge - give them more space
          const graphData = graphDataRef.current;
          const sourceNode = graphData.nodes.find(n => n.id === sourceId);
          const targetNode = graphData.nodes.find(n => n.id === targetId);
          const isAmicableEdge = sourceNode?.data?.flags?.amicable && targetNode?.data?.flags?.amicable;
          const isSociableEdge = sourceNode?.data?.flags?.sociable && targetNode?.data?.flags?.sociable;

          // Sociable numbers need even more space since they're in larger cycles
          if (isSociableEdge) return 300;
          if (isAmicableEdge) return 250;
          return 80; // Increased from 30 for better arrow visibility
        })
      )
      .linkDirectionalArrowLength((link: LinkObject) => {
        // Only use default arrows for self-loops, custom arrows for everything else
        const sourceId = typeof link.source === 'object' ? (link.source as any).id : link.source;
        const targetId = typeof link.target === 'object' ? (link.target as any).id : link.target;
        return sourceId === targetId ? 10 : 0;
      })
      .linkDirectionalArrowRelPos(1)
      .linkCanvasObjectMode(() => 'after')
      .linkCanvasObject((link: LinkObject, ctx: CanvasRenderingContext2D, _globalScale: number) => {
        const graphLink = link as GraphLink;
        const sourceId = typeof graphLink.source === 'object' ? (graphLink.source as any).id : graphLink.source;
        const targetId = typeof graphLink.target === 'object' ? (graphLink.target as any).id : graphLink.target;

        // Self-loops are handled by the library, skip custom rendering
        if (sourceId === targetId) return;

        // Draw custom arrows for regular edges
        const graphData = graphDataRef.current;
        const sourceNode = typeof link.source === 'object' ? link.source : graphData.nodes.find(n => n.id === link.source);
        const targetNode = typeof link.target === 'object' ? link.target : graphData.nodes.find(n => n.id === link.target);

        if (!sourceNode || !targetNode) return;

        const sx = sourceNode.x || 0;
        const sy = sourceNode.y || 0;
        const tx = targetNode.x || 0;
        const ty = targetNode.y || 0;
        const sourceGraphNode = sourceNode as GraphNode;
        const targetGraphNode = targetNode as GraphNode;
        const targetValue = targetGraphNode.data?.value ?? targetGraphNode.id;
        const targetRadius = getNodeRadius(targetValue);

        const linkKey = `${sourceId}->${targetId}`;
        const inBranch = highlightedBranchRef.current?.links?.has(linkKey) ?? false;
        const colors = colorsRef.current;
        const selectedNode = selectedNodeRef.current;
        const connectedNodes = connectedNodesRef.current;
        const isConnected = !selectedNode || (connectedNodes.has(sourceId) && connectedNodes.has(targetId));
        const highlightActive = !!highlightedBranchRef.current;

        let visibility = isConnected ? 1.0 : 0.2;
        if (highlightActive) {
          visibility *= inBranch ? 1 : 0.25;
        }

        // Check if this is part of an amicable pair or sociable cycle
        const isAmicableEdge = sourceGraphNode.data?.flags?.amicable && targetGraphNode.data?.flags?.amicable;
        const isSociableEdge = sourceGraphNode.data?.flags?.sociable && targetGraphNode.data?.flags?.sociable;

        // Draw arrow with gradient
        const angle = Math.atan2(ty - sy, tx - sx);
        const arrowX = tx - Math.cos(angle) * targetRadius;
        const arrowY = ty - Math.sin(angle) * targetRadius;
        // Arrow size stays constant regardless of zoom (larger base sizes)
        const baseArrowSize = (isAmicableEdge || isSociableEdge) ? 20 : (inBranch ? 16 : 14);
        const arrowSize = baseArrowSize;

        ctx.save();
        ctx.globalAlpha = visibility;

        // Add subtle glow to arrows when highlighted, amicable, or sociable
        if (inBranch) {
          ctx.shadowColor = colors.accent;
          ctx.shadowBlur = 15;
        } else if (isAmicableEdge) {
          ctx.shadowColor = colors.amicable;
          ctx.shadowBlur = 20;
        } else if (isSociableEdge) {
          ctx.shadowColor = colors.sociable;
          ctx.shadowBlur = 20;
        }

        ctx.beginPath();
        ctx.moveTo(arrowX, arrowY);
        ctx.lineTo(
          arrowX - arrowSize * Math.cos(angle - Math.PI / 6),
          arrowY - arrowSize * Math.sin(angle - Math.PI / 6)
        );
        ctx.lineTo(
          arrowX - arrowSize * Math.cos(angle + Math.PI / 6),
          arrowY - arrowSize * Math.sin(angle + Math.PI / 6)
        );
        ctx.closePath();
        // Use special color for amicable or sociable edges
        ctx.fillStyle = isAmicableEdge ? colors.amicable : (isSociableEdge ? colors.sociable : (inBranch ? colors.accent : colors.edge));
        ctx.fill();

        ctx.restore();
      })
      .d3AlphaDecay(0.02)
      .d3VelocityDecay(0.3)
      .cooldownTime(3000);

    // Set up event handlers once - they read from refs
    fg.onNodeClick((node: NodeObject | null) => {
      if (!node) {
        selectNode(null);
        setHighlightedBranch(null);
        setHighlightedSequence(null);
        activeLinkKeyRef.current = null;
        return;
      }
      const graphNode = node as GraphNode;
      selectNode(graphNode.data);
      setHighlightedBranch(null);
      setHighlightedSequence(null);
      activeLinkKeyRef.current = null;
    });

    fg.onNodeHover((node: NodeObject | null) => {
      const graphNode = node as GraphNode | null;
      const previous = hoverNodeRef.current;
      if (previous?.id !== graphNode?.id) {
        hoverNodeRef.current = graphNode;
      }

      if (!graphNode) {
        setHoverInfo(null);
      } else {
        // Use the tracked mouse position instead of calculating from graph coords
        setHoverInfo({
          node: graphNode,
          position: {
            x: mousePositionRef.current.x,
            y: mousePositionRef.current.y
          },
          label: buildNodeLabel(graphNode),
        });
      }

      linkHoverRef.current = false;
      if (containerRef.current) {
        containerRef.current.style.cursor = graphNode ? 'pointer' : 'default';
      }
    });

    fg.onLinkClick((link: LinkObject | null) => {
      if (!link) {
        setHighlightedBranch(null);
        setHighlightedSequence(null);
        activeLinkKeyRef.current = null;
        return;
      }
      const sourceId =
        typeof link.source === 'object'
          ? (link.source as GraphNode).id
          : (link.source as number);
      const targetId =
        typeof link.target === 'object'
          ? (link.target as GraphNode).id
          : (link.target as number);

      if (sourceId === undefined || targetId === undefined) {
        setHighlightedBranch(null);
        setHighlightedSequence(null);
        activeLinkKeyRef.current = null;
        return;
      }

      const key = `${sourceId}->${targetId}`;
      if (activeLinkKeyRef.current === key) {
        setHighlightedBranch(null);
        setHighlightedSequence(null);
        activeLinkKeyRef.current = null;
      } else {
        activeLinkKeyRef.current = key;
        const branch = computeBranchFromEdge(sourceId, targetId);
        setHighlightedBranch(branch);

        // Extract linear chain (no side branches)
        const chain = extractLinearChain(sourceId, targetId);
        setHighlightedSequence({
          chain,
          length: chain.length,
        });
      }
    });

    fg.onLinkHover((link: LinkObject | null) => {
      linkHoverRef.current = !!link;
      if (containerRef.current) {
        containerRef.current.style.cursor = (link || hoverNodeRef.current) ? 'pointer' : 'default';
      }
    });

    fg.onBackgroundClick(() => {
      selectNode(null);
      setHighlightedBranch(null);
      setHighlightedSequence(null);
      activeLinkKeyRef.current = null;
    });

    // Set up rendering functions ONCE - they read from refs
    fg
      .nodeCanvasObject((node: NodeObject, ctx: CanvasRenderingContext2D, _globalScale: number) => {
        const graphNode = node as GraphNode;
        const nodeValue = graphNode.data?.value ?? graphNode.id;
        const label = nodeValue.toString();
        const selectedNode = selectedNodeRef.current;
        const colors = colorsRef.current;
        const highlightedBranch = highlightedBranchRef.current;
        const connectedNodes = connectedNodesRef.current;
        const isConnected = !selectedNode || connectedNodes.has(graphNode.id);
        const isSelected = selectedNode && selectedNode.id === graphNode.id;
        const isBranchNode = highlightedBranch?.nodes?.has(graphNode.id) ?? false;
        const x = node.x || 0;
        const y = node.y || 0;
        const radius = getNodeRadius(nodeValue);
        // Font size scales with node radius but stays readable at all zoom levels
        const fontSize = Math.max(12, radius * 0.9);
        const labelColor = getLabelColor(graphNode.color, colors);
        const highlightActive = !!highlightedBranch;

        // Calculate visibility
        let visibility = 1.0;
        if (selectedNode && !isConnected) {
          visibility *= 0.2;
        }
        if (highlightActive) {
          visibility *= isBranchNode ? 1 : 0.25;
        }

        ctx.save();
        ctx.globalAlpha = visibility;

        // Add subtle outer glow
        ctx.shadowColor = graphNode.color;
        ctx.shadowBlur = (isSelected || isBranchNode) ? 25 : 12;

        // Draw radial gradient for node
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);

        // Parse the base color to create gradient
        const baseColor = graphNode.color;
        const r = parseInt(baseColor.slice(1, 3), 16);
        const g = parseInt(baseColor.slice(3, 5), 16);
        const b = parseInt(baseColor.slice(5, 7), 16);

        // Lighter center, darker edge for depth
        gradient.addColorStop(0, `rgba(${Math.min(255, r + 40)}, ${Math.min(255, g + 40)}, ${Math.min(255, b + 40)}, 1)`);
        gradient.addColorStop(0.7, baseColor);
        gradient.addColorStop(1, `rgba(${Math.max(0, r - 20)}, ${Math.max(0, g - 20)}, ${Math.max(0, b - 20)}, 1)`);

        // Draw node circle with gradient
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, 2 * Math.PI);
        ctx.fillStyle = gradient;
        ctx.fill();

        // Reset shadow for borders
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;

        // Draw border for selected node or connected nodes
        if (isSelected) {
          ctx.strokeStyle = colors.text;
          ctx.lineWidth = 4;
          ctx.stroke();
        } else if (selectedNode && isConnected) {
          ctx.strokeStyle = graphNode.color;
          ctx.lineWidth = 3;
          ctx.stroke();
        } else if (!selectedNode) {
          // Subtle border on all nodes when nothing is selected
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.3)`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Enhanced highlight ring for branch nodes
        if (isBranchNode) {
          ctx.shadowColor = colors.accent;
          ctx.shadowBlur = 28;
          ctx.beginPath();
          ctx.arc(x, y, radius + 5, 0, 2 * Math.PI);
          ctx.strokeStyle = colors.accent;
          ctx.lineWidth = 4;
          ctx.stroke();
        }

        ctx.restore();

        // Draw label
        ctx.font = `${fontSize}px monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = labelColor;
        ctx.globalAlpha = visibility;
        ctx.fillText(label, x, y);
        ctx.globalAlpha = 1.0;
      })
      .nodePointerAreaPaint((node: NodeObject, color: string, ctx: CanvasRenderingContext2D) => {
        const graphNode = node as GraphNode;
        const nodeValue = graphNode.data?.value ?? graphNode.id;
        const radius = getNodeRadius(nodeValue) + NODE_HIT_PADDING;
        const x = graphNode.x || 0;
        const y = graphNode.y || 0;

        ctx.beginPath();
        ctx.arc(x, y, radius, 0, 2 * Math.PI);
        ctx.fillStyle = color;
        ctx.fill();
      })
      .linkPointerAreaPaint((link: LinkObject, color: string, ctx: CanvasRenderingContext2D) => {
        const graphData = graphDataRef.current;
        const sourceNode = typeof link.source === 'object' ? link.source : graphData.nodes.find(n => n.id === link.source);
        const targetNode = typeof link.target === 'object' ? link.target : graphData.nodes.find(n => n.id === link.target);
        if (!sourceNode || !targetNode) return;
        const sx = sourceNode.x || 0;
        const sy = sourceNode.y || 0;
        const tx = targetNode.x || 0;
        const ty = targetNode.y || 0;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(tx, ty);
        ctx.strokeStyle = color;
        ctx.lineWidth = 15;
        ctx.stroke();
      });

    graphInstance.current = fg;

    // Set initial graph data
    fg.graphData(graphDataRef.current).backgroundColor(colorsRef.current.bg);

    // Resize observer
    const resizeObserver = new ResizeObserver(() => {
      if (containerRef.current && fg) {
        const { width, height } = containerRef.current.getBoundingClientRect();
        fg.width(width).height(height);
      }
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      resizeObserver.disconnect();
    };
  }, [forceInit]); // Re-run if forceInit changes

  // Update graph data and background color when they change
  useEffect(() => {
    // If graph instance doesn't exist yet but container is ready, trigger init
    if (!graphInstance.current && containerRef.current) {
      setForceInit(prev => prev + 1);
      return;
    }

    if (!graphInstance.current) {
      return;
    }

    const fg = graphInstance.current;
    fg.graphData(graphData).backgroundColor(colors.bg);

    // Auto-fit only when new nodes are added
    const currentNodeCount = graphData.nodes.length;
    if (currentNodeCount > prevNodeCountRef.current && currentNodeCount > 0) {
      setTimeout(() => {
        fg.zoomToFit(400, 50);
      }, 100);
    }
    prevNodeCountRef.current = currentNodeCount;
  }, [graphData, colors, graphVersion]);

  // Force canvas redraw when selection or highlighting changes
  useEffect(() => {
    if (!graphInstance.current) return;
    // Trigger a canvas redraw by calling a dummy setter
    graphInstance.current.nodeRelSize(NODE_MIN_RADIUS);
  }, [selectedNode, highlightedBranch]);

  if (graphData.nodes.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center theme-panel rounded-lg">
        <div className="text-center">
          <div className="text-6xl mb-4">📊</div>
          <h3 className="text-xl font-bold mb-2 theme-heading">No Graph Data</h3>
          <p className="theme-muted">
            Enter a number and click Compute to visualize the aliquot sequence
          </p>
        </div>
      </div>
    );
  }

  const tooltipStyle =
    hoverInfo && containerRef.current
      ? {
          left: Math.min(
            Math.max(0, hoverInfo.position.x + TOOLTIP_OFFSET),
            Math.max(0, containerRef.current.clientWidth - TOOLTIP_WIDTH)
          ),
          top: Math.min(
            Math.max(0, hoverInfo.position.y + TOOLTIP_OFFSET),
            Math.max(0, containerRef.current.clientHeight - TOOLTIP_HEIGHT)
          ),
        }
      : null;

  return (
    <div
      ref={containerRef}
      className="w-full h-full theme-graph-bg rounded-lg overflow-hidden"
      style={{ position: 'relative' }}
      onMouseMove={(e) => {
        if (containerRef.current) {
          const rect = containerRef.current.getBoundingClientRect();
          mousePositionRef.current = {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
          };
        }
      }}
    >
      {hoverInfo && tooltipStyle && (
        <div
          className="absolute z-10 pointer-events-none max-w-[220px]"
          style={{
            left: tooltipStyle.left,
            top: tooltipStyle.top,
          }}
        >
          <div className="rounded-lg bg-black bg-opacity-80 text-white text-xs leading-snug px-3 py-2 shadow-lg whitespace-pre-line">
            {hoverInfo.label}
          </div>
        </div>
      )}
    </div>
  );
}
