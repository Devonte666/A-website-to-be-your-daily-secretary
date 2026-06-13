import axios from 'axios';

const API_KEY = process.env.ZHIPU_API_KEY;
const API_URL = 'https://open.bigmodel.cn/api/paas/v4/chat/completions';

// 原有单封邮件分析
export async function analyzeEmail(subject: string, body: string): Promise<string> {
  if (!API_KEY) {
    throw new Error('未配置 ZHIPU_API_KEY');
  }

  const truncatedBody = body.length > 3000 ? body.substring(0, 3000) + '...' : body;
  const prompt = `请分析以下邮件，提取关键信息并给出简短总结（50字以内）：\n\n主题：${subject}\n内容：${truncatedBody}`;

  const response = await axios.post(
    API_URL,
    {
      model: 'glm-4-flash',
      messages: [
        { role: 'system', content: '你是一个邮件助手，擅长提取邮件关键信息。' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 200
    },
    {
      headers: {
        'Authorization': API_KEY,
        'Content-Type': 'application/json'
      },
      timeout: 20000
    }
  );

  // 必须有 return
  return response.data.choices?.[0]?.message?.content?.trim() || '暂无总结';
}

// 新增：批量提取日程
export interface ScheduleItem {
  date: string;
  title: string;
  type: string;
  location?: string;
  people?: string;
  source: string;
}

export async function extractSchedule(emails: { subject: string; body: string; from: string; date: string }[]): Promise<ScheduleItem[]> {
  if (!API_KEY) {
    throw new Error('未配置 ZHIPU_API_KEY');
  }

  const emailsText = emails.map((e, i) => 
    `【邮件${i + 1}】\n主题：${e.subject}\n发件人：${e.from}\n时间：${e.date}\n内容：${e.body.substring(0, 800)}\n`
  ).join('\n---\n');

  const prompt = `请从以下邮件中提取**正式工作相关的日程事件**。

**只提取以下类型的事件**：
- 会议（meeting、conference、例会、评审会、讨论会等）
- 饭局/商务宴请（dinner、lunch、宴请、聚餐等，仅限商务场合）
- 参展/展会（exhibition、trade show、博览会、展台等）
- 面试/招聘（interview、面试、笔试等）
- 培训/讲座（training、workshop、培训、讲座等）
- 项目节点/截止日期（deadline、milestone、截止、交付等）

**以下类型一律忽略，不要提取**：
- 系统通知、登录提醒、验证码
- 广告、推广邮件
- 社交聊天、日常问候
- 新闻订阅、 newsletters
- 任何不包含明确时间或事件安排的邮件

**输出格式**：JSON 数组，每个事件包含：
- date: ISO 8601 格式（如 2026-06-11T16:00:00）
- title: 事件标题
- type: 只能是"会议"/"饭局"/"参展"/"面试"/"培训"/"项目节点"/"其他"
- location: 地点（没有则空字符串）
- people: 相关人员（没有则空字符串）
- source: 来自哪封邮件的主题

**如果某封邮件不包含任何符合要求的事件，直接忽略，不要输出空对象。**

邮件内容：
${emailsText}`;

  const response = await axios.post(
    API_URL,
    {
      model: 'glm-4-flash',
      messages: [
        { role: 'system', content: '你是一个严格的日程提取助手。你只提取正式工作相关的日程事件，忽略所有系统通知、广告、社交消息。' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.1,  // 降低创造性，更严格按规则执行
      max_tokens: 2000
    },
    {
      headers: {
        'Authorization': API_KEY,
        'Content-Type': 'application/json'
      },
      timeout: 60000
    }
  );

  const content = response.data.choices?.[0]?.message?.content?.trim() || '[]';
  
  try {
    const jsonStr = content.replace(/```json\s*/g, '').replace(/```\s*/g, '');
    const schedule: ScheduleItem[] = JSON.parse(jsonStr);
    // 过滤掉空对象和无效条目
    return schedule
      .filter((item: any) => item.title && item.date && item.type !== '其他')
      .sort((a: ScheduleItem, b: ScheduleItem) => new Date(a.date).getTime() - new Date(b.date).getTime());
  } catch (err) {
    console.error('AI 返回解析失败:', content);
    throw new Error('日程提取失败，AI 返回格式不正确');
  }
}