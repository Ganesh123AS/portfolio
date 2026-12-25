import type { Transaction, TransactionEvent } from "./transactions";

const receivers = [
  "Sample Receiver A",
  "Sample Receiver B",
  "Sample Receiver C",
  "Sample Receiver D",
  "Sample Receiver E",
  "Sample Receiver F",
] as const;

interface Currency {
  readonly code: string;
  readonly rate: number;
}

const currencies: readonly [Currency, ...Currency[]] = [
  { code: "AUD", rate: 88.4 },
  { code: "USD", rate: 133.6 },
  { code: "AED", rate: 36.4 },
  { code: "JPY", rate: 0.89 },
];

const startingCount = 14;
const mostTransactions = 40;

export class SimulatedBank {
  readonly #events: TransactionEvent[] = [];
  readonly #latest = new Map<string, Transaction>();
  readonly #random: () => number;
  #minute = 0;

  constructor(random: () => number = Math.random) {
    this.#random = random;
    for (let index = 0; index < startingCount; index += 1) this.#create();
    for (let index = 0; index < startingCount; index += 1) this.#advance();
  }

  tick(): void {
    this.#minute += 1;
    const isFull = this.#latest.size >= mostTransactions;
    if (isFull || this.#random() < 0.65) this.#advance();
    else this.#create();
  }

  eventsAfter(sequence: number): readonly TransactionEvent[] {
    return this.#events.filter((event) => event.sequence > sequence);
  }

  #pick<T>(items: readonly [T, ...T[]]): T {
    return items[Math.floor(this.#random() * items.length)] ?? items[0];
  }

  #publish(transaction: Transaction): void {
    this.#latest.set(transaction.id, transaction);
    this.#events.push({ sequence: this.#events.length + 1, transaction });
  }

  #create(): void {
    const currency = this.#pick(currencies);
    const amount = (1 + Math.floor(this.#random() * 40)) * 25;
    this.#publish({
      id: `HDB-${String(1001 + this.#latest.size)}`,
      receiver: this.#pick(receivers),
      currency: currency.code,
      sent: currency.code === "JPY" ? amount * 100 : amount,
      rate: currency.rate,
      status: "created",
      minute: this.#minute,
    });
  }

  #advance(): void {
    const open = [...this.#latest.values()].filter(
      ({ status }) => status === "created" || status === "processing",
    );
    const [first, ...rest] = open;
    if (first === undefined) return;
    const transaction = this.#pick([first, ...rest]);
    if (transaction.status === "created") {
      this.#publish({ ...transaction, status: "processing" });
      return;
    }
    this.#publish({ ...transaction, status: this.#random() < 0.85 ? "paid" : "failed" });
  }
}
