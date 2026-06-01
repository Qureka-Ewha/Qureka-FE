import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';

const FONT_STACK = "'Pretendard', 'Inter', system-ui, -apple-system, sans-serif";

const H_GAP = 200;
const V_GAP = 72;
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

/** 라벨 길이에 따른 노드 크기 (정의 포함 긴 텍스트 대응) */
const measureNode = (label) => {
  const text = label || '';
  const w = Math.min(340, Math.max(200, Math.ceil(text.length * 5.8) + 24));
  const lineCount = Math.min(4, Math.max(1, Math.ceil(text.length / 32)));
  const h = Math.max(48, 28 + lineCount * 15);
  return { w, h };
};

function layoutCanonicalTree(root) {
  if (!root) return { nodes: [], edges: [], width: 0, height: 0 };

  const nodes = [];
  const edges = [];
  let leafCursor = 0;

  const walk = (node, depth, parent) => {
    const children = Array.isArray(node.children) ? node.children : [];
    const { w, h } = measureNode(node.label);
    const layoutNode = {
      id: node.id || `n-${nodes.length}`,
      label: node.label || '',
      type: normalizeType(node.type),
      depth,
      w,
      h,
      x: depth * H_GAP,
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
    if (parent) edges.push({ parent, child: layoutNode });
    return layoutNode;
  };

  walk(root, 0, null);

  const width = Math.max(...nodes.map((n) => n.x + n.w), 0) + FIT_PAD * 2;
  const height = Math.max(leafCursor, ...nodes.map((n) => n.y + n.h)) + FIT_PAD;

  return { nodes, edges, width, height };
}

const bezierEdge = (parent, child) => {
  const x1 = parent.x + parent.w;
  const y1 = parent.y + parent.h / 2;
  const x2 = child.x;
  const y2 = child.y + child.h / 2;
  const c = Math.max(56, (x2 - x1) * 0.42);
  return `M${x1},${y1} C${x1 + c},${y1} ${x2 - c},${y2} ${x2},${y2}`;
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
        <foreignObject x={8} y={6} width={node.w - 16} height={node.h - 12}>
          <div
            xmlns="http://www.w3.org/1999/xhtml"
            style={{
              fontFamily: FONT_STACK,
              fontSize: 13,
              fontWeight: 500,
              color: '#fff',
              textAlign: 'center',
              lineHeight: 1.35,
              wordBreak: 'break-word',
            }}
          >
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
      <foreignObject x={8} y={6} width={node.w - 16} height={node.h - 12}>
        <div
          xmlns="http://www.w3.org/1999/xhtml"
          style={{
            fontFamily: FONT_STACK,
            fontSize: 12,
            fontWeight: 500,
            color: colors.text,
            textAlign: 'center',
            lineHeight: 1.35,
            wordBreak: 'break-word',
          }}
        >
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

const ReportChart = ({ data }) => {
  const containerRef = useRef(null);
  const offsetRef = useRef({ x: FIT_PAD, y: FIT_PAD });
  const panRef = useRef({ active: false, startX: 0, startY: 0, originX: 0, originY: 0 });
  const [viewport, setViewport] = useState({ w: 800, h: 600 });
  const [scale, setScale] = useState(0.5);
  const [offset, setOffset] = useState({ x: FIT_PAD, y: FIT_PAD });
  const [isPanning, setIsPanning] = useState(false);

  offsetRef.current = offset;

  const layout = useMemo(() => {
    if (!isCanonicalTree(data)) return null;
    return layoutCanonicalTree(data);
  }, [data]);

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

  if (!isCanonicalTree(data) || !layout) {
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
          {layout.edges.map(({ parent, child }) => (
            <path
              key={`${parent.id}-${child.id}`}
              d={bezierEdge(parent, child)}
              fill="none"
              stroke="#90A4AE"
              strokeWidth={1.5}
              strokeLinecap="round"
              style={{ pointerEvents: 'none' }}
            />
          ))}
          {layout.nodes.map((node) => (
            <NodeBox key={node.id} node={node} isRoot={node.id === rootNode?.id} />
          ))}
        </g>
      </svg>
    </div>
  );
};

export default ReportChart;
