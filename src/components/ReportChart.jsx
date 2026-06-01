import React, { useState, useEffect, useRef, useCallback } from 'react';
import Tree from 'react-d3-tree';
import { select } from 'd3-selection';

const theme = {
  primaryGreen: '#4CAF50',
  branchGreen: '#E8F5E9',
  branchStroke: '#A5D6A7',
  leafGreen: '#C8E6C9',
  textPrimary: '#333333',
  textSecondary: '#666666',
  linkColor: '#BDBDBD',
};

const ZOOM_MIN = 0.5;
const ZOOM_MAX = 1.5;
const ZOOM_STEP = 0.1;
const DEFAULT_ZOOM = 0.9;

const renderCustomNodeElement = ({ nodeDatum, toggleNode }) => {
  const isRoot = nodeDatum.__rd3t.depth === 0;

  return (
    <g onClick={toggleNode}>
      <rect
        width="220" height="70" x="-110" y="-35" rx="15" ry="15"
        fill={isRoot ? theme.primaryGreen : theme.branchGreen}
        stroke={isRoot ? theme.primaryGreen : theme.branchStroke}
        strokeWidth="1"
        style={{ cursor: 'pointer', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))' }}
      />
      <circle r="6" cx="-90" cy="0" fill={isRoot ? 'white' : theme.leafGreen} stroke={isRoot ? 'white' : theme.primaryGreen} strokeWidth="1" />
      <text
        fill={isRoot ? 'white' : theme.textPrimary}
        strokeWidth="0.1"
        fontSize="16px"
        fontWeight="bold"
        x="-75"
        y="5"
        textAnchor="start"
      >
        {nodeDatum.name}
      </text>
    </g>
  );
};

const ReportChart = ({ data }) => {
  const containerRef = useRef(null);
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);

  const detachWheelZoom = useCallback(() => {
    const svg = containerRef.current?.querySelector('svg');
    if (!svg) return;
    select(svg).on('wheel.zoom', null);
  }, []);

  useEffect(() => {
    detachWheelZoom();
    const timer = setTimeout(detachWheelZoom, 0);
    return () => clearTimeout(timer);
  }, [data, zoom, detachWheelZoom]);

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(ZOOM_MAX, Number((prev + ZOOM_STEP).toFixed(2))));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(ZOOM_MIN, Number((prev - ZOOM_STEP).toFixed(2))));
  };

  const containerStyles = {
    width: '100%',
    height: '600px',
    backgroundColor: '#f8f9fa',
    borderRadius: '16px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
    border: '1px solid #eeeeee',
    margin: '20px 0',
    overflow: 'hidden',
    position: 'relative',
  };

  const zoomButtonBase = {
    width: '40px',
    height: '40px',
    border: '1px solid #C8E6C9',
    borderRadius: '10px',
    backgroundColor: 'white',
    color: '#2E7D32',
    fontSize: '22px',
    fontWeight: 'bold',
    lineHeight: 1,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    transition: 'background-color 0.2s, transform 0.15s, box-shadow 0.2s',
  };

  if (!data || Object.keys(data).length === 0) {
    return (
      <div style={{ ...containerStyles, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <p style={{ color: '#888', fontSize: '18px' }}>표시할 마인드맵 데이터가 없습니다. 🌳</p>
      </div>
    );
  }

  const zoomInDisabled = zoom >= ZOOM_MAX;
  const zoomOutDisabled = zoom <= ZOOM_MIN;

  return (
    <div ref={containerRef} style={containerStyles}>
      <div
        style={{
          position: 'absolute',
          top: '16px',
          right: '16px',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}
      >
        <button
          type="button"
          aria-label="마인드맵 확대"
          title="확대"
          onClick={handleZoomIn}
          disabled={zoomInDisabled}
          style={{
            ...zoomButtonBase,
            opacity: zoomInDisabled ? 0.45 : 1,
            cursor: zoomInDisabled ? 'not-allowed' : 'pointer',
          }}
          onMouseEnter={(e) => {
            if (!zoomInDisabled) {
              e.currentTarget.style.backgroundColor = '#E8F5E9';
              e.currentTarget.style.transform = 'scale(1.05)';
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'white';
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          +
        </button>
        <button
          type="button"
          aria-label="마인드맵 축소"
          title="축소"
          onClick={handleZoomOut}
          disabled={zoomOutDisabled}
          style={{
            ...zoomButtonBase,
            opacity: zoomOutDisabled ? 0.45 : 1,
            cursor: zoomOutDisabled ? 'not-allowed' : 'pointer',
          }}
          onMouseEnter={(e) => {
            if (!zoomOutDisabled) {
              e.currentTarget.style.backgroundColor = '#E8F5E9';
              e.currentTarget.style.transform = 'scale(1.05)';
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'white';
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          −
        </button>
      </div>

      <Tree
        data={data}
        orientation="horizontal"
        pathFunc="diagonal"
        translate={{ x: 100, y: 300 }}
        renderCustomNodeElement={renderCustomNodeElement}
        nodeSize={{ x: 280, y: 100 }}
        pathProps={{ stroke: theme.linkColor, strokeWidth: 1.5 }}
        zoom={zoom}
        zoomable={false}
        scaleExtent={{ min: ZOOM_MIN, max: ZOOM_MAX }}
      />
    </div>
  );
};

export default ReportChart;
