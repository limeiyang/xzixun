import axios from 'axios'

const API_BASE_URL = 'http://localhost:5001/api'

const axiosInstance = axios.create({
  baseURL: API_BASE_URL
})

axiosInstance.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const authAPI = {
  register: (data) => axiosInstance.post('/auth/register', data),
  login: (data) => axiosInstance.post('/auth/login', data),
  adminLogin: (data) => axiosInstance.post('/auth/admin/login', data)
}

export const articleAPI = {
  getAll: () => axiosInstance.get('/articles'),
  getById: (id) => axiosInstance.get(`/articles/${id}`),
  getByCategory: (category) => axiosInstance.get(`/articles/category/${category}`),
  getByUser: (userId) => axiosInstance.get(`/articles/user/${userId}`),
  create: (data) => axiosInstance.post('/articles', data),
  update: (id, data) => axiosInstance.put(`/articles/${id}`, data),
  delete: (id) => axiosInstance.delete(`/articles/${id}`),
  getPending: () => axiosInstance.get('/articles/pending/list'),
  approve: (id) => axiosInstance.put(`/articles/${id}/approve`),
  reject: (id) => axiosInstance.put(`/articles/${id}/reject`)
}

export const userAPI = {
  getAll: () => axiosInstance.get('/users'),
  getById: (id) => axiosInstance.get(`/users/${id}`),
  update: (id, data) => axiosInstance.put(`/users/${id}`, data),
  delete: (id) => axiosInstance.delete(`/users/${id}`),
  applyAuthor: () => axiosInstance.post('/users/apply-author'),
  getApplications: () => axiosInstance.get('/users/applications/list'),
  approveAuthor: (id) => axiosInstance.put(`/users/${id}/approve-author`),
  rejectAuthor: (id) => axiosInstance.put(`/users/${id}/reject-author`),
  grantAuthor: (id) => axiosInstance.put(`/users/${id}/grant-author`),
  revokeAuthor: (id) => axiosInstance.put(`/users/${id}/revoke-author`)
}