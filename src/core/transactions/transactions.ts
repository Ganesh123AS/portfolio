export const transactionStatuses = ["created", "processing", "paid", "failed"] as const;
export type TransactionStatus = (typeof transactionStatuses)[number];

export interface Transaction {
  readonly id: string;
  readonly receiver: string;
  readonly currency: string;
  readonly sent: number;
  readonly rate: number;
  readonly status: TransactionStatus;
  readonly minute: number;
}

export interface TransactionEvent {
  readonly sequence: number;
  readonly transaction: Transaction;
}

export type ConnectionState = "connecting" | "live" | "offline" | "reconnecting" | "catching-up";

export interface FeedState {
  readonly connection: ConnectionState;
  readonly lastSequence: number;
  readonly transactions: ReadonlyMap<string, Transaction>;
  readonly caughtUp: number;
}

export type FeedAction =
  | { readonly kind: "connection"; readonly connection: ConnectionState }
  | { readonly kind: "events"; readonly events: readonly TransactionEvent[] }
  | { readonly kind: "caught-up"; readonly events: readonly TransactionEvent[] };

export const emptyFeed: FeedState = {
  connection: "connecting",
  lastSequence: 0,
  transactions: new Map(),
  caughtUp: 0,
};

function applyEvents(state: FeedState, events: readonly TransactionEvent[]): FeedState {
  const fresh = events
    .filter((event) => event.sequence > state.lastSequence)
    .sort((a, b) => a.sequence - b.sequence);
  if (fresh.length === 0) return state;
  const transactions = new Map(state.transactions);
  for (const { transaction } of fresh) transactions.set(transaction.id, transaction);
  return {
    ...state,
    transactions,
    lastSequence: fresh.at(-1)?.sequence ?? state.lastSequence,
  };
}

export function updateFeed(state: FeedState, action: FeedAction): FeedState {
  switch (action.kind) {
    case "connection":
      return { ...state, connection: action.connection };
    case "events":
      return applyEvents(state, action.events);
    case "caught-up":
      return {
        ...applyEvents(state, action.events),
        connection: "live",
        caughtUp: action.events.filter((event) => event.sequence > state.lastSequence).length,
      };
  }
}

export const sortableColumns = ["id", "receiver", "sent", "received", "status"] as const;
export type SortColumn = (typeof sortableColumns)[number];

export interface TableView {
  readonly column: SortColumn;
  readonly direction: "ascending" | "descending";
  readonly status: TransactionStatus | "all";
  readonly search: string;
}

export function receivedAmount(transaction: Transaction): number {
  return Math.round(transaction.sent * transaction.rate);
}

function sortValue(transaction: Transaction, column: SortColumn): string | number {
  if (column === "received") return receivedAmount(transaction);
  if (column === "status") return transactionStatuses.indexOf(transaction.status);
  return transaction[column];
}

export function viewTransactions(
  transactions: Iterable<Transaction>,
  view: TableView,
): readonly Transaction[] {
  const search = view.search.trim().toLowerCase();
  const direction = view.direction === "ascending" ? 1 : -1;
  return [...transactions]
    .filter((transaction) => view.status === "all" || transaction.status === view.status)
    .filter(({ id, receiver }) => `${id} ${receiver}`.toLowerCase().includes(search))
    .sort((a, b) => {
      const [first, second] = [sortValue(a, view.column), sortValue(b, view.column)];
      if (first === second) return a.id.localeCompare(b.id);
      return (first > second ? 1 : -1) * direction;
    });
}

export function countByStatus(
  transactions: Iterable<Transaction>,
): Readonly<Record<TransactionStatus, number>> {
  const counts = { created: 0, processing: 0, paid: 0, failed: 0 };
  for (const { status } of transactions) counts[status] += 1;
  return counts;
}

function csvCell(value: string | number): string {
  const text = String(value);
  const safe = typeof value === "string" && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return /[",\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

export function toCsv(rows: readonly (readonly (string | number)[])[]): string {
  return rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
}
