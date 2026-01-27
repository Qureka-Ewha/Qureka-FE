import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const inputStyle = {
  width: '100%',
  padding: '15px', // 조금 더 큼직하게 변경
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

  const handleLogin = (e) => {
    e.preventDefault();
    console.log("로그인 정보:", { email, password });
    alert("로그인 성공!");
    navigate('/dashboard');
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100vw', fontFamily: 'sans-serif' }}>
      
      {/* [왼쪽] 브랜드 섹션: 화면의 절반을 꽉 채움 */}
      <div style={{
        flex: 1,
        backgroundColor: '#4CAF50',
        backgroundImage: 'linear-gradient(135deg, #4CAF50 0%, #2E7D32 100%)',
        color: 'white',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '80px',
        boxSizing: 'border-box'
      }}>
        <h1 style={{ fontSize: '4rem', marginBottom: '20px', fontWeight: 'bold' }}>Qureka</h1>
        <p style={{ fontSize: '1.5rem', lineHeight: '1.6', opacity: 0.9 }}>
          질문의 힘으로 깨어나는 학습의 즐거움.<br />
          소크라테스식 AI와 함께 당신의 잠재력을 깨워보세요.
        </p>
      </div>

      {/* [오른쪽] 로그인 폼 섹션: 나머지 절반을 꽉 채움 */}
      <div style={{
        flex: 2,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'white',
        padding: '60px',
        boxSizing: 'border-box'
      }}>
        {/* 폼 박스 자체도 화면 비율에 맞춰 적절히 넓게 설정 */}
        <div style={{ width: '100%', maxWidth: '500px' }}>
          <h2 style={{ fontSize: '32px', marginBottom: '10px', fontWeight: 'bold' }}>반갑습니다!</h2>
          <p style={{ color: '#666', marginBottom: '40px' }}>서비스 이용을 위해 로그인을 해주세요.</p>

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: '25px' }}>
              <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>이메일 주소</label>
              <input 
                type="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                required 
                style={inputStyle} 
                placeholder="example@email.com"
              />
            </div>
            <div style={{ marginBottom: '10px' }}>
              <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>비밀번호</label>
              <input 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required 
                style={inputStyle} 
                placeholder="비밀번호를 입력하세요"
              />
            </div>
            <button type="submit" style={buttonStyle}>로그인하기</button>
          </form>

          <div style={{ marginTop: '30px', textAlign: 'center' }}>
            <p style={{ color: '#666' }}>
              아직 계정이 없으신가요? 
              <Link to="/signup" style={{ color: '#4CAF50', marginLeft: '10px', fontWeight: 'bold', textDecoration: 'none' }}>
                회원가입 하기
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;