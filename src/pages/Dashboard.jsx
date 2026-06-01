import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from "jwt-decode";
import { useModal } from '../context/ModalContext';
import logo from '../assets/logo.png';

const Dashboard = () => {
  const navigate = useNavigate();
  const { showAlert, showConfirm, showPrompt } = useModal();
  
  // 업로드 관련 상태
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false); 
  const [isPollingExtraction, setIsPollingExtraction] = useState(false);
  const [extractedText, setExtractedText] = useState("");
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [uploadedReviewFiles, setUploadedReviewFiles] = useState([]);
  const [reviewFileIndex, setReviewFileIndex] = useState(0);

  // 대시보드 데이터 상태
  const [recentSessions, setRecentSessions] = useState([]);

  // 🌟 프로필 관련 상태 (메뉴 열림/닫힘 및 사용자 이름)
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [userName, setUserName] = useState("학습자"); // 기본값 설정

  // 초기 데이터 불러오기 (토큰에서 이름 꺼내기 + 세션 목록 가져오기)
  useEffect(() => {
    const init = async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      await showAlert("로그인이 필요합니다.");
      navigate('/login');
      return;
    }

    // 🌟 토큰을 분해해서 이름 꺼내기 로직
    try {
      const decoded = jwtDecode(token);
      // 백엔드에서 토큰에 넣어준 이름 필드(name 또는 username 등)를 사용합니다.
      if (decoded.name) {
        setUserName(decoded.name);
      } else if (decoded.username) {
        setUserName(decoded.username);
      }
    } catch (error) {
      console.error("토큰 해독 에러:", error);
    }

    // 세션 목록 가져오기
    const fetchSessions = async () => {
      try {
        const res = await fetch('http://127.0.0.1:8000/chat/sessions', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setRecentSessions(data); 
        }
      } catch (error) {
        console.error("세션 목록 불러오기 에러:", error);
      }
    };
    
    fetchSessions();
    };
    init();
  }, [navigate, showAlert]);

  // --- 드래그 앤 드롭 업로드 함수들 ---
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const nextFiles = Array.from(e.target.files);
      setSelectedFiles((prev) => {
        const existingKeys = new Set(prev.map((file) => `${file.name}-${file.size}-${file.lastModified}`));
        const filesToAdd = nextFiles.filter((file) => !existingKeys.has(`${file.name}-${file.size}-${file.lastModified}`));
        return [...prev, ...filesToAdd];
      });
      e.target.value = "";
    }
  };
  const handleDragEnter = (e) => { e.preventDefault(); e.stopPropagation(); setIsDragging(true); };
  const handleDragLeave = (e) => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); };
  const handleDragOver = (e) => { e.preventDefault(); e.stopPropagation(); };
  const handleDrop = (e) => {
    e.preventDefault(); e.stopPropagation(); setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFiles = Array.from(e.dataTransfer.files);
      setSelectedFiles((prev) => {
        const existingKeys = new Set(prev.map((file) => `${file.name}-${file.size}-${file.lastModified}`));
        const filesToAdd = droppedFiles.filter((file) => !existingKeys.has(`${file.name}-${file.size}-${file.lastModified}`));
        return [...prev, ...filesToAdd];
      });
    }
  };

  const currentReviewFile = uploadedReviewFiles[reviewFileIndex];
  const isLastReviewFile = reviewFileIndex === uploadedReviewFiles.length - 1;

  // 파일 업로드 후 모든 파일의 텍스트 추출 상태를 주기적으로 확인하는 폴링 함수
  const startExtractionPolling = async (files, token) => {
    setIsPollingExtraction(true);
    setExtractedText("");
    setIsReviewModalOpen(false);

    const poll = async () => {
      try {
        const statuses = await Promise.all(files.map(async (file) => {
          // BE 스펙: GET /files/upload/{file_id}/extraction
          // 응답: { file_id, pending, failure, extracted_text }
          const res = await fetch(`http://127.0.0.1:8000/files/upload/${file.file_id}/extraction`, {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });

          if (!res.ok) {
            throw new Error("텍스트 추출 상태 조회 실패");
          }

          const data = await res.json();
          return {
            fileId: file.file_id,
            filename: file.filename,
            pending: data.pending,
            failure: data.failure,
            extractedText: data.extracted_text || "",
          };
        }));

        const failedFile = statuses.find((file) => file.failure);
        if (failedFile) {
          setIsPollingExtraction(false);
          await showAlert(`텍스트 추출에 실패했습니다: ${failedFile.filename}`);
          return;
        }

        if (statuses.every((file) => !file.pending)) {
          const reviewFiles = statuses.map((file) => ({
            fileId: file.fileId,
            filename: file.filename,
            extractedText: file.extractedText,
            isConfirmed: false,
          }));

          setIsPollingExtraction(false);
          setUploadedReviewFiles(reviewFiles);
          setReviewFileIndex(0);
          setExtractedText(reviewFiles[0]?.extractedText || "");
          setIsReviewModalOpen(true);
        } else {
          // 2.5초 후 다시 조회
          setTimeout(poll, 2500);
        }
      } catch (error) {
        console.error("텍스트 추출 폴링 에러:", error);
        setIsPollingExtraction(false);
        await showAlert("텍스트 분석 상태를 확인하는 중 오류가 발생했습니다.");
      }
    };

    poll();
  };

  const handleUploadClick = async () => {
    if (selectedFiles.length === 0) {
      await showAlert('파일을 먼저 선택해주세요!');
      return;
    }
    const title = await showPrompt('이 파일들의 강의 제목을 입력해주세요:', '나의 첫번째 강의');
    if (title === null) return;
    const trimmed = title.trim();
    if (!trimmed) {
      await showAlert('강의 제목을 입력해주세요.');
      return;
    }
    executeUpload(trimmed);
  };

  const continueAfterUploadSuccess = (uploadedFiles, token) => {
    if (uploadedFiles.every((file) => file.extraction_pending === false)) {
      const reviewFiles = uploadedFiles.map((file) => ({
        fileId: file.file_id,
        filename: file.filename,
        extractedText: file.extracted_text || '',
        isConfirmed: false,
      }));

      setUploadedReviewFiles(reviewFiles);
      setReviewFileIndex(0);
      setExtractedText(reviewFiles[0]?.extractedText || '');
      setIsReviewModalOpen(true);
    } else {
      startExtractionPolling(uploadedFiles, token);
    }
  };

  const executeUpload = async (lectureTitle) => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      await showAlert("로그인이 필요합니다.");
      navigate('/login');
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      selectedFiles.forEach((file) => {
        formData.append('files', file);
      });
      formData.append('lecture_title', lectureTitle);

      const uploadRes = await fetch('http://127.0.0.1:8000/files/upload', {
        method: 'POST',
        body: formData,
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!uploadRes.ok) {
        const err = await uploadRes.json().catch(() => null);
        throw new Error(err?.detail || "업로드 실패");
      }
      const uploadData = await uploadRes.json();
      const uploadedFiles = uploadData.uploaded_files || [];
      if (uploadedFiles.length === 0) throw new Error("업로드된 파일 정보를 찾을 수 없습니다.");

      await showAlert("업로드 완료! AI가 문서를 분석 중입니다. 잠시만 기다려주세요.");
      continueAfterUploadSuccess(uploadedFiles, token);

    } catch (error) {
      console.error("에러 발생:", error);
      await showAlert(error.message || "서버 통신 중 오류가 발생했습니다.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleCancelReview = () => {
    setIsReviewModalOpen(false);
    setExtractedText("");
    setUploadedReviewFiles([]);
    setReviewFileIndex(0);
  };

  const handleExtractedTextChange = (value) => {
    setExtractedText(value);
    setUploadedReviewFiles((prev) => prev.map((file, index) => (
      index === reviewFileIndex ? { ...file, extractedText: value } : file
    )));
  };

  const handleConfirm = async () => {
    if (!currentReviewFile) return;

    const token = localStorage.getItem('accessToken');
    if (!token) {
      await showAlert("로그인이 만료되었습니다. 다시 로그인해주세요.");
      navigate('/login');
      return;
    }

    setIsSubmittingReview(true);
    try {
      const textFormData = new FormData();
      textFormData.append('text_content', extractedText);

      const saveRes = await fetch(`http://127.0.0.1:8000/files/upload/${currentReviewFile.fileId}/text`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: textFormData,
      });

      if (!saveRes.ok) {
        throw new Error("수정 텍스트 저장 실패");
      }

      const res = await fetch(`http://127.0.0.1:8000/files/confirm/${currentReviewFile.fileId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (res.status === 409) {
        await showAlert("아직 분석 중입니다. 잠시 후 다시 시도해 주세요.");
        return;
      }

      if (!res.ok) {
        throw new Error("확정 실패");
      }

      const data = await res.json();

      if (!isLastReviewFile) {
        const nextIndex = reviewFileIndex + 1;
        setUploadedReviewFiles((prev) => prev.map((file, index) => (
          index === reviewFileIndex ? { ...file, extractedText, isConfirmed: true } : file
        )));
        setReviewFileIndex(nextIndex);
        setExtractedText(uploadedReviewFiles[nextIndex]?.extractedText || "");
        return;
      }

      if (data.status === "awaiting_other_files") {
        await showAlert(data.message || "아직 검토가 필요한 파일이 있습니다.");
        return;
      }

      navigate('/chat', {
        state: { sessionId: data.session_id, firstQuestion: data.first_question },
      });
    } catch (error) {
      console.error("확정 처리 중 에러:", error);
      await showAlert("확정 처리 중 오류가 발생했습니다.");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleLogout = async () => {
    const ok = await showConfirm("로그아웃 하시겠습니까?");
    if (ok) {
      localStorage.removeItem('accessToken');
      navigate('/login');
    }
  };

  const containerStyle = { display: 'flex', minHeight: '100vh', width: '100vw', fontFamily: 'sans-serif', backgroundColor: '#f4f7f6', overflowX: 'hidden' };
  const sidebarStyle = { width: '280px', minWidth: '280px', backgroundColor: '#4CAF50', color: 'white', padding: '30px', display: 'flex', flexDirection: 'column', backgroundImage: 'linear-gradient(180deg, #4CAF50 0%, #2E7D32 100%)', boxSizing: 'border-box' };
  const mainAreaStyle = { flex: 1, display: 'flex', flexDirection: 'column' };
  const contentWrapperStyle = { padding: '40px', display: 'flex', flexDirection: 'column', gap: '40px', width: '100%', boxSizing: 'border-box', maxWidth: '1200px', margin: '0 auto' };
  const sectionCardStyle = { backgroundColor: 'white', padding: '30px', borderRadius: '16px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', width: '100%', boxSizing: 'border-box', transition: 'all 0.3s ease' };

  return (
    <div style={containerStyle}>
      {/* 사이드바 */}
      <aside style={sidebarStyle}>
        <img
          src={logo}
          alt="Qureka"
          style={{
            height: '56px',
            width: 'auto',
            maxWidth: '100%',
            margin: '0 auto 36px',
            objectFit: 'contain',
          }}
        />
        <nav style={{ flex: 1 }}>
          <div style={{ padding: '12px', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: '8px', marginBottom: '10px', cursor: 'pointer', fontWeight: 'bold' }}>🏠 대시보드 홈</div>
          <div onClick={() => navigate('/chat')} style={{ padding: '12px', opacity: 0.8, cursor: 'pointer', transition: '0.2s' }} onMouseEnter={(e) => e.target.style.opacity = 1} onMouseLeave={(e) => e.target.style.opacity = 0.8}>📂 내 강의 노트</div>
          <div style={{ padding: '12px', opacity: 0.8, cursor: 'pointer' }}>⚙️ 시스템 설정</div>
        </nav>
      </aside>

      {/* 메인 영역 */}
      <div style={mainAreaStyle}>
        
        {/* 헤더 영역 (프로필 드롭다운 적용) */}
        <header style={{ height: '70px', backgroundColor: 'white', display: 'flex', alignItems: 'center', padding: '0 40px', justifyContent: 'space-between', borderBottom: '1px solid #eee' }}>
          <h2 style={{ fontSize: '20px', margin: 0, color: '#333' }}>대시보드</h2>
          
          {/* 프로필 토글 버튼 & 메뉴 */}
          <div style={{ position: 'relative' }}>
            <button 
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              style={{ 
                display: 'flex', alignItems: 'center', gap: '10px', background: 'none', border: 'none', 
                cursor: 'pointer', padding: '6px 12px', borderRadius: '30px', transition: 'background-color 0.2s',
                backgroundColor: isProfileOpen ? '#f0f9f0' : 'transparent'
              }}
              onMouseEnter={(e) => !isProfileOpen && (e.currentTarget.style.backgroundColor = '#f9f9f9')}
              onMouseLeave={(e) => !isProfileOpen && (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              {/* 🌟 동그라미 안에 이름의 첫 글자를 띄웁니다 (예: '김' 또는 'J') */}
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#4CAF50', color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold', fontSize: '16px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
                {userName.charAt(0).toUpperCase()} 
              </div>
              
              {/* 🌟 진짜 이름을 띄웁니다 */}
              <span style={{ fontWeight: 'bold', color: '#333', fontSize: '15px' }}>
                {userName}님 <span style={{ fontSize: '12px', color: '#888' }}>{isProfileOpen ? '▲' : '▼'}</span>
              </span>
            </button>

            {/* 드롭다운 메뉴 */}
            {isProfileOpen && (
              <div style={{ 
                position: 'absolute', top: '55px', right: '0', backgroundColor: 'white', 
                boxShadow: '0 8px 24px rgba(0,0,0,0.12)', borderRadius: '12px', overflow: 'hidden', 
                width: '180px', zIndex: 100, border: '1px solid #eee', animation: 'fadeIn 0.2s ease'
              }}>
                <div 
                  onClick={() => navigate('/mypage')}
                  style={{ padding: '16px 20px', cursor: 'pointer', fontSize: '14px', color: '#333', transition: '0.2s', borderBottom: '1px solid #f5f5f5', display: 'flex', gap: '10px', alignItems: 'center' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9f9f9'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                >
                  <span>👤</span> 마이페이지
                </div>
                <div 
                  onClick={handleLogout}
                  style={{ padding: '16px 20px', cursor: 'pointer', fontSize: '14px', color: '#E53935', transition: '0.2s', display: 'flex', gap: '10px', alignItems: 'center' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fff0f0'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                >
                  <span>🚪</span> 로그아웃
                </div>
              </div>
            )}
          </div>
        </header>

        {/* 대시보드 콘텐츠 영역 */}
        <div style={contentWrapperStyle}>
          
          <section>
            <h2 style={{ fontSize: '22px', color: '#333', marginBottom: '15px' }}>📄 새 학습 자료 업로드</h2>
            <div 
              onDragEnter={handleDragEnter} onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}
              style={{ ...sectionCardStyle, border: isDragging ? '3px dashed #2E7D32' : '2px dashed #4CAF50', backgroundColor: isDragging ? '#e8f5e9' : '#f0f9f0', textAlign: 'center', padding: '60px 40px' }}
            >
              <h3 style={{ fontSize: '24px', marginBottom: '15px', color: isDragging ? '#2E7D32' : '#333' }}>
                {isDragging ? '파일들을 여기에 놓아주세요! 📥' : '강의자료(PDF, 음성, TXT) 파일들을 여기에 드롭하세요.'}
              </h3>
              <p style={{ color: '#666', marginBottom: '30px' }}>파일을 여러 개 끌어다 놓거나 아래 버튼을 눌러 선택해주세요. (파일당 최대 50MB)</p>
              <p style={{ fontSize: '13px', color: '#666', marginTop: '10px', textAlign: 'center' }}>💡 음성 파일을 업로드 할 때는 정확도를 높이기 위해 해당 강의의 PDF 자료를 함께 올려주세요.</p>

              <input type="file" id="file-upload" accept=".pdf, .mp3, .wav, .m4a, .txt" multiple onChange={handleFileChange} style={{ display: 'none' }} disabled={isUploading} />
              <label htmlFor="file-upload" style={{ padding: '15px 40px', backgroundColor: isUploading ? '#ccc' : '#4CAF50', color: 'white', borderRadius: '30px', fontWeight: 'bold', cursor: isUploading ? 'not-allowed' : 'pointer', display: 'inline-block', transition: '0.2s', boxShadow: '0 4px 10px rgba(76, 175, 80, 0.3)' }}>
                📁 파일 선택
              </label>

              {selectedFiles.length > 0 && (
                <div style={{ marginTop: '25px', padding: '18px', backgroundColor: 'white', borderRadius: '12px', display: 'inline-block', minWidth: 'min(520px, 100%)', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                  <p style={{ fontWeight: 'bold', color: '#333', margin: '0 0 12px 0' }}>✅ 선택된 파일 {selectedFiles.length}개</p>
                  <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 16px', textAlign: 'left', maxHeight: '140px', overflowY: 'auto' }}>
                    {selectedFiles.map((file, index) => (
                      <li key={`${file.name}-${file.size}-${index}`} style={{ padding: '8px 10px', borderRadius: '8px', backgroundColor: '#f7faf7', color: '#444', fontSize: '13px', marginBottom: '6px', display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>📎 {file.name}</span>
                        <span style={{ color: '#888', flexShrink: 0 }}>{(file.size / 1024 / 1024).toFixed(2)}MB</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={handleUploadClick}
                    disabled={isUploading || isPollingExtraction}
                    style={{
                      padding: '10px 30px',
                      backgroundColor: isUploading || isPollingExtraction ? '#888' : '#333',
                      color: 'white',
                      border: 'none',
                      borderRadius: '20px',
                      cursor: isUploading || isPollingExtraction ? 'not-allowed' : 'pointer',
                      fontWeight: 'bold',
                      marginRight: '10px',
                    }}
                  >
                    {isUploading
                      ? '파일 업로드 중...⏳'
                      : isPollingExtraction
                        ? 'AI가 문서를 분석 중입니다...⏳'
                        : '✨ 분석 및 소크라테스 학습 시작'}
                  </button>

                  {isPollingExtraction && (
                    <span style={{ fontSize: '13px', color: '#666' }}>
                      모든 파일의 텍스트 분석이 완료되면 검수 화면이 열립니다.
                    </span>
                  )}

                  {extractedText && !isReviewModalOpen && (
                    <p style={{ marginTop: '15px', fontSize: '14px', color: '#2E7D32', fontWeight: 'bold' }}>
                      추출된 텍스트 검수 창이 준비되었습니다.
                    </p>
                  )}
                </div>
              )}
            </div>
          </section>

          <section>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '22px', color: '#333', margin: 0 }}>📚 진행 중인 학습</h2>
              <button style={{ padding: '8px 16px', backgroundColor: 'white', border: '1px solid #4CAF50', color: '#2E7D32', borderRadius: '20px', cursor: 'pointer', fontWeight: 'bold' }}>
                + 새 폴더 생성
              </button>
            </div>
            
            {recentSessions.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', color: '#888', backgroundColor: 'white', borderRadius: '16px', border: '1px dashed #ccc' }}>
                아직 생성된 학습 방이 없습니다. 위에서 파일을 업로드하고 첫 학습을 시작해보세요!
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
                {recentSessions.map(session => (
                  <div 
                    key={session.session_id} 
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
      {isReviewModalOpen && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0, 0, 0, 0.45)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '24px', boxSizing: 'border-box' }}>
          <div style={{ width: 'min(900px, 100%)', maxHeight: '88vh', backgroundColor: 'white', borderRadius: '22px', boxShadow: '0 20px 60px rgba(0,0,0,0.25)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ padding: '24px 30px', borderBottom: '1px solid #e9f3ea', background: 'linear-gradient(135deg, #f0f9f0 0%, #ffffff 100%)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', alignItems: 'flex-start' }}>
                <div>
                  <h2 style={{ margin: 0, color: '#2E7D32', fontSize: '22px' }}>추출 텍스트 검수</h2>
                  <p style={{ margin: '8px 0 0', color: '#666', fontSize: '14px', lineHeight: 1.5 }}>
                    AI가 추출한 내용을 파일별로 확인하고, 틀린 부분이 있다면 직접 수정해 주세요.
                  </p>
                </div>
                <div style={{ padding: '8px 14px', borderRadius: '999px', backgroundColor: '#e8f5e9', color: '#2E7D32', fontWeight: 'bold', fontSize: '13px', flexShrink: 0 }}>
                  {reviewFileIndex + 1} / {uploadedReviewFiles.length}
                </div>
              </div>
              <p style={{ margin: '8px 0 0', color: '#666', fontSize: '14px', lineHeight: 1.5 }}>
                현재 파일: <strong style={{ color: '#333' }}>{currentReviewFile?.filename}</strong>
              </p>
            </div>

            <div style={{ padding: '24px 30px', flex: 1, minHeight: 0 }}>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '14px', overflowX: 'auto', paddingBottom: '4px' }}>
                {uploadedReviewFiles.map((file, index) => (
                  <span
                    key={file.fileId}
                    style={{
                      padding: '7px 11px',
                      borderRadius: '999px',
                      backgroundColor: index === reviewFileIndex ? '#4CAF50' : file.isConfirmed ? '#e8f5e9' : '#f3f4f6',
                      color: index === reviewFileIndex ? 'white' : file.isConfirmed ? '#2E7D32' : '#666',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {file.isConfirmed ? '완료 · ' : ''}{file.filename}
                  </span>
                ))}
              </div>
              <textarea
                value={extractedText}
                onChange={(e) => handleExtractedTextChange(e.target.value)}
                placeholder="추출된 텍스트가 여기에 표시됩니다."
                style={{
                  width: '100%',
                  minHeight: '420px',
                  maxHeight: '55vh',
                  resize: 'vertical',
                  overflowY: 'auto',
                  boxSizing: 'border-box',
                  padding: '18px',
                  border: '1px solid #dfe8df',
                  borderRadius: '14px',
                  outline: 'none',
                  fontSize: '15px',
                  lineHeight: 1.7,
                  color: '#333',
                  backgroundColor: '#fbfdfb',
                  fontFamily: 'inherit',
                  boxShadow: 'inset 0 1px 4px rgba(0,0,0,0.04)',
                }}
              />
            </div>

            <div style={{ padding: '18px 30px 24px', borderTop: '1px solid #f0f0f0', display: 'flex', justifyContent: 'flex-end', gap: '12px', backgroundColor: '#fff' }}>
              <button
                onClick={handleCancelReview}
                disabled={isSubmittingReview}
                style={{
                  padding: '12px 22px',
                  border: '1px solid #ddd',
                  borderRadius: '24px',
                  backgroundColor: 'white',
                  color: '#555',
                  cursor: isSubmittingReview ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold',
                }}
              >
                수정 취소
              </button>
              <button
                onClick={handleConfirm}
                disabled={isSubmittingReview || !extractedText.trim()}
                style={{
                  padding: '12px 26px',
                  border: 'none',
                  borderRadius: '24px',
                  backgroundColor: isSubmittingReview || !extractedText.trim() ? '#bbb' : '#4CAF50',
                  color: 'white',
                  cursor: isSubmittingReview || !extractedText.trim() ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold',
                  boxShadow: '0 6px 14px rgba(76, 175, 80, 0.25)',
                }}
              >
                {isSubmittingReview
                  ? '저장 중...'
                  : isLastReviewFile
                    ? '수정완료 후 채팅방으로 이동'
                    : '이 파일 저장하고 다음 검수'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;