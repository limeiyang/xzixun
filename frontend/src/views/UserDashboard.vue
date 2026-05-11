<template>
  <div class="dashboard-page">
    <header class="dashboard-header">
      <div class="header-content">
        <h1>个人中心</h1>
        <div class="user-info">
          <span>欢迎, {{ userStore.state.user?.username }}</span>
          <button @click="logout" class="logout-btn">退出登录</button>
        </div>
      </div>
    </header>

    <main class="dashboard-content">
      <div class="sidebar">
        <div class="user-card">
          <div class="avatar">
            <span>{{ userStore.state.user?.username?.charAt(0).toUpperCase() }}</span>
          </div>
          <h3>{{ userStore.state.user?.username }}</h3>
          <p class="role">{{ getRoleName(userStore.state.user?.role) }}</p>
        </div>
        <nav class="sidebar-nav">
          <ul>
            <li :class="{ active: activeTab === 'profile' }" @click="activeTab = 'profile'">基本信息</li>
            <li :class="{ active: activeTab === 'articles' }" @click="activeTab = 'articles'">我的文章</li>
            <li :class="{ active: activeTab === 'apply' }" @click="activeTab = 'apply'">申请权限</li>
            <li :class="{ active: activeTab === 'publish' }" @click="activeTab = 'publish'" v-if="userStore.state.user?.role === 'author'">发布文章</li>
          </ul>
        </nav>
      </div>

      <div class="main-panel">
        <div v-if="activeTab === 'profile'" class="tab-content">
          <h2>基本信息</h2>
          <div class="info-grid">
            <div class="info-item">
              <span class="label">用户名</span>
              <span class="value">{{ userStore.state.user?.username }}</span>
            </div>
            <div class="info-item">
              <span class="label">角色</span>
              <span class="value">{{ getRoleName(userStore.state.user?.role) }}</span>
            </div>
            <div class="info-item">
              <span class="label">申请状态</span>
              <span class="value" :class="getStatusClass(userStore.state.user?.applicationStatus)">{{ getApplicationStatusText(userStore.state.user?.applicationStatus) }}</span>
            </div>
          </div>
        </div>

        <div v-if="activeTab === 'articles'" class="tab-content">
          <h2>我的文章</h2>
          <table class="articles-table">
            <thead>
              <tr>
                <th>标题</th>
                <th>分类</th>
                <th>状态</th>
                <th>阅读量</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="article in myArticles" :key="article._id">
                <td>{{ article.title }}</td>
                <td>{{ getCategoryName(article.category) }}</td>
                <td><span :class="getStatusClass(article.status)">{{ getArticleStatusText(article.status) }}</span></td>
                <td>{{ article.views }}</td>
                <td>
                  <button @click="editArticle(article)" class="edit-btn">编辑</button>
                  <button @click="deleteArticle(article._id)" class="delete-btn">删除</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="activeTab === 'apply'" class="tab-content">
          <h2>申请发布权限</h2>
          <div v-if="userStore.state.user?.role === 'author'" class="message success">
            您已经是作者，可以发布文章
          </div>
          <div v-else-if="userStore.state.user?.applicationStatus === 'pending'" class="message warning">
            您的申请正在审核中，请耐心等待
          </div>
          <div v-else-if="userStore.state.user?.applicationStatus === 'approved'" class="message success">
            申请已通过，您现在可以发布文章
          </div>
          <div v-else-if="userStore.state.user?.applicationStatus === 'rejected'" class="message error">
            申请未通过，请重新申请
          </div>
          <div v-else>
            <p>成为作者后可以发布新闻文章</p>
            <button @click="applyAuthor" class="apply-btn">申请成为作者</button>
          </div>
        </div>

        <div v-if="activeTab === 'publish'" class="tab-content">
          <h2>{{ editingArticleId ? '编辑文章' : '发布文章' }}</h2>
          <form @submit.prevent="publishArticle">
            <div class="form-group">
              <label>标题</label>
              <input type="text" v-model="newArticle.title" placeholder="请输入文章标题" required />
            </div>
            <div class="form-group">
              <label>分类</label>
              <select v-model="newArticle.category" required>
                <option value="">请选择分类</option>
                <option value="politics">时政</option>
                <option value="economy">经济</option>
                <option value="technology">科技</option>
                <option value="sports">体育</option>
                <option value="entertainment">娱乐</option>
                <option value="society">社会</option>
              </select>
            </div>
            <div class="form-group">
              <label>首页图 <span class="required">*</span></label>
              <div class="cover-upload">
                <input type="file" accept="image/*" @change="uploadCoverImage" class="cover-input" />
                <button type="button" class="cover-upload-btn">选择图片</button>
                <span v-if="coverImagePreview" class="cover-preview-text success">已选择图片</span>
                <span v-else class="cover-preview-text required-hint">请上传首页图（必填）</span>
              </div>
              <div v-if="coverImagePreview" class="cover-preview">
                <img :src="coverImagePreview" alt="封面预览" />
                <button type="button" @click="clearCoverImage" class="cover-clear-btn">移除图片</button>
              </div>
            </div>
            <div class="form-group">
              <label>内容</label>
              <RichTextEditor v-model="newArticle.content" />
            </div>
            <button type="submit" class="publish-btn">{{ editingArticleId ? '保存修改' : '提交审核' }}</button>
          </form>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { articleAPI, userAPI } from '../api'
