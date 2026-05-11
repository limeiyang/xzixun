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
            <li :class="{ active: activeTab === 'applications' }" @click="goToApplications">权限申请</li>
            <li :class="{ active: activeTab === 'articles' }" @click="activeTab = 'articles'">文章审核</li>
          </ul>
        </nav>
      </div>

      <div class="main-panel">
        <div v-if="activeTab === 'articles'" class="tab-content">
          <h2>文章审核管理</h2>
          <div v-if="pendingArticles.length === 0" class="empty-message">
            暂无待审核的文章
          </div>
          <div v-else class="articles-list">
            <div v-for="article in pendingArticles" :key="article._id" class="article-card">
              <h3>{{ article.title }}</h3>
              <p class="meta">
                <span>作者: {{ article.author?.username }}</span>
                <span>分类: {{ getCategoryName(article.category) }}</span>
                <span>提交时间: {{ formatDate(article.createdAt) }}</span>
              </p>
              <p class="content-preview">{{ stripHtml(article.content).slice(0, 200) }}...</p>
              <div class="actions">
                <button @click="previewArticle(article)" class="preview-btn">预览</button>
                <button @click="approveArticle(article._id)" class="approve-btn">通过审核</button>
                <button @click="rejectArticle(article._id)" class="reject-btn">拒绝</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <div v-if="showPreview" class="preview-modal" @click.self="closePreview">
      <div class="preview-content">
        <div class="preview-header">
          <h2>文章预览</h2>
          <button @click="closePreview" class="close-btn">×</button>
        </div>
        <div class="preview-body" v-if="previewArticleData">
          <h1>{{ previewArticleData.title }}</h1>
          <div class="preview-meta">
            <span>作者: {{ previewArticleData.author?.username }}</span>
            <span>分类: {{ getCategoryName(previewArticleData.category) }}</span>
            <span>提交时间: {{ formatDate(previewArticleData.createdAt) }}</span>
          </div>
          <div v-if="previewArticleData.coverImage" class="preview-cover">
            <img :src="'http://localhost:5001' + previewArticleData.coverImage" alt="封面图" />
          </div>
          <div class="preview-content-body" v-html="previewArticleData.content"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { articleAPI } from '../api'
import { userStore } from '../stores/userStore'

const router = useRouter()
const activeTab = ref('articles')
const pendingArticles = ref([])
const showPreview = ref(false)
const previewArticleData = ref(null)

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

const stripHtml = (html) => {
  const tmp = document.createElement('div')
  tmp.innerHTML = html
  return tmp.textContent || tmp.innerText || ''
}

const previewArticle = (article) => {
  previewArticleData.value = article
  showPreview.value = true
}

const closePreview = () => {
  showPreview.value = false
  previewArticleData.value = null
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

const goToApplications = () => {
  router.push('/admin/applications')
}

const loadPendingArticles = async () => {
  try {
    const response = await articleAPI.getPending()
    pendingArticles.value = response.data
  } catch (error) {
    console.error('Failed to fetch pending articles:', error)
  }
}

const approveArticle = async (articleId) => {
  if (confirm('确定通过这篇文章？')) {
    try {
      await articleAPI.approve(articleId)
      pendingArticles.value = pendingArticles.value.filter(a => a._id !== articleId)
      alert('审核通过')
    } catch (error) {
      alert(error.response?.data?.message || '操作失败')
    }
  }
}

const rejectArticle = async (articleId) => {
  if (confirm('确定拒绝这篇文章？')) {
    try {
      await articleAPI.reject(articleId)
      pendingArticles.value = pendingArticles.value.filter(a => a._id !== articleId)
      alert('已拒绝')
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
  loadPendingArticles()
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

.articles-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.article-card {
  background: #f9f9f9;
  padding: 20px;
  border-radius: 8px;
}

.article-card h3 {
  margin: 0 0 15px;
  color: #333;
  font-size: 18px;
}

.meta {
  display: flex;
  gap: 20px;
  color: #999;
  font-size: 14px;
  margin-bottom: 15px;
}

.content-preview {
  color: #666;
  line-height: 1.6;
  margin: 0 0 20px;
}

.actions {
  display: flex;
  gap: 10px;
}

.preview-btn {
  padding: 10px 20px;
  background: #2196f3;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.approve-btn {
  padding: 10px 20px;
  background: #4caf50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.reject-btn {
  padding: 10px 20px;
  background: #ef5350;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.preview-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.preview-content {
  background: white;
  width: 90%;
  max-width: 800px;
  max-height: 90vh;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: linear-gradient(135deg, #1a237e 0%, #0d47a1 100%);
  color: white;
}

.preview-header h2 {
  margin: 0;
}

.close-btn {
  width: 30px;
  height: 30px;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: none;
  border-radius: 50%;
  font-size: 24px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}

.preview-body {
  padding: 30px;
  overflow-y: auto;
  max-height: calc(90vh - 80px);
}

.preview-body h1 {
  font-size: 28px;
  margin: 0 0 20px;
  color: #333;
  line-height: 1.4;
}

.preview-meta {
  display: flex;
  gap: 20px;
  color: #999;
  font-size: 14px;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;
}

.preview-cover {
  margin-bottom: 20px;
}

.preview-cover img {
  max-width: 100%;
  height: auto;
  border-radius: 8px;
}

.preview-content-body {
  font-size: 16px;
  line-height: 1.8;
  color: #333;
}

.preview-content-body :deep(p) {
  margin: 0 0 15px;
  text-indent: 2em;
}

.preview-content-body :deep(img) {
  max-width: 100%;
  height: auto;
  display: block;
  margin: 15px 0;
}

.preview-content-body :deep(h1),
.preview-content-body :deep(h2),
.preview-content-body :deep(h3) {
  margin-top: 20px;
  margin-bottom: 10px;
  color: #1a237e;
}

.preview-content-body :deep(blockquote) {
  border-left: 4px solid #2196f3;
  padding-left: 15px;
  margin: 15px 0;
  color: #666;
  font-style: italic;
}
</style>