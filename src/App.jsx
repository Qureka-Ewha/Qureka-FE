import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ModalProvider } from './context/ModalContext';
import SignupPage from './pages/SignupPage';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import ChatPage from './pages/ChatPage';
import MyPage from './pages/MyPage';

function App() {
  return (
    <ModalProvider>
    <BrowserRouter>
      <Routes>
        {/* 첫 화면(/)에 접속했을 때 로그인 페이지가 나오도록 설정 */}
        <Route path="/" element={<LoginPage />} />
        
        {/* 로그인 */}
        <Route path="/login" element={<LoginPage />} />
        
        {/* 회원가입 */}
        <Route path="/signup" element={<SignupPage />} />

        {/* 대시보드 */}
        <Route path="/dashboard" element={<Dashboard />} />
        
        {/* 채팅화면 */}
        <Route path="/chat" element={<ChatPage />} />

        {/* 마이페이지 */}
        <Route path="/mypage" element={<MyPage />} />
      </Routes>
    </BrowserRouter>
    </ModalProvider>
  );
}

export default App;