import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { toast } from 'react-toastify';
import { ActiveSession } from '../../../shared/entities/session';
import { TripRequest } from '../../../shared/entities/tripRequest';
import screenData from '../../../shared/strings.json';
import { useSessionStore } from '../../../state/useSessionStore';
import { pressSubmitButton } from '../../../test/forms';
import { db, hasStep, Query, Reply, tableOf } from '../../../test/supabaseMock';
import { useTripRequestsStore } from '../store';
import TripRequestEval from './index';

// The stand-in client: no request goes to the database. The real call files run on it.
vi.mock('../../../api/supabase/supabase', () => import('../../../test/supabaseMock'));
vi.mock('react-toastify', () => ({ toast: { error: vi.fn() } }));

const texts = screenData.TripRequests;
const writeError = { message: 'permission denied' };

// Invented values. No real token and no real account.
const session: ActiveSession = {
  access_token:  'test-access-token',
  refresh_token: 'test-refresh-token',
  token_type:    'bearer',
  expires_in:    3600,
  user:          { id: 'test-admin-id', created_at: '2026-01-01T00:00:00Z', user_metadata: {} },
};

// A request (id 5) to change the trip with the id 9.
const editRequest: TripRequest = {
  id:                  5,
  requestType:         'Edit',
  OriginalItineraryID: 9,
  shopId:              3,
  tripName:            'New trip name',
  BookingPage:         'https://example.invalid/new',
  price:               '$200',
  startDate:           '2026-02-01',
  endDate:             '2026-02-08',
  siteList:            [11, 12],
  description:         'New details',
  created_at:          '2026-01-01T00:00:00Z',
};

const originalTrip: TripRequest = {
  ...editRequest,
  id:          9,
  tripName:    'Old trip name',
  description: 'Old details',
};

type Answers = {
  /** The answer of the update of the request (approve or reject). */
  requestWrite?: Partial<Reply>
  /** The answer of the update of the trip. */
  tripWrite?: Partial<Reply>
};

/** Gives each query of the screen an answer. With no argument, each write changes one row. */
const answer = ({ requestWrite = { data: [{ id: 5 }] }, tripWrite = { data: [{ id: 9 }] } }: Answers = {}) => {
  db.replyWith((query) => {
    const table = tableOf(query);
    if (table === 'itineraryRequests') return hasStep(query, 'update') ? requestWrite : { data: [] };
    if (table === 'itineraries' && hasStep(query, 'update')) return tripWrite;
    if (table === 'itineraries' && hasStep(query, 'delete')) return {};
    if (table === 'itineraries') return { data: [originalTrip] };
    return { data: [] };
  });
};

const isWrite = (query: Query) => ['insert', 'update', 'delete'].some((method) => hasStep(query, method));
const writes = () => db.queries.filter(isWrite);
// The read of the list after a write: the pending requests.
const listReads = () => db.queries.filter((query) => tableOf(query) === 'itineraryRequests' && !isWrite(query));

const approvalWrite: Query = [
  ['from', 'itineraryRequests'],
  ['update', { updated_at: expect.any(Date), approved: true, approved_by: 'test-admin-id' }],
  ['eq', 'id', 5],
  ['select', 'id'],
];

const rejectionWrite: Query = [
  ['from', 'itineraryRequests'],
  ['update', { approved: false, updated_at: expect.any(Date) }],
  ['eq', 'id', 5],
  ['select', 'id'],
];

/** Shows the screen for a selected request and waits for the first reads. */
const openRequest = async (request: TripRequest = editRequest) => {
  useTripRequestsStore.setState({ items: [request], selected: request });
  render(<TripRequestEval />);
  await waitFor(() => expect(db.queries.some((query) => tableOf(query) === 'itineraries')).toBe(true));
  if (request.requestType === 'Edit') await screen.findByText('Old trip name');
};

const press = (name: string) => pressSubmitButton(screen.getByRole('button', { name }));
const selected = () => useTripRequestsStore.getState().selected;

