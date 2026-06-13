const API_BASE = 'http://localhost:3001/api';

export async function getHealth() {
  const res = await fetch(`${API_BASE}/health`);
  return res.json();
}

export async function getTest() {
  const res = await fetch(`${API_BASE}/test`);
  return res.json();
}

export async function getEmails() {
  const res = await fetch(`${API_BASE}/emails`);
  return res.json();
}

export async function analyzeEmail(subject: string, body: string) {
  const res = await fetch(`${API_BASE}/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ subject, body })
  });
  return res.json();
}

// 新增：提取日程
export async function extractSchedule(emails: { subject: string; body: string; from: string; date: string }[]) {
  const res = await fetch(`${API_BASE}/schedule`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ emails })
  });
  return res.json();
}

// api.ts 里应该是这个
export async function getAllFilteredEmails() {
  const res = await fetch(`${API_BASE}/emails/all-filtered`);
  return res.json();
}