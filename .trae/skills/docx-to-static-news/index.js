const fs = require('fs');
const path = require('path');
const mammoth = require('mammoth');
const { execSync } = require('child_process');

const BACKEND_DIR = path.join(__dirname, '../../../backend');
const NEWS_DATA_FILE = path.join(BACKEND_DIR, 'news-data.json');
const STATIC_GENERATOR = path.join(BACKEND_DIR, 'static-generator.js');

const categoryNames = {
  politics: '时政',
  economy: '财经',
  technology: '科技',
  sports: '体育',
  entertainment: '娱乐',
  society: '社会'
};

function formatDate(dateStr) {
  const date = dateStr ? new Date(dateStr) : new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

function loadNewsData() {
  if (fs.existsSync(NEWS_DATA_FILE)) {
    const data = fs.readFileSync(NEWS_DATA_FILE, 'utf8');
    return JSON.parse(data);
  }
  return [];
}

function saveNewsData(data) {
  fs.writeFileSync(NEWS_DATA_FILE, JSON.stringify(data, null, 2));
}

async function readDocxFile(filePath) {
  try {
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value;
  } catch (error) {
    console.error('Error reading docx file:', error);
    throw error;
  }
}

function parseContent(rawText) {
  const lines = rawText.split('\n').map(line => line.trim()).filter(line => line);
  return lines.join('\n\n');
}

function createArticle(title, author, category, content, publishTime, views) {
  const now = new Date().toISOString();
  return {
    title,
    author,
    category,
    content,
    publishTime: publishTime || formatDate(),
    createdAt: now,
    updatedAt: now,
    views: views || Math.floor(Math.random() * 100000) + 10000,
    status: 'published'
  };
}

async function publishNews(docxPath, title, author, category, publishTime, views) {
  console.log('🚀 开始发布新闻...\n');

  if (!fs.existsSync(docxPath)) {
    console.error('❌ Docx 文件不存在:', docxPath);
    return false;
  }

  console.log('📄 读取 docx 文件...');
  const rawContent = await readDocxFile(docxPath);
  const content = parseContent(rawContent);
  console.log('   内容读取成功\n');

  console.log('📚 加载现有新闻数据...');
  const newsData = loadNewsData();

  console.log('➕ 创建新文章...');
  const article = createArticle(title, author, category, content, publishTime, views);
  newsData.unshift(article);
  saveNewsData(newsData);
  console.log('   文章已添加到数据文件\n');

  console.log('🏗️  重新生成静态网站...');
  try {
    const originalCwd = process.cwd();
    process.chdir(BACKEND_DIR);
    execSync('node static-generator.js', { stdio: 'inherit' });
    process.chdir(originalCwd);
    console.log('\n✅ 静态网站生成完成！');
  } catch (error) {
    console.error('❌ 生成静态网站时出错:', error.message);
    return false;
  }

  console.log('\n🎉 新闻发布成功！');
  console.log(`📰 标题: ${title}`);
  console.log(`👤 作者: ${author}`);
  console.log(`📂 分类: ${categoryNames[category]}`);
  console.log(`🕐 发布时间: ${article.publishTime}`);
  console.log(`👁️  阅读量: ${article.views}`);

  return true;
}

async function main() {
  const args = process.argv.slice(2);
  
  if (args.length < 4) {
    console.log('用法: node index.js <docx文件路径> <标题> <作者> <分类> [发布时间] [阅读量]');
    console.log('\n分类选项:');
    Object.entries(categoryNames).forEach(([key, value]) => {
      console.log(`  ${key} - ${value}`);
    });
    console.log('\n示例:');
    console.log('  node index.js ./news.docx "新闻标题" "新华社" economy "2024-05-28 10:00" 50000');
    process.exit(1);
  }

  const [docxPath, title, author, category, publishTime, viewsStr] = args;
  const views = viewsStr ? parseInt(viewsStr, 10) : undefined;

  if (!categoryNames[category]) {
    console.error('❌ 无效的分类:', category);
    console.log('可用分类:', Object.keys(categoryNames).join(', '));
    process.exit(1);
  }

  const success = await publishNews(docxPath, title, author, category, publishTime, views);
  process.exit(success ? 0 : 1);
}

if (require.main === module) {
  main().catch(error => {
    console.error('❌ 发生错误:', error);
    process.exit(1);
  });
}

module.exports = { publishNews, categoryNames };