import { userStore } from '../stores/userStore'
import RichTextEditor from '../components/RichTextEditor.vue'

const router = useRouter()
const activeTab = ref('profile')
const myArticles = ref([])
const newArticle = ref({
  title: '',
  category: '',
  content: '',
  coverImage: ''
})
const editingArticleId = ref(null)
const coverImagePreview = ref('')

const roleNames = {
  user: '普通用户',
  author: '作者',
  admin: '管理员'
}

const categoryNames = {
  politics: '时政',
  economy: '财经',
  technology: '科技',
  sports: '体育',
  entertainment: '娱乐',
  society: '社会'
}

const getRoleName = (role) => roleNames[role] || '未知'
const getCategoryName = (category) => categoryNames[category] || category

const getStatusClass = (status) => {
  switch (status) {
    case 'approved': return 'status-approved'
    case 'pending': return 'status-pending'
    case 'rejected': return 'status-rejected'
    default: return ''
  }
}

const getApplicationStatusText = (status) => {
  switch (status) {
    case 'none': return '未申请'
    case 'pending': return '审核中'
    case 'approved': return '已通过'
    case 'rejected': return '已拒绝'
    default: return '未知'
  }
}

const getArticleStatusText = (status) => {
  switch (status) {
    case 'draft': return '草稿'
    case 'pending': return '待审核'
    case 'approved': return '已发布'
    case 'rejected': return '已拒绝'
    default: return '未知'
  }
}

const logout = () => {
  userStore.logout()
  router.push('/')
}

const applyAuthor = async () => {
  try {
    await userAPI.applyAuthor()
    userStore.updateUser({ applicationStatus: 'pending' })
    alert('申请已提交，等待审核')
  } catch (error) {
    alert(error.response?.data?.message || '申请失败')
  }
}

const loadArticles = async () => {
  if (userStore.state.user?.id) {
    try {
      const response = await articleAPI.getByUser(userStore.state.user.id)
      myArticles.value = response.data
    } catch (error) {
      console.error('Failed to fetch articles:', error)
    }
  }
}

const editArticle = (article) => {
  editingArticleId.value = article._id
  newArticle.value = {
    title: article.title,
    category: article.category,
    content: article.content,
    coverImage: article.coverImage || ''
  }
  coverImagePreview.value = article.coverImage || ''
  activeTab.value = 'publish'
}

const deleteArticle = async (id) => {
  if (confirm('确定删除这篇文章吗？')) {
    try {
      await articleAPI.delete(id)
      myArticles.value = myArticles.value.filter(a => a._id !== id)
      alert('删除成功')
    } catch (error) {
      alert(error.response?.data?.message || '删除失败')
    }
  }
}

const uploadCoverImage = async (event) => {
  const file = event.target.files[0]
  if (file) {
    console.log(`[COVER UPLOAD DEBUG] File name: ${file.name}, size: ${file.size} bytes`)
    const formData = new FormData()
    formData.append('image', file)

    try {
      const response = await fetch('http://localhost:5001/api/upload/image', {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      })
      console.log(`[COVER UPLOAD DEBUG] Response status: ${response.status}`)
      const result = await response.json()
      console.log(`[COVER UPLOAD DEBUG] Response:`, result)
      if (result.success) {
        newArticle.value.coverImage = result.url
        coverImagePreview.value = result.url
      } else {
        alert('封面图上传失败: ' + (result.message || '未知错误'))
      }
    } catch (error) {
      console.error('[COVER UPLOAD DEBUG] Error:', error)
      alert('封面图上传失败: ' + error.message)
    }
  }
}

