<template>
  <div class="admin-page">
    <header class="admin-header">
      <div class="header-content">
        <h1>管理后台</h1>
        <div class="header-right">
          <span>管理员: {{ userStore.state.user?.username }}</span>
          <button @click="logout" class="logout-btn">退出登录</button>
        </div>
      </div>
    </header>

    <main class="admin-content">
      <div class="sidebar">
        <nav class="sidebar-nav">
          <ul>
            <li :class="{ active: activeTab === 'dashboard' }" @click="activeTab = 'dashboard'">数据概览</li>
            <li :class="{ active: activeTab === 'users' }" @click="goToUsers">用户管理</li>
            <li :class="{ active: activeTab === 'applications' }" @click="goToApplications">权限申请</li>
            <li :class="{ active: activeTab === 'articles' }" @click="goToArticles">文章审核</li>
          </ul>
        </nav>
      </div>

      <div class="main-panel">
        <div v-if="activeTab === 'dashboard'" class="tab-content">
          <h2>数据概览</h2>
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-icon users-icon">👥</div>
              <div class="stat-info">
                <h3>{{ stats.totalUsers }}</h3>
                <p>用户总数</p>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon authors-icon">✍️</div>
              <div class="stat-info">
                <h3>{{ stats.totalAuthors }}</h3>
                <p>作者数量</p>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon articles-icon">📝</div>
              <div class="stat-info">
                <h3>{{ stats.totalArticles }}</h3>
                <p>文章总数</p>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon pending-icon">⏳</div>
              <div class="stat-info">
                <h3>{{ stats.pendingArticles }}</h3>
                <p>待审核文章</p>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon apps-icon">📋</div>
              <div class="stat-info">
                <h3>{{ stats.pendingApplications }}</h3>
                <p>待处理申请</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { userAPI, articleAPI } from '../api'
import { userStore } from '../stores/userStore'

const router = useRouter()
const activeTab = ref('dashboard')
const stats = ref({
  totalUsers: 0,
  totalAuthors: 0,
  totalArticles: 0,
  pendingArticles: 0,
  pendingApplications: 0
})

const logout = () => {
  userStore.logout()
  router.push('/admin/login')
}

const goToUsers = () => {
  router.push('/admin/users')
}

const goToApplications = () => {
  router.push('/admin/applications')
}

const goToArticles = () => {
  router.push('/admin/articles')
}

const loadStats = async () => {
  try {
    const usersResponse = await userAPI.getAll()
    const pendingArticlesResponse = await articleAPI.getPending()
    const applicationsResponse = await userAPI.getApplications()
    
    const allArticles = await articleAPI.getAll()
    
    stats.value = {
      totalUsers: usersResponse.data.length,
      totalAuthors: usersResponse.data.filter(u => u.role === 'author').length,
      totalArticles: allArticles.data.length,
      pendingArticles: pendingArticlesResponse.data.length,
      pendingApplications: applicationsResponse.data.length
    }
  } catch (error) {
    console.error('Failed to load stats:', error)
  }
}

onMounted(() => {
  if (!userStore.state.user || userStore.state.user.role !== 'admin') {
    router.push('/admin/login')
    return
  }
  loadStats()
})
</script>

<style scoped>
.admin-page {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.admin-header {
  background: linear-gradient(135deg, #1a237e 0%, #0d47a1 100%);
  padding: 20px;
  color: white;
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-content h1 {
  margin: 0;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.logout-btn {
  padding: 8px 16px;
  background: rgba(255,255,255,0.2);
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.admin-content {
  max-width: 1400px;
  margin: 20px auto;
  display: flex;
  gap: 20px;
}

.sidebar {
  width: 200px;
  flex-shrink: 0;
}

.sidebar-nav ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.sidebar-nav li {
  background: white;
  padding: 15px 20px;
  margin-bottom: 5px;
  border-radius: 8px;
  cursor: pointer;
  color: #333;
  transition: all 0.3s;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.sidebar-nav li:hover {
  background: #f0f0f0;
}

.sidebar-nav li.active {
  background: #1a237e;
  color: white;
}

.main-panel {
  flex: 1;
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.tab-content h2 {
  color: #333;
  margin: 0 0 20px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 20px;
}

.stat-card {
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  padding: 20px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 15px;
}

.stat-icon {
  font-size: 36px;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  border-radius: 50%;
}

.stat-info h3 {
  margin: 0;
  font-size: 24px;
  color: #333;
}

.stat-info p {
  margin: 5px 0 0;
  color: #666;
  font-size: 14px;
}
</style>