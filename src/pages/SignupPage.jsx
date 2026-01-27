import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const inputStyle = {
  width: '100%',
  padding: '14px',
  border: '1px solid #ddd',
  borderRadius: '8px',
  boxSizing: 'border-box',
  fontSize: '15px'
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

const SignupPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [school, setSchool] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const navigate = useNavigate();

  const handleSignup = (e) => {
    e.preventDefault();
    console.log("회원가입 정보:", { email, password, name, school, birthDate });
    alert(`${name}님, 가입을 축하드립니다!`);
    navigate('/login');
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100vw', fontFamily: 'sans-serif' }}>
      
      {/* [왼쪽] 브랜드 섹션 */}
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
        <p style={{ fontSize: '1.5rem', lineHeight: '1.6' }}>
          새로운 학습의 시작.<br />
          당신만을 위한 소크라테스 AI 파트너를 만나보세요.
        </p>
      </div>

      {/* [오른쪽] 회원가입 폼 섹션 */}
      <div style={{
        flex: 2,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'white',
        padding: '60px',
        boxSizing: 'border-box'
      }}>
        <div style={{ width: '100%', maxWidth: '600px' }}>
          <h2 style={{ fontSize: '32px', marginBottom: '10px', fontWeight: 'bold' }}>회원가입</h2>
          <p style={{ color: '#666', marginBottom: '40px' }}>간단한 정보 입력으로 학습을 시작하세요.</p>

          <form onSubmit={handleSignup}>
            <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>이름</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} required style={inputStyle} placeholder="홍길동" />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>생년월일</label>
                <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} required style={inputStyle} />
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>소속 학교</label>
              <input type="text" value={school} onChange={(e) => setSchool(e.target.value)} required style={inputStyle} placeholder="OO대학교" />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>이메일 주소</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required style={inputStyle} placeholder="example@email.com" />
            </div>

            <div style={{ marginBottom: '30px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>비밀번호 설정</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required style={inputStyle} placeholder="8자 이상 입력" />
            </div>

            <button type="submit" style={buttonStyle}>가입 완료하기</button>
          </form>

          <div style={{ marginTop: '30px', textAlign: 'center' }}>
            <p style={{ color: '#666' }}>
              이미 계정이 있으신가요? 
              <Link to="/login" style={{ color: '#4CAF50', marginLeft: '10px', fontWeight: 'bold', textDecoration: 'none' }}>
                로그인 하기
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;