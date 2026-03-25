import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from "jwt-decode";
// import ReportChart from '../components/ReportChart'; // 🌟 아까 만든 차트 불러오기

const Dashboard = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  
  // 🌟 [추가됨] 현재 사용자가 파일을 드래그해서 영역 위에 올려두고 있는지 확인하는 상태
  const [isDragging, setIsDragging] = useState(false); 
  
  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem('accessToken')) {
      alert("로그인이 필요합니다.");
      navigate('/login');
    }
  }, [navigate]);

  const containerStyle = { display: 'flex', minHeight: '100vh', width: '100vw', fontFamily: 'sans-serif', backgroundColor: '#f8f9fa', overflowX: 'hidden' };
  const sidebarStyle = { width: '260px', minWidth: '260px', backgroundColor: '#4CAF50', color: 'white', padding: '30px', display: 'flex', flexDirection: 'column', backgroundImage: 'linear-gradient(180deg, #4CAF50 0%, #2E7D32 100%)', boxSizing: 'border-box' };
  const mainAreaStyle = { flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#f8f9fa' };
  const contentWrapperStyle = { padding: '40px', display: 'flex', flexDirection: 'column', gap: '30px', width: '100%', boxSizing: 'border-box' };
  const sectionCardStyle = { backgroundColor: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', width: '100%', boxSizing: 'border-box', transition: 'all 0.3s ease' };

  // 파일 탐색기에서 선택했을 때
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  // 🌟 [드래그 앤 드롭 이벤트 함수들 추가] 🌟
  // 1. 파일을 끌고 영역 안으로 들어올 때
  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  // 2. 영역 밖으로 벗어날 때
  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  // 3. 영역 위에서 마우스가 움직일 때 (필수)
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  // 4. 파일을 마침내 '툭' 하고 떨어뜨렸을 때!
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false); // 드래그 상태 해제
    
    // 떨어뜨린 파일이 있으면 selectedFile에 저장!
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return alert("파일을 먼저 선택해주세요!");

    const lectureTitle = prompt("이 파일의 강의 제목을 입력해주세요:", "나의 첫번째 강의");
    if (!lectureTitle) return;

    const token = localStorage.getItem('accessToken');
    if (!token) return alert("로그인 정보가 없습니다. 다시 로그인해주세요.");
    
    let realUserId;
    try {
      const decodedToken = jwtDecode(token);
      realUserId = decodedToken.user_id; 
    } catch (error) {
      return alert("로그인 정보가 유효하지 않습니다.");
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('lecture_title', lectureTitle);
      formData.append('user_id', realUserId); 

      const uploadRes = await fetch('http://127.0.0.1:8000/files/upload', {
        method: 'POST',
        body: formData,
      });

      if (!uploadRes.ok) throw new Error("업로드 실패");
      const uploadData = await uploadRes.json();
      const fileId = uploadData.file_id;

      alert("업로드 완료! AI가 문서를 읽고 첫 질문을 준비 중입니다...");
      
      const confirmRes = await fetch(`http://127.0.0.1:8000/files/confirm/${fileId}`, {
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
          <div style={{ padding: '12px', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: '8px', marginBottom: '10px', cursor: 'pointer' }}>🏠 대시보드 홈</div>
          <div 
            onClick={() => navigate('/chat')} 
            style={{ padding: '12px', opacity: 0.8, cursor: 'pointer', transition: '0.2s' }}
            onMouseEnter={(e) => e.target.style.opacity = 1} // 마우스 올리면 선명해지는 소소한 디테일!
            onMouseLeave={(e) => e.target.style.opacity = 0.8}
          >
            📂 내 강의 노트
          </div>
          <div style={{ padding: '12px', opacity: 0.8, cursor: 'pointer' }}>⚙️ 설정</div>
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

          {/* 🌟 [드래그 앤 드롭이 적용된 업로드 섹션] 🌟 */}
          <section 
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            style={{ 
              ...sectionCardStyle, 
              // 마우스가 들어오면 선이 두꺼워지고 진해지며, 배경색이 변합니다!
              border: isDragging ? '3px dashed #2E7D32' : '2px dashed #4CAF50', 
              backgroundColor: isDragging ? '#e8f5e9' : '#f0f9f0', 
              textAlign: 'center', 
              padding: '80px 40px' 
            }}
          >
            {/* 드래그 중일 때 텍스트가 바뀝니다! */}
            <h3 style={{ fontSize: '24px', marginBottom: '15px', color: isDragging ? '#2E7D32' : '#333' }}>
              {isDragging ? '파일을 여기에 놓아주세요! 📥' : '새로운 학습 파일 업로드'}
            </h3>
            <p style={{ color: '#666', marginBottom: '30px' }}>
              파일을 끌어다 놓거나 버튼을 눌러 탐색기를 열어주세요. (최대 50MB)
            </p>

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