import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import ReportChart from '../components/ReportChart'; 

const ChatPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { sessionId, firstQuestion } = location.state || {};

  const [activeSessionId, setActiveSessionId] = useState(sessionId || null);
  const [messages, setMessages] = useState([]); 
  const [chatHistory, setChatHistory] = useState([]);
  
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const [editingSessionId, setEditingSessionId] = useState(null); // 수정 중인 방 번호
  const [editTitle, setEditTitle] = useState(''); // 새로 타이핑하는 방 이름

  useEffect(() => {
    const fetchSessions = async () => {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        alert("로그인이 필요합니다.");
        navigate('/login');
        return;
      }
      try {
        const res = await fetch('http://127.0.0.1:8000/chat/sessions', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setChatHistory(data);
          if (!sessionId && data.length > 0) setActiveSessionId(data[0].session_id);
        } else if (res.status === 401) {
          alert("로그인이 만료되었습니다. 다시 로그인해주세요.");
          localStorage.removeItem('accessToken');
          navigate('/login');
        }
      } catch (error) {
        console.error("채팅 목록 불러오기 에러:", error);
      }
    };
    fetchSessions();
  }, [navigate, sessionId]);

  useEffect(() => {
    const fetchHistory = async () => {
      if (!activeSessionId) return;
      const token = localStorage.getItem('accessToken');
      try {
        const res = await fetch(`http://127.0.0.1:8000/chat/history/${activeSessionId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          const formattedMessages = data.map(m => ({
            sender: m.role === 'assistant' ? 'ai' : 'user',
            text: m.content
          }));
          if (formattedMessages.length === 0) {
            setMessages([{ sender: 'ai', text: firstQuestion || "안녕하세요! 문서 분석이 완료되었습니다. 무엇이 궁금하신가요?" }]);
          } else {
            setMessages(formattedMessages);
          }
        }
      } catch (error) {
        console.error("과거 대화 불러오기 에러:", error);
      }
    };
    fetchHistory();
  }, [activeSessionId, firstQuestion]);

  const handleRoomClick = (id) => setActiveSessionId(id);

  const handleReportClick = () => {
    if (messages.length < 3) {
      alert("아직 대화 로그가 부족해요! AI와 충분한 대화 후 다시 시도해보세요.");
      return;
    }
    setIsReportModalOpen(true);
  };

  const handleDeleteSession = async (e, id) => {
    e.stopPropagation(); // 방 입장(클릭) 이벤트가 같이 실행되는 걸 막아줍니다!
    if (!window.confirm("정말로 이 대화 기록을 삭제하시겠습니까?")) return;

    // TODO: 여기에 나중에 백엔드 DELETE API 통신 코드가 들어갑니다!
    // 성공했다고 가정하고 프론트엔드 화면에서 임시로 지워주기
    setChatHistory(prev => prev.filter(chat => chat.session_id !== id));
    if (activeSessionId === id) setActiveSessionId(null); // 지운 방을 보고 있었다면 방 닫기
  };

  const handleEditClick = (e, id, currentTitle) => {
    e.stopPropagation();
    setEditingSessionId(id);
    setEditTitle(currentTitle); // 원래 이름을 입력창에 미리 띄워줌
  };

  const handleSaveTitle = async (e, id) => {
    e.stopPropagation();
    if (!editTitle.trim()) return;

    // TODO: 여기에 나중에 백엔드 PUT API 통신 코드가 들어갑니다!
    // 성공했다고 가정하고 프론트엔드 화면에서 이름 바꿔주기
    setChatHistory(prev => prev.map(chat => 
      chat.session_id === id ? { ...chat, title: editTitle } : chat
    ));
    setEditingSessionId(null); // 수정 모드 종료
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || !activeSessionId) return;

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
        const sourcePages = data.source_pages && data.source_pages.length > 0 ? ` (참조: ${data.source_pages.join(', ')}쪽)` : '';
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
  const sidebarStyle = { width: '280px', minWidth: '280px', backgroundColor: '#4CAF50', backgroundImage: 'linear-gradient(180deg, #4CAF50 0%, #2E7D32 100%)', color: 'white', display: 'flex', flexDirection: 'column' };
  const chatAreaStyle = { flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#f4f5f7' };

  return (
    <div style={containerStyle}>
      {/* 1. 사이드바 (변경 없음) */}
      <aside style={sidebarStyle}>
        <div style={{ padding: '30px 20px', borderBottom: '1px solid rgba(255,255,255,0.2)' }}>
          <h2 style={{ margin: 0, fontSize: '22px' }}>💬 이전 대화 목록</h2>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
          {chatHistory.map((chat) => (
            <div 
              key={chat.session_id} 
              onClick={() => handleRoomClick(chat.session_id)}
              style={{
                padding: '16px', marginBottom: '12px', borderRadius: '10px', cursor: 'pointer',
                backgroundColor: activeSessionId === chat.session_id ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.1)',
                fontWeight: activeSessionId === chat.session_id ? 'bold' : 'normal',
                boxShadow: activeSessionId === chat.session_id ? '0 2px 5px rgba(0,0,0,0.2)' : 'none',
                transition: 'background-color 0.2s',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center' // 🌟 아이콘을 오른쪽으로 밀어내기 위해 추가!
              }}
            >
              {/* 🌟 수정 모드일 때 vs 아닐 때 화면 다르게 보여주기 */}
              {editingSessionId === chat.session_id ? (
                // [수정 모드] 입력창
                <div style={{ display: 'flex', width: '100%', gap: '5px' }}>
                  <input 
                    value={editTitle} 
                    onChange={(e) => setEditTitle(e.target.value)}
                    onClick={(e) => e.stopPropagation()} // 클릭 시 방 입장되는 것 방지
                    autoFocus
                    style={{ flex: 1, padding: '5px', borderRadius: '5px', border: 'none' }}
                  />
                  <button onClick={(e) => handleSaveTitle(e, chat.session_id)} style={{ padding: '5px 10px', border: 'none', borderRadius: '5px', backgroundColor: '#2E7D32', color: 'white', cursor: 'pointer' }}>저장</button>
                  <button onClick={(e) => { e.stopPropagation(); setEditingSessionId(null); }} style={{ padding: '5px', border: 'none', background: 'none', color: '#fff', cursor: 'pointer' }}>❌</button>
                </div>
              ) : (
                // [일반 모드] 방 이름 + 아이콘들
                <>
                  <div style={{ flex: 1, overflow: 'hidden' }}>
                    <div style={{ fontSize: '15px', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{chat.title}</div>
                    <div style={{ fontSize: '11px', marginTop: '5px', opacity: 0.7 }}>{new Date(chat.created_at).toLocaleDateString()}</div>
                  </div>
                  
                  {/* 🌟 수정/삭제 버튼 (현재 선택된 방일 때만 보이거나, 마우스 올릴 때 보이게 하면 더 깔끔합니다) */}
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <span onClick={(e) => handleEditClick(e, chat.session_id, chat.title)} style={{ cursor: 'pointer', fontSize: '14px' }}>✏️</span>
                    <span onClick={(e) => handleDeleteSession(e, chat.session_id)} style={{ cursor: 'pointer', fontSize: '14px' }}>🗑️</span>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
        <div style={{ padding: '20px' }}>
          <button onClick={() => navigate('/dashboard')} style={{ width: '100%', padding: '14px', backgroundColor: 'white', color: '#2E7D32', border: 'none', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer', fontSize: '15px' }}>
            ⬅️ 대시보드로 나가기
          </button>
        </div>
      </aside>

      {/* 2. 채팅 영역 (변경 없음) */}
      <main style={chatAreaStyle}>
        <header style={{ height: '70px', backgroundColor: 'white', borderBottom: '1px solid #e0e0e0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 30px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <h2 style={{ margin: 0, fontSize: '20px', color: '#333' }}>{chatHistory.find(c => c.session_id === activeSessionId)?.title || "Qureka AI 파트너"}</h2>
          <button onClick={handleReportClick} style={{ padding: '10px 20px', backgroundColor: '#e8f5e9', color: '#2E7D32', border: '1px solid #4CAF50', borderRadius: '20px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', fontSize: '15px', transition: 'all 0.2s', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
            📊 학습 리포트 생성
          </button>
        </header>

        <div style={{ flex: 1, padding: '40px', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
          <div style={{ maxWidth: '900px', margin: '0 auto', width: '100%' }}>
            {messages.map((msg, index) => (
              <div key={index} style={{ display: 'flex', justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start', marginBottom: '24px' }}>
                <div style={{ maxWidth: '75%', padding: '16px 22px', lineHeight: '1.6', fontSize: '16px', backgroundColor: msg.sender === 'user' ? '#4CAF50' : 'white', color: msg.sender === 'user' ? 'white' : '#333', boxShadow: '0 4px 10px rgba(0,0,0,0.05)', borderTopLeftRadius: msg.sender === 'ai' ? '4px' : '20px', borderTopRightRadius: msg.sender === 'user' ? '4px' : '20px', borderBottomLeftRadius: '20px', borderBottomRightRadius: '20px', whiteSpace: 'pre-wrap' }}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isLoading && <div style={{ color: '#888', fontSize: '15px', marginLeft: '10px' }}>AI가 답변을 생각하는 중... 🤔</div>}
          </div>
        </div>

        <div style={{ padding: '20px 40px', backgroundColor: 'white', borderTop: '1px solid #e0e0e0' }}>
          <form onSubmit={handleSendMessage} style={{ display: 'flex', maxWidth: '900px', margin: '0 auto' }}>
            <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder="문서 내용에 대해 자유롭게 질문해보세요!" disabled={isLoading} style={{ flex: 1, padding: '18px 24px', border: '1px solid #ddd', borderRadius: '15px', marginRight: '15px', fontSize: '16px', outline: 'none', backgroundColor: '#f9f9f9' }} />
            <button type="submit" disabled={isLoading} style={{ padding: '18px 40px', backgroundColor: isLoading ? '#ccc' : '#4CAF50', color: 'white', border: 'none', borderRadius: '15px', cursor: isLoading ? 'not-allowed' : 'pointer', fontWeight: 'bold', fontSize: '17px', transition: '0.2s' }}>전송</button>
          </form>
        </div>
      </main>

      {/* 3. 🌟 리포트 모달 (업그레이드 완료!) */}
      {isReportModalOpen && (
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0, 0, 0, 0.5)', zIndex: 999, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ width: '85%', maxWidth: '1000px', height: '85vh', backgroundColor: 'white', borderRadius: '20px', display: 'flex', flexDirection: 'column', boxShadow: '0 10px 40px rgba(0,0,0,0.3)', overflow: 'hidden' }}>
            
            {/* 모달 헤더 */}
            <div style={{ padding: '20px 30px', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f0f9f0' }}>
              <h2 style={{ margin: 0, color: '#2E7D32' }}>📊 Qureka 소크라테스 학습 리포트</h2>
              <button onClick={() => setIsReportModalOpen(false)} style={{ border: 'none', background: 'none', fontSize: '24px', cursor: 'pointer', color: '#888' }}>✖</button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '40px', display: 'flex', flexDirection: 'column', gap: '50px' }}>
              
              <section>
                <h3 style={{ borderBottom: '2px solid #4CAF50', paddingBottom: '10px', color: '#333' }}>🌳 1. 학습 개념 마인드맵</h3>
                <div style={{ border: '1px solid #eee', borderRadius: '15px', overflow: 'hidden', marginTop: '15px' }}>
                  <ReportChart /> 
                </div>
              </section>

              {/* 🌟 2. 진짜 데이터 기반 '선형 타임라인' 디자인 적용 */}
              <section>
                <h3 style={{ borderBottom: '2px solid #4CAF50', paddingBottom: '10px', color: '#333', marginBottom: '30px' }}>⏳ 2. 학습 흐름도 (Timeline)</h3>
                
                {/* 타임라인 컨테이너 */}
                <div style={{ position: 'relative', padding: '20px 0' }}>
                  
                  {/* 중앙 관통 수직선 */}
                  <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: '4px', backgroundColor: '#E8F5E9', transform: 'translateX(-50%)' }}></div>
                  
                  {/* messages 배열(진짜 대화)을 돌면서 타임라인 노드 생성 */}
                  {messages.map((msg, index) => {
                    const isUser = msg.sender === 'user';
                    return (
                      <div key={index} style={{
                        display: 'flex',
                        justifyContent: isUser ? 'flex-start' : 'flex-end', // 유저는 왼쪽, AI는 오른쪽 배치
                        alignItems: 'center',
                        width: '100%',
                        marginBottom: '40px',
                        position: 'relative'
                      }}>
                        
                        {/* 중앙 동그라미 노드 (점) */}
                        <div style={{
                          position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
                          width: '24px', height: '24px', borderRadius: '50%',
                          backgroundColor: isUser ? '#4CAF50' : '#FF9800', // 유저는 초록, AI는 주황
                          border: '4px solid white', boxShadow: '0 0 0 2px #ddd', zIndex: 2
                        }}></div>

                        {/* 내용 카드 (절반 너비) */}
                        <div style={{
                          width: '45%', // 중앙선을 넘지 않게 45%만 차지
                          backgroundColor: isUser ? '#f9f9f9' : '#fff8e1',
                          padding: '20px',
                          borderRadius: '12px',
                          borderTop: `5px solid ${isUser ? '#4CAF50' : '#FF9800'}`, // 카드 윗부분 포인트 컬러
                          boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
                          textAlign: isUser ? 'right' : 'left' // 글자 정렬도 양옆으로 갈라지게!
                        }}>
                          <span style={{ 
                            fontSize: '13px', fontWeight: 'bold', color: isUser ? '#2E7D32' : '#E65100', 
                            marginBottom: '10px', display: 'inline-block', backgroundColor: 'white', 
                            padding: '4px 10px', borderRadius: '15px', border: `1px solid ${isUser ? '#C8E6C9' : '#FFE0B2'}` 
                          }}>
                            {isUser ? '👤 나의 질문/답변' : '🦉 소크라테스 AI'}
                          </span>
                          <div style={{ color: '#444', lineHeight: '1.6', fontSize: '15px', wordBreak: 'keep-all' }}>
                            {msg.text}
                          </div>
                        </div>
                      </div>
                    );
                  })}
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