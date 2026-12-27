// Gerado por gerador/gerar.py a partir do contrato. Nao edite.
import { FlarePaymentsError } from "./erro.js";

/** Chave ausente, invalida ou revogada (401). */
export class AuthenticationError extends FlarePaymentsError {
  readonly type = "authentication";
}

/** A conta ou a chave nao pode fazer isso (403). */
export class PermissionDeniedError extends FlarePaymentsError {
  readonly type = "permission";
}

/** Nao encontrado (404). */
export class NotFoundError extends FlarePaymentsError {
  readonly type = "not_found";
}

/** Dados recusados (400, 413 ou 422). */
export class ValidationError extends FlarePaymentsError {
  readonly type = "validation";
}

/** Conflito com outra operacao (409). */
export class ConflictError extends FlarePaymentsError {
  readonly type = "conflict";
}

/** Saldo disponivel insuficiente para o saque. */
export class InsufficientBalanceError extends FlarePaymentsError {
  readonly type = "insufficient_balance";
}

/** Saque recusado pela instituicao de pagamento (502). */
export class RejectedError extends FlarePaymentsError {
  readonly type = "rejected";
}

/** Limite de requisicoes por minuto (429). O pedido nao foi processado. */
export class RateLimitError extends FlarePaymentsError {
  readonly type = "rate_limit";
}

/** Falha da API em uma consulta (5xx). */
export class ServerError extends FlarePaymentsError {
  readonly type = "server";
}

/** Falha de conexao em uma consulta. */
export class ApiConnectionError extends FlarePaymentsError {
  readonly type = "connection";
}

/** A cobranca ou o saque pode ter sido criado. Nao crie outro: repita com o mesmo referenceId ou consulte. */
export class UncertainResultError extends FlarePaymentsError {
  readonly type = "uncertain";
}

/** O boleto existe e ainda esta em registro. Repita depois com o mesmo referenceId, nunca com outro. */
export class ProcessingError extends FlarePaymentsError {
  readonly type = "processing";
}

/** A resposta nao segue o contrato da API. */
export class InvalidResponseError extends FlarePaymentsError {
  readonly type = "invalid_response";
}

/** Pedido recusado pela biblioteca, antes do envio. */
export class InvalidArgumentError extends FlarePaymentsError {
  readonly type = "invalid_argument";
}

/** Assinatura ou horario do webhook invalido. */
export class SignatureVerificationError extends FlarePaymentsError {
  readonly type = "signature";
}

export const POR_TIPO = {
  authentication: AuthenticationError,
  permission: PermissionDeniedError,
  not_found: NotFoundError,
  validation: ValidationError,
  conflict: ConflictError,
  insufficient_balance: InsufficientBalanceError,
  rejected: RejectedError,
  rate_limit: RateLimitError,
  server: ServerError,
  connection: ApiConnectionError,
  uncertain: UncertainResultError,
  processing: ProcessingError,
  invalid_response: InvalidResponseError,
  invalid_argument: InvalidArgumentError,
  signature: SignatureVerificationError,
};
