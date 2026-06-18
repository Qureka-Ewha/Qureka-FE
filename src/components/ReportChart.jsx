import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';

const FONT_STACK = "'Pretendard', 'Inter', system-ui, -apple-system, sans-serif";

/** 부모 노드 오른쪽 ~ 자식 노드 왼쪽 사이 최소 가로 여백 (연결선 통로) */
const H_GAP = 100;
const V_GAP = 80;
const FIT_PAD = 36;
const ZOOM_MIN = 0.15;
const ZOOM_MAX = 1.4;
const ZOOM_STEP = 0.1;

const palette = {
  lecture: { fill: '#F1F8F4', stroke: '#81C784', text: '#2E7D32' },
  chat: { fill: '#F0F7FF', stroke: '#64B5F6', text: '#1565C0' },
  combined: { fill: '#FFF8F0', stroke: '#FFB74D', text: '#E65100' },
};

const normalizeType = (type) => {
  if (type === 'both') return 'combined';
  if (type === 'chat' || type === 'combined' || type === 'lecture') return type;
  return 'lecture';
};

const NODE_PAD = 14;
const FONT_SIZE = 15;
const ROOT_FONT_SIZE = 16;
const LINE_HEIGHT = 1.45;
const MIN_NODE_W = 220;
const MIN_NODE_H = 56;
const MAX_NODE_W = 360;
const CHARS_PER_LINE = 26;

/** 라벨 길이·폰트 크기에 맞는 노드 박스 크기 */
const measureNode = (label, isRoot = false) => {
  const text = label || '';
  const fontSize = isRoot ? ROOT_FONT_SIZE : FONT_SIZE;
  const lineCount = Math.min(4, Math.max(1, Math.ceil(text.length / CHARS_PER_LINE)));
  const linePx = fontSize * LINE_HEIGHT;
  const w = Math.min(
    MAX_NODE_W,
    Math.max(MIN_NODE_W, Math.ceil(text.length * (fontSize * 0.62)) + NODE_PAD * 2),
  );
  const h = Math.max(MIN_NODE_H, NODE_PAD * 2 + Math.ceil(lineCount * linePx));
  return { w, h };
};

const nodeLabelStyle = (color, fontSize) => ({
  width: '100%',
  height: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: `${NODE_PAD}px`,
  boxSizing: 'border-box',
  fontFamily: FONT_STACK,
  fontSize: `${fontSize}px`,
  fontWeight: 500,
  color,
  textAlign: 'center',
  lineHeight: LINE_HEIGHT,
  wordBreak: 'break-word',
  overflowWrap: 'break-word',
  overflow: 'hidden',
  margin: 0,
});

function layoutCanonicalTree(root) {
  if (!root) return { nodes: [], edges: [], width: 0, height: 0 };

  const nodes = [];
  const edges = [];
  let leafCursor = 0;

  const walk = (node, depth, parentLayout) => {
    const children = Array.isArray(node.children) ? node.children : [];
    const { w, h } = measureNode(node.label, depth === 0);
    const x = parentLayout
      ? parentLayout.x + parentLayout.w + H_GAP
      : FIT_PAD;

    const layoutNode = {
      id: node.id || `n-${nodes.length}`,
      label: node.label || '',
      type: normalizeType(node.type),
      depth,
      w,
      h,
      x,
      y: 0,
      children: [],
    };

    if (children.length === 0) {
      layoutNode.y = leafCursor;
      leafCursor += h + V_GAP;
    } else {
      layoutNode.children = children.map((ch) => walk(ch, depth + 1, layoutNode));
      const tops = layoutNode.children.map((c) => c.y);
      const bottoms = layoutNode.children.map((c) => c.y + c.h);
      layoutNode.y = (Math.min(...tops) + Math.max(...bottoms)) / 2 - h / 2;
    }

    nodes.push(layoutNode);
    if (parentLayout) edges.push({ parent: parentLayout, child: layoutNode });
    return layoutNode;
  };

  walk(root, 0, null);

  const width = Math.max(...nodes.map((n) => n.x + n.w), 0) + FIT_PAD * 2;
  const height = Math.max(leafCursor, ...nodes.map((n) => n.y + n.h)) + FIT_PAD;

  return { nodes, edges, width, height };
}

