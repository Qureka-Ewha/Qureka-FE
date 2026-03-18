import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const navigate = useNavigate();

  // 로그인 확인
  useEffect(() => {
    if (!localStorage.getItem('accessToken')) {
      alert("로그인이 필요합니다.");
      navigate('/login');
    }
  }, [navigate]);

  // (스타일 코드는 기존과 동일하게 유지)
  const containerStyle = { display: 'flex', minHeight: '100vh', width: '100vw', fontFamily: 'sans-serif', backgroundColor: '#f8f9fa', overflowX: 'hidden' };
  const sidebarStyle = { width: '260px', minWidth: '260px', backgroundColor: '#4CAF50', color: 'white', padding: '30px', display: 'flex', flexDirection: 'column', backgroundImage: 'linear-gradient(180deg, #4CAF50 0%, #2E7D32 100%)', boxSizing: 'border-box' };
  const mainAreaStyle = { flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#f8f9fa' };
  const contentWrapperStyle = { padding: '40px', display: 'flex', flexDirection: 'column', gap: '30px', width: '100%', boxSizing: 'border-box' };
  const sectionCardStyle = { backgroundColor: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', width: '100%', boxSizing: 'border-box' };

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  // 🌟 [핵심] 서버로 파일 전송 -> 확정 -> 채팅창 이동
const handleUpload = async () => {
    if (!selectedFile) return alert("파일을 먼저 선택해주세요!");

    // 테스트를 위해 바로 버튼을 '분석 중...'으로 변경
    setIsUploading(true);

    // 🌟 [임시 UI 테스트용] 1초 뒤에 가짜 데이터를 들고 채팅방으로 쓩 이동!
    setTimeout(() => {
      setIsUploading(false);
      navigate('/chat', {
        state: { 
          sessionId: 999, // 가짜 채팅방 번호
          firstQuestion: "[UI 테스트 모드] 반갑습니다! 화면 디자인이 예쁘게 잘 나왔나요? 아무 메시지나 전송해 보세요!" 
        }
      });
    }, 1000);


    /* =========================================================
       🚨 [진짜 백엔드 통신 코드] 나중에 API 한도가 풀리면 
       위의 setTimeout 부분을 지우고 이 주석을 해제하세요! 🚨
       =========================================================
    const lectureTitle = prompt("이 파일의 강의 제목을 입력해주세요:", "나의 첫번째 강의");
    if (!lectureTitle) {
      setIsUploading(false);
      return; 
    }

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('lecture_title', lectureTitle);
      formData.append('user_id', 1);

      const uploadRes = await fetch('http://127.0.0.1:8000/upload', {
        method: 'POST',
        body: formData,
      });

      if (!uploadRes.ok) throw new Error("업로드 실패");
      const uploadData = await uploadRes.json();
      const fileId = uploadData.file_id;

      alert("업로드 완료! AI가 문서를 읽고 첫 질문을 준비 중입니다...");
      const confirmRes = await fetch(`http://127.0.0.1:8000/confirm/${fileId}`, {
        method: 'POST'
      });

      if (!confirmRes.ok) throw new Error("확정 실패");
      const confirmData = await confirmRes.json();

      navigate('/chat', {
        state: { 
          sessionId: confirmData.session_id, 
          firstQuestion: confirmData.first_question 
        }
      });

    } catch (error) {
      console.error("에러 발생:", error);
      alert("서버 통신 중 오류가 발생했습니다.");
    } finally {
      setIsUploading(false);
    }
    ========================================================= */
  };

  const handleLogout = () => {
    if (window.confirm("로그아웃 하시겠습니까?")) {
      localStorage.removeItem('accessToken');
      alert("로그아웃 되었습니다.");
      navigate('/login');
    }
  };

  return (
    <div style={containerStyle}>
      <aside style={sidebarStyle}>
        <h1 style={{ fontSize: '24px', marginBottom: '40px' }}>Qureka</h1>
        <nav style={{ flex: 1 }}>
          <div style={{ padding: '12px', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: '8px', marginBottom: '10px' }}>🏠 대시보드 홈</div>
          <div style={{ padding: '12px', opacity: 0.8 }}>📂 내 강의 노트</div>
          <div style={{ padding: '12px', opacity: 0.8 }}>⚙️ 설정</div>
        </nav>
        <button onClick={handleLogout} style={{ padding: '10px', backgroundColor: 'white', color: '#4CAF50', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
          로그아웃
        </button>
      </aside>

      <div style={mainAreaStyle}>
        <header style={{ height: '70px', backgroundColor: 'white', display: 'flex', alignItems: 'center', padding: '0 40px', justifyContent: 'space-between', borderBottom: '1px solid #eee' }}>
          <h2 style={{ fontSize: '20px', margin: 0 }}>학습 센터</h2>
          <div style={{ fontWeight: 'bold' }}>신규 학습을 시작해보세요!</div>
        </header>

        <div style={contentWrapperStyle}>
          <div style={{ display: 'flex', gap: '20px', width: '100%' }}>
            {['오늘의 진도', '누적 학습 시간', '최근 성적'].map((title) => (
              <div key={title} style={{ ...sectionCardStyle, flex: 1 }}>
                <p style={{ color: '#888', margin: '0 0 10px 0' }}>{title}</p>
                <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>데이터 없음</p>
              </div>
            ))}
          </div>

          <section style={{ ...sectionCardStyle, border: '2px dashed #4CAF50', backgroundColor: '#f0f9f0', textAlign: 'center', padding: '80px 40px' }}>
            <h3 style={{ fontSize: '24px', marginBottom: '15px' }}>새로운 학습 파일 업로드</h3>
            <p style={{ color: '#666', marginBottom: '30px' }}>파일을 업로드하면 AI 소크라테스가 분석을 시작합니다. (최대 50MB)</p>

            <input type="file" id="file-upload" accept=".pdf, .mp3, .wav, .m4a" onChange={handleFileChange} style={{ display: 'none' }} disabled={isUploading} />
            <label htmlFor="file-upload" style={{ padding: '15px 60px', backgroundColor: isUploading ? '#ccc' : '#4CAF50', color: 'white', borderRadius: '30px', fontWeight: 'bold', cursor: isUploading ? 'not-allowed' : 'pointer', display: 'inline-block' }}>
              {selectedFile ? '파일 다시 선택' : '파일 탐색기 열기'}
            </label>

            {selectedFile && (
              <div style={{ marginTop: '20px' }}>
                <p style={{ fontWeight: 'bold', color: '#333' }}>선택됨: {selectedFile.name}</p>
                <button 
                  onClick={handleUpload} 
                  disabled={isUploading}
                  style={{ padding: '12px 40px', backgroundColor: isUploading ? '#888' : '#333', color: 'white', border: 'none', borderRadius: '30px', cursor: isUploading ? 'not-allowed' : 'pointer', fontWeight: 'bold', marginTop: '10px' }}
                >
                  {isUploading ? '분석 중...' : '분석 프로세스 시작'}
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;