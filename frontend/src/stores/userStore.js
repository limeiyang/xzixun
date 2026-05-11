import { reactive } from 'vue'

const state = reactive({
  user: null,
  token: localStorage.getItem('token') || null,
  isAdmin: false
})

export const userStore = {
  state,

  login(user, token) {
    state.user = user
    state.token = token
    state.isAdmin = user.role === 'admin'
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))
  },

  logout() {
    state.user = null
    state.token = null
    state.isAdmin = false
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  },

  init() {
    const user = localStorage.getItem('user')
    if (user) {
      state.user = JSON.parse(user)
      state.isAdmin = state.user.role === 'admin'
    }
  },

  updateUser(updatedUser) {
    if (state.user) {
      state.user = { ...state.user, ...updatedUser }
      localStorage.setItem('user', JSON.stringify(state.user))
    }
  }
}