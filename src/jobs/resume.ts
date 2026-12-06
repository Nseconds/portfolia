// Read resume text in the browser. The file never leaves the visitor's device;
// only the extracted text is sent to /api/profile (and it is not stored).
import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

export async function readResume(file: File): Promise<string> {
  if (file.size > 8 * 1024 * 1024) throw new Error('That file is over 8 MB. Please upload a smaller PDF.');
  const name = file.name.toLowerCase();
  if (name.endsWith('.txt') || name.endsWith('.md')) return file.text();
  if (!name.endsWith('.pdf')) throw new Error('Please upload a PDF or .txt file, or paste your resume text.');

  const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const pages: string[] = [];
  for (let i = 1; i <= Math.min(pdf.numPages, 6); i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    pages.push(content.items.map((it) => ('str' in it ? it.str : '')).join(' '));
  }
  const text = pages.join('\n').replace(/\s+/g, ' ').trim();
  if (text.length < 80) throw new Error('This PDF looks like a scanned image, so its text cannot be read. Please paste your resume text instead.');
  return text;
}