const clearCoverImage = () => {
  newArticle.value.coverImage = ''
  coverImagePreview.value = ''
}

const publishArticle = async () => {
  if (!newArticle.value.coverImage) {
    alert('请上传首页图（必填项）')
    return
  }
  
  try {
    if (editingArticleId.value) {
      await articleAPI.update(editingArticleId.value, newArticle.value)
      alert('文章已更新')
    } else {
      await articleAPI.create(newArticle.value)
      alert('文章已提交审核')
    }
    newArticle.value = { title: '', category: '', content: '', coverImage: '' }
    coverImagePreview.value = ''
    editingArticleId.value = null
    activeTab.value = 'articles'
    loadArticles()
  } catch (error) {
    alert(error.response?.data?.message || '发布失败')
  }
}

onMounted(() => {
  if (!userStore.state.user) {
    router.push('/user/login')
    return
  }
  loadArticles()
})
</script>

<style scoped>
.dashboard-page {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.dashboard-header {
  background: linear-gradient(135deg, #c41e3a 0%, #8b0000 100%);
  padding: 20px;
  color: white;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-content h1 {
  margin: 0;
}

.user-info {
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

.dashboard-content {
  max-width: 1200px;
  margin: 20px auto;
  display: flex;
  gap: 20px;
}

.sidebar {
  width: 250px;
  flex-shrink: 0;
}

.user-card {
  background: white;
  padding: 20px;
  border-radius: 8px;
  text-align: center;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #c41e3a 0%, #8b0000 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  font-weight: bold;
  margin: 0 auto 15px;
}

.user-card h3 {
  margin: 0 0 5px;
  color: #333;
}

.role {
  color: #999;
  font-size: 14px;
  margin: 0;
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
  background: #c41e3a;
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

.info-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.info-item {
  background: #f9f9f9;
  padding: 15px;
  border-radius: 8px;
}

.info-item .label {
  display: block;
  color: #999;
  font-size: 14px;
  margin-bottom: 5px;
}

.info-item .value {
  color: #333;
  font-weight: bold;
}

.message {
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.message.success {
  background: #e8f5e9;
  color: #2e7d32;
}

.message.warning {
  background: #fff8e1;
  color: #f57c00;
}

.message.error {
  background: #ffebee;
  color: #c62828;
}

.apply-btn {
  padding: 12px 30px;
  background: linear-gradient(135deg, #c41e3a 0%, #8b0000 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
}

.articles-table {
  width: 100%;
  border-collapse: collapse;
}

.articles-table th,
.articles-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.articles-table th {
  background: #f5f5f5;
  font-weight: bold;
}

.status-approved {
  color: #2e7d32;
  background: #e8f5e9;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 12px;
}

.status-pending {
  color: #f57c00;
  background: #fff8e1;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 12px;
}

.status-rejected {
  color: #c62828;
  background: #ffebee;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 12px;
}

.edit-btn {
  padding: 6px 12px;
  background: #42a5f5;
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

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: #666;
  font-size: 14px;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 12px 15px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
}

.form-group textarea {
  resize: vertical;
}

.publish-btn {
  padding: 12px 30px;
  background: linear-gradient(135deg, #c41e3a 0%, #8b0000 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
}

.cover-upload {
  display: flex;
  align-items: center;
  gap: 10px;
}

.cover-input {
  display: none;
}

.cover-upload-btn {
  padding: 10px 20px;
  background: #e0e0e0;
  color: #333;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.cover-preview-text {
  font-size: 14px;
}

.cover-preview-text.success {
  color: #2e7d32;
}

.cover-preview-text.required-hint {
  color: #c62828;
}

.required {
  color: #c62828;
}

.cover-preview {
  margin-top: 10px;
  position: relative;
  display: inline-block;
}

.cover-preview img {
  max-width: 300px;
  max-height: 200px;
  border-radius: 8px;
  border: 1px solid #ddd;
}

.cover-clear-btn {
  position: absolute;
  top: -10px;
  right: -10px;
  width: 24px;
  height: 24px;
  background: #ef5350;
  color: white;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  font-size: 14px;
  line-height: 24px;
}
</style>