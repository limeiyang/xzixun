<template>
  <div class="article-detail">
    <header class="header">
      <div class="header-content">
        <div class="logo">
          <h1><a href="/">X资讯网</a></h1>
        </div>
        <nav class="nav">
          <ul>
            <li><a href="/">首页</a></li>
            <li><a href="/category/politics">时政</a></li>
            <li><a href="/category/economy">经济</a></li>
            <li><a href="/category/technology">科技</a></li>
            <li><a href="/category/sports">体育</a></li>
            <li><a href="/category/entertainment">娱乐</a></li>
            <li><a href="/category/society">社会</a></li>
          </ul>
        </nav>
        <div class="header-right">
          <button v-if="!userStore.state.user" @click="goToLogin" class="login-btn">登录</button>
          <button v-if="userStore.state.user" @click="goToDashboard" class="dashboard-btn">个人中心</button>
        </div>
      </div>
    </header>

    <main class="article-content">
      <div class="article-header">
        <h1>{{ article.title }}</h1>
        <div class="article-meta">
          <span class="author">{{ article.author?.username }}</span>
          <span class="category">{{ getCategoryName(article.category) }}</span>
          <span class="date">{{ formatDate(article.createdAt) }}</span>
          <span class="views">{{ article.views }} 阅读</span>
        </div>
      </div>
      <div class="article-body" v-html="article.content"></div>
    </main>

    <footer class="footer">
      <p>© 2024 X资讯网 版权所有</p>
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { articleAPI } from '../api'
import { userStore } from '../stores/userStore'

const router = useRouter()
const route = useRoute()
const article = ref({})

const categoryNames = {
  politics: '时政',
  economy: '财经',
  technology: '科技',
  sports: '体育',
  entertainment: '娱乐',
  society: '社会'
}

const getCategoryName = (category) => categoryNames[category] || category

const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

const goToLogin = () => {
  router.push('/user/login')
}

const goToDashboard = () => {
  router.push('/user/dashboard')
}

onMounted(async () => {
  userStore.init()
  const id = route.params.id
  try {
    const response = await articleAPI.getById(id)
    article.value = response.data
  } catch (error) {
    console.error('Failed to fetch article:', error)
  }
})
</script>

<style scoped>
.article-detail {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.header {
  background: linear-gradient(135deg, #c41e3a 0%, #8b0000 100%);
  padding: 15px 0;
  box-shadow: 0 2px 10px rgba(0,0,0,0.2);
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
}

.logo h1 {
  color: white;
  font-size: 28px;
  font-weight: bold;
  margin: 0;
}

.logo a {
  color: white;
  text-decoration: none;
}

.nav ul {
  list-style: none;
  display: flex;
  gap: 30px;
  margin: 0;
  padding: 0;
}

.nav a {
  color: white;
  text-decoration: none;
  font-size: 16px;
  font-weight: 500;
}

.header-right {
  display: flex;
  gap: 10px;
}

.header-right button {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
}

.login-btn {
  background: rgba(255,255,255,0.2);
  color: white;
}

.dashboard-btn {
  background: rgba(255,255,255,0.2);
  color: white;
}

.article-content {
  max-width: 800px;
  margin: 40px auto;
  padding: 0 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.article-header {
  padding: 30px;
  border-bottom: 1px solid #eee;
}

.article-header h1 {
  font-size: 32px;
  font-weight: bold;
  color: #333;
  margin: 0 0 20px;
  line-height: 1.4;
}

.article-meta {
  display: flex;
  gap: 15px;
  color: #999;
  font-size: 14px;
}

.article-meta span {
  padding: 4px 10px;
  background: #f5f5f5;
  border-radius: 4px;
}

.author {
  background: #e8f5e9 !important;
  color: #2e7d32 !important;
}

.category {
  background: #ffebee !important;
  color: #c62828 !important;
}

.article-body {
  padding: 30px;
}

.article-body p {
  font-size: 16px;
  line-height: 1.8;
  color: #333;
  margin: 0 0 20px;
  text-indent: 2em;
}

.footer {
  background: #333;
  color: white;
  text-align: center;
  padding: 20px;
  margin-top: 40px;
}

.footer p {
  margin: 0;
  font-size: 14px;
}
</style>