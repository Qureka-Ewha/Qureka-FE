import React from 'react';
import Tree from 'react-d3-tree';

const theme = {
  primaryGreen: '#4CAF50',
  branchGreen: '#E8F5E9',
  branchStroke: '#A5D6A7',
  leafGreen: '#C8E6C9',
  textPrimary: '#333333',
  textSecondary: '#666666',
  linkColor: '#BDBDBD',
};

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
      
      {/* 🌟 수정됨: 대주제/중주제 텍스트를 삭제하고, 남은 키워드를 카드 중앙(y="5")으로 내렸습니다! */}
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

// 🌟 [수정됨] 이제 괄호 안에 { data } 를 받습니다!
const ReportChart = ({ data }) => {
  const containerStyles = {
    width: '100%', height: '600px', backgroundColor: '#f8f9fa',
    borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
    border: '1px solid #eeeeee', margin: '20px 0', overflow: 'hidden'
  };

  // 🌟 [추가됨] 백엔드에서 아직 데이터가 안 왔거나 비어있을 때 보여줄 로딩 화면
  if (!data || Object.keys(data).length === 0) {
    return (
      <div style={{ ...containerStyles, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <p style={{ color: '#888', fontSize: '18px' }}>표시할 마인드맵 데이터가 없습니다. 🌳</p>
      </div>
    );
  }

  return (
    <div style={containerStyles}>
      <Tree
        data={data} // 🌟 [수정됨] 가짜 데이터 대신 진짜 data를 넣습니다!
        orientation="horizontal"
        pathFunc="diagonal"
        translate={{ x: 100, y: 300 }}
        renderCustomNodeElement={renderCustomNodeElement}
        nodeSize={{ x: 280, y: 100 }}
        pathProps={{ stroke: theme.linkColor, strokeWidth: 1.5 }}
        zoom={0.9}
        scaleExtent={{ min: 0.5, max: 1.5 }}
      />
    </div>
  );
};

export default ReportChart;