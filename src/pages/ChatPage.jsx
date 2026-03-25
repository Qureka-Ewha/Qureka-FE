import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import ReportChart from '../components/ReportChart'; // 🌟 상단에 마인드맵 컴포넌트 불러오기!

const ChatPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const { sessionId, firstQuestion } = location.state || {};

  const [activeSessionId, setActiveSessionId] = useState(sessionId || 999);

  const [messages, setMessages] = useState([
    { sender: 'ai', text: firstQuestion || "안녕하세요! 문서 분석이 완료되었습니다. 무엇이 궁금하신가요?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // 🌟 [추가됨] 리포트 모달창 열림/닫힘 상태
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const [chatHistory, setChatHistory] = useState([
    { id: 999, title: "나의 첫번째 강의 (현재)" },
    { id: 998, title: "운영체제 3주차 복습" },
    { id: 997, title: "소프트웨어 공학 핵심 요약" }
  ]);

  // 🌟 [추가됨] 하단에 띄워줄 가짜 타임라인 데이터
  const MOCK_TIMELINE = [
    { id: 1, role: 'user', type: '질문', text: "운영체제의 핵심 역할이 뭐야?" },
    { id: 2, role: 'ai', type: '소크라테스 반문', text: "좋은 질문입니다! 만약 운영체제가 없다면, 우리가 마우스로 프로그램을 켤 때 컴퓨터 내부에선 어떤 일이 벌어질까요?" },
    { id: 3, role: 'user', type: '스스로 깨달음', text: "음... 하드웨어를 하나하나 다 직접 제어해야 하니까 엄청 복잡할 것 같아." },
    { id: 4, role: 'ai', type: '개념 정리', text: "정확합니다! 그래서 운영체제는 그 복잡한 하드웨어를 대신 관리해주는 '자원 관리자' 역할을 하는 것이죠." }
  ];

  useEffect(() => {
    if (!sessionId && !localStorage.getItem('accessToken')) {
      alert("잘못된 접근이거나 로그인이 필요합니다.");
      navigate('/dashboard');
    }
  }, [navigate, sessionId]);

  const handleRoomClick = (id) => {
    setActiveSessionId(id); 
    setMessages([{ sender: 'ai', text: `[${id}번 방]에 입장하셨습니다! (과거 대화 불러오기 개발 예정)` }]);
  };

  // 🌟 [수정됨] 대화가 3개 이상일 때만 모달창 띄우기
  const handleReportClick = () => {
    if (messages.length < 3) {
      alert("아직 대화 로그가 부족해요! AI와 충분한 대화 후 다시 시도해보세요.");
      return;
    }
    setIsReportModalOpen(true);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessageText = input;
    setMessages((prev) => [...prev, { sender: 'user', text: userMessageText }]);
    setInput('');
    setIsLoading(true);

    try {
      const token = localStorage.getItem('accessToken');
      const formData = new FormData();
      formData.append('user_message', userMessageText);

      const response = await fetch(`http://127.0.0.1:8000/chat/talk/${activeSessionId}`, { 
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData, 
      });

      if (response.ok) {
        const data = await response.json();
        const replyText = data.ai_reply;
        const sourcePages = data.source_pages && data.source_pages.length > 0 
          ? ` (참조: ${data.source_pages.join(', ')}쪽)` 
          : '';

        setMessages((prev) => [...prev, { sender: 'ai', text: replyText + sourcePages }]);
      } else {
        const err = await response.json();
        alert(`전송 실패: ${err.detail}`);
      }
    } catch (error) {
      console.error("채팅 에러:", error);
      alert("서버와 연결할 수 없습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const containerStyle = { display: 'flex', width: '100vw', height: '100vh', overflow: 'hidden', fontFamily: 'sans-serif', position: 'relative' };
  const sidebarStyle = { 
    width: '280px', minWidth: '280px', backgroundColor: '#4CAF50', 
    backgroundImage: 'linear-gradient(180deg, #4CAF50 0%, #2E7D32 100%)', 
    color: 'white', display: 'flex', flexDirection: 'column' 
  };
  const chatAreaStyle = { flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#f4f5f7' };

  return (
    <div style={containerStyle}>
      {/* ================= 1. 왼쪽 대화 목록 탭 ================= */}
      <aside style={sidebarStyle}>
        <div style={{ padding: '30px 20px', borderBottom: '1px solid rgba(255,255,255,0.2)' }}>
          <h2 style={{ margin: 0, fontSize: '22px' }}>💬 이전 대화 목록</h2>
        </div>
        
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
          {chatHistory.map((chat) => (
            <div 
              key={chat.id} 
              onClick={() => handleRoomClick(chat.id)}
              style={{
                padding: '16px', marginBottom: '12px', borderRadius: '10px', cursor: 'pointer',
                backgroundColor: activeSessionId === chat.id ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.1)',
                fontWeight: activeSessionId === chat.id ? 'bold' : 'normal',
                boxShadow: activeSessionId === chat.id ? '0 2px 5px rgba(0,0,0,0.2)' : 'none',
                transition: 'background-color 0.2s'
              }}
            >
              {chat.title}
            </div>
          ))}
        </div>

        <div style={{ padding: '20px' }}>
          <button onClick={() => navigate('/dashboard')} style={{ 
            width: '100%', padding: '14px', backgroundColor: 'white', color: '#2E7D32', 
            border: 'none', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer', fontSize: '15px'
          }}>
            ⬅️ 대시보드로 나가기
          </button>
        </div>
      </aside>

      {/* ================= 2. 오른쪽 메인 채팅 영역 ================= */}
      <main style={chatAreaStyle}>
        <header style={{ height: '70px', backgroundColor: 'white', borderBottom: '1px solid #e0e0e0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 30px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <h2 style={{ margin: 0, fontSize: '20px', color: '#333' }}>
            {chatHistory.find(c => c.id === activeSessionId)?.title || "Qureka AI 파트너"}
          </h2>
          
          <button 
            onClick={handleReportClick}
            style={{ 
              padding: '10px 20px', backgroundColor: '#e8f5e9', color: '#2E7D32', 
              border: '1px solid #4CAF50', borderRadius: '20px', fontWeight: 'bold', 
              cursor: 'pointer', display: 'flex', alignItems: 'center', fontSize: '15px',
              transition: 'all 0.2s', boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
            }}
          >
            📊 학습 리포트 생성
          </button>
        </header>

        <div style={{ flex: 1, padding: '40px', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
          <div style={{ maxWidth: '900px', margin: '0 auto', width: '100%' }}>
            {messages.map((msg, index) => (
              <div key={index} style={{ display: 'flex', justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start', marginBottom: '24px' }}>
                <div style={{ 
                  maxWidth: '75%', padding: '16px 22px', lineHeight: '1.6', fontSize: '16px',
                  backgroundColor: msg.sender === 'user' ? '#4CAF50' : 'white',
                  color: msg.sender === 'user' ? 'white' : '#333',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.05)',
                  borderTopLeftRadius: msg.sender === 'ai' ? '4px' : '20px',
                  borderTopRightRadius: msg.sender === 'user' ? '4px' : '20px',
                  borderBottomLeftRadius: '20px',
                  borderBottomRightRadius: '20px',
                  whiteSpace: 'pre-wrap'
                }}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isLoading && <div style={{ color: '#888', fontSize: '15px', marginLeft: '10px' }}>AI가 답변을 생각하는 중... 🤔</div>}
          </div>
        </div>

        <div style={{ padding: '20px 40px', backgroundColor: 'white', borderTop: '1px solid #e0e0e0' }}>
          <form onSubmit={handleSendMessage} style={{ display: 'flex', maxWidth: '900px', margin: '0 auto' }}>
            <input 
              type="text" value={input} onChange={(e) => setInput(e.target.value)} 
              placeholder="문서 내용에 대해 자유롭게 질문해보세요!" disabled={isLoading}
              style={{ flex: 1, padding: '18px 24px', border: '1px solid #ddd', borderRadius: '15px', marginRight: '15px', fontSize: '16px', outline: 'none', backgroundColor: '#f9f9f9' }}
            />
            <button type="submit" disabled={isLoading} style={{ 
              padding: '18px 40px', backgroundColor: isLoading ? '#ccc' : '#4CAF50', 
              color: 'white', border: 'none', borderRadius: '15px', cursor: isLoading ? 'not-allowed' : 'pointer', fontWeight: 'bold', fontSize: '17px', transition: '0.2s' 
            }}>
              전송
            </button>
          </form>
        </div>
      </main>

      {/* ================= 3. 🌟 리포트 모달 (팝업창) ================= */}
      {isReportModalOpen && (
        <div style={{
          position: 'absolute', top: 0, left: 0, width: '100vw', height: '100vh',
          backgroundColor: 'rgba(0, 0, 0, 0.5)', zIndex: 999,
          display: 'flex', justifyContent: 'center', alignItems: 'center'
        }}>
          <div style={{
            width: '85%', maxWidth: '1000px', height: '85vh', backgroundColor: 'white',
            borderRadius: '20px', display: 'flex', flexDirection: 'column',
            boxShadow: '0 10px 40px rgba(0,0,0,0.3)', overflow: 'hidden'
          }}>
            
            {/* 모달 헤더 */}
            <div style={{ padding: '20px 30px', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f0f9f0' }}>
              <h2 style={{ margin: 0, color: '#2E7D32' }}>📊 Qureka 소크라테스 학습 리포트</h2>
              <button onClick={() => setIsReportModalOpen(false)} style={{ border: 'none', background: 'none', fontSize: '24px', cursor: 'pointer', color: '#888' }}>✖</button>
            </div>

            {/* 모달 내용 (마인드맵 + 타임라인) */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '30px', display: 'flex', flexDirection: 'column', gap: '40px' }}>
              
              {/* 상단: 개념 마인드맵 */}
              <section>
                <h3 style={{ borderBottom: '2px solid #4CAF50', paddingBottom: '10px', color: '#333' }}>🌳 1. 학습 개념 마인드맵</h3>
                <div style={{ border: '1px solid #eee', borderRadius: '15px', overflow: 'hidden' }}>
                  <ReportChart /> 
                </div>
              </section>

              {/* 하단: 소크라테스 대화 타임라인 */}
              <section>
                <h3 style={{ borderBottom: '2px solid #4CAF50', paddingBottom: '10px', color: '#333', marginBottom: '20px' }}>⏳ 2. 소크라테스 대화 흐름도</h3>
                <div style={{ position: 'relative', paddingLeft: '20px' }}>
                  <div style={{ position: 'absolute', left: '27px', top: '10px', bottom: '10px', width: '3px', backgroundColor: '#E8F5E9' }}></div>
                  
                  {MOCK_TIMELINE.map((item) => (
                    <div key={item.id} style={{ display: 'flex', gap: '20px', marginBottom: '30px', position: 'relative', zIndex: 1 }}>
                      <div style={{ 
                        width: '18px', height: '18px', borderRadius: '50%', marginTop: '5px',
                        backgroundColor: item.role === 'ai' ? '#4CAF50' : '#FF9800',
                        border: '4px solid white', boxShadow: '0 0 0 2px #E8F5E9'
                      }}></div>
                      
                      <div style={{ flex: 1, backgroundColor: item.role === 'ai' ? '#f0f9f0' : '#fff3e0', padding: '15px 20px', borderRadius: '12px', border: `1px solid ${item.role === 'ai' ? '#C8E6C9' : '#FFE0B2'}` }}>
                        <span style={{ fontSize: '12px', fontWeight: 'bold', color: item.role === 'ai' ? '#2E7D32' : '#E65100', backgroundColor: 'white', padding: '3px 8px', borderRadius: '10px', border: `1px solid ${item.role === 'ai' ? '#C8E6C9' : '#FFE0B2'}`, marginBottom: '8px', display: 'inline-block' }}>
                          {item.type}
                        </span>
                        <div style={{ color: '#333', lineHeight: '1.5' }}>{item.text}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatPage;