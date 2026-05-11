<template>
  <div class="home-page">
    <header class="header">
      <div class="header-content">
        <div class="logo">
          <h1>X资讯网</h1>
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
          <button v-if="!userStore.state.user" @click="goToRegister" class="register-btn">注册</button>
          <button v-if="userStore.state.user" @click="goToDashboard" class="dashboard-btn">个人中心</button>
          <button v-if="userStore.state.user" @click="logout" class="logout-btn">退出</button>
          <button @click="goToAdminLogin" class="admin-btn">管理后台</button>
        </div>
      </div>
    </header>

    <main class="main-content">
      <div class="main-section">
        <div class="top-news">
          <div class="main-news" v-if="articles.length > 0">
            <div class="news-image" @click="goToArticle(articles[0]._id)">
              <img :src="getImageUrl(articles[0].title)" :alt="articles[0].title" />
            </div>
            <h2 class="news-title" @click="goToArticle(articles[0]._id)">{{ articles[0].title }}</h2>
            <p class="news-meta">{{ articles[0].author?.username }} | {{ formatDate(articles[0].createdAt) }} | {{ articles[0].views }}阅读</p>
          </div>
          <div class="side-news" v-if="articles.length > 1">
            <div v-for="article in articles.slice(1, 5)" :key="article._id" class="side-item" @click="goToArticle(article._id)">
              <span class="category-tag">{{ getCategoryName(article.category) }}</span>
              <span class="side-title">{{ article.title }}</span>
            </div>
          </div>
        </div>

        <div class="news-grid">
          <div class="grid-section">
            <h3 class="section-title">时政新闻</h3>
            <div class="news-list">
              <div v-for="article in politicsArticles" :key="article._id" class="news-item" @click="goToArticle(article._id)">
                <img :src="getImageUrl(article.title)" :alt="article.title" />
                <div class="news-info">
                  <h4>{{ article.title }}</h4>
                  <p>{{ article.author?.username }} | {{ formatDate(article.createdAt) }}</p>
                </div>
              </div>
            </div>
          </div>

          <div class="grid-section">
            <h3 class="section-title">财经资讯</h3>
            <div class="news-list">
              <div v-for="article in economyArticles" :key="article._id" class="news-item" @click="goToArticle(article._id)">
                <img :src="getImageUrl(article.title)" :alt="article.title" />
                <div class="news-info">
                  <h4>{{ article.title }}</h4>
                  <p>{{ article.author?.username }} | {{ formatDate(article.createdAt) }}</p>
                </div>
              </div>
            </div>
          </div>

          <div class="grid-section">
            <h3 class="section-title">科技前沿</h3>
            <div class="news-list">
              <div v-for="article in techArticles" :key="article._id" class="news-item" @click="goToArticle(article._id)">
                <img :src="getImageUrl(article.title)" :alt="article.title" />
                <div class="news-info">
                  <h4>{{ article.title }}</h4>
                  <p>{{ article.author?.username }} | {{ formatDate(article.createdAt) }}</p>
                </div>
              </div>
            </div>
          </div>

          <div class="grid-section">
            <h3 class="section-title">体育赛事</h3>
            <div class="news-list">
              <div v-for="article in sportsArticles" :key="article._id" class="news-item" @click="goToArticle(article._id)">
                <img :src="getImageUrl(article.title)" :alt="article.title" />
                <div class="news-info">
                  <h4>{{ article.title }}</h4>
                  <p>{{ article.author?.username }} | {{ formatDate(article.createdAt) }}</p>
                </div>
              </div>
            </div>
          </div>

          <div class="grid-section">
            <h3 class="section-title">娱乐八卦</h3>
            <div class="news-list">
              <div v-for="article in entertainmentArticles" :key="article._id" class="news-item" @click="goToArticle(article._id)">
                <img :src="getImageUrl(article.title)" :alt="article.title" />
                <div class="news-info">
                  <h4>{{ article.title }}</h4>
                  <p>{{ article.author?.username }} | {{ formatDate(article.createdAt) }}</p>
                </div>
              </div>
            </div>
          </div>

          <div class="grid-section">
            <h3 class="section-title">社会热点</h3>
            <div class="news-list">
              <div v-for="article in societyArticles" :key="article._id" class="news-item" @click="goToArticle(article._id)">
                <img :src="getImageUrl(article.title)" :alt="article.title" />
                <div class="news-info">
                  <h4>{{ article.title }}</h4>
                  <p>{{ article.author?.username }} | {{ formatDate(article.createdAt) }}</p>
                </div>
              </div>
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
import { useRouter } from 'vue-router'
import { articleAPI } from '../api'
import { userStore } from '../stores/userStore'