/** LR 직교 커넥터 — 부모 Right Anchor → 자식 Left Anchor (노드 박스 밖) */
const orthogonalEdge = (parent, child) => {
  const x1 = parent.x + parent.w;
  const y1 = parent.y + parent.h / 2;
  const x2 = child.x;
  const y2 = child.y + child.h / 2;
  const corridor = Math.max(H_GAP, x2 - x1);
  const midX = x1 + corridor / 2;
  return `M${x1},${y1} H${midX} V${y2} H${x2}`;
};

const NodeBox = ({ node, isRoot }) => {
  const colors = palette[node.type] || palette.lecture;
  const label = node.label || '';

  if (isRoot) {
    return (
      <g transform={`translate(${node.x},${node.y})`}>
        <rect
          width={node.w}
          height={node.h}
          rx="10"
          fill="#66BB6A"
          stroke="#43A047"
          strokeWidth={1}
          style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.08))' }}
        />
        <foreignObject x={0} y={0} width={node.w} height={node.h}>
          <div xmlns="http://www.w3.org/1999/xhtml" style={nodeLabelStyle('#fff', ROOT_FONT_SIZE)}>
            {label}
          </div>
        </foreignObject>
      </g>
    );
  }

  return (
    <g transform={`translate(${node.x},${node.y})`}>
      <rect
        width={node.w}
        height={node.h}
        rx="10"
        fill={colors.fill}
        stroke={colors.stroke}
        strokeWidth={1}
        style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.05))' }}
      />
      <foreignObject x={0} y={0} width={node.w} height={node.h}>
        <div xmlns="http://www.w3.org/1999/xhtml" style={nodeLabelStyle(colors.text, FONT_SIZE)}>
          {label}
        </div>
      </foreignObject>
    </g>
  );
};

const Legend = () => (
  <div
    style={{
      position: 'absolute',
      bottom: 12,
      left: 12,
      zIndex: 10,
      display: 'flex',
      gap: 14,
      padding: '8px 14px',
      fontFamily: FONT_STACK,
      fontSize: 12,
      fontWeight: 400,
      color: '#5f6368',
      background: 'rgba(255,255,255,0.96)',
      borderRadius: 10,
      border: '1px solid #eceff1',
    }}
  >
    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <span style={{ width: 12, height: 12, borderRadius: 3, background: palette.lecture.fill, border: `1px solid ${palette.lecture.stroke}` }} />
      강의
    </span>
    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <span style={{ width: 12, height: 12, borderRadius: 3, background: palette.chat.fill, border: `1px solid ${palette.chat.stroke}` }} />
      대화
    </span>
    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <span style={{ width: 12, height: 12, borderRadius: 3, background: palette.combined.fill, border: `1px solid ${palette.combined.stroke}` }} />
      공통
    </span>
  </div>
);

const isCanonicalTree = (data) =>
  data && typeof data === 'object' && typeof data.id === 'string' && typeof data.label === 'string';

const resolveNodeType = (label, nodeSources = {}) => {
  const mapped = nodeSources?.[label];
  if (mapped === 'chat' || mapped === 'lecture' || mapped === 'combined' || mapped === 'both') {
    return mapped === 'both' ? 'combined' : mapped;
  }
  return 'combined';
};

const makeCanonicalNode = (id, label, nodeSources, typeOverride) => ({
  id: String(id),
  label: String(label),
  type: typeOverride || resolveNodeType(String(label), nodeSources),
});

