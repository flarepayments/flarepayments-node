import { escrever, ler, RespostaInvalida } from "./codec.js";
import { InvalidArgumentError, InvalidResponseError } from "./errors.js";
import { Http, type Opcoes } from "./http.js";
import type {
  Balance, Charge, ChargeDetail, ChargePage, ChargeRequest, ChargeStatus, CreatedCharge, Payout, PayoutRequest, Transaction, TransactionPage,
} from "./models.js";

export interface ChargeFilters {
  /** De 1 a 100. */
  limit?: number;
  /** `id` do ultimo item da pagina anterior. */
  startingAfter?: string;
  /** ISO 8601. */
  createdGte?: string;
  /** ISO 8601. */
  createdLte?: string;
  paymentMethod?: "pix" | "boleto" | "credit_card";
  status?: string;
}
export interface TransactionFilters extends ChargeFilters {
  type?: "charge" | "withdrawal";
}

const FILTROS: Record<string, string> = {
  limit: "limit", startingAfter: "starting_after", createdGte: "created[gte]", createdLte: "created[lte]",
  paymentMethod: "payment_method", status: "status", type: "type",
};

function filtros(dados: object): Record<string, string> {
  const r: Record<string, string> = {};
  for (const [nome, v] of Object.entries(dados)) {
    const fio = Object.hasOwn(FILTROS, nome) ? FILTROS[nome] : undefined;
    if (!fio) throw new InvalidArgumentError(`Filtro desconhecido: ${nome}`);
    if (v !== undefined && v !== null) r[fio] = String(v);
  }
  return r;
}

function referencia(v: unknown): string {
  if (typeof v !== "string" || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v)) {
    throw new InvalidArgumentError("referenceId precisa ser um UUID");
  }
  return v;
}

function id(v: unknown): string {
  if (typeof v !== "string" || !/^[A-Za-z0-9_-]+$/.test(v)) throw new InvalidArgumentError("Identificador vazio ou invalido");
  return v;
}

async function* todas<T extends { id: string }, F extends ChargeFilters>(
  buscar: (f: F) => Promise<{ data: T[]; hasMore: boolean }>, inicio: F,
): AsyncGenerator<T, void, undefined> {
  let f = inicio;
  const vistos = new Set([inicio.startingAfter]);
  for (;;) {
    const pagina = await buscar(f);
    // Confere a pagina inteira antes de entregar: um item repetido poderia ser somado duas vezes.
    for (const { id } of pagina.data) {
      if (!id || vistos.has(id)) throw new InvalidResponseError("A paginacao repetiu um item");
      vistos.add(id);
    }
    const ultimo = pagina.data.at(-1)?.id;
    if (pagina.hasMore && !ultimo) throw new InvalidResponseError("A paginacao nao avancou");
    yield* pagina.data;
    if (!pagina.hasMore) return;
    f = { ...f, startingAfter: ultimo };
  }
}

class Charges {
  readonly #http: Http;
  constructor(http: Http) { this.#http = http; }

  /**
   * Cria uma cobranca Pix ou boleto. Valores em centavos.
   * Grave o referenceId antes de chamar: com ele, repetir nao cobra duas vezes.
   */
  async create(dados: ChargeRequest): Promise<CreatedCharge> {
    const corpo = escrever("ChargeRequest", dados);
    const ref = corpo.referenceId === undefined ? undefined : referencia(corpo.referenceId);
    const campos: Record<string, (keyof CreatedCharge)[]> = { pix: ["feeCents", "netCents", "pixCopyPaste"], boleto: ["boletoUrl", "barcode"] };
    const exigidos = campos[String(corpo.payment_method)];
    if (!exigidos) throw new InvalidArgumentError("paymentMethod precisa ser pix ou boleto");
    return this.#http.pedir("POST", "/charges", {
      corpo, referencia: ref,
      ler: (j) => {
        const c = ler<CreatedCharge>("CreatedCharge", j);
        if (c.success !== true) throw new RespostaInvalida("a API nao confirmou a criacao");
        for (const campo of exigidos) if (c[campo] === undefined) throw new RespostaInvalida(`campo ${campo} ausente`);
        return c;
      },
    });
  }

  async get(chargeId: string): Promise<ChargeDetail> {
    return this.#http.pedir("GET", `/charges/${id(chargeId)}`, { ler: (j) => ler("ChargeDetail", j) });
  }

  /** Use `paid` para liberar o produto ou servico. */
  async status(chargeId: string): Promise<ChargeStatus> {
    return this.#http.pedir("GET", `/charges/${id(chargeId)}/status`, { ler: (j) => ler("ChargeStatus", j) });
  }

  /** Uma pagina. */
  async list(f: ChargeFilters = {}): Promise<ChargePage> {
    return this.#http.pedir("GET", "/charges", { filtros: filtros(f), ler: (j) => ler("ChargePage", j) });
  }

  /** Todas as paginas, buscadas conforme o uso: `for await (const c of flare.charges.listAll())`. */
  listAll(f: ChargeFilters = {}): AsyncGenerator<Charge, void, undefined> {
    return todas((x: ChargeFilters) => this.list(x), f);
  }
}

class Withdrawals {
  readonly #http: Http;
  constructor(http: Http) { this.#http = http; }

  /** Solicita um saque via Pix. Valores em centavos. */
  async create(dados: PayoutRequest): Promise<Payout> {
    const corpo = escrever("PayoutRequest", dados);
    return this.#http.pedir("POST", "/withdrawals", { corpo, referencia: referencia(corpo.referenceId), ler: (j) => ler("Payout", j) });
  }

  async get(payoutId: string): Promise<Payout> {
    return this.#http.pedir("GET", `/withdrawals/${id(payoutId)}`, { ler: (j) => ler("Payout", j) });
  }
}

class BalanceResource {
  readonly #http: Http;
  constructor(http: Http) { this.#http = http; }

  /** `available` e `pending` em centavos. `summary` e so para exibicao. */
  async get(): Promise<Balance> {
    return this.#http.pedir("GET", "/balance", { ler: (j) => ler("Balance", j) });
  }
}

class Transactions {
  readonly #http: Http;
  constructor(http: Http) { this.#http = http; }

  /** Uma pagina. */
  async list(f: TransactionFilters = {}): Promise<TransactionPage> {
    return this.#http.pedir("GET", "/transactions", { filtros: filtros(f), ler: (j) => ler("TransactionPage", j) });
  }

  /** Todas as paginas, buscadas conforme o uso. */
  listAll(f: TransactionFilters = {}): AsyncGenerator<Transaction, void, undefined> {
    return todas((x: TransactionFilters) => this.list(x), f);
  }
}

/** Cliente da API Flare Payments. Toda chamada e real: cobranca cria Pix ou boleto e saque movimenta saldo. */
export class FlarePayments {
  readonly charges: Charges;
  readonly withdrawals: Withdrawals;
  readonly balance: BalanceResource;
  readonly transactions: Transactions;

  constructor(apiKey: string, opcoes: Opcoes = {}) {
    const http = new Http(apiKey, opcoes);
    this.charges = new Charges(http);
    this.withdrawals = new Withdrawals(http);
    this.balance = new BalanceResource(http);
    this.transactions = new Transactions(http);
  }
}
