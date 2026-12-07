// Extract jobs from LinkedIn / Naukri / Indeed job-alert emails (HTML).
// Used inside the n8n "Daily AI Job Alert" Code node; kept here so it can be unit-tested.
// Each job: { id, title, company, location, url, source, emailSubject }

const SOURCES = [
  { source: 'LinkedIn', re: /linkedin\.com\/(?:comm\/)?jobs\/view\/(\d+)/i, clean: (id) => `https://www.linkedin.com/jobs/view/${id}/` },
  { source: 'Naukri', re: /naukri\.com\/job-listings-[^?"'\s]*?-(\d{9,14})(?:[?"'\s]|$)/i, clean: (id, href) => href.split('?')[0] },
  { source: 'Indeed', re: /indeed\.[a-z.]+\/(?:rc\/clk|viewjob|pagead\/clk|jobs|m\/viewjob)[^"'\s]*?[?&]jk=([0-9a-f]{10,20})/i, clean: (id, href) => `https://${(href.match(/([a-z]{2}\.)?indeed\.[a-z.]+/i) || ['www.indeed.com'])[0]}/viewjob?jk=${id}` },
];
const GENERIC = /^(view( job| details| all)?|apply( now)?|see (more|all)( jobs)?|easy apply|save|share|unsubscribe|more|details|\s*)$/i;

function decodeEntities(s) {
  return s
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n));
}
const toText = (html) => decodeEntities(String(html || '').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<br\s*\/?>/gi, '\n')
  .replace(/<\/(p|div|td|tr|li|h\d|table|span)>/gi, '\n').replace(/<[^>]+>/g, ' ')).replace(/[ \t]+/g, ' ').replace(/\n\s*/g, '\n').trim();

function parseAlertEmail(html, subject = '') {
  const anchors = [...String(html || '').matchAll(/<a\b[^>]*?href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)];
  const jobs = new Map();
  anchors.forEach((m, idx) => {
    const href = decodeEntities(m[1]);
    for (const s of SOURCES) {
      const hit = href.match(s.re) || decodeURIComponent(href).match(s.re);
      if (!hit) continue;
      const id = `${s.source}-${hit[1]}`;
      const title = toText(m[2]).split('\n').map((x) => x.trim()).filter(Boolean)[0] || '';
      // text between this link and the next one usually holds company and location
      const start = m.index + m[0].length;
      const end = idx + 1 < anchors.length ? anchors[idx + 1].index : Math.min(html.length, start + 1500);
      const after = toText(html.slice(start, Math.min(end, start + 1500))).split('\n').map((x) => x.trim())
        .filter((x) => x && x.length < 90 && !GENERIC.test(x) && !/^\d+ (applicants?|days? ago)|^actively recruiting|^promoted|^·$/i.test(x));
      const prev = jobs.get(id) || { id, title: '', company: '', location: '', url: s.clean(hit[1], href), source: s.source, emailSubject: subject };
      if (!prev.title && title && !GENERIC.test(title) && title.length > 3) prev.title = title;
      if (!prev.company && after[0]) prev.company = after[0].replace(/^at\s+/i, '');
      if (!prev.location && after[1]) prev.location = after[1];
      jobs.set(id, prev);
      break;
    }
  });
  return [...jobs.values()].filter((j) => j.title);
}

if (typeof module !== 'undefined') module.exports = { parseAlertEmail, toText };
