import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from "jwt-decode";

const Dashboard = () => {
  const navigate = useNavigate();
  
  // 업로드 관련 상태
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false); 

  // 🌟 [추가됨] 대시보드에서도 내 대화방 목록을 보여주기 위한 상태
  const [recentSessions, setRecentSessions] = useState([]);

  // 🌟 [추가됨] 대시보드 켜질 때 대화방 목록 불러오기
  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      alert("로그인이 필요합니다.");
      navigate('/login');
      return;
    }

    const fetchSessions = async () => {
      try {
        const res = await fetch('http://127.0.0.1:8000/chat/sessions', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setRecentSessions(data); // 백엔드에서 받은 방 목록 저장!
        }
      } catch (error) {
        console.error("세션 목록 불러오기 에러:", error);
      }
    };
    fetchSessions();
  }, [navigate]);

  // --- 드래그 앤 드롭 업로드 함수들 (기존 유지) ---
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) setSelectedFile(e.target.files[0]);
  };
  const handleDragEnter = (e) => { e.preventDefault(); e.stopPropagation(); setIsDragging(true); };
  const handleDragLeave = (e) => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); };
  const handleDragOver = (e) => { e.preventDefault(); e.stopPropagation(); };
  const handleDrop = (e) => {
    e.preventDefault(); e.stopPropagation(); setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) setSelectedFile(e.dataTransfer.files[0]);
  };

  const handleUpload = async () => {
    if (!selectedFile) return alert("파일을 먼저 선택해주세요!");
    const lectureTitle = prompt("이 파일의 강의 제목을 입력해주세요:", "나의 첫번째 강의");
    if (!lectureTitle) return;

    const token = localStorage.getItem('accessToken');
    let realUserId;
    try {
      realUserId = jwtDecode(token).user_id; 
    } catch {
      return alert("로그인 정보가 유효하지 않습니다.");
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('lecture_title', lectureTitle);
      formData.append('user_id', realUserId); 

      const uploadRes = await fetch('http://127.0.0.1:8000/files/upload', {
        method: 'POST', body: formData,
      });

      if (!uploadRes.ok) throw new Error("업로드 실패");
      const uploadData = await uploadRes.json();
      const fileId = uploadData.file_id;

      alert("업로드 완료! AI가 문서를 읽고 첫 질문을 준비 중입니다...");
      
      const confirmRes = await fetch(`http://127.0.0.1:8000/files/confirm/${fileId}`, { method: 'POST' });
      if (!confirmRes.ok) throw new Error("확정 실패");
      const confirmData = await confirmRes.json();

      navigate('/chat', {
        state: { sessionId: confirmData.session_id, firstQuestion: confirmData.first_question }
      });

    } catch (error) {
      console.error("에러 발생:", error);
      alert("서버 통신 중 오류가 발생했습니다.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleLogout = () => {
    if (window.confirm("로그아웃 하시겠습니까?")) {
      localStorage.removeItem('accessToken');
      navigate('/login');
    }
  };

  const containerStyle = { display: 'flex', minHeight: '100vh', width: '100vw', fontFamily: 'sans-serif', backgroundColor: '#f4f7f6', overflowX: 'hidden' };
  const sidebarStyle = { width: '260px', minWidth: '260px', backgroundColor: '#4CAF50', color: 'white', padding: '30px', display: 'flex', flexDirection: 'column', backgroundImage: 'linear-gradient(180deg, #4CAF50 0%, #2E7D32 100%)', boxSizing: 'border-box' };
  const mainAreaStyle = { flex: 1, display: 'flex', flexDirection: 'column' };
  const contentWrapperStyle = { padding: '40px', display: 'flex', flexDirection: 'column', gap: '40px', width: '100%', boxSizing: 'border-box', maxWidth: '1200px', margin: '0 auto' };
  const sectionCardStyle = { backgroundColor: 'white', padding: '30px', borderRadius: '16px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', width: '100%', boxSizing: 'border-box', transition: 'all 0.3s ease' };

  return (
    <div style={containerStyle}>
      <aside style={sidebarStyle}>
        <h1 style={{ fontSize: '26px', marginBottom: '40px', letterSpacing: '1px' }}>Qureka</h1>
        <nav style={{ flex: 1 }}>
          <div style={{ padding: '12px', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: '8px', marginBottom: '10px', cursor: 'pointer', fontWeight: 'bold' }}>🏠 대시보드 홈</div>
          <div onClick={() => navigate('/chat')} style={{ padding: '12px', opacity: 0.8, cursor: 'pointer', transition: '0.2s' }} onMouseEnter={(e) => e.target.style.opacity = 1} onMouseLeave={(e) => e.target.style.opacity = 0.8}>📂 내 강의 노트</div>
          <div style={{ padding: '12px', opacity: 0.8, cursor: 'pointer' }}>⚙️ 설정</div>
        </nav>
        <button onClick={handleLogout} style={{ padding: '12px', backgroundColor: 'white', color: '#4CAF50', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
          로그아웃
        </button>
      </aside>

      <div style={mainAreaStyle}>
        <header style={{ height: '70px', backgroundColor: 'white', display: 'flex', alignItems: 'center', padding: '0 40px', justifyContent: 'space-between', borderBottom: '1px solid #eee' }}>
          <h2 style={{ fontSize: '20px', margin: 0, color: '#333' }}>학습 센터</h2>
          <div style={{ fontWeight: 'bold', color: '#2E7D32', backgroundColor: '#E8F5E9', padding: '8px 16px', borderRadius: '20px' }}>새로운 배움을 시작해볼까요? 🚀</div>
        </header>

        <div style={contentWrapperStyle}>
          
          {/* 🌟 1. 파일 업로드 섹션 (맨 위로 이동!) */}
          <section>
            <h2 style={{ fontSize: '22px', color: '#333', marginBottom: '15px' }}>📄 새 학습 자료 업로드</h2>
            <div 
              onDragEnter={handleDragEnter} onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}
              style={{ ...sectionCardStyle, border: isDragging ? '3px dashed #2E7D32' : '2px dashed #4CAF50', backgroundColor: isDragging ? '#e8f5e9' : '#f0f9f0', textAlign: 'center', padding: '60px 40px' }}
            >
              <h3 style={{ fontSize: '24px', marginBottom: '15px', color: isDragging ? '#2E7D32' : '#333' }}>
                {isDragging ? '파일을 여기에 놓아주세요! 📥' : '강의자료(PDF, 음성)를 드래그 앤 드롭 하세요'}
              </h3>
              <p style={{ color: '#666', marginBottom: '30px' }}>파일을 끌어다 놓거나 아래 버튼을 눌러 탐색기를 열어주세요. (최대 50MB)</p>

              <input type="file" id="file-upload" accept=".pdf, .mp3, .wav, .m4a" onChange={handleFileChange} style={{ display: 'none' }} disabled={isUploading} />
              <label htmlFor="file-upload" style={{ padding: '15px 40px', backgroundColor: isUploading ? '#ccc' : '#4CAF50', color: 'white', borderRadius: '30px', fontWeight: 'bold', cursor: isUploading ? 'not-allowed' : 'pointer', display: 'inline-block', transition: '0.2s', boxShadow: '0 4px 10px rgba(76, 175, 80, 0.3)' }}>
                {selectedFile ? '파일 다시 선택' : '📁 파일 탐색기 열기'}
              </label>

              {selectedFile && (
                <div style={{ marginTop: '25px', padding: '15px', backgroundColor: 'white', borderRadius: '10px', display: 'inline-block', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                  <p style={{ fontWeight: 'bold', color: '#333', margin: '0 0 10px 0' }}>✅ 선택됨: {selectedFile.name}</p>
                  <button onClick={handleUpload} disabled={isUploading} style={{ padding: '10px 30px', backgroundColor: isUploading ? '#888' : '#333', color: 'white', border: 'none', borderRadius: '20px', cursor: isUploading ? 'not-allowed' : 'pointer', fontWeight: 'bold' }}>
                    {isUploading ? '분석 중... 잠시만 기다려주세요⏳' : '✨ 분석 및 소크라테스 학습 시작'}
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* 🌟 2. 내 학습 방 바로가기 (사각형 카드 배열) */}
          <section>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '22px', color: '#333', margin: 0 }}>📚 진행 중인 학습</h2>
              {/* 폴더 추가 버튼 (내일 백엔드 개발 후 기능 연결 예정!) */}
              <button style={{ padding: '8px 16px', backgroundColor: 'white', border: '1px solid #4CAF50', color: '#2E7D32', borderRadius: '20px', cursor: 'pointer', fontWeight: 'bold' }}>
                + 새 폴더 생성
              </button>
            </div>
            
            {recentSessions.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', color: '#888', backgroundColor: 'white', borderRadius: '16px', border: '1px dashed #ccc' }}>
                아직 생성된 학습 방이 없습니다. 위에서 파일을 업로드하고 첫 학습을 시작해보세요!
              </div>
            ) : (
              // 🌟 CSS Grid를 사용해서 카드들을 예쁘게 나열합니다!
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
                {recentSessions.map(session => (
                  <div 
                    key={session.session_id} 
                    // 카드를 클릭하면 채팅방으로 바로 슝! 넘어갑니다.
                    onClick={() => navigate('/chat', { state: { sessionId: session.session_id } })}
                    style={{ 
                      backgroundColor: 'white', padding: '25px', borderRadius: '16px', cursor: 'pointer',
                      boxShadow: '0 4px 10px rgba(0,0,0,0.05)', border: '1px solid #eee',
                      transition: 'transform 0.2s, boxShadow 0.2s', display: 'flex', flexDirection: 'column', gap: '10px'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.1)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 10px rgba(0,0,0,0.05)'; }}
                  >
                    <div style={{ fontSize: '24px' }}>📁</div>
                    <div style={{ fontWeight: 'bold', fontSize: '18px', color: '#333', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {session.title}
                    </div>
                    <div style={{ fontSize: '13px', color: '#888' }}>
                      개설일: {new Date(session.created_at).toLocaleDateString()}
                    </div>
                    <div style={{ marginTop: 'auto', paddingTop: '15px', borderTop: '1px solid #eee', color: '#4CAF50', fontWeight: 'bold', fontSize: '14px', textAlign: 'right' }}>
                      입장하기 ➔
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

        </div>
      </div>
    </div>
  );
};

export default Dashboard;