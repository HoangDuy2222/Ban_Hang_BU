export interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'admin' | 'staff' | 'customer' | 'wholesale';
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export type LoginResponse = AuthResponse;

export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  iat: number;
  exp: number;
}
