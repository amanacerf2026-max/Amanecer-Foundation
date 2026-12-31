import { ADDRESS, BASE, DETAILS as d, DIRECTORS } from '@/content/details';
import { en } from '@/content/en';
import { STATE_IDS, WORKING, schoolsIn } from '@/content/schools';

export const dynamic = 'force-static';

/** A plain-text summary for AI assistants (llmstxt.org), written from the English page. */
export function GET() {
  const text = `# Amanecer Foundation

> ${en.meta.description}

- Website: ${BASE}/ (English), ${BASE}/bn/ (Bengali), ${BASE}/hi/ (Hindi)
- Phone and WhatsApp: ${d.phone}
- Email: ${d.email}
- Office: ${ADDRESS}
- Directors: ${DIRECTORS.map((p) => p.name).join(', ')}

## Questions and answers

${en.questions.list.map((q) => `### ${q.title}\n\n${q.text}`).join('\n\n')}

## Schools where our people are working (Jalpaiguri, West Bengal)

${WORKING.map((s) => `- ${s}`).join('\n')}

## Schools where work is starting

${STATE_IDS.flatMap((id) => schoolsIn(id, 'en').map((s) => `- ${s.name} (${s.place ? `${s.place}, ` : ''}${en.schools.states[id]})`)).join('\n')}

## Note

${en.footer.note}
`;
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