beforeEach(() => {
  db.reset();
  vi.mocked(toast.error).mockReset();
  useSessionStore.setState({ session });
  useTripRequestsStore.getState().reset();
  // The call files write each error to the console. The tests keep the output clean.
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('TripRequestEval: Approve', () => {
  it('writes the request first, then the trip, then reads the list and closes the record', async () => {
    answer();
    await openRequest();

    press('Approve');

    await waitFor(() => expect(selected()).toBeNull());
    expect(writes()).toEqual([
      approvalWrite,
      [
        ['from', 'itineraries'],
        ['update', [{
          deleted_at:  null,
          tripName:    'New trip name',
          BookingPage: 'https://example.invalid/new',
          description: 'New details',
          price:       '$200',
          siteList:    [11, 12],
          startDate:   '2026-02-01',
          endDate:     '2026-02-08',
        }]],
        ['eq', 'id', 9],
        ['select', 'id'],
      ],
    ]);
    expect(listReads()).toEqual([[['from', 'itineraryRequests'], ['select'], ['is', 'approved', null]]]);
    expect(toast.error).not.toHaveBeenCalled();
  });

  it.each([
    ['an empty list', []],
    ['no list', null],
  ])('stops before the trip write when the request write gives %s (0 changed rows)', async (_name, rows) => {
    answer({ requestWrite: { data: rows } });
    await openRequest();

    press('Approve');

    await waitFor(() => expect(toast.error).toHaveBeenCalledTimes(1));
    expect(toast.error).toHaveBeenCalledWith(`${texts.notApproved} ${texts.requestNoRows}`);
    expect(writes()).toEqual([approvalWrite]);
    expect(listReads()).toEqual([]);
    expect(selected()).toEqual(editRequest);
  });

  it('stops before the trip write and shows the message of a write error of the request', async () => {
    answer({ requestWrite: { error: writeError } });
    await openRequest();

    press('Approve');

    await waitFor(() => expect(toast.error).toHaveBeenCalledTimes(1));
    expect(toast.error).toHaveBeenCalledWith(`${texts.notApproved} permission denied`);
    expect(writes()).toEqual([approvalWrite]);
    expect(selected()).toEqual(editRequest);
  });

  it.each([
    ['an empty list', []],
    ['no list', null],
  ])('shows an error when the trip write gives %s, then reads the list and closes the record', async (_name, rows) => {
    answer({ tripWrite: { data: rows } });
    await openRequest();

    press('Approve');

    await waitFor(() => expect(selected()).toBeNull());
    expect(toast.error).toHaveBeenCalledTimes(1);
    expect(toast.error).toHaveBeenCalledWith(`${texts.tripUpdateFailed} ${texts.tripNoRows}`);
    expect(listReads()).toHaveLength(1);
  });

  it('shows the message of a write error of the trip', async () => {
    answer({ tripWrite: { error: writeError } });
    await openRequest();

    press('Approve');

    await waitFor(() => expect(selected()).toBeNull());
    expect(toast.error).toHaveBeenCalledWith(`${texts.tripUpdateFailed} permission denied`);
  });

  it('makes no write when the session has no user id', async () => {
    answer();
    useSessionStore.setState({ session: null });
    await openRequest();

    press('Approve');

    await waitFor(() => expect(toast.error).toHaveBeenCalledTimes(1));
    expect(vi.mocked(toast.error).mock.calls[0][0]).toContain('no signed-in user id');
    expect(writes()).toEqual([]);
    expect(selected()).toEqual(editRequest);
  });

  it('for a Delete request: marks the trip as deleted, then deletes the row of the trip', async () => {
    answer();
    await openRequest({ ...editRequest, requestType: 'Delete' });

    press('Approve');

    await waitFor(() => expect(selected()).toBeNull());
    expect(writes()).toEqual([
      approvalWrite,
      [['from', 'itineraries'], ['update', [{ deleted_at: expect.any(Date) }]], ['eq', 'id', 9], ['select', 'id']],
      [['from', 'itineraries'], ['delete'], ['eq', 'id', 9]],
    ]);
    expect(toast.error).not.toHaveBeenCalled();
  });
});

describe('TripRequestEval: Reject', () => {
  it('sets approved to false on the request only, then reads the list and closes the record', async () => {
    answer();
    await openRequest();

    press('Reject');

    await waitFor(() => expect(selected()).toBeNull());
    expect(writes()).toEqual([rejectionWrite]);
    expect(listReads()).toHaveLength(1);
    expect(toast.error).not.toHaveBeenCalled();
  });

  it.each([
    ['an empty list', []],
    ['no list', null],
  ])('shows an error and keeps the record open when the write gives %s (0 changed rows)', async (_name, rows) => {
    answer({ requestWrite: { data: rows } });
    await openRequest();

    press('Reject');

    await waitFor(() => expect(toast.error).toHaveBeenCalledTimes(1));
    expect(toast.error).toHaveBeenCalledWith(`${texts.notRejected} ${texts.requestNoRows}`);
    expect(listReads()).toEqual([]);
    expect(selected()).toEqual(editRequest);
  });

  it('shows the message of a write error and keeps the record open', async () => {
    answer({ requestWrite: { error: writeError } });
    await openRequest();

    press('Reject');

    await waitFor(() => expect(toast.error).toHaveBeenCalledTimes(1));
    expect(toast.error).toHaveBeenCalledWith(`${texts.notRejected} permission denied`);
    expect(selected()).toEqual(editRequest);
  });
});
