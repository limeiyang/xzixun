<template>
  <div class="register-page">
    <div class="register-container">
      <div class="register-box">
        <h2>用户注册</h2>
        <form @submit.prevent="handleRegister">
          <div class="form-group">
            <label>用户名</label>
            <input type="text" v-model="username" placeholder="请输入用户名" required />
          </div>
          <div class="form-group">
            <label>邮箱</label>
            <input type="email" v-model="email" placeholder="请输入邮箱" required />
          </div>
          <div class="form-group">
            <label>密码</label>
            <input type="password" v-model="password" placeholder="请输入密码" required />
          </div>
          <button type="submit" class="register-btn">注册</button>
        </form>
        <p class="login-link">已有账号？<a href="/user/login">立即登录</a></p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { authAPI } from '../api'

const router = useRouter()
const username = ref('')
const email = ref('')
const password = ref('')

const handleRegister = async () => {
  try {
    await authAPI.register({ username: username.value, email: email.value, password: password.value })
    alert('注册成功，请登录')
    router.push('/user/login')
  } catch (error) {
    alert(error.response?.data?.message || '注册失败')
  }
}
</script>

<style scoped>
.register-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #c41e3a 0%, #8b0000 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.register-container {
  width: 100%;
  max-width: 400px;
  padding: 20px;
}

.register-box {
  background: white;
  padding: 40px;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0,0,0,0.2);
}

.register-box h2 {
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

.register-btn {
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

.register-btn:hover {
  opacity: 0.9;
}

.login-link {
  text-align: center;
  margin: 20px 0 0;
  color: #666;
  font-size: 14px;
}

.login-link a {
  color: #c41e3a;
  text-decoration: none;
}
</style>