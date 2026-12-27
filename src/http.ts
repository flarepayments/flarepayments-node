import { request as http } from "node:http";
import { request as https } from "node:https";
import { InvalidArgumentError, InvalidResponseError, POR_TIPO, UncertainResultError } from "./errors.js";
import type { FlarePaymentsError } from "./erro.js";
import { objeto, RespostaInvalida } from "./codec.js";

export const VERSAO = "0.1.0";
const REPETIVEIS = [429, 500, 502, 503, 504];
const INCERTO =
  "Resultado incerto: a operacao pode ter sido concluida. Nao crie outra. Repita com o mesmo referenceId ou consulte antes.";

export interface Opcoes {
  /** Endereco da API. So https, ou localhost em teste. */
  baseUrl?: string;
  /** Tempo maximo por tentativa, em milissegundos. Padrao: 60000. */
  timeout?: number;
  /** Repeticoes automaticas. Padrao: 2. Cobranca sem referenceId nunca e repetida. */
  maxRetries?: number;
}

export interface Pedido<T> {
  ler: (json: unknown) => T;
  filtros?: Record<string, string>;
  corpo?: Record<string, unknown>;
  referencia?: string;
}

interface Resposta {
  status?: number;
  /** Vazio quando o corpo nao e UTF-8 valido: nao da para confiar no que sobrou. */
  texto: string;
  espera?: number;
}

/**
 * Um pedido, uma conexao nova. O fetch nao serve aqui: ele reenvia o POST sozinho depois de um 421.
 * O prazo vale ate o fim do corpo, e uma resposta cortada conta como queda.
 */
function enviar(url: string, method: string, headers: Record<string, string>, corpo: Buffer | undefined, timeout: number): Promise<Resposta> {
  return new Promise((pronto) => {
    const queda = () => pronto({ texto: "" });
    const pedido = (url.startsWith("https:") ? https : http)(url, { method, headers, agent: false }, (r) => {
      const partes: Buffer[] = [];
      r.on("data", (parte: Buffer) => partes.push(parte));
      r.on("error", queda);
      r.on("close", queda);
      r.on("end", () => {
        if (!r.complete) return queda();
        let texto = "";
        try {
          texto = new TextDecoder("utf-8", { fatal: true }).decode(Buffer.concat(partes));
        } catch { /* fica vazio */ }
        const espera = r.headers["retry-after"] ?? "";
        pronto({
          status: r.statusCode, texto,
          ...(/^\d{1,9}$/.test(espera) && { espera: Number(espera) }),
        });
      });
    });
    const prazo = setTimeout(() => pedido.destroy(new Error("prazo")), timeout);
    pedido.on("error", queda);
    pedido.on("close", () => { clearTimeout(prazo); queda(); });
    pedido.end(corpo);
  });
}

/** Codigo e mensagem de um erro, como vieram. */
function lerErro(texto: string): { code?: string; mensagem?: string } {
  try {
    const j: unknown = JSON.parse(texto);
    if (!objeto(j)) return {};
    // O formato antigo traz o codigo em texto e a mensagem na raiz.
    const [c, m] = objeto(j.error) ? [j.error.code, j.error.message] : [j.error, j.message];
    return { ...(typeof c === "string" && { code: c }), ...(typeof m === "string" && { mensagem: m }) };
  } catch {
    return {}; // Um bloqueio antes da API responde sem JSON.
  }
}

export class Http {
  readonly #chave: string;
  readonly #base: string;
  readonly #timeout: number;
  readonly #tentativas: number;

  constructor(apiKey: string, opcoes: Opcoes) {
    if (typeof (globalThis as { document?: unknown }).document !== "undefined") {
      throw new InvalidArgumentError("Use esta biblioteca so no servidor: a chave nao pode ir para o navegador");
    }
    if (typeof apiKey !== "string" || !/^[\x21-\x7e]+$/.test(apiKey)) throw new InvalidArgumentError("Chave de API vazia ou invalida");
    const base = opcoes.baseUrl ?? "https://api.flarepayments.com/v1";
    const url = URL.canParse(base) ? new URL(base) : undefined;
    const local = url?.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname);
    if (!url || !(url.protocol === "https:" || local) || url.username || url.password || /[?#]/.test(base)) {
      throw new InvalidArgumentError("O endereco da API precisa usar https, sem consulta (?) nem fragmento (#)");
    }
    this.#chave = apiKey;
    this.#base = url.href.replace(/\/+$/, "");
    this.#timeout = opcoes.timeout ?? 60_000;
    this.#tentativas = Math.max(0, opcoes.maxRetries ?? 2) + 1;
  }