/** 백엔드 nested dict tree → { id, label, children } */
const nestedDictToCanonical = (tree, nodeSources = {}) => {
  if (!tree || typeof tree !== 'object' || Array.isArray(tree)) return null;

  const buildBranch = (key, value) => {
    const node = makeCanonicalNode(key, key, nodeSources);
    if (Array.isArray(value)) {
      node.children = value
        .filter(Boolean)
        .map((child) => (
          typeof child === 'string'
            ? makeCanonicalNode(child, child, nodeSources, 'lecture')
            : null
        ))
        .filter(Boolean);
      return node;
    }
    if (value && typeof value === 'object') {
      node.children = Object.entries(value)
        .map(([childKey, childVal]) => buildBranch(childKey, childVal))
        .filter(Boolean);
    }
    return node;
  };

  const entries = Object.entries(tree);
  if (entries.length === 0) return null;
  if (entries.length === 1) return buildBranch(entries[0][0], entries[0][1]);

  return {
    id: 'report-root',
    label: '학습 개념',
    type: 'combined',
    children: entries.map(([key, value]) => buildBranch(key, value)),
  };
};

/** 백엔드 mindmap { root, nodes, edges } → canonical tree */
const mindmapToCanonical = (mindmap, nodeSources = {}) => {
  if (!mindmap || typeof mindmap !== 'object') return null;
  const nodes = Array.isArray(mindmap.nodes) ? mindmap.nodes : [];
  if (nodes.length === 0) return null;

  const nodeMap = new Map(
    nodes
      .filter((n) => n && (n.id || n.label))
      .map((n) => [String(n.id || n.label), n]),
  );
  const childrenMap = new Map();
  (mindmap.edges || []).forEach((edge) => {
    if (!edge?.from || !edge?.to) return;
    const from = String(edge.from);
    const to = String(edge.to);
    if (!childrenMap.has(from)) childrenMap.set(from, []);
    childrenMap.get(from).push(to);
  });

  const buildFromId = (id, visited = new Set()) => {
    if (visited.has(id)) return null;
    visited.add(id);
    const raw = nodeMap.get(id);
    const label = raw?.label || id;
    const node = makeCanonicalNode(id, label, nodeSources);
    const childIds = childrenMap.get(id) || [];
    if (childIds.length > 0) {
      node.children = childIds
        .map((childId) => buildFromId(String(childId), new Set(visited)))
        .filter(Boolean);
    }
    return node;
  };

  const rootId = mindmap.root
    || nodes.find((n) => n.level === 0)?.id
    || nodes[0]?.id
    || nodes[0]?.label;
  if (!rootId) return null;
  return buildFromId(String(rootId));
};

const normalizeReportTree = (tree, mindmap, nodeSources = {}) => {
  if (isCanonicalTree(tree)) return tree;
  const fromTree = nestedDictToCanonical(tree, nodeSources);
  if (fromTree) return fromTree;
  return mindmapToCanonical(mindmap, nodeSources);
};

/** 렌더링 depth 안전장치: Root(0) → L1(1) → L2(2) */
const MAX_RENDER_DEPTH = 2;

const pruneTreeForDisplay = (node, depth = 0) => {
  if (!node) return null;
  const out = {
    id: node.id,
    label: node.label,
    type: node.type,
  };
  if (depth >= MAX_RENDER_DEPTH || !Array.isArray(node.children)) {
    return out;
  }
  out.children = node.children
    .slice(0, 4)
    .map((ch) => pruneTreeForDisplay(ch, depth + 1))
    .filter(Boolean);
  return out;
};

