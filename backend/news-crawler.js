const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');

const OUTPUT_FILE = path.join(__dirname, 'news-data.json');

const categories = [
  { name: 'politics', url: 'https://news.163.com/' },
  { name: 'economy', url: 'https://money.163.com/' },
  { name: 'technology', url: 'https://tech.163.com/' },
  { name: 'sports', url: 'https://sports.163.com/' },
  { name: 'entertainment', url: 'https://ent.163.com/' },
  { name: 'society', url: 'https://news.163.com/' }
];

const categoryNames = {
  politics: '时政',
  economy: '财经',
  technology: '科技',
  sports: '体育',
  entertainment: '娱乐',
  society: '社会'
};

async function fetchArticles(url, category) {
  try {
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });
    const $ = cheerio.load(response.data);
    const articles = [];
    
    $('a').each((index, element) => {
      const href = $(element).attr('href');
      const title = $(element).text().trim();
      
      if (href && href.includes('.html') && href.includes('news.163.com') && title && title.length > 10) {
        articles.push({
          title,
          link: href,
          category,
          source: '网易新闻'
        });
      }
    });
    
    return [...new Map(articles.map(a => [a.link, a])).values()];
  } catch (error) {
    console.error(`❌ 抓取 ${url} 失败:`, error.message);
    return [];
  }
}

async function fetchArticleDetail(url) {
  try {
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });
    const $ = cheerio.load(response.data);
    
    const title = $('h1').first().text().trim();
    const content = $('article').text().trim() || $('.content').text().trim();
    const author = $('.editor').text().trim() || $('.byline').text().trim();
    const publishTime = $('.post_time').text().trim() || $('.time').text().trim();
    
    return {
      title: title || '',
      content: content.substring(0, 3000) || '暂无内容',
      author: author || '网易新闻',
      publishTime: publishTime || new Date().toISOString()
    };
  } catch (error) {
    console.error(`❌ 抓取详情 ${url} 失败:`, error.message);
    return null;
  }
}

async function crawlNews() {
  console.log('🚀 开始从网易新闻抓取数据...\n');
  
  let allArticles = [];
  
  for (const cat of categories) {
    console.log(`📦 抓取 ${categoryNames[cat.name]}...`);
    const articles = await fetchArticles(cat.url, cat.name);
    console.log(`   找到 ${articles.length} 篇文章`);
    
    for (let i = 0; i < Math.min(articles.length, 25); i++) {
      const detail = await fetchArticleDetail(articles[i].link);
      
      if (detail && detail.content.length > 200) {
        console.log(`   ✅ ${detail.title}`);
        allArticles.push({
          title: detail.title || articles[i].title,
          content: detail.content,
          category: cat.name,
          author: detail.author,
          sourceUrl: articles[i].link,
          publishTime: detail.publishTime,
          views: Math.floor(Math.random() * 50000) + 1000
        });
      } else {
        console.log(`   ❌ ${articles[i].title} (内容不足)`);
      }
      
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    console.log('');
  }
  
  allArticles = allArticles.filter((v, i, a) => a.findIndex(t => t.title === v.title) === i);
  
  console.log(`✅ 共抓取到 ${allArticles.length} 篇文章`);
  
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(allArticles, null, 2));
  console.log(`📥 数据已保存到 ${OUTPUT_FILE}`);
  
  return allArticles;
}

if (require.main === module) {
  crawlNews();
}

module.exports = crawlNews;