import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useModal } from '../context/ModalContext';

const MyPage = () => {
  const navigate = useNavigate();
  const { showAlert } = useModal();

  // 🌟 입력값 상태 관리 (필드 대폭 추가!)
  const [email, setEmail] = useState(''); 
  const [nickname, setNickname] = useState('');
  const [department, setDepartment] = useState('');
  const [grade, setGrade] = useState('');
  
  // 보안을 위한 비밀번호 상태
  const [currentPassword, setCurrentPassword] = useState(''); // 필수!
  const [newPassword, setNewPassword] = useState('');         // 선택 (변경 시)
  
  const [isLoading, setIsLoading] = useState(false);

  // 화면 켜질 때 내 정보 불러오기
  useEffect(() => {
    const fetchMyInfo = async () => {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        await showAlert("로그인이 필요합니다.");
        navigate('/login');
        return;
      }

      try {
        const res = await fetch('http://127.0.0.1:8000/users/me', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (res.ok) {
          const data = await res.json();
          setEmail(data.email || '');       
          setNickname(data.nickname || ''); 
          setDepartment(data.department || ''); // 🌟 학과 세팅
          
          // 백엔드에서 만약 숫자(Integer)나 다른 형태로 데이터가 온다면 
          // 안전하게 문자열로 변환하여 저장합니다.
          setGrade(data.grade ? String(data.grade) : ''); // 🌟 학년 세팅
        }
      } catch (error) {
        console.error("내 정보 불러오기 에러:", error);
      }
    };

    fetchMyInfo();
  }, [navigate, showAlert]);

  // 수정된 정보 저장하기
  const handleSave = async (e) => {
    e.preventDefault();

    // 🚨 프론트엔드 1차 방어: 현재 비밀번호 안 적었으면 막기!
    if (!currentPassword) {
      await showAlert("안전한 정보 수정을 위해 '현재 비밀번호'를 꼭 입력해주세요!");
      return;
    }

    if (!grade) {
      await showAlert("학년을 선택해주세요.");
      return;
    }

    setIsLoading(true);
    const token = localStorage.getItem('accessToken');
    const formData = new FormData();
    
    // 백엔드로 보낼 데이터 포장 (current_password는 무조건 보냄)
    formData.append("current_password", currentPassword);
    
    if (nickname) formData.append("new_nickname", nickname);
    if (department) formData.append("new_department", department);
    if (grade) formData.append("new_grade", grade);
    if (newPassword) formData.append("new_password", newPassword);

    try {
      const res = await fetch('http://127.0.0.1:8000/users/me', {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      if (res.ok) {
        await showAlert("정보가 성공적으로 수정되었습니다! 변경된 정보를 위해 다시 로그인해주세요.");
        localStorage.removeItem('accessToken'); 
        navigate('/login'); 
      } else {
        const errorData = await res.json();
        await showAlert(errorData.detail || "정보 수정에 실패했습니다.");
      }
    } catch (error) {
      console.error("수정 에러:", error);
      await showAlert("서버와 통신할 수 없습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const containerStyle = { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', backgroundColor: '#f4f7f6', fontFamily: 'sans-serif', padding: '40px 0' };
  const cardStyle = { backgroundColor: 'white', padding: '40px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', width: '450px' };
  const inputStyle = { width: '100%', padding: '12px', marginBottom: '15px', border: '1px solid #ddd', borderRadius: '8px', boxSizing: 'border-box', fontSize: '15px' };
  const labelStyle = { display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#555', fontSize: '14px' };
  const sectionDividerStyle = { margin: '20px 0', borderBottom: '1px solid #eee' };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <h2 style={{ textAlign: 'center', color: '#2E7D32', marginBottom: '20px', fontSize: '24px' }}>👤 개인 정보 수정</h2>
        <p style={{ textAlign: 'center', color: '#888', marginBottom: '30px', fontSize: '14px' }}>정보를 안전하게 변경하기 위해 현재 비밀번호가 필요합니다.</p>
        
        <form onSubmit={handleSave}>
          <div>
            <label style={labelStyle}>이메일 (아이디)</label>
            <input type="email" value={email} disabled style={{ ...inputStyle, backgroundColor: '#f0f0f0', color: '#888', cursor: 'not-allowed' }} />
          </div>

          <div style={sectionDividerStyle}></div>

          <div>
            <label style={labelStyle}>닉네임</label>
            <input type="text" value={nickname} onChange={(e) => setNickname(e.target.value)} style={inputStyle} />
          </div>

          {/* 🌟 gap을 15px로 살짝 넓혀서 요소 간의 숨통을 트여줍니다 */}
          <div style={{ display: 'flex', gap: '15px' }}>
            
            {/* 🌟 학과: flex: 2 로 설정하여 전체 공간의 약 2/3를 차지하게 만듭니다 */}
            <div style={{ flex: 2 }}>
              <label style={labelStyle}>학과</label>
              <input type="text" value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="예: 컴퓨터공학과" style={inputStyle} />
            </div>
            
            {/* 🌟 학년: flex: 1 로 설정하여 나머지 1/3을 넉넉하게 차지하게 만듭니다 */}
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>학년</label>
              <select 
                value={grade} 
                onChange={(e) => setGrade(e.target.value)} 
                required 
                style={{ 
                  ...inputStyle, 
                  cursor: 'pointer', 
                  appearance: 'auto' /* 폰트와 패딩은 다시 원래의 inputStyle을 따르도록 원상복구! */
                }}
              >
                <option value="" disabled>학년 선택</option>
                <option value="1">1학년</option>
                <option value="2">2학년</option>
                <option value="3">3학년</option>
                <option value="4">4학년 이상</option>
              </select>
            </div>
          </div>

          <div style={sectionDividerStyle}></div>

          <div>
            <label style={labelStyle}>새로운 비밀번호 (변경 시에만 입력)</label>
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="변경할 비밀번호를 입력하세요" style={inputStyle} />
          </div>

          {/* 🚨 보안의 핵심: 현재 비밀번호 확인칸! (빨간색 테두리로 강조) */}
          <div style={{ marginTop: '30px', padding: '20px', backgroundColor: '#fff8f8', borderRadius: '8px', border: '1px solid #ffcdd2' }}>
            <label style={{ ...labelStyle, color: '#d32f2f' }}>🔐 현재 비밀번호 (필수)</label>
            <input 
              type="password" 
              value={currentPassword} 
              onChange={(e) => setCurrentPassword(e.target.value)} 
              placeholder="정보 수정을 위해 현재 비밀번호를 입력해주세요"
              style={{ ...inputStyle, marginBottom: 0, border: '1px solid #ef9a9a' }} 
            />
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
            <button type="button" onClick={() => navigate('/dashboard')} style={{ flex: 1, padding: '14px', backgroundColor: '#f0f0f0', color: '#555', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '15px' }}>
              취소
            </button>
            <button type="submit" disabled={isLoading} style={{ flex: 1, padding: '14px', backgroundColor: isLoading ? '#ccc' : '#4CAF50', color: 'white', border: 'none', borderRadius: '8px', cursor: isLoading ? 'not-allowed' : 'pointer', fontWeight: 'bold', fontSize: '15px' }}>
              {isLoading ? '저장 중...' : '안전하게 저장하기'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MyPage;