// src/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000', // 백엔드 친구가 알려준 서버 주소
});

export default api;