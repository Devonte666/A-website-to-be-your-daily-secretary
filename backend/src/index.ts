import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();
import { fetchMailboxEmails, MailboxConfig } from './emailService';
import { analyzeEmail } from './aiService';
import { extractSchedule, ScheduleItem } from './aiService';

// 调试：确认环境变量加载
console.log('ZHIPU_API_KEY 是否存在:', !!process.env.ZHIPU_API_KEY);
console.log('ZHIPU_API_KEY 前10位:', process.env.ZHIPU_API_KEY?.substring(0, 10));

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: '后端服务运行正常' });
});

app.get('/api/test', (req, res) => {
  res.json({ message: 'Hello from backend', timestamp: new Date().toISOString() });
});

// 邮箱配置列表
const mailboxes: MailboxConfig[] = [
  {
    name: '网易邮箱',
    user: process.env.EMAIL_163_USER || '',
    pass: process.env.EMAIL_163_PASS || '',
    host: 'imap.163.com',
    port: 993,
  },
  {
    name: 'QQ邮箱',
    user: process.env.EMAIL_QQ_USER || '',
    pass: process.env.EMAIL_QQ_PASS || '',
    host: 'imap.qq.com',
    port: 993,
  },
  {
    name: 'Gmail',
    user: process.env.EMAIL_GMAIL_USER || '',
    pass: process.env.EMAIL_GMAIL_PASS || '',
    host: 'imap.gmail.com',
    port: 993,
  },
].filter(m => m.user && m.pass);

// 娱乐/广告类关键词过滤
const IGNORE_KEYWORDS = [
  'mediacontroller', '音乐', '歌词', '歌曲', '播放', '网易云音乐', 'qq音乐',
  '淘宝', '京东', '拼多多', '商品', '优惠券', '购物车', '订单', '发货', '物流',
  '抖音', '小红书', '快手', 'b站', '哔哩哔哩', '视频', '直播', '短视频',
  '未读私信', '动画表情', '表情包', '戳一戳', '拍一拍', '撤回了一条消息',
  '登录提醒', '验证码', '系统通知', '安全提醒', '新设备登录', '异地登录',
  '广告', '推广', '订阅', 'newsletter', 'unsubscribe', '促销', '秒杀',
  '外卖', '美团', '饿了么', '打车', '滴滴', '高德',
  '游戏', '王者', '吃鸡', '原神', 'steam', 'epic'
];

// 过滤函数
function filterEmails(emails: any[]) {
  return emails.filter(email => {
    const text = (email.subject + ' ' + email.body + ' ' + email.from).toLowerCase();
    return !IGNORE_KEYWORDS.some(kw => text.includes(kw));
  });
}

// 获取过滤后的邮件（拉取100封，过滤后返回10封）
app.get('/api/emails', async (req, res) => {
  if (mailboxes.length === 0) {
    return res.status(500).json({ success: false, error: '未配置任何邮箱，请检查 .env 文件' });
  }

  const results = await Promise.allSettled(mailboxes.map(box => fetchMailboxEmails(box)));

  const allEmails: any[] = [];
  const errors: string[] = [];

  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      allEmails.push(...result.value);
    } else {
      errors.push(`${mailboxes[index].name}: ${result.reason.message}`);
      console.error(`❌ ${mailboxes[index].name} 获取失败:`, result.reason.message);
    }
  });

  // 按时间倒序
  allEmails.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // 过滤娱乐类邮件
  const filtered = filterEmails(allEmails);

  res.json({
    success: true,
    totalRaw: allEmails.length,
    filteredCount: filtered.length,
    errors: errors.length > 0 ? errors : undefined,
    emails: filtered.slice(0, 10), // 只返回10封
  });
});

// 获取全部过滤后的邮件（用于AI分析，最多30封）
app.get('/api/emails/all-filtered', async (req, res) => {
  if (mailboxes.length === 0) {
    return res.status(500).json({ success: false, error: '未配置任何邮箱' });
  }

  const results = await Promise.allSettled(mailboxes.map(box => fetchMailboxEmails(box)));
  const allEmails: any[] = [];

  results.forEach((result) => {
    if (result.status === 'fulfilled') {
      allEmails.push(...result.value);
    }
  });

  allEmails.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const filtered = filterEmails(allEmails);

  res.json({
    success: true,
    count: filtered.length,
    emails: filtered.slice(0, 30), // 最多30封给AI分析
  });
});

// AI 分析单封邮件
app.post('/api/analyze', async (req, res) => {
  const { subject, body } = req.body;
  
  if (!subject || !body) {
    return res.status(400).json({ success: false, error: '缺少主题或内容' });
  }

  try {
    const summary = await analyzeEmail(subject, body);
    res.json({ success: true, summary });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// AI 提取日程
app.post('/api/schedule', async (req, res) => {
  const { emails } = req.body;
  
  if (!emails || !Array.isArray(emails) || emails.length === 0) {
    return res.status(400).json({ success: false, error: '请提供邮件列表' });
  }

  try {
    const schedule = await extractSchedule(emails);
    res.json({
      success: true,
      count: schedule.length,
      schedule
    });
  } catch (err: any) {
    console.error('提取日程失败:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 后端服务器运行在 http://localhost:${PORT}`);
  console.log(`📧 已配置邮箱: ${mailboxes.map(m => m.name).join(', ') || '无'}`);
});