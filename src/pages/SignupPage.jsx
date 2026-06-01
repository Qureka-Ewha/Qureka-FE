import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useModal } from '../context/ModalContext';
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
  const { showAlert } = useModal();

  const handleSignup = async (e) => {
    e.preventDefault();
    
    // 학년이 선택되지 않았을 경우(빈 문자열)를 걸러냅니다.
    if (!grade) {
      await showAlert("학년을 선택해주세요.");
      return;
    }

    // 서버에 보낼 데이터 (grade에는 '1', '2', '3', '4' 같은 숫자 형태의 문자열이 들어갑니다)
    const userData = {
      email: email,
      password: password,
      nickname: nickname,
      department: department,
      // 백엔드에서 숫자형(Integer)을 강제로 요구한다면 Number(grade)로 감싸주시면 됩니다.
      grade: grade 
    };

    try {
      const response = await fetch('http://127.0.0.1:8000/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });

      if (response.ok) {
        await showAlert(`${nickname}님, 가입을 축하드립니다!`);
        navigate('/login');
      } else {
        const errorData = await response.json();
        await showAlert(`가입 실패: ${errorData.detail || '입력 정보를 다시 확인해주세요.'}`);
      }
    } catch (error) {
      console.error("서버 연결 에러:", error);
      await showAlert("서버와 연결할 수 없습니다.");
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
                
                {/* 🌟 핵심 변경 부분: 드롭다운(Select) UI */}
                <select 
                  value={grade} 
                  onChange={(e) => setGrade(e.target.value)} 
                  required 
                  style={{...inputStyle, cursor: 'pointer', appearance: 'auto'}} // 기본 inputStyle에 마우스 커서 등 디테일 추가
                >
                  <option value="" disabled>학년 선택</option>
                  <option value="1">1학년</option>
                  <option value="2">2학년</option>
                  <option value="3">3학년</option>
                  <option value="4">4학년 이상</option>
                </select>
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