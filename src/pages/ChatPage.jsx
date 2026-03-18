import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const ChatPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { sessionId, firstQuestion } = location.state || {};

  const [messages, setMessages] = useState([
    { sender: 'ai', text: firstQuestion || "안녕하세요! 문서 분석이 완료되었습니다. 무엇이 궁금하신가요?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // 🌟 왼쪽 탭에 보여줄 가짜 대화 목록 (나중에는 백엔드에서 받아오면 됩니다!)
  const [chatHistory, setChatHistory] = useState([
    { id: 999, title: "나의 첫번째 강의 (현재)" },
    { id: 998, title: "운영체제 3주차 복습" },
    { id: 997, title: "소프트웨어 공학 핵심 요약" }
  ]);

  useEffect(() => {
    if (!localStorage.getItem('accessToken')) {
      alert("로그인이 필요합니다.");
      navigate('/login');
    }
  }, [navigate]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessageText = input;
    setMessages((prev) => [...prev, { sender: 'user', text: userMessageText }]);
    setInput('');
    setIsLoading(true);

    // 🌟 [UI 테스트용] 1초 뒤에 가짜 답변이 오도록 설정
    setTimeout(() => {
      setMessages((prev) => [...prev, { 
        sender: 'ai', 
        text: "화면이 넓어지니 훨씬 보기 좋네요! 왼쪽 대화 목록 탭도 아주 깔끔하게 들어갔습니다. 😎" 
      }]);
      setIsLoading(false);
    }, 1000);

    /* 🚨 [진짜 백엔드 통신 코드] 나중에 API 한도가 풀리면 주석을 해제하세요! 🚨
    try {
      const token = localStorage.getItem('accessToken');
      const formData = new FormData();
      formData.append('user_message', userMessageText);

      const response = await fetch(`http://127.0.0.1:8000/talk/${sessionId}`, { 
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        const replyText = data.ai_reply;
        const sourcePages = data.source_pages && data.source_pages.length > 0 
          ? ` (참조: ${data.source_pages.join(', ')}쪽)` : '';
        setMessages((prev) => [...prev, { sender: 'ai', text: replyText + sourcePages }]);
      } else {
        alert("전송 실패했습니다.");
      }
    } catch (error) {
      console.error("채팅 에러:", error);
    } finally {
      setIsLoading(false);
    }
    ======================================================== */
  };

  // 🎨 스타일 정의
  const containerStyle = { display: 'flex', width: '100vw', height: '100vh', overflow: 'hidden', fontFamily: 'sans-serif' };
  
  // 1. 왼쪽 대화 목록 탭 (대시보드와 통일감 있는 초록색 그라데이션)
  const sidebarStyle = { 
    width: '280px', minWidth: '280px', backgroundColor: '#4CAF50', 
    backgroundImage: 'linear-gradient(180deg, #4CAF50 0%, #2E7D32 100%)', 
    color: 'white', display: 'flex', flexDirection: 'column' 
  };
  
  // 2. 오른쪽 메인 채팅 영역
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
            <div key={chat.id} style={{
              padding: '16px', marginBottom: '12px', borderRadius: '10px', cursor: 'pointer',
              backgroundColor: chat.id === 999 ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.1)',
              fontWeight: chat.id === 999 ? 'bold' : 'normal',
              boxShadow: chat.id === 999 ? '0 2px 5px rgba(0,0,0,0.2)' : 'none',
              transition: 'background-color 0.2s'
            }}>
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
        {/* 채팅방 상단 헤더 */}
        <header style={{ height: '70px', backgroundColor: 'white', borderBottom: '1px solid #e0e0e0', display: 'flex', alignItems: 'center', padding: '0 30px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <h2 style={{ margin: 0, fontSize: '20px', color: '#333' }}>Qureka AI 파트너 (나의 첫번째 강의)</h2>
        </header>

        {/* 대화 내용이 뜨는 곳 */}
        <div style={{ flex: 1, padding: '40px', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
          {/* 말풍선들이 너무 넓게 퍼지지 않도록 가운데 정렬 박스 추가 */}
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

        {/* 메시지 입력창 */}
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
    </div>
  );
};

export default ChatPage;