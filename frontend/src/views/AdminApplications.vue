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
            <li :class="{ active: activeTab === 'dashboard' }" @click="goToDashboard">数据概览</li>
            <li :class="{ active: activeTab === 'users' }" @click="goToUsers">用户管理</li>
            <li :class="{ active: activeTab === 'applications' }" @click="activeTab = 'applications'">权限申请</li>
            <li :class="{ active: activeTab === 'articles' }" @click="goToArticles">文章审核</li>
          </ul>
        </nav>
      </div>

      <div class="main-panel">
        <div v-if="activeTab === 'applications'" class="tab-content">
          <h2>权限申请管理</h2>
          <div v-if="applications.length === 0" class="empty-message">
            暂无待处理的权限申请
          </div>
          <table v-else class="applications-table">
            <thead>
              <tr>
                <th>用户名</th>
                <th>邮箱</th>
                <th>申请时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="app in applications" :key="app._id">
                <td>{{ app.username }}</td>
                <td>{{ app.email }}</td>
                <td>{{ formatDate(app.createdAt) }}</td>
                <td>
                  <button @click="approveApplication(app._id)" class="approve-btn">通过</button>
                  <button @click="rejectApplication(app._id)" class="reject-btn">拒绝</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { userAPI } from '../api'
import { userStore } from '../stores/userStore'

const router = useRouter()
const activeTab = ref('applications')
const applications = ref([])

const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

const logout = () => {
  userStore.logout()
  router.push('/admin/login')
}

const goToDashboard = () => {
  router.push('/admin/dashboard')
}

const goToUsers = () => {
  router.push('/admin/users')
}

const goToArticles = () => {
  router.push('/admin/articles')
}

const loadApplications = async () => {
  try {
    const response = await userAPI.getApplications()
    applications.value = response.data
  } catch (error) {
    console.error('Failed to fetch applications:', error)
  }
}

const approveApplication = async (userId) => {
  if (confirm('确定通过该用户的作者权限申请？')) {
    try {
      await userAPI.approveAuthor(userId)
      applications.value = applications.value.filter(a => a._id !== userId)
      alert('操作成功')
    } catch (error) {
      alert(error.response?.data?.message || '操作失败')
    }
  }
}

const rejectApplication = async (userId) => {
  if (confirm('确定拒绝该用户的作者权限申请？')) {
    try {
      await userAPI.rejectAuthor(userId)
      applications.value = applications.value.filter(a => a._id !== userId)
      alert('操作成功')
    } catch (error) {
      alert(error.response?.data?.message || '操作失败')
    }
  }
}

onMounted(() => {
  if (!userStore.state.user || userStore.state.user.role !== 'admin') {
    router.push('/admin/login')
    return
  }
  loadApplications()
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

.empty-message {
  text-align: center;
  padding: 40px;
  color: #999;
  background: #f9f9f9;
  border-radius: 8px;
}

.applications-table {
  width: 100%;
  border-collapse: collapse;
}

.applications-table th,
.applications-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.applications-table th {
  background: #f5f5f5;
  font-weight: bold;
}

.approve-btn {
  padding: 6px 12px;
  background: #4caf50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  margin-right: 5px;
}

.reject-btn {
  padding: 6px 12px;
  background: #ef5350;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
</style>