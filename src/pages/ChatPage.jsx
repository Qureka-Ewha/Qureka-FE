import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import ReportChart from '../components/ReportChart'; 
import logo from '../assets/logo.png';

/** Same origin as other ChatPage fetches — used to resolve relative file URLs. */
const CHAT_API_ORIGIN = 'http://127.0.0.1:8000';

/**
 * GET /chat/sessions returns files as:
 * files: [{ file_id, file_name, file_type, file_url, is_confirmed }]
 */
const normalizeSessionFiles = (chat) => {
  const list = chat?.files;
  if (!Array.isArray(list) || list.length === 0) return [];

  const resolveUrl = (raw) => {
    if (!raw || typeof raw !== 'string') return '';
    if (/^https?:\/\//i.test(raw)) return raw;
    if (raw.startsWith('//')) return `${window.location.protocol}${raw}`;
    const path = raw.startsWith('/') ? raw : `/${raw}`;
    return `${CHAT_API_ORIGIN}${path}`;
  };

  return list
    .map((f, index) => {
      const openUrl = resolveUrl(f.file_url);
      const name = f.file_name || `파일 ${index + 1}`;
      return { key: `${openUrl}|${name}|${index}`, name, openUrl };
    })
    .filter((x) => x.openUrl);
};

const sessionFileListStyle = {
  margin: '6px 0 0',
  padding: 0,
  listStyle: 'none',
  width: '100%',
};

const sessionFileItemStyle = {
  fontSize: '11px',
  lineHeight: 1.35,
  color: 'rgba(255,255,255,0.82)',
  marginTop: '3px',
  wordBreak: 'break-all',
};

const sessionFileLinkStyle = {
  background: 'none',
  border: 'none',
  padding: 0,
  margin: 0,
  cursor: 'pointer',
  font: 'inherit',
  color: 'inherit',
  textAlign: 'left',
  textDecoration: 'underline',
  textUnderlineOffset: '2px',
};

const buildReportTreeData = (tree) => {
  if (!tree || typeof tree !== 'object' || Object.keys(tree).length === 0) return null;
  if (tree.name) return tree;

  const toNode = (name, value) => {
    if (Array.isArray(value)) {
      return {
        name,
        children: value.map((item, index) => {
          if (typeof item === 'string') return { name: item };
          if (item && typeof item === 'object') {
            const entries = Object.entries(item);
            if (entries.length > 0) {
              const [childName, childValue] = entries[0];
              return toNode(childName, childValue);
            }
          }
          return { name: `개념 ${index + 1}` };
        }),
      };
    }

    if (value && typeof value === 'object') {
      return {
        name,
        children: Object.entries(value).map(([childName, childValue]) => toNode(childName, childValue)),
      };
    }

    return { name };
  };

  const roots = Object.entries(tree).map(([name, value]) => toNode(name, value));
  return roots.length === 1 ? roots[0] : { name: '학습 개념', children: roots };
};

const getTimelineConfig = (msg) => {
  const type = msg?.type || '';
  const typeTextColorByType = {
    confusion: '#D32F2F',
    understanding: '#1976D2',
  };

  return {
    isLeft: msg?.role !== 'user',
    accent: '#4CAF50',
    badgeBg: '#E8F5E9',
    border: '#81C784',
    cardBg: '#F8FFF8',
    label: type || (msg?.role === 'user' ? 'user' : 'ai'),
    typeTextColor: typeTextColorByType[type] || '#2E7D32',
  };
};

const ChatPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { sessionId, firstQuestion } = location.state || {};

  const [activeSessionId, setActiveSessionId] = useState(sessionId || null);
  const [messages, setMessages] = useState([]); 
  const [chatHistory, setChatHistory] = useState([]);
  
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef(null);
  
  const [editingSessionId, setEditingSessionId] = useState(null); 
  const [editTitle, setEditTitle] = useState(''); 
  const [deletingSessionIds, setDeletingSessionIds] = useState(new Set());
  const [pendingDeleteSessionId, setPendingDeleteSessionId] = useState(null);

  // 리포트 상태 관리
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [isReportLoading, setIsReportLoading] = useState(false); 

  // 1. 초기 대화 목록 불러오기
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

  // 2. 방 변경 시 과거 대화 불러오기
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
          const historyMessages = Array.isArray(data) ? data : (data.messages || []);
          const formattedMessages = historyMessages.map(m => ({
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

// 🌟 3. [리포트] 진짜 API 찔러서 데이터 받아오기 (변환 로직 포함!)
  const handleReportClick = async () => {
    if (messages.length < 3) {
      alert("아직 대화 로그가 부족해요! AI와 충분한 대화 후 다시 시도해보세요.");
      return;
    }
    
    setIsReportLoading(true);
    const token = localStorage.getItem('accessToken');
    
    try {
      const res = await fetch(`http://127.0.0.1:8000/analysis/report/${activeSessionId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        const data = await res.json();
        const formattedTree = buildReportTreeData(data.tree);

        // 변환이 끝난 예쁜 트리를 기존 data에 덮어씌워서 저장합니다.
        setReportData({
          ...data,
          tree: formattedTree,
          timeline: Array.isArray(data.timeline) ? data.timeline : [],
        }); 
        
        setIsReportModalOpen(true); // 모달창 짠!
      } else {
        const err = await res.json().catch(() => null);
        alert(err?.detail || "리포트를 생성하는데 실패했습니다.");
      }
    } catch (error) {
      console.error("리포트 에러:", error);
      alert("서버 통신 중 에러가 발생했습니다.");
    } finally {
      setIsReportLoading(false);
    }
  };

  // 🌟 4. [삭제 API 연동] DELETE 통신 적용
  const handleDeleteSession = async (e, id) => {
    e.stopPropagation(); 
    if (deletingSessionIds.has(id)) return;
    setPendingDeleteSessionId(id);
  };

  const confirmDeleteSession = async () => {
    const id = pendingDeleteSessionId;
    if (!id || deletingSessionIds.has(id)) return;

    const token = localStorage.getItem('accessToken');
    if (!token) {
      alert("로그인이 필요합니다.");
      setPendingDeleteSessionId(null);
      navigate('/login');
      return;
    }

    setDeletingSessionIds(prev => new Set(prev).add(id));

    try {
      const res = await fetch(`http://127.0.0.1:8000/chat/sessions/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        const nextActiveSessionId = activeSessionId === id
          ? chatHistory.find(chat => chat.session_id !== id)?.session_id || null
          : activeSessionId;

        setChatHistory(prev => prev.filter(chat => chat.session_id !== id));
        if (activeSessionId === id) {
          setActiveSessionId(nextActiveSessionId);
          setMessages([]);
        }
      } else if (res.status === 401) {
        alert("로그인이 만료되었습니다. 다시 로그인해주세요.");
        localStorage.removeItem('accessToken');
        navigate('/login');
      } else {
        const err = await res.json().catch(() => null);
        alert(err?.detail || "삭제에 실패했습니다.");
      }
    } catch (error) {
      console.error("삭제 에러:", error);
      alert("서버와 연결할 수 없습니다.");
    } finally {
      setPendingDeleteSessionId(null);
      setDeletingSessionIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  // 수정 모드 켜기
  const handleEditClick = (e, id, currentTitle) => {
    e.stopPropagation();
    setEditingSessionId(id);
    setEditTitle(currentTitle); 
  };

  // 🌟 5. [수정 API 연동] PATCH 통신 및 FormData 적용
  const handleSaveTitle = async (e, id) => {
    e.stopPropagation();
    if (!editTitle.trim()) return;

    const token = localStorage.getItem('accessToken');
    const formData = new FormData();
    formData.append('title', editTitle); // 백엔드 Form(...) 형식에 맞춰 전송

    try {
      const res = await fetch(`http://127.0.0.1:8000/chat/sessions/${id}`, {
        method: 'PATCH', // 백엔드 @router.patch 에 맞춤
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      if (res.ok) {
        setChatHistory(prev => prev.map(chat => 
          chat.session_id === id ? { ...chat, title: editTitle } : chat
        ));
        setEditingSessionId(null); 
      } else {
        alert("이름 수정에 실패했습니다.");
      }
    } catch (error) {
      console.error("수정 에러:", error);
      alert("서버와 연결할 수 없습니다.");
    }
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

  const adjustTextareaHeight = () => {
    const el = inputRef.current;
    if (!el) return;
  
    // 1. 높이를 일단 초기화 (이 과정이 있어야 줄어들 때도 제대로 반영됩니다)
    el.style.height = 'auto';
  
    // 2. 최대 높이 설정 (예: 5줄 정도 높이인 120px)
    const maxHeight = 120;
  
    // 3. 내용물 높이에 따라 동작 다르게 하기
    if (el.scrollHeight <= maxHeight) {
      el.style.height = `${el.scrollHeight}px`;
      el.style.overflowY = 'hidden'; // 내용이 덜 찼을 땐 스크롤바를 아예 숨겨버림!
    } else {
      el.style.height = `${maxHeight}px`;
      el.style.overflowY = 'auto';   // 최대 높이를 넘어가면 그때 스크롤바 등장!
    }
  };

  const containerStyle = { display: 'flex', width: '100vw', height: '100vh', overflow: 'hidden', fontFamily: 'sans-serif', position: 'relative' };
  const sidebarStyle = { width: '280px', minWidth: '280px', backgroundColor: '#4CAF50', backgroundImage: 'linear-gradient(180deg, #4CAF50 0%, #2E7D32 100%)', color: 'white', display: 'flex', flexDirection: 'column' };
  const chatAreaStyle = { flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#f4f5f7' };
  const isConfirmDeleteLoading = pendingDeleteSessionId
    ? deletingSessionIds.has(pendingDeleteSessionId)
    : false;

  return (
    <div style={containerStyle}>
    <style>{`
        /* 텍스트 영역 맞춤형 스크롤바 디자인 */
        textarea::-webkit-scrollbar {
          width: 6px;
        }
        textarea::-webkit-scrollbar-thumb {
          background-color: rgba(0, 0, 0, 0.2); 
          border-radius: 10px; 
        }
        textarea::-webkit-scrollbar-track {
          background: transparent; 
        }
      `}</style>
      <aside style={sidebarStyle}>
        <div style={{ padding: '30px 20px', borderBottom: '1px solid rgba(255,255,255,0.2)' }}>
          <img
            src={logo}
            alt="Qureka"
            style={{
              height: '56px',
              width: 'auto',
              maxWidth: '100%',
              margin: '0 auto',
              objectFit: 'contain',
              display: 'block',
            }}
          />
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
          {chatHistory.map((chat) => {
            const sessionFiles = normalizeSessionFiles(chat);
            const isDeleting = deletingSessionIds.has(chat.session_id);
            return (
            <div key={chat.session_id} onClick={() => !isDeleting && handleRoomClick(chat.session_id)} style={{ padding: '16px', marginBottom: '12px', borderRadius: '10px', cursor: isDeleting ? 'wait' : 'pointer', backgroundColor: activeSessionId === chat.session_id ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.1)', fontWeight: activeSessionId === chat.session_id ? 'bold' : 'normal', boxShadow: activeSessionId === chat.session_id ? '0 2px 5px rgba(0,0,0,0.2)' : 'none', transition: 'background-color 0.2s', display: 'flex', flexDirection: 'column', gap: '8px', opacity: isDeleting ? 0.6 : 1 }}>
              {editingSessionId === chat.session_id ? (
                <div style={{ display: 'flex', width: '100%', gap: '5px' }}>
                  <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} onClick={(e) => e.stopPropagation()} autoFocus style={{ flex: 1, padding: '5px', borderRadius: '5px', border: 'none' }} />
                  <button onClick={(e) => handleSaveTitle(e, chat.session_id)} style={{ padding: '5px 10px', border: 'none', borderRadius: '5px', backgroundColor: '#2E7D32', color: 'white', cursor: 'pointer' }}>저장</button>
                  <button onClick={(e) => { e.stopPropagation(); setEditingSessionId(null); }} style={{ padding: '5px', border: 'none', background: 'none', color: '#fff', cursor: 'pointer' }}>❌</button>
                </div>
              ) : (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', width: '100%' }}>
                  <div style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}>
                    <div style={{ fontSize: '15px', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{chat.title}</div>
                    <div style={{ fontSize: '11px', marginTop: '5px', opacity: 0.7 }}>{new Date(chat.created_at).toLocaleDateString()}</div>
                    {sessionFiles.length > 0 && (
                      <ul style={sessionFileListStyle}>
                        {sessionFiles.map((file) => (
                          <li key={file.key} style={sessionFileItemStyle}>
                            <button
                              type="button"
                              style={sessionFileLinkStyle}
                              title={file.name}
                              onClick={(e) => {
                                e.stopPropagation();
                                window.open(file.openUrl, '_blank', 'noopener,noreferrer');
                              }}
                            >
                              <span aria-hidden="true">📎 </span>
                              {file.name}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  {/* 🌟 수정됨: 요란한 이모지 대신 모던한 SVG 라인 아이콘 적용 */}
                  <div style={{ display: 'flex', gap: '10px', color: '#888', flexShrink: 0 }}>
                    
                    {/* ✏️ 수정 아이콘 */}
                    <span 
                      onClick={(e) => handleEditClick(e, chat.session_id, chat.title)} 
                      style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                      title="이름 수정"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" 
                           style={{ transition: 'color 0.2s' }} 
                           onMouseEnter={(e) => e.currentTarget.style.color = '#4CAF50'} 
                           onMouseLeave={(e) => e.currentTarget.style.color = '#888'}>
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                      </svg>
                    </span>

                    {/* 🗑️ 삭제 아이콘 */}
                    <button
                      type="button"
                      onClick={(e) => handleDeleteSession(e, chat.session_id)}
                      disabled={isDeleting}
                      style={{ cursor: isDeleting ? 'wait' : 'pointer', display: 'flex', alignItems: 'center', padding: 0, border: 'none', background: 'none', color: 'inherit' }}
                      title="대화 삭제"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" 
                           style={{ transition: 'color 0.2s' }} 
                           onMouseEnter={(e) => { if (!isDeleting) e.currentTarget.style.color = '#E53935'; }} 
                           onMouseLeave={(e) => e.currentTarget.style.color = '#888'}>
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                      </svg>
                    </button>
                    
                  </div>
                </div>
              )}
            </div>
            );
          })}
        </div>
        <div style={{ padding: '20px' }}>
          <button onClick={() => navigate('/dashboard')} style={{ width: '100%', padding: '14px', backgroundColor: 'white', color: '#2E7D32', border: 'none', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer', fontSize: '15px' }}>
            ⬅ 대시보드로 나가기
          </button>
        </div>
      </aside>

      <main style={chatAreaStyle}>
        <header style={{ height: '70px', backgroundColor: 'white', borderBottom: '1px solid #e0e0e0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 30px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <h2 style={{ margin: 0, fontSize: '20px', color: '#333' }}>{chatHistory.find(c => c.session_id === activeSessionId)?.title || "Qureka AI 파트너"}</h2>
          <button onClick={handleReportClick} disabled={isReportLoading} style={{ padding: '10px 20px', backgroundColor: isReportLoading ? '#eee' : '#e8f5e9', color: isReportLoading ? '#aaa' : '#2E7D32', border: `1px solid ${isReportLoading ? '#ccc' : '#4CAF50'}`, borderRadius: '20px', fontWeight: 'bold', cursor: isReportLoading ? 'wait' : 'pointer', display: 'flex', alignItems: 'center', fontSize: '15px', transition: 'all 0.2s', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
            {isReportLoading ? '⏳ 리포트 생성 중...' : '📊 학습 리포트 생성'}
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
            <textarea
              ref={inputRef}
              value={input}
              rows={1}
              placeholder="소크라테스식 질문에 자유롭게 답변해보세요!"
              disabled={isLoading}
              onChange={(e) => setInput(e.target.value)}
              onInput={adjustTextareaHeight}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage(e);
                }
              }}
              style={{
                flex: 1,
                padding: '18px 24px',
                border: '1px solid #ddd',
                borderRadius: '15px',
                marginRight: '15px',
                fontSize: '16px',
                fontFamily: 'inherit',
                outline: 'none',
                backgroundColor: '#f9f9f9',
                resize: 'none',
                overflowY: 'auto',
                maxHeight: '200px',
                lineHeight: '1.4',
              }}
            />
            <button type="submit" disabled={isLoading} style={{ padding: '18px 40px', backgroundColor: isLoading ? '#ccc' : '#4CAF50', color: 'white', border: 'none', borderRadius: '15px', cursor: isLoading ? 'not-allowed' : 'pointer', fontWeight: 'bold', fontSize: '17px', transition: '0.2s' }}>전송</button>
          </form>
        </div>
      </main>

      {/* 🌟 6. 모달창 데이터 연동! */}
      {isReportModalOpen && (
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0, 0, 0, 0.5)', zIndex: 999, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ width: '85%', maxWidth: '1000px', height: '85vh', backgroundColor: 'white', borderRadius: '20px', display: 'flex', flexDirection: 'column', boxShadow: '0 10px 40px rgba(0,0,0,0.3)', overflow: 'hidden' }}>
            
            <div style={{ padding: '20px 30px', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f0f9f0' }}>
              <h2 style={{ margin: 0, color: '#2E7D32' }}>📊 Qureka 소크라테스 학습 리포트</h2>
              <button onClick={() => setIsReportModalOpen(false)} style={{ border: 'none', background: 'none', fontSize: '24px', cursor: 'pointer', color: '#888' }}>✖</button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '40px', display: 'flex', flexDirection: 'column', gap: '50px' }}>
              
              <section>
                <h3 style={{ borderBottom: '2px solid #4CAF50', paddingBottom: '10px', color: '#333' }}>🌳 1. 학습 개념 마인드맵</h3>
                <div style={{ border: '1px solid #eee', borderRadius: '15px', overflow: 'hidden', marginTop: '15px' }}>
                  {/* 백엔드에서 받은 tree 데이터를 ReportChart에 전달! */}
                  <ReportChart data={reportData?.tree} /> 
                </div>
              </section>

              <section>
                <h3 style={{ borderBottom: '2px solid #4CAF50', paddingBottom: '10px', color: '#333', marginBottom: '30px' }}>⏳ 2. 학습 요약 흐름도 (Timeline)</h3>
                <div style={{ position: 'relative', padding: '20px 0' }}>
                  <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: '4px', backgroundColor: '#E8F5E9', transform: 'translateX(-50%)' }}></div>
                  
                  {/* messages.map 대신 백엔드에서 요약해서 준 reportData.timeline 사용! */}
                  {reportData?.timeline?.map((msg, index) => {
                    const timelineConfig = getTimelineConfig(msg);
                    const shouldShowLearningState = msg.role === 'user' && msg.type;
                    return (
                      <div key={index} style={{ display: 'flex', justifyContent: timelineConfig.isLeft ? 'flex-start' : 'flex-end', alignItems: 'center', width: '100%', marginBottom: '40px', position: 'relative', minHeight: '120px' }}>
                        <div style={{ position: 'absolute', top: '50%', left: timelineConfig.isLeft ? '45%' : '50%', width: '5%', height: '2px', backgroundColor: timelineConfig.border, transform: 'translateY(-50%)', zIndex: 1 }}></div>
                        <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', width: '24px', height: '24px', borderRadius: '50%', backgroundColor: timelineConfig.accent, border: '4px solid white', boxShadow: `0 0 0 3px ${timelineConfig.border}`, zIndex: 2 }}></div>
                        <div style={{ width: '45%', backgroundColor: timelineConfig.cardBg, padding: '20px', borderRadius: '14px', border: `1px solid ${timelineConfig.border}`, borderTop: `5px solid ${timelineConfig.accent}`, boxShadow: '0 4px 15px rgba(0,0,0,0.06)', textAlign: 'left' }}>
                          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#2E7D32', display: 'inline-block', backgroundColor: timelineConfig.badgeBg, padding: '4px 10px', borderRadius: '15px', border: `1px solid ${timelineConfig.border}` }}>
                              {msg.role === 'user' ? '사용자' : 'Qureka AI'}
                            </span>
                            {shouldShowLearningState && (
                              <span style={{ fontSize: '13px', fontWeight: 'bold', color: timelineConfig.typeTextColor }}>
                                {msg.type}
                              </span>
                            )}
                          </div>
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

      {pendingDeleteSessionId && (
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0, 0, 0, 0.45)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ width: '360px', maxWidth: 'calc(100vw - 40px)', backgroundColor: 'white', borderRadius: '18px', padding: '28px', boxShadow: '0 12px 36px rgba(0,0,0,0.25)', textAlign: 'center' }}>
            <h3 style={{ margin: '0 0 12px', color: '#222', fontSize: '20px' }}>채팅방을 삭제하시겠습니까?</h3>
            <p style={{ margin: '0 0 24px', color: '#666', fontSize: '14px', lineHeight: 1.5 }}>
              삭제한 채팅방과 대화 내역은 복구할 수 없습니다.
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={confirmDeleteSession}
                disabled={isConfirmDeleteLoading}
                style={{ minWidth: '96px', padding: '11px 18px', border: 'none', borderRadius: '10px', backgroundColor: isConfirmDeleteLoading ? '#ccc' : '#E53935', color: 'white', fontWeight: 'bold', cursor: isConfirmDeleteLoading ? 'wait' : 'pointer' }}
              >
                {isConfirmDeleteLoading ? '삭제 중...' : '예'}
              </button>
              <button
                type="button"
                onClick={() => setPendingDeleteSessionId(null)}
                disabled={isConfirmDeleteLoading}
                style={{ minWidth: '96px', padding: '11px 18px', border: '1px solid #ddd', borderRadius: '10px', backgroundColor: 'white', color: '#333', fontWeight: 'bold', cursor: isConfirmDeleteLoading ? 'not-allowed' : 'pointer' }}
              >
                아니오
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatPage;