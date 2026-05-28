const fs = require('fs');
const path = require('path');

const NEWS_DATA_FILE = path.join(__dirname, 'news-data.json');

const additionalNews = [
  {
    "title": "国家发改委发布新一轮稳增长政策措施",
    "content": "国家发展改革委近日发布新一轮稳增长政策措施，包括加大基础设施投资、促进消费持续恢复、推动产业升级等多个方面。这些措施旨在进一步巩固经济回升向好态势，增强发展后劲。",
    "category": "economy",
    "author": "经济日报",
    "publishTime": "2024-05-01 10:15",
    "views": 45231
  },
  {
    "title": "国产大飞机C919累计交付超50架",
    "content": "中国商飞公司宣布，国产大型客机C919已累计交付超过50架，运营航线覆盖国内主要城市。C919的规模化交付标志着我国民用航空工业取得重大突破。",
    "category": "technology",
    "author": "科技日报",
    "publishTime": "2024-05-01 09:00",
    "views": 67890
  },
  {
    "title": "国足世预赛主场1-0击败韩国队",
    "content": "在刚刚结束的世界杯预选赛中，中国男足在主场以1-0击败韩国队，取得关键三分。这场胜利极大提升了球队士气，为晋级下一阶段奠定了基础。",
    "category": "sports",
    "author": "体育周报",
    "publishTime": "2024-05-01 22:30",
    "views": 156789
  },
  {
    "title": "春节档电影票房突破60亿",
    "content": "2024年春节档电影市场表现强劲，总票房突破60亿元。多部国产大片口碑票房双丰收，展现了中国电影产业的强劲复苏势头。",
    "category": "entertainment",
    "author": "娱乐快报",
    "publishTime": "2024-05-02 14:20",
    "views": 89012
  },
  {
    "title": "多地出台措施保障农民工工资支付",
    "content": "为切实保障农民工合法权益，多地政府出台专项措施，建立工资支付保障机制，严厉打击拖欠农民工工资行为，确保农民工按时足额拿到劳动报酬。",
    "category": "society",
    "author": "民生周刊",
    "publishTime": "2024-05-02 11:00",
    "views": 34567
  },
  {
    "title": "外交部回应美对华加征关税",
    "content": "针对美国近期宣布的对华加征关税措施，中国外交部发言人表示，美方此举违背国际贸易规则，不利于两国经贸关系和全球经济稳定。中方将采取必要措施维护自身权益。",
    "category": "politics",
    "author": "环球时报",
    "publishTime": "2024-05-02 16:45",
    "views": 78901
  },
  {
    "title": "数字人民币试点范围进一步扩大",
    "content": "中国人民银行宣布，数字人民币试点范围将进一步扩大至更多城市和场景。数字人民币的推广使用将有助于提升支付效率，促进金融创新发展。",
    "category": "economy",
    "author": "金融时报",
    "publishTime": "2024-05-03 08:30",
    "views": 56789
  },
  {
    "title": "人工智能大模型应用场景持续拓展",
    "content": "随着人工智能技术的快速发展，大模型应用场景持续拓展，涵盖教育、医疗、金融、制造等多个领域。专家表示，AI技术将深刻改变人们的生产生活方式。",
    "category": "technology",
    "author": "科技前沿",
    "publishTime": "2024-05-03 10:00",
    "views": 98765
  },
  {
    "title": "女排世锦赛中国晋级八强",
    "content": "在女排世锦赛上，中国女排发挥出色，成功晋级八强。队员们在比赛中展现了顽强拼搏的精神，赢得了广大球迷的赞誉。",
    "category": "sports",
    "author": "体育晨报",
    "publishTime": "2024-05-03 20:15",
    "views": 65432
  },
  {
    "title": "知名导演新作引发热议",
    "content": "著名导演张艺谋的最新力作近日上映，影片以独特的叙事风格和深刻的主题引发观众热议。该片上映三天票房即突破10亿，成为本年度最受关注的电影之一。",
    "category": "entertainment",
    "author": "影视评论",
    "publishTime": "2024-05-04 15:30",
    "views": 78901
  },
  {
    "title": "城市垃圾分类工作取得显著成效",
    "content": "自推行垃圾分类以来，各大城市垃圾分类工作取得显著成效。居民环保意识明显提升，垃圾分类准确率大幅提高，城市环境质量得到明显改善。",
    "category": "society",
    "author": "环境报",
    "publishTime": "2024-05-04 09:15",
    "views": 23456
  }
];

function addNews() {
  let existingNews = [];
  if (fs.existsSync(NEWS_DATA_FILE)) {
    const data = fs.readFileSync(NEWS_DATA_FILE, 'utf8');
    existingNews = JSON.parse(data);
  }
  
  const combinedNews = [...existingNews, ...additionalNews];
  fs.writeFileSync(NEWS_DATA_FILE, JSON.stringify(combinedNews, null, 2));
  
  console.log(`✅ 已成功添加 ${additionalNews.length} 篇新闻`);
  console.log(`📊 新闻总数: ${combinedNews.length} 篇`);
}

addNews();