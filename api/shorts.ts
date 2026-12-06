// POST /api/shorts: { topic } -> an ORIGINAL Short script (confirmed vs rumour) for the storyboard demo.
// Free LLM chain when keys exist; otherwise a safe template. Never invents announcements.
import { askLLM, parseJSON, limited, clientIp, readBody } from './_llm.js';

interface Beat { text: string; caption: string }
interface Script { title: string; hook: string; beats: Beat[]; cta: string; hashtags: string[]; by?: string }

const SYSTEM = `You write ORIGINAL 30-45 second YouTube Shorts scripts about video game news.
Rules: no copying other creators; clearly separate CONFIRMED facts from RUMOURS; never invent official
announcements, dates or quotes; if unsure, say it's unconfirmed. Reply with ONLY JSON:
{"title": str (<70 chars), "hook": str, "beats": [{"text": str (one spoken sentence), "caption": str (<=6 words)}] (5-6 beats),
"cta": str, "hashtags": [str]}`;

function template(topic: string): Script {
  return {
    title: `${topic.slice(0, 55)}: quick breakdown`,
    hook: `Everyone's talking about ${topic}. Here's the 30-second version.`,
    beats: [
      { text: `First, what has actually been confirmed about ${topic}?`, caption: "What's CONFIRMED" },
      { text: 'Only official trailers and the publisher\'s own posts count as confirmed.', caption: 'Official sources only' },
      { text: 'Everything else online is a rumour until it is officially announced.', caption: 'Rumours ≠ facts' },
      { text: 'Watch the official channels for the next real update.', caption: 'Watch official channels' },
      { text: "I'll break it down the moment something new is confirmed.", caption: 'Updates coming' },
    ],
    cta: 'Follow for no-hype gaming updates.',
    hashtags: ['#GTA6', '#Gaming', '#Shorts'],
    by: 'template',
  };
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  if (limited(clientIp(req), 20)) return res.status(429).json({ error: 'Too many requests, try again in a few minutes.' });
  const topic = String(readBody(req).topic ?? '').replace(/\s+/g, ' ').trim().slice(0, 140);
  if (topic.length < 3) return res.status(400).json({ error: 'Give a topic.' });
  const s = parseJSON<Script>(await askLLM(SYSTEM, `Trending topic: ${topic}\nWrite the Short.`, true));
  if (s?.beats?.length && s.title && s.hook) return res.status(200).json({ ...s, beats: s.beats.slice(0, 7), by: 'ai' });
  return res.status(200).json(template(topic));
}