  async pedir<T>(metodo: "GET" | "POST", caminho: string, p: Pedido<T>): Promise<T> {
    const consulta = p.filtros && Object.keys(p.filtros).length ? "?" + new URLSearchParams(p.filtros) : "";
    let corpo: Buffer | undefined;
    try {
      corpo = p.corpo && Buffer.from(JSON.stringify(p.corpo));
    } catch {
      throw new InvalidArgumentError("O pedido tem um valor que nao pode virar JSON");
    }
    let incerto = false;
    for (let tentativa = 1; ; tentativa++) {
      const { status, texto, espera } = await enviar(this.#base + caminho + consulta, metodo, {
        Authorization: `Bearer ${this.#chave}`,
        Accept: "application/json",
        "User-Agent": `flarepayments-sdk-node/${VERSAO}`,
        ...(corpo && { "Content-Type": "application/json", "Content-Length": String(corpo.length) }),
      }, corpo, this.#timeout);
      if (status !== undefined && status >= 200 && status < 300) {
        try {
          return p.ler(JSON.parse(texto));
        } catch (e) {
          if (corpo) throw new UncertainResultError(INCERTO, { status, referenceId: p.referencia });
          const motivo = e instanceof RespostaInvalida ? e.message : "a resposta nao e JSON";
          throw new InvalidResponseError(`Resposta invalida: ${motivo}`, { status });
        }
      }
      const lido = lerErro(texto);
      const cobranca = corpo !== undefined && caminho === "/charges";
      const recusado = corpo !== undefined && !cobranca && status === 502 && lido.code === "provider_rejected";
      const semCodigo = cobranca && status === 409 && !/^[\w.-]+$/.test(lido.code ?? "");
      if (corpo && !recusado && (status === undefined || status >= 500 || (status >= 300 && status < 400) || semCodigo)) incerto = true;
      const repete = (status === undefined || REPETIVEIS.includes(status)) && !recusado;
      if (repete && tentativa < this.#tentativas && (!corpo || p.referencia) && (espera ?? 0) <= 60) {
        const ms = espera !== undefined ? espera * 1000 : Math.min(8000, 250 * 2 ** tentativa) * (0.5 + Math.random() / 2);
        await new Promise((pronto) => setTimeout(pronto, ms));
        continue;
      }
      throw this.#erro({ status, texto, espera }, lido, incerto, recusado, p.referencia);
    }
  }

  #erro(r: Resposta, lido: { code?: string; mensagem?: string }, incerto: boolean, recusado: boolean, referenceId?: string): FlarePaymentsError {
    const { status, espera: retryAfter } = r;
    const limpo = (v?: string) => v?.replaceAll(this.#chave, "[chave]");
    const code = lido.code;
    let mensagem = limpo(lido.mensagem);
    let tipo: keyof typeof POR_TIPO;
    if (code === "boleto_processing") tipo = "processing";
    else if (incerto || code === "charge_processing") [tipo, mensagem] = ["uncertain", INCERTO];
    else if (recusado) tipo = "rejected";
    else if (code === "insufficient_balance") tipo = "insufficient_balance";
    else if (status === undefined) [tipo, mensagem] = ["connection", "Falha de conexao com a API"];
    else if (status < 400) tipo = "invalid_response";
    else if (status >= 500) tipo = "server";
    else {
      const porStatus = { 401: "authentication", 403: "permission", 404: "not_found", 409: "conflict", 429: "rate_limit" } as const;
      tipo = porStatus[status as keyof typeof porStatus] ?? "validation";
    }
    return new POR_TIPO[tipo](mensagem ?? `A API respondeu ${status}`, { status, code: limpo(code), referenceId, retryAfter });
  }
}
