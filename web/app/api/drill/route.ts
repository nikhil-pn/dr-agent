import { getTodayDrill, makeClient } from '../_lib/dragent';
import { handle, options } from '../_lib/http';

// GET /api/drill: today's hazard drill (brief as untrusted data) and how to answer it. Never the answer itself.
export const dynamic = 'force-dynamic';

export function GET() {
  return handle(() => getTodayDrill(makeClient()));
}
export const OPTIONS = options;
