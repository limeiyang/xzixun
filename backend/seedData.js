const Article = require('./models/Article');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

const sampleArticles = [
  {
    title: '中国经济持续复苏：消费市场稳步回暖',
    content: '随着疫情防控政策优化调整，中国经济呈现出强劲的复苏态势。最新数据显示，消费市场持续回暖，零售总额同比增长超过预期。专家表示，一系列促消费政策的落地见效，有效激发了市场活力，提振了消费信心。\n\n国家统计局数据显示，今年一季度社会消费品零售总额达到11.49万亿元，同比增长5.8%。其中，餐饮收入同比增长13.9%，表现亮眼。线上消费依然保持较快增长，实物商品网上零售额占社会消费品零售总额比重达24.2%。\n\n分析人士指出，消费复苏的同时，居民消费结构也在升级。绿色消费、智能消费、健康消费等新型消费模式蓬勃发展，成为拉动经济增长的新引擎。',
    category: 'economy',
    status: 'approved',
    views: 12580,
    coverImage: 'uploads/image-1777991523651-678795374.png'
  },
  {
    title: '科技创新引领高质量发展',
    content: '科技创新正在成为推动中国经济高质量发展的核心动力。近年来，我国在人工智能、量子计算、航天科技等领域取得重大突破，为经济转型升级注入强劲动能。\n\n在人工智能领域，我国已形成完整的产业生态，从基础研究到应用落地均处于世界领先水平。量子计算方面，我国成功研制出"九章三号"量子计算原型机，算力再次刷新世界纪录。\n\n航天领域更是捷报频传，嫦娥六号成功登月采样，天问二号火星探测任务顺利推进，空间站建设取得重大进展。这些科技成就不仅彰显了我国的科技实力，更为经济社会发展提供了坚实支撑。',
    category: 'technology',
    status: 'approved',
    views: 9845,
    coverImage: 'uploads/image-1777991523651-678795374.png'
  },
  {
    title: '全国两会聚焦民生议题',
    content: '今年全国两会期间，民生议题成为代表委员关注的焦点。就业、教育、医疗、养老等热点问题引发广泛讨论，一系列切实可行的政策建议纷纷提出。\n\n就业是民生之本。代表委员们建议，要进一步完善就业促进政策，加大对高校毕业生、农民工等重点群体的就业支持力度，推动实现更高质量的充分就业。\n\n教育公平也是热议话题。多位代表提出，要优化教育资源配置，缩小城乡、区域、校际差距，让每个孩子都能享受到优质教育。医疗和养老保障体系的完善同样受到关注，代表们呼吁加快推进健康中国建设。',
    category: 'politics',
    status: 'approved',
    views: 15632,
    coverImage: 'uploads/image-1777991523651-678795374.png'
  },
  {
    title: '国足世预赛首战告捷',
    content: '在刚刚结束的世界杯预选赛中，中国男足迎来开门红，以2:0战胜对手，取得宝贵的三分。这场胜利极大地提振了球迷信心，也为接下来的征程奠定了良好基础。\n\n比赛中，国足展现出良好的战术素养和拼搏精神。前锋球员把握机会能力明显提升，后防线也表现稳健。主教练表示，球队将认真总结经验，为下一场比赛做好充分准备。\n\n球迷们对球队的表现给予高度评价，纷纷表示将继续支持国足，期待他们在接下来的比赛中再创佳绩。',
    category: 'sports',
    status: 'approved',
    views: 23456,
    coverImage: 'uploads/image-1777991523651-678795374.png'
  },
  {
    title: '春节档电影票房创新高',
    content: '今年春节档电影市场异常火爆，多部佳作集中上映，票房成绩再创新高。据统计，春节假期全国电影票房突破67亿元，观影人次超过1.3亿。\n\n多部国产影片表现亮眼，涵盖喜剧、科幻、动画等多种类型，满足了不同观众的需求。其中，某科幻大片凭借震撼的视觉效果和深刻的主题内涵，成为票房冠军。\n\n业内人士分析，春节档票房的强劲表现，反映出观众对优质国产电影的认可和期待，也彰显了中国电影市场的巨大潜力。',
    category: 'entertainment',
    status: 'approved',
    views: 18765,
    coverImage: 'uploads/image-1777991523651-678795374.png'
  },
  {
    title: '城市垃圾分类工作持续推进',
    content: '垃圾分类工作在全国各大城市持续深入推进，市民环保意识不断提升，分类效果显著。数据显示，全国城市生活垃圾资源化利用率已超过35%。\n\n各地纷纷出台措施，加强垃圾分类宣传教育，完善分类设施建设。智能垃圾分类设备的推广应用，让分类工作更加便捷高效。同时，垃圾分类积分兑换等激励机制也有效调动了市民的积极性。\n\n专家表示，垃圾分类不仅有利于环境保护，更是推动绿色发展、建设美丽中国的重要举措。随着工作的不断深入，垃圾分类将成为市民的自觉行动。',
    category: 'society',
    status: 'approved',
    views: 8765,
    coverImage: 'uploads/image-1777991523651-678795374.png'
  },
  {
    title: '新能源汽车销量再创新纪录',
    content: '我国新能源汽车产业持续保持高速增长态势，去年全年销量达到950万辆，同比增长37.9%，市场占有率超过30%。这一成绩再次刷新全球纪录。\n\n技术创新是推动新能源汽车发展的核心动力。续航里程不断提升，充电速度持续加快，智能化水平日益提高。同时，充电基础设施建设也在加速推进，为新能源汽车普及提供了有力保障。\n\n业内专家认为，随着技术的不断进步和成本的逐步下降，新能源汽车将在未来交通领域发挥更加重要的作用，助力实现"双碳"目标。',
    category: 'economy',
    status: 'approved',
    views: 11234,
    coverImage: 'uploads/image-1777991523651-678795374.png'
  },
  {
    title: '数字人民币应用场景不断拓展',
    content: '数字人民币试点工作稳步推进，应用场景不断拓展。目前，数字人民币已在零售消费、交通出行、政务服务等多个领域得到广泛应用。\n\n在一些城市，市民可以使用数字人民币乘坐公交地铁、购物消费、缴纳水电费等，极大地方便了日常生活。企业之间也开始采用数字人民币进行资金结算，提高了交易效率。\n\n专家表示，数字人民币的推广使用，不仅提升了支付便利性，更在保障金融安全、促进普惠金融等方面具有重要意义。随着试点范围的扩大，数字人民币将逐步走进更多人的生活。',
    category: 'technology',
    status: 'approved',
    views: 7890,
    coverImage: 'uploads/image-1777991523651-678795374.png'
  },
  {
    title: '乡村振兴战略成效显著',
    content: '乡村振兴战略实施以来，我国农村面貌发生了翻天覆地的变化。产业兴旺、生态宜居、乡风文明、治理有效、生活富裕的目标正在逐步实现。\n\n农业现代化水平不断提升，特色产业蓬勃发展，农民收入持续增长。农村基础设施建设不断完善，道路、水电、通信等条件得到极大改善。人居环境整治行动让乡村变得更加美丽宜居。\n\n乡村振兴不仅提升了农民的生活质量，更为实现共同富裕奠定了坚实基础。未来，随着各项政策的深入实施，农村将迎来更加美好的明天。',
    category: 'politics',
    status: 'approved',
    views: 14567,
    coverImage: 'uploads/image-1777991523651-678795374.png'
  },
  {
    title: '全民健身热潮席卷全国',
    content: '全民健身理念深入人心，运动健身成为越来越多人的生活方式。从城市到乡村，从年轻人到老年人，全民健身的热潮正在席卷全国。\n\n各地体育设施不断完善，公园、广场、社区随处可见运动健身的人群。跑步、游泳、健身操、球类运动等深受喜爱。线上健身课程也越来越受欢迎，为人们提供了更加便捷的健身选择。\n\n全民健身不仅增强了国民体质，更培养了健康向上的生活态度。随着全民健身事业的不断发展，健康中国的目标正在一步步变为现实。',
    category: 'sports',
    status: 'approved',
    views: 10345,
    coverImage: 'uploads/image-1777991523651-678795374.png'
  },
  {
    title: '文化传承创新焕发新活力',
    content: '中华优秀传统文化在传承中创新，在创新中发展，正焕发出新的活力。非遗技艺、传统节日、古典文学等传统文化元素正在以新的形式走进大众生活。\n\n非遗传承人通过直播等新媒体平台展示技艺，让更多人了解和喜爱传统手工艺。传统节日的庆祝方式更加多样化，既保留传统内涵，又融入现代元素。古典文学作品通过影视改编、有声读物等形式重新焕发生机。\n\n文化传承创新不仅增强了文化自信，更为文化产业发展注入了新动力。在新时代，中华优秀传统文化将继续绽放光彩。',
    category: 'entertainment',
    status: 'approved',
    views: 9234,
    coverImage: 'uploads/image-1777991523651-678795374.png'
  },
  {
    title: '社区治理创新提升居民幸福感',
    content: '各地积极探索社区治理新模式，通过精细化管理和人性化服务，不断提升居民的幸福感和满意度。社区成为居民温暖的港湾。\n\n智慧社区建设让生活更加便捷，居民可以通过手机APP办理各种社区事务。志愿服务活动丰富多彩，邻里关系更加和谐。社区文化活动中心为居民提供了交流和娱乐的场所。\n\n社区治理的创新实践，有效解决了居民关心的热点难点问题，营造了安全、和谐、宜居的社区环境。居民纷纷表示，生活在这样的社区感到很幸福。',
    category: 'society',
    status: 'approved',
    views: 6543,
    coverImage: 'uploads/image-1777991523651-678795374.png'
  }
];

const initSampleData = async () => {
  try {
    const existingAuthor = await User.findOne({ username: 'sample_author' });
    let authorId;
    
    if (!existingAuthor) {
      const hashedPassword = await bcrypt.hash('password123', 10);
      const author = new User({
        username: 'sample_author',
        email: 'author@example.com',
        password: hashedPassword,
        role: 'author',
        status: 'approved'
      });
      const savedAuthor = await author.save();
      authorId = savedAuthor._id;
    } else {
      authorId = existingAuthor._id;
    }

    const existingArticles = await Article.countDocuments();
    if (existingArticles === 0) {
      const articlesWithAuthor = sampleArticles.map(article => ({
        ...article,
        author: authorId,
        createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000)
      }));
      await Article.insertMany(articlesWithAuthor);
      console.log('Sample articles inserted successfully');
    }
  } catch (error) {
    console.error('Error initializing sample data:', error);
  }
};

module.exports = initSampleData;