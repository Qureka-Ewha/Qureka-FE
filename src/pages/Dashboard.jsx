import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
// import api from '../api'; // 백엔드 통신용 axios 설정이 있다면 주석을 해제하세요.

const Dashboard = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const navigate = useNavigate();

  // 1. 전체 컨테이너
  const containerStyle = {
    display: 'flex',
    minHeight: '100vh',
    width: '100vw',
    fontFamily: 'sans-serif',
    backgroundColor: '#f8f9fa',
    overflowX: 'hidden'
  };

  // 2. 왼쪽 사이드바
  const sidebarStyle = {
    width: '260px',
    minWidth: '260px',
    backgroundColor: '#4CAF50',
    color: 'white',
    padding: '30px',
    display: 'flex',
    flexDirection: 'column',
    backgroundImage: 'linear-gradient(180deg, #4CAF50 0%, #2E7D32 100%)',
    boxSizing: 'border-box'
  };

  // 3. 메인 영역
  const mainAreaStyle = {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#f8f9fa'
  };

  // 4. 콘텐츠 내부 박스
  const contentWrapperStyle = {
    padding: '40px',
    display: 'flex',
    flexDirection: 'column',
    gap: '30px',
    width: '100%',
    boxSizing: 'border-box'
  };

  // 5. 섹션 카드 스타일
  const sectionCardStyle = {
    backgroundColor: 'white',
    padding: '30px',
    borderRadius: '12px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
    width: '100%',
    boxSizing: 'border-box'
  };

  // 파일 선택 함수
  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  // [추가됨] 서버로 파일을 전송하는 핵심 함수
  const handleUpload = async () => {
    if (!selectedFile) {
      alert("파일을 먼저 선택해주세요!");
      return;
    }

    const fileName = selectedFile.name.toLowerCase();
    const isPDF = fileName.endsWith('.pdf');
    const isAudio = fileName.endsWith('.mp3') || fileName.endsWith('.wav') || fileName.endsWith('.m4a');

    if (!isPDF && !isAudio) {
      alert("PDF 또는 음성 파일(MP3, WAV, M4A)만 업로드 가능합니다.");
      return;
    }

    // 서버로 보낼 바구니 생성
    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('file_type', isPDF ? 'pdf' : 'audio'); // 백엔드 구분용 데이터

    try {
      alert(`${selectedFile.name} 분석을 시작합니다. 잠시만 기다려주세요!`);

      /* // 실제 백엔드 연동 시 아래 주석을 해제하세요
      const response = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      console.log("서버 응답:", response.data);
      */

      console.log("업로드 로직 작동 확인 (백엔드 연동 전 단계)");
    } catch (error) {
      console.error("업로드 실패:", error);
      alert("서버와 통신 중 오류가 발생했습니다.");
    }
  };

  // 로그아웃
  const handleLogout = () => {
    // 나중에 여기에 세션 삭제나 토큰 삭제 로직이 들어갈 예정입니다.
    if (window.confirm("로그아웃 하시겠습니까?")) {
      alert("로그아웃 되었습니다.");
      navigate('/login'); // 4. 로그인 페이지로 이동 (경로가 '/'라면 '/'로 수정)
    }
  };

  return (
    <div style={containerStyle}>
      <aside style={sidebarStyle}>
        <h1 style={{ fontSize: '24px', marginBottom: '40px' }}>Qureka</h1>
        <nav style={{ flex: 1 }}>
          <div style={{ padding: '12px', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: '8px', marginBottom: '10px' }}>
            🏠 대시보드 홈
          </div>
          <div style={{ padding: '12px', opacity: 0.8 }}>📂 내 강의 노트</div>
          <div style={{ padding: '12px', opacity: 0.8 }}>⚙️ 설정</div>
        </nav>
        {/* 5. 로그아웃 버튼에 onClick 연결 */}
        <button
          onClick={handleLogout}
          style={{
            padding: '10px',
            backgroundColor: 'white',
            color: '#4CAF50',
            border: 'none',
            borderRadius: '6px',
            fontWeight: 'bold',
            cursor: 'pointer' // 마우스 올리면 손가락 모양으로
          }}
        >
          로그아웃
        </button>
      </aside>

      <div style={mainAreaStyle}>
        <header style={{
          height: '70px',
          backgroundColor: 'white',
          display: 'flex',
          alignItems: 'center',
          padding: '0 40px',
          justifyContent: 'space-between',
          borderBottom: '1px solid #eee'
        }}>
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

          <section style={{
            ...sectionCardStyle,
            border: '2px dashed #4CAF50',
            backgroundColor: '#f0f9f0',
            textAlign: 'center',
            padding: '80px 40px'
          }}>
            <h3 style={{ fontSize: '24px', marginBottom: '15px' }}>새로운 학습 파일 업로드</h3>
            <p style={{ color: '#666', marginBottom: '30px' }}>
              파일을 업로드하면 AI 소크라테스가 분석을 시작합니다. (최대 50MB)
            </p>

            <input
              type="file"
              id="file-upload" // id를 label의 htmlFor와 일치시켰습니다
              accept=".pdf, .mp3, .wav, .m4a"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
            <label htmlFor="file-upload" style={{
              padding: '15px 60px', backgroundColor: '#4CAF50', color: 'white',
              borderRadius: '30px', fontWeight: 'bold', cursor: 'pointer', display: 'inline-block'
            }}>
              {selectedFile ? '파일 다시 선택' : '파일 탐색기 열기'}
            </label>

            {selectedFile && (
              <div style={{ marginTop: '20px' }}>
                <p style={{ fontWeight: 'bold', color: '#333' }}>선택됨: {selectedFile.name}</p>
                <button
                  onClick={handleUpload} // 버튼 클릭 시 handleUpload 실행
                  style={{
                    padding: '12px 40px', backgroundColor: '#333', color: 'white',
                    border: 'none', borderRadius: '30px', cursor: 'pointer', fontWeight: 'bold', marginTop: '10px'
                  }}
                >
                  분석 프로세스 시작
                </button>
              </div>
            )}
          </section>

          <div style={sectionCardStyle}>
            <h4 style={{ margin: '0 0 20px 0' }}>최근 학습 활동</h4>
            <div style={{ borderTop: '1px solid #eee', padding: '15px 0', color: '#888' }}>
              아직 활동 내역이 없습니다. 첫 번째 파일을 업로드해보세요!
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;