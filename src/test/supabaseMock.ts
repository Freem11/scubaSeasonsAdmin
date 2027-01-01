/**
 * A stand-in for the Supabase client of src/api/supabase/supabase.ts. It makes no request.
 * It records each query and gives the answer that the test set.
 *
 * In a test file, before the import of the code under test:
 *   vi.mock('./supabase', () => import('../../test/supabaseMock'));
 * (give the path of supabase.ts and of this file from the test file).
 */

/** What the code gets when it awaits a query: the shape of a supabase-js answer. */
export type Reply = { data: unknown; error: unknown };

/** One call of a query chain: the method name, then its arguments. */
export type Step = [method: string, ...args: unknown[]];

/** One query: `from(table)` or `rpc(name, args)`, then each call after it, in order. */
export type Query = Step[];

type ReplyRule = (query: Query) => Partial<Reply> | undefined;

// The supabase-js builder methods that the call files of this repository use.
const CHAIN_METHODS = [
  'select', 'insert', 'update', 'delete',
  'eq', 'is', 'in', 'ilike', 'gte', 'lte', 'filter',
  'order', 'limit', 'range', 'single', 'maybeSingle',
] as const;

type ChainCalls = Record<typeof CHAIN_METHODS[number], (...args: unknown[]) => Chain>;

/** A query chain: each method gives the chain back, and the code can await the chain. */
type Chain = ChainCalls & PromiseLike<Reply>;

const queries: Query[] = [];
let nextReplies: Partial<Reply>[] = [];
let replyRule: ReplyRule | null = null;

// The answer of a query: the oldest `replyOnce` answer, then the `replyWith` rule, then "no data and no error".
const replyOf = (query: Query): Reply => {
  const reply = nextReplies.shift() ?? replyRule?.(query) ?? {};
  return { data: reply.data ?? null, error: reply.error ?? null };
};

const start = (first: Step): Chain => {
  const query: Query = [first];
  queries.push(query);

  // The answer is made when the code awaits the chain, so a `replyWith` rule sees each call of the query.
  const awaited: PromiseLike<Reply> = {
    then: (onFulfilled, onRejected) => Promise.resolve(replyOf(query)).then(onFulfilled, onRejected),
  };
  const chain: Chain = Object.assign(awaited, {} as ChainCalls);
  for (const method of CHAIN_METHODS) {
    chain[method] = (...args) => {
      query.push([method, ...args]);
      return chain;
    };
  }
  return chain;
};

/** The stand-in client. Only `from` and `rpc` exist: a call of a different entry stops the test. */
export const supabase = {
  from: (table: string) => start(['from', table]),
  rpc:  (...args: unknown[]) => start(['rpc', ...args]),
};

/** The controls of the stand-in client. */
export const db = {
  /** Each query that the code made, in order. */
  queries,
  /** Sets the answer of the next query. Call it again for the query after that one. */
  replyOnce: (reply: Partial<Reply>): void => {
    nextReplies.push(reply);
  },
  /** Sets a rule that gives the answer of each query that has no `replyOnce` answer. */
  replyWith: (rule: ReplyRule): void => {
    replyRule = rule;
  },
  /** Removes the recorded queries and the answers. Call it before each test. */
  reset: (): void => {
    queries.length = 0;
    nextReplies = [];
    replyRule = null;
  },
};

/** The table of a query, or `null` for an `rpc` query. */
export const tableOf = (query: Query): string | null =>
  query[0][0] === 'from' ? String(query[0][1]) : null;

/** True when the query has a call of this method. */
export const hasStep = (query: Query, method: string): boolean =>
  query.some(([name]) => name === method);
