<template>
  <div class="category-page">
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

    <main class="category-content">
      <div class="category-header">
        <h2>{{ categoryName }}</h2>
        <p>共 {{ articles.length }} 篇文章</p>
      </div>
      <div class="article-list">
        <div v-for="article in articles" :key="article._id" class="article-item" @click="goToArticle(article._id)">
          <img :src="getImageUrl(article.title)" :alt="article.title" />
          <div class="article-info">
            <h3>{{ article.title }}</h3>
            <p class="summary">{{ article.content.slice(0, 100) }}...</p>
            <div class="meta">
              <span>{{ article.author?.username }}</span>
              <span>{{ formatDate(article.createdAt) }}</span>
              <span>{{ article.views }}阅读</span>
            </div>
          </div>
        </div>
      </div>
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
const articles = ref([])

const categoryNames = {
  politics: '时政新闻',
  economy: '财经资讯',
  technology: '科技前沿',
  sports: '体育赛事',
  entertainment: '娱乐八卦',
  society: '社会热点'
}

const categoryName = computed(() => categoryNames[route.params.category] || '新闻资讯')

const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

const getImageUrl = (title) => {
  const encodedTitle = encodeURIComponent(title)
  return `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodedTitle}&image_size=landscape_4_3`
}

const goToArticle = (id) => {
  router.push(`/article/${id}`)
}

const goToLogin = () => {
  router.push('/user/login')
}

const goToDashboard = () => {
  router.push('/user/dashboard')
}

onMounted(async () => {
  userStore.init()
  const category = route.params.category
  try {
    const response = await articleAPI.getByCategory(category)
    articles.value = response.data
  } catch (error) {
    console.error('Failed to fetch articles:', error)
  }
})
</script>

<style scoped>
.category-page {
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

.category-content {
  max-width: 800px;
  margin: 30px auto;
  padding: 0 20px;
}

.category-header {
  background: white;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.category-header h2 {
  font-size: 24px;
  color: #333;
  margin: 0 0 10px;
}

.category-header p {
  color: #999;
  margin: 0;
}

.article-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.article-item {
  display: flex;
  gap: 20px;
  background: white;
  padding: 20px;
  border-radius: 8px;
  cursor: pointer;
  transition: box-shadow 0.3s;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.article-item:hover {
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.article-item img {
  width: 200px;
  height: 140px;
  object-fit: cover;
  border-radius: 8px;
}

.article-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.article-info h3 {
  font-size: 18px;
  color: #333;
  margin: 0 0 10px;
}

.summary {
  color: #666;
  font-size: 14px;
  line-height: 1.6;
  margin: 0 0 15px;
  flex: 1;
}

.meta {
  display: flex;
  gap: 15px;
  color: #999;
  font-size: 13px;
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