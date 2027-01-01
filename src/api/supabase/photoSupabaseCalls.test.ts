import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { db } from '../../test/supabaseMock';
import { getAllPhotos, getAnimalNamesThatFit, getUpdatePhotos, insertphoto } from './photoSupabaseCalls';

// The stand-in client: no request goes to the database.
vi.mock('./supabase', () => import('../../test/supabaseMock'));

const writeError = { message: 'permission denied' };

// The values of an approved sea-life photo. Invented values.
const approvedPhoto = {
  photoFile: 'animalphotos/public/test-1.jpg',
  label:     'Test fish',
  dateTaken: '2025-01-05',
  latitude:  10.5,
  longitude: -20.25,
  UserID:    'test-user-id',
};

let log: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  db.reset();
  // The call file writes each error to the console. The tests keep the output clean.
  log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('insertphoto', () => {
  it('adds one row to photos with the eight columns of a sighting', async () => {
    await insertphoto({ ...approvedPhoto, image_id: 77 }, 1);

    expect(db.queries).toEqual([
      [
        ['from', 'photos'],
        ['insert', [{
          photoFile: 'animalphotos/public/test-1.jpg',
          label:     'Test fish',
          dateTaken: '2025-01-05',
          latitude:  10.5,
          longitude: -20.25,
          month:     1,
          UserID:    'test-user-id',
          image_id:  77,
        }]],
      ],
    ]);
  });

  it('writes the month of the second argument, not the month of the values', async () => {
    await insertphoto({ ...approvedPhoto, month: '12' }, 3);

    expect(db.queries[0][1]).toEqual(['insert', [expect.objectContaining({ month: 3 })]]);
  });

  it('does not write the user name that the callers give', async () => {
    await insertphoto({ ...approvedPhoto, userName: 'Test Diver' }, 1);

    const [, rows] = db.queries[0][1];
    expect(rows).toEqual([expect.not.objectContaining({ userName: expect.anything() })]);
  });

  it('gives an undefined image_id when the caller has none (supabase-js then leaves the column out)', async () => {
    await insertphoto(approvedPhoto, 1);

    expect(db.queries[0][1]).toEqual(['insert', [expect.objectContaining({ image_id: undefined })]]);
  });

  // The callers cannot see a failed insert: the function gives no value in each case.
  it('logs a write error, does not throw, and gives no value', async () => {
    db.replyOnce({ error: writeError });

    await expect(insertphoto(approvedPhoto, 1)).resolves.toBeUndefined();
    expect(log).toHaveBeenCalledWith("couldn't do it,", writeError);
  });

  it('gives no value when the insert has no error', async () => {
    db.replyOnce({});

    await expect(insertphoto(approvedPhoto, 1)).resolves.toBeUndefined();
    expect(log).not.toHaveBeenCalled();
  });
});

describe('getAnimalNamesThatFit', () => {
  it('reads the labels that contain the text, in upper case or lower case', async () => {
    db.replyOnce({ data: [{ label: 'Manta Ray' }] });

    const labels = await getAnimalNamesThatFit('man');

    expect(db.queries).toEqual([[['from', 'photos'], ['select', 'label'], ['ilike', 'label', '%man%']]]);
    expect(labels).toEqual([{ label: 'Manta Ray' }]);
  });

  it('makes no query for an empty text', async () => {
    await expect(getAnimalNamesThatFit('')).resolves.toEqual([]);

    expect(db.queries).toEqual([]);
  });

  it('gives an empty list on a read error', async () => {
    db.replyOnce({ error: writeError });

    await expect(getAnimalNamesThatFit('man')).resolves.toEqual([]);
  });

  it('gives an empty list when the answer has no data', async () => {
    db.replyOnce({});

    await expect(getAnimalNamesThatFit('man')).resolves.toEqual([]);
  });
});

describe('getAllPhotos', () => {
  const rows = (count: number, firstId: number) =>
    Array.from({ length: count }, (_, index) => ({ id: firstId + index }));

  it('reads one page when the table has less than 1000 rows', async () => {
    db.replyOnce({ data: rows(3, 1) });

    const photos = await getAllPhotos();

    expect(db.queries).toEqual([[['from', 'photos'], ['select', '*'], ['range', 0, 999]]]);
    expect(photos).toEqual(rows(3, 1));
  });

  it('reads the next page after a full page, and joins the pages in order', async () => {
    db.replyOnce({ data: rows(1000, 1) });
    db.replyOnce({ data: rows(2, 1001) });

    const photos = await getAllPhotos();

    expect(db.queries.map((query) => query[2])).toEqual([['range', 0, 999], ['range', 1000, 1999]]);
    expect(photos).toHaveLength(1002);
    expect(photos[0]).toEqual({ id: 1 });
    expect(photos[1001]).toEqual({ id: 1002 });
  });

  it('reads one more page when the last page is full, then stops on the empty page', async () => {
    db.replyOnce({ data: rows(1000, 1) });
    db.replyOnce({ data: [] });

    const photos = await getAllPhotos();

    expect(db.queries).toHaveLength(2);
    expect(photos).toHaveLength(1000);
  });

  it('throws the read error', async () => {
    db.replyOnce({ data: rows(1000, 1) });
    db.replyOnce({ error: writeError });

    await expect(getAllPhotos()).rejects.toBe(writeError);
  });
});

// This function has no caller in this repository. The test records what a call writes.
// The test does not copy the two fixed texts of the function.
describe('getUpdatePhotos', () => {
  it('changes one column (userName) on the photos rows of one fixed UserID', async () => {
    await getUpdatePhotos();

    expect(db.queries).toEqual([
      [['from', 'photos'], ['update', { userName: expect.any(String) }], ['eq', 'UserID', expect.any(String)]],
    ]);
  });
});
