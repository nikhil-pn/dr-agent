import { getStats, makeClient } from '../_lib/dragent';
import { handle, options } from '../_lib/http';

// GET /api/stats: live totals from the DrivingLicence contract (drivers, passes per level, classes, drills, by runtime).
export const dynamic = 'force-dynamic';

export function GET() {
  return handle(() => getStats(makeClient()));
}
export const OPTIONS = options;
