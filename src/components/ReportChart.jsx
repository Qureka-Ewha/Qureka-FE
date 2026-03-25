import React from 'react';
import Tree from 'react-d3-tree';

// 1. 🌟 [디자인 테마 설정] 예은님이 원하는 색상으로 언제든지 바꿔보세요!
const theme = {
  primaryGreen: '#4CAF50', // 대주제 (뿌리) 색상
  branchGreen: '#E8F5E9',  // 중주제 (가지) 카드 배경색
  branchStroke: '#A5D6A7', // 중주제 카드 테두리 색상
  leafGreen: '#C8E6C9',    // 세부 내용 (잎) 색상
  textPrimary: '#333333',  // 주요 글씨 색상
  textSecondary: '#666666', // 부제목 글씨 색상
  linkColor: '#BDBDBD',     // 가지(선) 색상
};

// 2. 🌟 [핵심 디자인 함수] 이 함수가 각 노드(점)를 예쁜 카드로 그려줍니다.
// react-d3-tree는 SVG를 사용하므로 <div> 대신 SVG 태그(<rect>, <text>)를 사용합니다.
const renderCustomNodeElement = ({ nodeDatum, toggleNode }) => {
  // 대주제(뿌리)인지, 아니면 다른 노드인지 확인합니다.
  const isRoot = nodeDatum.__rd3t.depth === 0;

  return (
    <g onClick={toggleNode}>
      {/* 🌟 디자인: 카드 배경 (Rounded Rectangle) */}
      <rect
        width="220"   // 카드의 너비
        height="70"  // 카드의 높이
        x="-110"     // 카드를 정중앙에 맞추기 위해 너비의 절반만큼 이동 (x="-width/2")
        y="-35"      // 카드를 정중앙에 맞추기 위해 높이의 절반만큼 이동 (y="-height/2")
        rx="15"      // 모서리를 얼마나 둥글게 할지 (rx, ry)
        ry="15"
        fill={isRoot ? theme.primaryGreen : theme.branchGreen} // 대주제면 진한 초록, 아니면 연한 초록
        stroke={isRoot ? theme.primaryGreen : theme.branchStroke} // 테두리 색상
        strokeWidth="1"
        style={{ cursor: 'pointer', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))' }} // 그림자 효과
      />

      {/* 🌟 디자인: 카드 왼쪽의 작은 동그라미 아이콘 */}
      <circle
        r="6"
        cx="-90"
        cy="0"
        fill={isRoot ? 'white' : theme.leafGreen}
        stroke={isRoot ? 'white' : theme.primaryGreen}
        strokeWidth="1"
      />

      {/* 🌟 디자인: 주요 제목 (name) */}
      <text
        fill={isRoot ? 'white' : theme.textPrimary} // 대주제면 흰색, 아니면 어두운 회색
        strokeWidth="0.1"
        fontSize="16px"
        fontWeight="bold"
        x="-75" // 동그라미 아이콘 오른쪽에서 시작
        y="-10" // 약간 위쪽에 배치
        textAnchor="start" // 텍스트를 왼쪽 정렬
      >
        {nodeDatum.name}
      {/* 🌟 만약 글씨가 너무 길면 줄여서 표시하는 기능 (옵션) */}
        {/* {nodeDatum.name.length > 15 ? nodeDatum.name.substring(0, 15) + "..." : nodeDatum.name} */}
      </text>

      {/* 🌟 디자인: 부제목 (depth에 따라 대주제/중주제 표시) */}
      <text
        fill={isRoot ? 'rgba(255,255,255,0.8)' : theme.textSecondary} // 약간 흐린 색상
        strokeWidth="0.1"
        fontSize="12px"
        x="-75"
        y="15" // 약간 아래쪽에 배치
        textAnchor="start"
      >
        {isRoot ? '🎓 대주제' : `📂 중주제`}
      </text>
    </g>
  );
};

// 3. 🌟 [가짜 데이터] 디자인 테스트용입니다.
const mockTreeData = {
  name: '운영체제 핵심 요약',
  children: [
    {
      name: '프로세스와 스레드',
      children: [
        { name: '프로세스: 실행 프로그램' },
        { name: '스레드: 프로세스 내 단위' },
      ],
    },
    {
      name: '메모리 관리',
      children: [
        { name: '페이징 기법' },
        { name: '가상 메모리' },
      ],
    },
    {
      name: 'CPU 스케줄링',
      children: [
        { name: '라운드 로빈' }
      ]
    }
  ],
};

const ReportChart = () => {
  // 차트 도화지 스타일
  const containerStyles = {
    width: '100%',
    height: '600px', // 더 시원하게 보이도록 높이 증가
    backgroundColor: '#f8f9fa', // 부드러운 배경색
    borderRadius: '16px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
    border: '1px solid #eeeeee',
    margin: '20px 0',
    overflow: 'hidden' // 그림자가 튀어나가지 않게
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2 style={{ color: '#333', marginBottom: '10px' }}>📊 AI 학습 마인드맵 리포트</h2>
      <p style={{ color: '#666', marginBottom: '20px' }}>오늘 소크라테스와 함께 완성한 학습 트리입니다! 핵심 개념을 한눈에 확인해보세요.</p>
      
      <div style={containerStyles}>
        {/* 🌟 4. [Tree 컴포넌트 업그레이드] 디자인 설정 적용! */}
        <Tree
          data={mockTreeData}
          orientation="horizontal" // 나무가 왼쪽 -> 오른쪽
          pathFunc="diagonal"      // 곡선 스타일 가지
          translate={{ x: 100, y: 300 }} // 화면 중심점 위치 (틀어지면 숫자 조절)
          
          /* 🌟 핵심! 우리가 만든 renderCustomNodeElement 함수를 연결합니다. */
          renderCustomNodeElement={renderCustomNodeElement}
          
          /* 🌟 노드 간 간격을 설정합니다. 카드 너비(x), 높이(y)보다 크게 해야 안 겹칩니다! */
          nodeSize={{ x: 280, y: 100 }} 
          
          /* 🌟 가지(선)의 스타일을 설정합니다. */
          pathProps={{
            stroke: theme.linkColor,
            strokeWidth: 1.5,
          }}
          
          // 줌 기능 설정
          zoom={0.9}
          scaleExtent={{ min: 0.5, max: 1.5 }}
        />
      </div>
    </div>
  );
};

export default ReportChart;