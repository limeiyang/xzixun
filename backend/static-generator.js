const fs = require('fs');
const path = require('path');

const OUTPUT_DIR = path.join(__dirname, '../static-site');
const NEWS_DATA_FILE = path.join(__dirname, 'news-data.json');

const categoryNames = {
  politics: '时政',
  economy: '财经',
  technology: '科技',
  sports: '体育',
  entertainment: '娱乐',
  society: '社会'
};

const navItems = [
  { name: '要闻', path: 'index.html' },
  { name: '国内', path: 'category/politics.html' },
  { name: '国际', path: 'category/society.html' },
  { name: '财经', path: 'category/economy.html' },
  { name: '科技', path: 'category/technology.html' },
  { name: '体育', path: 'category/sports.html' },
  { name: '娱乐', path: 'category/entertainment.html' }
];

function formatDate(dateStr) {
  if (dateStr && dateStr.includes('-')) {
    return dateStr.split(' ')[0];
  }
  const date = new Date(dateStr || Date.now());
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function getArticleImage(seed, width, height) {
  const seedStr = String(seed);
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    const char = seedStr.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  const uniqueSeed = Math.abs(hash).toString(36) + seedStr.length;
  return `https://picsum.photos/seed/${uniqueSeed}/${width}/${height}`;
}

function getArticleFilename(article, index) {
  return `article_${index}`;
}

function loadNewsData() {
  if (fs.existsSync(NEWS_DATA_FILE)) {
    const data = fs.readFileSync(NEWS_DATA_FILE, 'utf8');
    return JSON.parse(data);
  }
  return [];
}

function generateHeader(basePath = '') {
  const navHtml = navItems.map(item => `<a href="${basePath}${item.path}">${item.name}</a>`).join('');
  
  return `
  <header>
    <div class="header-top">
      <div class="header-content">
        <div class="logo">
          <h1><a href="${basePath}index.html">X资讯网</a></h1>
          <span class="slogan">新闻各有态度</span>
        </div>
        <nav class="main-nav">${navHtml}</nav>
        <div class="search-box">
          <input type="text" placeholder="搜索新闻...">
          <button>搜索</button>
        </div>
        <div class="clear"></div>
      </div>
    </div>
    <div class="header-sub">
      <div class="header-content">
        <div class="hot-nav">
          <a href="${basePath}category/politics.html">时政</a>
          <a href="${basePath}category/economy.html">财经</a>
          <a href="${basePath}category/technology.html">科技</a>
          <a href="${basePath}category/sports.html">体育</a>
          <a href="${basePath}category/entertainment.html">娱乐</a>
          <a href="${basePath}category/society.html">社会</a>
        </div>
      </div>
    </div>
  </header>
  `;
}

function generateHomePage(articles) {
  const topNews = articles[0];
  const sideNews = articles.slice(1, 7);
  const hotNews = articles.slice(7, 17);
  
  let topNewsHtml = '';
  if (topNews) {
    const image = getArticleImage(topNews.title + '_0', 580, 400);
    const url = `article/article_0.html`;
    topNewsHtml = `
      <div class="top-main">
        <a href="${url}"><img data-src="${image}" alt="${topNews.title}" class="lazy-image"></a>
        <h2><a href="${url}">${topNews.title}</a></h2>
        <div class="top-meta">
          <span class="author">${topNews.author}</span>
          <span>${topNews.publishTime || formatDate(topNews.createdAt)}</span>
        </div>
      </div>
    `;
  }
  
  let sideNewsHtml = '';
  sideNews.forEach((article, index) => {
    const image = getArticleImage(article.title + '_' + (index + 1), 200, 130);
    const url = `article/article_${index + 1}.html`;
    sideNewsHtml += `
      <div class="side-item">
        <a href="${url}"><img data-src="${image}" alt="${article.title}" class="lazy-image"></a>
        <h3><a href="${url}">${article.title}</a></h3>
      </div>
    `;
  });
  
  let hotListHtml = '';
  hotNews.forEach((article, index) => {
    const url = `article/article_${index + 7}.html`;
    hotListHtml += `<li><a href="${url}">${article.title}</a></li>`;
  });
  
  let categoryRows = '';
  Object.keys(categoryNames).forEach(category => {
    const catArticles = articles.filter(a => a.category === category);
    if (catArticles.length === 0) return;

    const catIndexes = catArticles.map((a, i) => articles.indexOf(a));
    const displayArticles = catIndexes.map((globalIndex, i) => ({ article: catArticles[i], globalIndex }));

    let rowItems = '';
    displayArticles.slice(0, 5).forEach(({ article, globalIndex }) => {
      const image = getArticleImage(article.title + '_' + globalIndex, 220, 140);
      const url = `article/article_${globalIndex}.html`;
      rowItems += `
        <div class="news-item">
          <a href="${url}"><img data-src="${image}" alt="${article.title}" class="lazy-image"></a>
          <h4><a href="${url}">${article.title}</a></h4>
          <p><span>${article.author}</span> <span>${article.views}阅读</span></p>
        </div>
      `;
    });
    
    categoryRows += `
      <div class="news-row">
        <div class="row-header">
          <h3><a href="category/${category}.html">${categoryNames[category]}</a></h3>
          <a href="category/${category}.html" class="more">更多&gt;</a>
        </div>
        <div class="row-content">${rowItems}</div>
      </div>
    `;
  });
  
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>X资讯网 - 新闻各有态度</title>
  <link rel="stylesheet" href="css/style.css">
</head>
<body>
  ${generateHeader()}
  
  <div class="container">
    <div class="top-section">
      ${topNewsHtml}
      <div class="top-side">${sideNewsHtml}</div>
    </div>
    
    <div class="content-wrapper">
      <div class="main-content">
        ${categoryRows}
      </div>
      
      <div class="sidebar">
        <div class="hot-list">
          <h3><span>热搜</span>榜单</h3>
          <ul>${hotListHtml}</ul>
        </div>
      </div>
    </div>
  </div>
  
  <footer>
    <div class="footer-content">
      <div class="footer-links">
        <a href="index.html">首页</a>
        <a href="category/politics.html">时政</a>
        <a href="category/economy.html">财经</a>
        <a href="category/technology.html">科技</a>
        <a href="category/sports.html">体育</a>
        <a href="category/entertainment.html">娱乐</a>
        <a href="category/society.html">社会</a>
      </div>
      <p class="copyright">&copy; 2024 X资讯网 版权所有</p>
    </div>
  </footer>
  
  <script src="js/script.js"></script>
</body>
</html>`;
}

function generateCategoryPage(category, articles) {
  let articleList = '';
  articles.forEach((article, index) => {
    const globalIndex = articles.indexOf(article);
    const url = `../article/article_${globalIndex}.html`;
    const image = getArticleImage(article.title + '_cat_' + globalIndex, 300, 200);
    articleList += `
      <div class="article-item">
        <a href="${url}"><img data-src="${image}" alt="${article.title}" class="lazy-image"></a>
        <div class="article-content">
          <h3><a href="${url}">${article.title}</a></h3>
          <div class="article-meta">
            <span>${article.author}</span> | <span>${article.publishTime || formatDate(article.createdAt)}</span> | <span>${article.views} 阅读</span>
          </div>
          <p class="article-summary">${article.content.substring(0, 80)}...</p>
        </div>
      </div>
    `;
  });
  
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${categoryNames[category]} - X资讯网</title>
  <link rel="stylesheet" href="../css/style.css">
</head>
<body class="category-page">
  ${generateHeader('../')}
  
  <div class="container">
    <h1 class="page-title">${categoryNames[category]}</h1>
    <div class="article-list">${articleList}</div>
  </div>
  
  <footer>
    <p>&copy; 2024 X资讯网 版权所有</p>
  </footer>
  
  <script src="../js/script.js"></script>
</body>
</html>`;
}

function generateArticlePage(article, index) {
  const contentHtml = article.content.split('\n\n').filter(p => p.trim()).map(p => `<p>${p}</p>`).join('');
  const image = getArticleImage(article.title + '_detail_' + index, 800, 400);
  
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${article.title} - X资讯网</title>
  <link rel="stylesheet" href="../css/style.css">
</head>
<body class="article-page">
  ${generateHeader('../')}
  
  <div class="container">
    <div class="article-container">
      <h1 class="article-title">${article.title}</h1>
      <div class="article-meta">
        <span class="author">${article.author}</span>
        <span>${categoryNames[article.category]}</span>
        <span>${article.publishTime || formatDate(article.createdAt)}</span>
        <span>${article.views} 阅读</span>
      </div>
      <img data-src="${image}" alt="${article.title}" class="article-cover lazy-image">
      <div class="article-content">${contentHtml}</div>
    </div>
  </div>
  
  <footer>
    <p>&copy; 2024 X资讯网 版权所有</p>
  </footer>
  
  <script src="../js/script.js"></script>
</body>
</html>`;
}

function generateStaticSite() {
  console.log('🚀 开始生成静态网站...\n');
  
  try {
    if (!fs.existsSync(OUTPUT_DIR)) {
      fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    }
    
    const articleDir = path.join(OUTPUT_DIR, 'article');
    if (!fs.existsSync(articleDir)) {
      fs.mkdirSync(articleDir);
    }
    
    const categoryDir = path.join(OUTPUT_DIR, 'category');
    if (!fs.existsSync(categoryDir)) {
      fs.mkdirSync(categoryDir);
    }
    
    const cssDir = path.join(OUTPUT_DIR, 'css');
    if (!fs.existsSync(cssDir)) {
      fs.mkdirSync(cssDir);
    }
    
    const jsDir = path.join(OUTPUT_DIR, 'js');
    if (!fs.existsSync(jsDir)) {
      fs.mkdirSync(jsDir);
    }
    
    console.log('📚 加载新闻数据...');
    const newsData = loadNewsData();
    console.log(`   找到 ${newsData.length} 篇文章\n`);
    
    if (newsData.length === 0) {
      console.log('❌ 没有找到新闻数据');
      return;
    }
    
    console.log('🏠 生成首页...');
    const homePage = generateHomePage(newsData);
    fs.writeFileSync(path.join(OUTPUT_DIR, 'index.html'), homePage);
    console.log('   首页已生成\n');
    
    console.log('📂 生成分类页面...');
    Object.keys(categoryNames).forEach(category => {
      const catArticles = newsData.filter(a => a.category === category);
      const categoryPage = generateCategoryPage(category, catArticles);
      fs.writeFileSync(path.join(categoryDir, `${category}.html`), categoryPage);
      console.log(`   ${categoryNames[category]} 页面已生成 (${catArticles.length}篇)`);
    });
    console.log('');
    
    console.log('📄 生成文章详情页...');
    newsData.forEach((article, index) => {
      const articlePage = generateArticlePage(article, index);
      const fileName = `article_${index}.html`;
      fs.writeFileSync(path.join(articleDir, fileName), articlePage);
    });
    console.log(`   ${newsData.length} 篇文章页面已生成\n`);
    
    console.log('✅ 静态网站生成完成！');
    console.log(`📍 输出目录: ${OUTPUT_DIR}`);
    
  } catch (error) {
    console.error('❌ 生成失败:', error);
    process.exit(1);
  }
}

generateStaticSite();