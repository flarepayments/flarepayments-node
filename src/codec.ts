import { InvalidArgumentError } from "./errors.js";
import { CAMPOS } from "./models.js";

export class RespostaInvalida extends Error {}

type Objeto = Record<string, unknown>;
export const objeto = (v: unknown): v is Objeto => typeof v === "object" && v !== null && !Array.isArray(v);

/** Valor em reais como texto com duas casas, sem ponto flutuante para quem usa. */
function reais(v: unknown, fio: string): string {
  const texto = typeof v === "number" ? v.toFixed(2) : "";
  if (texto === "" || Number(texto) !== v) throw new RespostaInvalida(`campo ${fio} com tipo inesperado`);
  return texto;
}

export function ler<T>(modelo: string, dados: unknown): T {
  if (!objeto(dados)) throw new RespostaInvalida(`${modelo} nao e um objeto`);
  const r: Objeto = {};
  for (const [fio, nome, tipo, obrigatorio, nulo] of CAMPOS[modelo] ?? []) {
    const v = dados[fio];
    if (v === undefined || v === null) {
      if (obrigatorio && (v === undefined || !nulo)) throw new RespostaInvalida(`campo ${fio} ausente`);
      if (v === null && nulo) r[nome] = null;
    } else if (tipo.startsWith("[]")) {
      if (!Array.isArray(v)) throw new RespostaInvalida(`campo ${fio} nao e uma lista`);
      r[nome] = v.map((x) => ler(tipo.slice(2), x));
    } else if (CAMPOS[tipo]) {
      r[nome] = ler(tipo, v);
    } else if (tipo === "dec") {
      r[nome] = reais(v, fio);
    } else {
      const certo = tipo === "int" ? Number.isSafeInteger(v) : tipo === "bool" ? typeof v === "boolean" : typeof v === "string";
      if (!certo) throw new RespostaInvalida(`campo ${fio} com tipo inesperado`);
      r[nome] = v;
    }
  }
  return r as T;
}

/** Troca os nomes pelos da API e recusa nome ou tipo errado antes do envio. */
export function escrever(modelo: string, dados: unknown): Objeto {
  if (!objeto(dados)) throw new InvalidArgumentError(`${modelo} precisa ser um objeto`);
  const campos = new Map((CAMPOS[modelo] ?? []).map((c) => [c[1], c]));
  const r: Objeto = {};
  for (const [nome, v] of Object.entries(dados)) {
    const campo = campos.get(nome);
    if (!campo) throw new InvalidArgumentError(`Campo desconhecido: ${nome}`);
    if (v === undefined || v === null) continue;
    const [fio, , tipo] = campo;
    if (CAMPOS[tipo]) {
      r[fio] = escrever(tipo, v);
      continue;
    }
    const certo = tipo === "int" ? Number.isSafeInteger(v) : tipo === "map" ? objeto(v) : typeof v === "string";
    if (!certo) throw new InvalidArgumentError(`${nome} com tipo invalido`);
    r[fio] = v;
  }
  return r;
}
