export interface DetalhesDoErro {
  status?: number;
  code?: string;
  referenceId?: string;
  retryAfter?: number;
}

/** Base de todos os erros da biblioteca. */
export abstract class FlarePaymentsError extends Error {
  abstract readonly type: string;
  /** Status HTTP, quando houve resposta. */
  readonly status?: number;
  /** Codigo devolvido pela API. A lista pode crescer. */
  readonly code?: string;
  /** O referenceId do pedido, em cobranca e saque. */
  readonly referenceId?: string;
  /** Segundos pedidos pela API antes de repetir. */
  readonly retryAfter?: number;

  constructor(message: string, detalhes: DetalhesDoErro = {}) {
    super(message);
    this.name = new.target.name;
    this.status = detalhes.status;
    this.code = detalhes.code;
    this.referenceId = detalhes.referenceId;
    this.retryAfter = detalhes.retryAfter;
  }
}
