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
            <li :class="{ active: activeTab === 'users' }" @click="activeTab = 'users'">用户管理</li>
            <li :class="{ active: activeTab === 'applications' }" @click="goToApplications">权限申请</li>
            <li :class="{ active: activeTab === 'articles' }" @click="goToArticles">文章审核</li>
          </ul>
        </nav>
      </div>

      <div class="main-panel">
        <div v-if="activeTab === 'users'" class="tab-content">
          <h2>用户管理</h2>
          <table class="users-table">
            <thead>
              <tr>
                <th>用户名</th>
                <th>邮箱</th>
                <th>角色</th>
                <th>状态</th>
                <th>创建时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="user in users" :key="user._id">
                <td>{{ user.username }}</td>
                <td>{{ user.email }}</td>
                <td><span :class="getRoleClass(user.role)">{{ getRoleName(user.role) }}</span></td>
                <td>{{ user.status === 'approved' ? '正常' : '待审核' }}</td>
                <td>{{ formatDate(user.createdAt) }}</td>
                <td>
                  <button v-if="user.role !== 'author'" @click="grantAuthor(user._id)" class="grant-btn">设为作者</button>
                  <button v-if="user.role === 'author'" @click="revokeAuthor(user._id)" class="revoke-btn">取消作者</button>
                  <button @click="deleteUser(user._id)" class="delete-btn">删除</button>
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
const activeTab = ref('users')
const users = ref([])

const roleNames = {
  user: '普通用户',
  author: '作者',
  admin: '管理员'
}

const getRoleName = (role) => roleNames[role] || '未知'

const getRoleClass = (role) => {
  switch (role) {
    case 'admin': return 'role-admin'
    case 'author': return 'role-author'
    default: return 'role-user'
  }
}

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

const goToApplications = () => {
  router.push('/admin/applications')
}

const goToArticles = () => {
  router.push('/admin/articles')
}

const loadUsers = async () => {
  try {
    const response = await userAPI.getAll()
    users.value = response.data
  } catch (error) {
    console.error('Failed to fetch users:', error)
  }
}

const grantAuthor = async (userId) => {
  if (confirm('确定将该用户设为作者？')) {
    try {
      await userAPI.grantAuthor(userId)
      loadUsers()
      alert('操作成功')
    } catch (error) {
      alert(error.response?.data?.message || '操作失败')
    }
  }
}

const revokeAuthor = async (userId) => {
  if (confirm('确定取消该用户的作者权限？')) {
    try {
      await userAPI.revokeAuthor(userId)
      loadUsers()
      alert('操作成功')
    } catch (error) {
      alert(error.response?.data?.message || '操作失败')
    }
  }
}

const deleteUser = async (userId) => {
  if (confirm('确定删除该用户？')) {
    try {
      await userAPI.delete(userId)
      users.value = users.value.filter(u => u._id !== userId)
      alert('删除成功')
    } catch (error) {
      alert(error.response?.data?.message || '删除失败')
    }
  }
}

onMounted(() => {
  if (!userStore.state.user || userStore.state.user.role !== 'admin') {
    router.push('/admin/login')
    return
  }
  loadUsers()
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

.users-table {
  width: 100%;
  border-collapse: collapse;
}

.users-table th,
.users-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.users-table th {
  background: #f5f5f5;
  font-weight: bold;
}

.role-admin {
  color: #c62828;
  background: #ffebee;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 12px;
}

.role-author {
  color: #2e7d32;
  background: #e8f5e9;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 12px;
}

.role-user {
  color: #1565c0;
  background: #e3f2fd;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 12px;
}

.grant-btn {
  padding: 6px 12px;
  background: #4caf50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  margin-right: 5px;
}

.revoke-btn {
  padding: 6px 12px;
  background: #ff9800;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  margin-right: 5px;
}

.delete-btn {
  padding: 6px 12px;
  background: #ef5350;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
</style>