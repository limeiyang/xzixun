<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-box">
        <h2>用户登录</h2>
        <form @submit.prevent="handleLogin">
          <div class="form-group">
            <label>用户名</label>
            <input type="text" v-model="username" placeholder="请输入用户名" required />
          </div>
          <div class="form-group">
            <label>密码</label>
            <input type="password" v-model="password" placeholder="请输入密码" required />
          </div>
          <button type="submit" class="login-btn">登录</button>
        </form>
        <p class="register-link">还没有账号？<a href="/user/register">立即注册</a></p>
        <p class="admin-link"><a href="/admin/login">管理员登录</a></p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { authAPI } from '../api'
import { userStore } from '../stores/userStore'

const router = useRouter()
const username = ref('')
const password = ref('')

const handleLogin = async () => {
  try {
    const response = await authAPI.login({ username: username.value, password: password.value })
    userStore.login(response.data.user, response.data.token)
    router.push('/user/dashboard')
  } catch (error) {
    alert(error.response?.data?.message || '登录失败')
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #c41e3a 0%, #8b0000 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-container {
  width: 100%;
  max-width: 400px;
  padding: 20px;
}

.login-box {
  background: white;
  padding: 40px;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0,0,0,0.2);
}

.login-box h2 {
  text-align: center;
  color: #333;
  margin: 0 0 30px;
  font-size: 24px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: #666;
  font-size: 14px;
}

.form-group input {
  width: 100%;
  padding: 12px 15px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
  transition: border-color 0.3s;
}

.form-group input:focus {
  outline: none;
  border-color: #c41e3a;
}

.login-btn {
  width: 100%;
  padding: 12px;
  background: linear-gradient(135deg, #c41e3a 0%, #8b0000 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: opacity 0.3s;
}

.login-btn:hover {
  opacity: 0.9;
}

.register-link {
  text-align: center;
  margin: 20px 0 10px;
  color: #666;
  font-size: 14px;
}

.register-link a {
  color: #c41e3a;
  text-decoration: none;
}

.admin-link {
  text-align: center;
  margin: 10px 0 0;
  color: #666;
  font-size: 14px;
}

.admin-link a {
  color: #666;
  text-decoration: none;
}
</style>