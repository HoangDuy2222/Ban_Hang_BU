import axios from 'axios';

export const axiosClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  timeout: 10000,
  withCredentials: true, // Quan trọng: Cho phép gửi và nhận Cookie
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: Gắn Token từ localStorage vào Header
axiosClient.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('pharmaflow_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor: Xử lý khi Token hết hạn (401)
axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Nếu nhận lỗi 401 (Unauthorized) - thường là do Token hết hạn
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      if (typeof window !== 'undefined') {
        // Tránh vòng lặp chuyển hướng nếu đang ở trang login
        if (!window.location.pathname.includes('/login')) {
          localStorage.removeItem('pharmaflow_user'); // Xóa thông tin user cục bộ
          window.location.href = '/login'; // Chuyển hướng về trang đăng nhập
        }
      }
    }

    return Promise.reject(error);
  }
);