/** overflow:hidden 컨테이너 위에서도 페이지·모달 스크롤이 되도록 휠 전달 */
const findScrollableParent = (el) => {
  let node = el?.parentElement;
  while (node && node !== document.body) {
    const { overflowY } = window.getComputedStyle(node);
    if (
      (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay')
      && node.scrollHeight > node.clientHeight
    ) {
      return node;
    }
    node = node.parentElement;
  }
  return null;
};

const zoomButtonStyle = (disabled) => ({
  width: 36,
  height: 36,
  border: '1px solid #e0e0e0',
  borderRadius: 8,
  backgroundColor: disabled ? '#f5f5f5' : '#fff',
  color: disabled ? '#bdbdbd' : '#424242',
  fontSize: 20,
  fontWeight: 400,
  lineHeight: 1,
  cursor: disabled ? 'not-allowed' : 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'background-color 0.15s ease, border-color 0.15s ease',
});

const fitButtonStyle = {
  width: 36,
  padding: '6px 0',
  border: '1px solid #e0e0e0',
  borderRadius: 8,
  backgroundColor: '#fff',
  color: '#5f6368',
  fontSize: 11,
  fontWeight: 500,
  cursor: 'pointer',
};

const ZoomControls = ({ onZoomIn, onZoomOut, onFit, scale }) => (
  <div
    style={{
      position: 'absolute',
      top: 12,
      right: 12,
      zIndex: 12,
      display: 'flex',
      flexDirection: 'column',
      gap: 6,
      padding: 6,
      borderRadius: 10,
      backgroundColor: 'rgba(255,255,255,0.96)',
      border: '1px solid #e8eaed',
      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
      fontFamily: FONT_STACK,
    }}
  >
    <button
      type="button"
      aria-label="확대"
      onClick={onZoomIn}
      disabled={scale >= ZOOM_MAX - 0.001}
      style={zoomButtonStyle(scale >= ZOOM_MAX - 0.001)}
    >
      +
    </button>
    <button
      type="button"
      aria-label="축소"
      onClick={onZoomOut}
      disabled={scale <= ZOOM_MIN + 0.001}
      style={zoomButtonStyle(scale <= ZOOM_MIN + 0.001)}
    >
      −
    </button>
    <button type="button" aria-label="화면 맞춤" onClick={onFit} style={fitButtonStyle}>
      맞춤
    </button>
  </div>
);

const ReportChart = ({ data, mindmap, nodeSources }) => {
  const containerRef = useRef(null);
  const offsetRef = useRef({ x: FIT_PAD, y: FIT_PAD });
  const panRef = useRef({ active: false, startX: 0, startY: 0, originX: 0, originY: 0 });
  const [viewport, setViewport] = useState({ w: 800, h: 600 });
  const [scale, setScale] = useState(0.5);
  const [offset, setOffset] = useState({ x: FIT_PAD, y: FIT_PAD });
  const [isPanning, setIsPanning] = useState(false);

  offsetRef.current = offset;

  const displayData = useMemo(() => {
    const normalized = normalizeReportTree(data, mindmap, nodeSources);
    if (!normalized) return null;
    return pruneTreeForDisplay(normalized);
  }, [data, mindmap, nodeSources]);

  const layout = useMemo(() => {
    if (!displayData) return null;
    return layoutCanonicalTree(displayData);
  }, [displayData]);

  const fitView = useCallback(() => {
    if (!layout || !containerRef.current) return;
    const cw = containerRef.current.clientWidth;
    const ch = containerRef.current.clientHeight;
    const sx = (cw - FIT_PAD * 2) / layout.width;
    const sy = (ch - FIT_PAD * 2) / layout.height;
    const s = Math.max(ZOOM_MIN, Math.min(sx, sy, 1.1) * 0.9);
    setScale(s);
    setOffset({
      x: FIT_PAD,
      y: Math.max(FIT_PAD, (ch - layout.height * s) / 2),
    });
  }, [layout]);

  const zoomIn = useCallback(() => {
    setScale((prev) => Math.min(ZOOM_MAX, Number((prev + ZOOM_STEP).toFixed(3))));
  }, []);

  const zoomOut = useCallback(() => {
    setScale((prev) => Math.max(ZOOM_MIN, Number((prev - ZOOM_STEP).toFixed(3))));
  }, []);

  const beginPan = useCallback((clientX, clientY) => {
    panRef.current = {
      active: true,
      startX: clientX,
      startY: clientY,
      originX: offsetRef.current.x,
      originY: offsetRef.current.y,
    };
    setIsPanning(true);
  }, []);

  const endPan = useCallback(() => {
    panRef.current.active = false;
    setIsPanning(false);
  }, []);

  useEffect(() => {
    const onMove = (e) => {
      if (!panRef.current.active) return;
      const { startX, startY, originX, originY } = panRef.current;
      setOffset({
        x: originX + (e.clientX - startX),
        y: originY + (e.clientY - startY),
      });
    };

    const onTouchMove = (e) => {
      if (!panRef.current.active || e.touches.length !== 1) return;
      e.preventDefault();
      const t = e.touches[0];
      const { startX, startY, originX, originY } = panRef.current;
      setOffset({
        x: originX + (t.clientX - startX),
        y: originY + (t.clientY - startY),
      });
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', endPan);
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', endPan);
    window.addEventListener('touchcancel', endPan);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', endPan);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', endPan);
      window.removeEventListener('touchcancel', endPan);
    };
  }, [endPan]);

  const handlePanStart = useCallback(
    (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      beginPan(e.clientX, e.clientY);
    },
    [beginPan],
  );

  const handlePanTouchStart = useCallback(
    (e) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      beginPan(t.clientX, t.clientY);
    },
    [beginPan],
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const onWheel = (e) => {
      const scrollParent = findScrollableParent(el);
      if (scrollParent) {
        scrollParent.scrollTop += e.deltaY;
        scrollParent.scrollLeft += e.deltaX;
        e.preventDefault();
        return;
      }
      window.scrollBy({ top: e.deltaY, left: e.deltaX, behavior: 'auto' });
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(() => setViewport({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setViewport({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    fitView();
    const t = setTimeout(fitView, 150);
    return () => clearTimeout(t);
  }, [layout, viewport.w, viewport.h, fitView]);

  const containerStyle = {
    width: '100%',
    height: '600px',
    maxHeight: '78vh',
    background: 'linear-gradient(180deg, #fafbfc 0%, #f4f6f8 100%)',
    borderRadius: 14,
    border: '1px solid #e8eaed',
    margin: '12px 0',
    overflow: 'hidden',
    overscrollBehavior: 'auto',
    position: 'relative',
    fontFamily: FONT_STACK,
    touchAction: 'none',
    userSelect: isPanning ? 'none' : 'auto',
    cursor: isPanning ? 'grabbing' : 'grab',
  };

  if (!displayData || !layout) {
    return (
      <div style={{ ...containerStyle, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: '#9aa0a6', fontSize: 14 }}>리포트를 다시 생성해 주세요.</p>
      </div>
    );
  }

  const rootNode = layout.nodes.find((n) => n.depth === 0);

  return (
    <div ref={containerRef} style={containerStyle}>
      <Legend />
      <ZoomControls
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onFit={fitView}
        scale={scale}
      />

      {/* panOnDrag: 배경 드래그로 캔버스 이동 (노드·버튼 위는 제외) */}
      <div
        role="presentation"
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
        }}
        onMouseDown={handlePanStart}
        onTouchStart={handlePanTouchStart}
      />

      <svg
        width="100%"
        height="100%"
        style={{ position: 'relative', zIndex: 2, pointerEvents: 'none' }}
      >
        <g transform={`translate(${offset.x},${offset.y}) scale(${scale})`}>
          <g className="mindmap-edges" style={{ pointerEvents: 'none' }}>
            {layout.edges.map(({ parent, child }) => (
              <path
                key={`${parent.id}-${child.id}`}
                d={orthogonalEdge(parent, child)}
                fill="none"
                stroke="#78909C"
                strokeWidth={1.75}
                strokeLinecap="square"
                strokeLinejoin="miter"
              />
            ))}
          </g>
          <g className="mindmap-nodes" style={{ pointerEvents: 'auto' }}>
            {layout.nodes.map((node) => (
              <NodeBox key={node.id} node={node} isRoot={node.id === rootNode?.id} />
            ))}
          </g>
        </g>
      </svg>
    </div>
  );
};

export default ReportChart;
