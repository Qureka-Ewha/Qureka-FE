import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import logo from '../assets/logo.png';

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
  const [nickname, setNickname] = useState('');
  const [department, setDepartment] = useState('');
  const [grade, setGrade] = useState('');
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    
    const userData = {
      email: email,
      password: password,
      nickname: nickname,
      department: department,
      grade: grade
    };

    try {
      const response = await fetch('http://127.0.0.1:8000/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });

      if (response.ok) {
        alert(`${nickname}님, 가입을 축하드립니다!`);
        navigate('/login');
      } else {
        const errorData = await response.json();
        alert(`가입 실패: ${errorData.detail || '입력 정보를 다시 확인해주세요.'}`);
      }
    } catch (error) {
      console.error("서버 연결 에러:", error);
      alert("서버와 연결할 수 없습니다.");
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
        <p style={{ fontSize: '1.3rem', lineHeight: '1.6' }}>새로운 학습의 시작!<br />당신만을 위한 소크라테스 AI 파트너를 만나보세요.</p>
      </div>

      {/* [오른쪽] 회원가입 폼 섹션 */}
      <div style={{ flex: 2, display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundColor: 'white', padding: '60px', boxSizing: 'border-box' }}>
        <div style={{ width: '100%', maxWidth: '600px' }}>
          <h2 style={{ fontSize: '32px', marginBottom: '10px', fontWeight: 'bold' }}>회원가입</h2>
          <p style={{ color: '#666', marginBottom: '40px' }}>간단한 정보 입력으로 학습을 시작하세요.</p>

          <form onSubmit={handleSignup}>
            <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>이름(닉네임)</label>
                <input type="text" value={nickname} onChange={(e) => setNickname(e.target.value)} required style={inputStyle} placeholder="홍길동" />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>학년</label>
                <input type="text" value={grade} onChange={(e) => setGrade(e.target.value)} required style={inputStyle} placeholder="1" />
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>소속 학과/학교</label>
              <input type="text" value={department} onChange={(e) => setDepartment(e.target.value)} required style={inputStyle} placeholder="OO대학교 컴퓨터공학과" />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>이메일 주소</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required style={inputStyle} placeholder="example@email.com" />
            </div>

            <div style={{ marginBottom: '30px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>비밀번호 설정</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required style={inputStyle} placeholder="비밀번호 입력" />
            </div>

            <button type="submit" style={buttonStyle}>가입 완료하기</button>
          </form>

          <div style={{ marginTop: '30px', textAlign: 'center' }}>
            <p style={{ color: '#666' }}>
              이미 계정이 있으신가요? 
              <Link to="/login" style={{ color: '#4CAF50', marginLeft: '10px', fontWeight: 'bold', textDecoration: 'none' }}>로그인 하기</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;