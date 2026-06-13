import { useState } from 'react'
import './App.css'
import { getHealth, getTest, getEmails, getAllFilteredEmails, extractSchedule } from './api'

interface Email {
  id: string
  subject: string
  from: string
  date: string
  body: string
  mailbox: string
}

interface ScheduleItem {
  date: string
  title: string
  type: string
  location: string
  people: string
  source: string
}

function App() {
  const [backendStatus, setBackendStatus] = useState<string>('未连接')
  const [backendMessage, setBackendMessage] = useState<string>('')
  const [loading, setLoading] = useState(false)

  const [emails, setEmails] = useState<Email[]>([])
  const [emailLoading, setEmailLoading] = useState(false)
  const [emailError, setEmailError] = useState('')

  const [schedule, setSchedule] = useState<ScheduleItem[]>([])
  const [scheduleLoading, setScheduleLoading] = useState(false)
  const [scheduleError, setScheduleError] = useState('')

  const checkBackend = async () => {
    setLoading(true)
    try {
      const health = await getHealth()
      const test = await getTest()
      setBackendStatus(health.status === 'ok' ? '已连接 ✅' : '异常 ❌')
      setBackendMessage(`${test.message} | ${test.timestamp}`)
    } catch (err) {
      setBackendStatus('连接失败 ❌')
      setBackendMessage('请检查后端是否运行在 http://localhost:3001')
    } finally {
      setLoading(false)
    }
  }

  const fetchEmails = async () => {
    setEmailLoading(true)
    setEmailError('')
    try {
      const data = await getEmails()
      if (data.success) {
        setEmails(data.emails)
        console.log(`共 ${data.totalRaw} 封，过滤后 ${data.filteredCount} 封，显示 ${data.emails.length} 封`)
      } else {
        setEmailError(data.error || '获取失败')
      }
    } catch (err) {
      setEmailError('请求失败，请检查后端')
    } finally {
      setEmailLoading(false)
    }
  }

  const generateSchedule = async () => {
    if (emails.length === 0) {
      setScheduleError('请先获取邮件')
      return
    }

    setScheduleLoading(true)
    setScheduleError('')
    try {
      // 获取全部过滤后的邮件（最多30封）给AI分析
      const allData = await getAllFilteredEmails()
      if (!allData.success || allData.emails.length === 0) {
        setScheduleError('没有符合条件的邮件可分析')
        return
      }

      const data = await extractSchedule(allData.emails.map((e: Email) => ({
        subject: e.subject,
        body: e.body,
        from: e.from,
        date: e.date
      })))

      if (data.success) {
        setSchedule(data.schedule)
      } else {
        setScheduleError(data.error || '提取失败')
      }
    } catch (err) {
      setScheduleError('请求失败')
    } finally {
      setScheduleLoading(false)
    }
  }

  return (
    <div style={{ padding: '40px', fontFamily: 'sans-serif', maxWidth: '900px', margin: '0 auto' }}>
      <h1>🚀 我的个人 Dashboard</h1>

      <div style={{ marginTop: '20px', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
        <h2>后端连接状态</h2>
        <p>状态：{backendStatus}</p>
        <p>消息：{backendMessage || '点击按钮测试连接'}</p>
        <button onClick={checkBackend} disabled={loading} style={{ padding: '10px 20px', cursor: 'pointer' }}>
          {loading ? '检测中...' : '测试后端连接'}
        </button>
      </div>

      <div style={{ marginTop: '20px', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
        <h2>📧 邮件中心（已过滤娱乐/广告）</h2>
        <button onClick={fetchEmails} disabled={emailLoading} style={{ padding: '10px 20px', cursor: 'pointer', marginBottom: '15px' }}>
          {emailLoading ? '获取中...' : '获取全部邮箱邮件'}
        </button>

        {emailError && <p style={{ color: 'red' }}>错误：{emailError}</p>}

        {emails.length > 0 && (
          <div>
            <p style={{ color: '#666', fontSize: '14px' }}>
              已过滤音乐、淘宝、抖音等无关消息，显示前 10 封：
            </p>
            {emails.map((email) => (
              <div key={`${email.mailbox}-${email.id}`} style={{
                marginTop: '10px', padding: '15px', border: '1px solid #eee',
                borderRadius: '6px', background: '#f9f9f9'
              }}>
                <div style={{ marginBottom: '8px' }}>
                  <span style={{
                    background: email.mailbox === '网易邮箱' ? '#e6f7ff' :
                      email.mailbox === 'QQ邮箱' ? '#fff2e8' : '#f6ffed',
                    color: '#333', padding: '2px 8px', borderRadius: '4px',
                    fontSize: '12px', border: '1px solid #d9d9d9'
                  }}>
                    {email.mailbox}
                  </span>
                </div>
                <h3 style={{ margin: '0 0 5px 0' }}>{email.subject}</h3>
                <p style={{ margin: '0 0 5px 0', color: '#666', fontSize: '14px' }}>
                  来自：{email.from} | {new Date(email.date).toLocaleString()}
                </p>
                <p style={{ margin: 0, fontSize: '14px', lineHeight: '1.5' }}>
                  {email.body}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ marginTop: '20px', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
        <h2>📅 AI 日程表</h2>
        <button 
          onClick={generateSchedule}
          disabled={scheduleLoading}
          style={{ padding: '10px 20px', cursor: 'pointer', marginBottom: '15px' }}
        >
          {scheduleLoading ? 'AI 分析中...' : '🤖 从邮件提取日程'}
        </button>

        {scheduleError && <p style={{ color: 'red' }}>错误：{scheduleError}</p>}

        {schedule.length > 0 && (
          <div>
            <p>共提取 {schedule.length} 个日程：</p>
            {schedule.map((item, index) => (
              <div key={index} style={{
                marginTop: '10px', padding: '15px', borderLeft: '4px solid #1890ff',
                background: '#f6ffed', borderRadius: '4px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ margin: 0, color: '#1890ff' }}>{item.title}</h3>
                  <span style={{
                    background: item.type === '会议' ? '#e6f7ff' :
                      item.type === '饭局' ? '#fff2e8' :
                      item.type === '参展' ? '#f6ffed' : '#f5f5f5',
                    padding: '2px 8px', borderRadius: '4px', fontSize: '12px'
                  }}>
                    {item.type}
                  </span>
                </div>
                <p style={{ margin: '5px 0', color: '#666', fontSize: '14px' }}>
                  📅 {new Date(item.date).toLocaleString('zh-CN', { 
                    month: 'long', day: 'numeric', weekday: 'long',
                    hour: '2-digit', minute: '2-digit'
                  })}
                </p>
                {item.location && <p style={{ margin: '5px 0', fontSize: '14px' }}>📍 {item.location}</p>}
                {item.people && <p style={{ margin: '5px 0', fontSize: '14px' }}>👥 {item.people}</p>}
                <p style={{ margin: '5px 0', fontSize: '12px', color: '#999' }}>
                  来源：{item.source}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default App