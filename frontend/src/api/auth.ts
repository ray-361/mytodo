import request from '../utils/request'

export interface LoginData {
  username: string
  password: string
}

export interface RegisterData {
  username: string
  email?: string
  password: string
}

export interface User {
  id: string
  username: string
  email: string | null
  avatarUrl: string | null
  createdAt: string
}

export const authApi = {
  // 登录
  login(data: LoginData) {
    return request.post('/auth/login', data)
  },

  // 注册
  register(data: RegisterData) {
    return request.post('/auth/register', data)
  },

  // 获取用户信息
  getProfile() {
    return request.get('/auth/profile')
  }
}

export default authApi