const router = useRouter()
const articles = ref([])

const categoryNames = {
  politics: '时政',
  economy: '财经',
  technology: '科技',
  sports: '体育',
  entertainment: '娱乐',
  society: '社会'
}

const politicsArticles = computed(() => articles.value.filter(a => a.category === 'politics').slice(0, 4))
const economyArticles = computed(() => articles.value.filter(a => a.category === 'economy').slice(0, 4))
const techArticles = computed(() => articles.value.filter(a => a.category === 'technology').slice(0, 4))
const sportsArticles = computed(() => articles.value.filter(a => a.category === 'sports').slice(0, 4))
const entertainmentArticles = computed(() => articles.value.filter(a => a.category === 'entertainment').slice(0, 4))
const societyArticles = computed(() => articles.value.filter(a => a.category === 'society').slice(0, 4))

const getCategoryName = (category) => categoryNames[category] || category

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

const goToRegister = () => {
  router.push('/user/register')
}

const goToDashboard = () => {
  router.push('/user/dashboard')
}

const goToAdminLogin = () => {
  router.push('/admin/login')
}

const logout = () => {
  userStore.logout()
  router.push('/')
}

onMounted(async () => {
  userStore.init()
  try {
    const response = await articleAPI.getAll()
    articles.value = response.data
  } catch (error) {
    console.error('Failed to fetch articles:', error)
  }
})
</script>

<style scoped>
.home-page {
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
  transition: opacity 0.3s;
}

.nav a:hover {
  opacity: 0.8;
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
  transition: all 0.3s;
}

.login-btn {
  background: rgba(255,255,255,0.2);
  color: white;
}

.login-btn:hover {
  background: rgba(255,255,255,0.3);
}

.register-btn {
  background: white;
  color: #c41e3a;
}

.register-btn:hover {
  background: #f0f0f0;
}

.dashboard-btn {
  background: rgba(255,255,255,0.2);
  color: white;
}

.logout-btn {
  background: rgba(255,255,255,0.2);
  color: white;
}

.admin-btn {
  background: #4a4a4a;
  color: white;
}

.admin-btn:hover {
  background: #3a3a3a;
}

.main-content {
  max-width: 1200px;
  margin: 20px auto;
  padding: 0 20px;
}

.top-news {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
  margin-bottom: 30px;
}

.main-news {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.news-image img {
  width: 100%;
  height: 300px;
  object-fit: cover;
  cursor: pointer;
}

.news-title {
  padding: 20px;
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin: 0;
  cursor: pointer;
  transition: color 0.3s;
}

.news-title:hover {
  color: #c41e3a;
}

.news-meta {
  padding: 0 20px 20px;
  color: #999;
  font-size: 14px;
  margin: 0;
}

.side-news {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.side-item {
  display: flex;
  padding: 12px 0;
  border-bottom: 1px solid #eee;
  cursor: pointer;
  transition: background 0.3s;
}

.side-item:last-child {
  border-bottom: none;
}

.side-item:hover {
  background: #f9f9f9;
}

.category-tag {
  background: #c41e3a;
  color: white;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  margin-right: 10px;
  flex-shrink: 0;
}

.side-title {
  color: #333;
  font-size: 15px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.news-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.grid-section {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.section-title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin: 0 0 15px;
  padding-bottom: 10px;
  border-bottom: 2px solid #c41e3a;
}

.news-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.news-item {
  display: flex;
  gap: 12px;
  cursor: pointer;
  transition: background 0.3s;
  padding: 8px;
  border-radius: 4px;
}

.news-item:hover {
  background: #f9f9f9;
}

.news-item img {
  width: 120px;
  height: 80px;
  object-fit: cover;
  border-radius: 4px;
}

.news-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.news-info h4 {
  font-size: 15px;
  color: #333;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.news-info p {
  font-size: 12px;
  color: #999;
  margin: 0;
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