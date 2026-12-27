import { createHmac, timingSafeEqual } from "node:crypto";
import { ler, objeto, RespostaInvalida } from "./codec.js";
import { InvalidArgumentError, InvalidResponseError, SignatureVerificationError } from "./errors.js";
import type { WebhookData } from "./models.js";

export interface WebhookEvent {
  event: string;
  /** O mesmo evento pode chegar mais de uma vez. Guarde este valor. */
  eventId: string;
  createdAt: string;
  /** Valores em reais, como texto. `null` em evento que esta versao nao conhece: use rawBody. */
  data: WebhookData | null;
  rawBody: string;
}

type Cabecalhos = Headers | Record<string, string | string[] | undefined>;

function cabecalho(h: Cabecalhos, nome: string): string | undefined {
  if (h instanceof Headers) return h.get(nome) ?? undefined;
  const v = Object.entries(h).find(([k]) => k.toLowerCase() === nome)?.[1];
  return typeof v === "string" ? v : undefined;
}

/** Confere a assinatura e devolve o evento. Passe o corpo original, antes de converter o JSON. */
export function verify(body: string | Uint8Array, headers: Cabecalhos, secret: string, tolerancia = 300): WebhookEvent {
  if (typeof body !== "string" && !(body instanceof Uint8Array)) {
    throw new InvalidArgumentError("Passe o corpo original do webhook, em bytes ou texto");
  }
  if (typeof secret !== "string" || !secret) throw new InvalidArgumentError("O secret do webhook esta vazio");
  const bruto = Buffer.from(body as Uint8Array);
  const horario = cabecalho(headers, "x-flare-timestamp");
  const assinatura = cabecalho(headers, "x-flare-signature");
  if (!horario || !/^[0-9]{1,12}$/.test(horario) || !assinatura) {
    throw new SignatureVerificationError("Cabecalho de assinatura ausente ou invalido");
  }
  const certa = Buffer.from("sha256=" + createHmac("sha256", secret).update(horario + ".").update(bruto).digest("hex"));
  const recebida = Buffer.from(assinatura);
  if (certa.length !== recebida.length || !timingSafeEqual(certa, recebida)) throw new SignatureVerificationError("A assinatura nao confere");
  if (Math.abs(Date.now() / 1000 - Number(horario)) > tolerancia) {
    throw new SignatureVerificationError("O horario do webhook esta fora do limite");
  }
  const rawBody = bruto.toString("utf8");
  try {
    const j: unknown = JSON.parse(rawBody);
    if (!objeto(j) || typeof j.event !== "string" || typeof j.event_id !== "string" || typeof j.created_at !== "string") {
      throw new RespostaInvalida("evento incompleto");
    }
    const conhecido = ["transaction.paid", "withdrawal.completed", "withdrawal.failed"].includes(j.event);
    return { event: j.event, eventId: j.event_id, createdAt: j.created_at, data: conhecido ? ler<WebhookData>("WebhookData", j.data) : null, rawBody };
  } catch (e) {
    throw new InvalidResponseError("Webhook invalido: " + (e instanceof RespostaInvalida ? e.message : "o corpo nao e JSON"));
  }
}
