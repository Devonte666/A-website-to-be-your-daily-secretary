import { ImapFlow } from 'imapflow';
import { simpleParser } from 'mailparser';

export interface MailboxConfig {
  name: string;
  user: string;
  pass: string;
  host: string;
  port: number;
}

export interface Email {
  id: string;
  subject: string;
  from: string;
  date: string;
  body: string;
  mailbox: string;
}

export async function fetchMailboxEmails(config: MailboxConfig): Promise<Email[]> {
  const client = new ImapFlow({
    host: config.host,
    port: config.port,
    secure: true,
    auth: { user: config.user, pass: config.pass },
    logger: false,
  });

  await client.connect();
  const emails: Email[] = [];

  try {
    const lock = await client.getMailboxLock('INBOX');
    try {
      const uids = await client.search({ all: true });
      if (!uids || uids.length === 0) return [];

      const recentUids = uids.slice(-100);

      for await (let msg of client.fetch(recentUids, {
        envelope: true, source: true, uid: true,
      })) {
        if (!msg.source) continue;
        const parsed = await simpleParser(msg.source);
        const envelope = msg.envelope;

        emails.push({
          id: String(msg.uid || ''),
          subject: envelope?.subject || '(无主题)',
          from: envelope?.from?.map((f: any) => `${f.name || ''} <${f.address}>`).join(', ') || '未知',
          date: envelope?.date ? new Date(envelope.date).toISOString() : new Date().toISOString(),
          body: (parsed.text || parsed.html || '(无内容)').substring(0, 500),
          mailbox: config.name,
        });
      }
    } finally {
      lock.release();
    }
  } finally {
    await client.logout();
  }

  return emails.reverse();
}