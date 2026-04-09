import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const MyPage = () => {
  const navigate = useNavigate();

  // 🌟 입력값 상태 관리
  const [email, setEmail] = useState(''); // 이메일은 수정 불가 (보여주기만)
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);

  // 🌟 1. 화면 켜질 때 내 정보 불러오기 (GET)
  useEffect(() => {
    const fetchMyInfo = async () => {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        alert("로그인이 필요합니다.");
        navigate('/login');
        return;
      }

      try {
        const res = await fetch('http://127.0.0.1:8000/users/me', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (res.ok) {
          const data = await res.json();
          setEmail(data.email);       // 백엔드에서 받은 이메일 세팅
          setNickname(data.nickname); // 백엔드에서 받은 원래 닉네임 세팅
        } else {
          alert("정보를 불러오는데 실패했습니다.");
        }
      } catch (error) {
        console.error("내 정보 불러오기 에러:", error);
      }
    };

    fetchMyInfo();
  }, [navigate]);

  // 🌟 2. 수정된 정보 저장하기 (PATCH)
  const handleSave = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const token = localStorage.getItem('accessToken');
    const formData = new FormData();
    
    // 닉네임이나 비밀번호를 새로 입력했을 때만 전송
    if (nickname) formData.append("new_nickname", nickname);
    if (password) formData.append("new_password", password);

    try {
      const res = await fetch('http://127.0.0.1:8000/users/me', {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      if (res.ok) {
        alert("정보가 성공적으로 수정되었습니다! 변경된 정보를 위해 다시 로그인해주세요.");
        localStorage.removeItem('accessToken'); // 토큰 지우고
        navigate('/login'); // 로그인 창으로 쫓아내기!
      } else {
        alert("수정에 실패했습니다.");
      }
    } catch (error) {
      console.error("수정 에러:", error);
      alert("서버와 통신할 수 없습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const containerStyle = { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f4f7f6', fontFamily: 'sans-serif' };
  const cardStyle = { backgroundColor: 'white', padding: '50px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', width: '400px' };
  const inputStyle = { width: '100%', padding: '14px', marginBottom: '20px', border: '1px solid #ddd', borderRadius: '8px', boxSizing: 'border-box', fontSize: '15px' };
  const labelStyle = { display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#555', fontSize: '14px' };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <h2 style={{ textAlign: 'center', color: '#2E7D32', marginBottom: '30px', fontSize: '24px' }}>👤 개인 정보 수정</h2>
        
        <form onSubmit={handleSave}>
          <div>
            <label style={labelStyle}>이메일 (수정 불가)</label>
            <input 
              type="email" 
              value={email} 
              disabled 
              style={{ ...inputStyle, backgroundColor: '#f0f0f0', color: '#888', cursor: 'not-allowed' }} 
            />
          </div>

          <div>
            <label style={labelStyle}>새로운 닉네임</label>
            <input 
              type="text" 
              value={nickname} 
              onChange={(e) => setNickname(e.target.value)} 
              placeholder="변경할 닉네임을 입력하세요"
              style={inputStyle} 
            />
          </div>

          <div>
            <label style={labelStyle}>새로운 비밀번호 (변경 시에만 입력)</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              placeholder="변경할 비밀번호를 입력하세요"
              style={inputStyle} 
            />
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
            <button 
              type="button" 
              onClick={() => navigate('/dashboard')}
              style={{ flex: 1, padding: '14px', backgroundColor: '#f0f0f0', color: '#555', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '15px' }}
            >
              취소
            </button>
            <button 
              type="submit" 
              disabled={isLoading}
              style={{ flex: 1, padding: '14px', backgroundColor: isLoading ? '#ccc' : '#4CAF50', color: 'white', border: 'none', borderRadius: '8px', cursor: isLoading ? 'not-allowed' : 'pointer', fontWeight: 'bold', fontSize: '15px' }}
            >
              {isLoading ? '저장 중...' : '저장하기'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MyPage;