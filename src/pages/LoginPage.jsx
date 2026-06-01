import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useModal } from '../context/ModalContext';
import logo from '../assets/logo.png';

const inputStyle = {
  width: '100%',
  padding: '15px',
  border: '1px solid #ddd',
  borderRadius: '8px',
  boxSizing: 'border-box',
  fontSize: '16px'
};

const buttonStyle = {
  width: '100%',
  padding: '16px',
  backgroundColor: '#4CAF50',
  color: 'white',
  border: 'none',
  borderRadius: '8px',
  fontSize: '18px',
  fontWeight: 'bold',
  cursor: 'pointer',
  marginTop: '20px'
};

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const { showAlert } = useModal();

  const handleLogin = async (e) => {
    e.preventDefault();
    
    // 🌟 1. 백엔드 규칙에 맞게 Form 데이터 만들기
    const formData = new URLSearchParams();
    formData.append('username', email); // 백엔드는 이메일을 'username'이라는 이름표로 기다립니다!
    formData.append('password', password);

    try {
      // 🌟 2. 백엔드 로그인 주소로 전송 (/login)
      const response = await fetch('http://127.0.0.1:8000/login', {
        method: 'POST',
        headers: {
          // JSON이 아니라 Form 형식으로 보낸다고 알려주는 헤더
          'Content-Type': 'application/x-www-form-urlencoded', 
        },
        body: formData, // JSON.stringify() 대신 formData 객체를 그대로 넣습니다.
      });

      // 3. 결과 처리
      if (response.ok) {
        const data = await response.json();
        // 🌟 성공 시 백엔드가 준 토큰을 브라우저에 저장!
        localStorage.setItem('accessToken', data.access_token);
        
        await showAlert('로그인 성공!');
        navigate('/dashboard'); // 대시보드로 이동
      } else {
        const errorData = await response.json();
        await showAlert(`로그인 실패: ${errorData.detail || '이메일 또는 비밀번호가 잘못되었습니다.'}`);
      }
    } catch (error) {
      console.error("서버 연결 에러:", error);
      await showAlert("서버와 연결할 수 없습니다. 백엔드가 켜져있는지 확인해주세요.");
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100vw', fontFamily: 'sans-serif' }}>
      
      {/* [왼쪽] 브랜드 섹션 */}
      <div style={{
        flex: 1, backgroundColor: '#4CAF50', backgroundImage: 'linear-gradient(135deg, #4CAF50 0%, #2E7D32 100%)',
        color: 'white', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '80px', boxSizing: 'border-box'
      }}>
        <img
          src={logo}
          alt="Qureka"
          style={{
            height: '96px',
            width: 'auto',
            maxWidth: '100%',
            marginBottom: '24px',
            objectFit: 'contain',
            alignSelf: 'flex-start',
          }}
        />
        <p style={{ fontSize: '1.3rem', lineHeight: '1.6', opacity: 0.9 }}>
          질문의 힘으로 깨어나는 학습의 즐거움!<br />
          소크라테스식 AI와 함께 당신의 잠재력을 깨워보세요.
        </p>
      </div>

      {/* [오른쪽] 로그인 폼 섹션 */}
      <div style={{ flex: 2, display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundColor: 'white', padding: '60px', boxSizing: 'border-box' }}>
        <div style={{ width: '100%', maxWidth: '500px' }}>
          <h2 style={{ fontSize: '32px', marginBottom: '10px', fontWeight: 'bold' }}>반갑습니다!</h2>
          <p style={{ color: '#666', marginBottom: '40px' }}>서비스 이용을 위해 로그인을 해주세요.</p>

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: '25px' }}>
              <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>이메일 주소</label>
              <input 
                type="email" value={email} onChange={(e) => setEmail(e.target.value)} required 
                style={inputStyle} placeholder="example@email.com"
              />
            </div>
            <div style={{ marginBottom: '10px' }}>
              <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>비밀번호</label>
              <input 
                type="password" value={password} onChange={(e) => setPassword(e.target.value)} required 
                style={inputStyle} placeholder="비밀번호를 입력하세요"
              />
            </div>
            <button type="submit" style={buttonStyle}>로그인하기</button>
          </form>

          <div style={{ marginTop: '30px', textAlign: 'center' }}>
            <p style={{ color: '#666' }}>
              아직 계정이 없으신가요? 
              <Link to="/signup" style={{ color: '#4CAF50', marginLeft: '10px', fontWeight: 'bold', textDecoration: 'none' }}>회원가입 하기</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;