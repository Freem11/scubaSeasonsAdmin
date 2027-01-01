import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { db } from '../../test/supabaseMock';
import {
  clearDiveSitesHeadersBySiteId,
  getDiveSitesHeadersBySiteId,
  getDiveSitesWithHeaders,
  getExistingHeader,
  updateHeaderPhoto,
} from './diveSiteHeadersSupabaseCalls';

// The stand-in client: no request goes to the database.
vi.mock('./supabase', () => import('../../test/supabaseMock'));

const TABLE = 'diveSiteHeaderPhotos';
const readError = { message: 'permission denied' };

// One header photo candidate. Invented values.
const candidate = (id: number, dive_site_id: number, selected: boolean) => ({
  id,
  user_id: 'test-user-id',
  dive_site_id,
  photo_path: `animalphotos/public/test-${id}.jpg`,
  selected,
  diveSites: { name: `Test site ${dive_site_id}` },
});

beforeEach(() => {
  db.reset();
  // The call files write each error to the console. The tests keep the output clean.
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('getDiveSitesWithHeaders', () => {
  it('reads the candidates with the name of their dive site, with no filter', async () => {
    db.replyOnce({ data: [] });

    await getDiveSitesWithHeaders();

    expect(db.queries).toHaveLength(1);
    const [from, select, ...rest] = db.queries[0];
    expect(from).toEqual(['from', TABLE]);
    expect(select[0]).toBe('select');
    expect(String(select[1]).split(/[\s,]+/).filter(Boolean)).toEqual([
      'id', 'user_id', 'dive_site_id', 'photo_path', 'selected', 'diveSites!dive_site_id', '(', 'name', ')',
    ]);
    expect(rest).toEqual([]);
  });

  it('gives one row for each dive site', async () => {
    db.replyOnce({ data: [candidate(1, 10, false), candidate(2, 10, false), candidate(3, 20, false)] });

    const rows = await getDiveSitesWithHeaders();

    expect(rows?.map((row) => row.dive_site_id)).toEqual([10, 20]);
  });

  it('gives the selected candidate of a dive site, also when it is not the first', async () => {
    db.replyOnce({ data: [candidate(1, 10, false), candidate(2, 10, true), candidate(3, 10, false)] });

    const rows = await getDiveSitesWithHeaders();

    expect(rows).toEqual([candidate(2, 10, true)]);
  });

  it('gives the first candidate of a dive site when none is selected', async () => {
    db.replyOnce({ data: [candidate(4, 10, false), candidate(5, 10, false)] });

    const rows = await getDiveSitesWithHeaders();

    expect(rows).toEqual([candidate(4, 10, false)]);
  });

  it('gives an empty list on a read error', async () => {
    db.replyOnce({ error: readError });

    await expect(getDiveSitesWithHeaders()).resolves.toEqual([]);
  });

  it('gives no value when the answer has no data and no error', async () => {
    db.replyOnce({});

    await expect(getDiveSitesWithHeaders()).resolves.toBeUndefined();
  });
});

describe('getDiveSitesHeadersBySiteId', () => {
  it('reads the candidates of one dive site', async () => {
    db.replyOnce({ data: [candidate(1, 10, false)] });

    const rows = await getDiveSitesHeadersBySiteId(10);

    expect(db.queries).toEqual([[['from', TABLE], ['select'], ['eq', 'dive_site_id', 10]]]);
    expect(rows).toEqual([candidate(1, 10, false)]);
  });

  it('gives no value on a read error', async () => {
    db.replyOnce({ error: readError });

    await expect(getDiveSitesHeadersBySiteId(10)).resolves.toBeUndefined();
  });
});

describe('clearDiveSitesHeadersBySiteId', () => {
  it('sets selected to false on each candidate of one dive site, and on no other column', async () => {
    await clearDiveSitesHeadersBySiteId(10);

    expect(db.queries).toEqual([[['from', TABLE], ['update', { selected: false }], ['eq', 'dive_site_id', 10]]]);
  });

  it('gives true when the update has no error', async () => {
    db.replyOnce({});

    await expect(clearDiveSitesHeadersBySiteId(10)).resolves.toBe(true);
  });

  it('gives false on a write error', async () => {
    db.replyOnce({ error: readError });

    await expect(clearDiveSitesHeadersBySiteId(10)).resolves.toBe(false);
  });

  // The query does not ask for the changed rows (no `.select()`), so the function cannot see 0 changed rows.
  it('does not ask for the changed rows, so 0 changed rows also gives true', async () => {
    db.replyOnce({ data: null });

    await expect(clearDiveSitesHeadersBySiteId(10)).resolves.toBe(true);
    expect(db.queries[0].some(([method]) => method === 'select')).toBe(false);
  });
});

describe('getExistingHeader', () => {
  it('reads the selected candidate of one dive site', async () => {
    db.replyOnce({ data: [candidate(2, 10, true)] });

    const row = await getExistingHeader(10);

    expect(db.queries).toEqual([
      [['from', TABLE], ['select'], ['eq', 'dive_site_id', 10], ['eq', 'selected', true]],
    ]);
    expect(row).toEqual(candidate(2, 10, true));
  });

  it('gives null when the dive site has no selected candidate', async () => {
    db.replyOnce({ data: [] });

    await expect(getExistingHeader(10)).resolves.toBeNull();
  });

  it('gives null on a read error', async () => {
    db.replyOnce({ error: readError });

    await expect(getExistingHeader(10)).resolves.toBeNull();
  });
});

describe('updateHeaderPhoto', () => {
  it('sets selected to true on one candidate, found by its id, and asks for the changed rows', async () => {
    db.replyOnce({ data: [candidate(2, 10, true)] });

    await updateHeaderPhoto(2);

    expect(db.queries).toEqual([[['from', TABLE], ['update', { selected: true }], ['eq', 'id', 2], ['select']]]);
  });

  it('gives the changed row', async () => {
    db.replyOnce({ data: [candidate(2, 10, true)] });

    await expect(updateHeaderPhoto(2)).resolves.toEqual(candidate(2, 10, true));
  });

  it('gives null when the database changed 0 rows', async () => {
    db.replyOnce({ data: [] });

    await expect(updateHeaderPhoto(2)).resolves.toBeNull();
  });

  it('gives null on a write error', async () => {
    db.replyOnce({ error: readError });

    await expect(updateHeaderPhoto(2)).resolves.toBeNull();
  });
});
