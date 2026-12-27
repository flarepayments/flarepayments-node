// Gerado por gerador/gerar.py a partir do contrato. Nao edite.

export interface Customer {
  /** Nome. Vazio quando não informado. */
  name: string;
  /** E-mail. Vazio quando não informado. */
  email: string;
  /** CPF ou CNPJ. Vazio quando não informado. */
  document: string;
}

export interface CreatedCharge {
  success: boolean;
  /** Identificador da cobrança. */
  uuid: string;
  /** Valor da cobrança. Em centavos. */
  amount: number;
  /** Taxa da cobrança. Em centavos. Ausente no boleto. */
  feeCents?: number;
  /** Valor líquido. Em centavos. Ausente no boleto. */
  netCents?: number;
  /** Expiração, ou `null`. */
  expiresAt: string | null;
  /** Pix copia e cola. */
  pixCopyPaste?: string;
  /** Presente só quando enviado no pedido. */
  referenceId?: string;
  /** Endereço do boleto. */
  boletoUrl?: string;
  /** Linha digitável. */
  barcode?: string;
}

export interface Charge {
  /** Identificador opaco. Nas consultas, use `uuid`. */
  id: string;
  object: string;
  /** Identificador da cobrança. */
  uuid: string;
  /** Valor da cobrança. Em centavos. */
  amount: number;
  /** Valor da cobrança. Em reais. */
  amountReais: string;
  currency: string;
  /** Status da cobrança. `paid` e `paid_pending_settlement` são pagamentos confirmados; no segundo, o valor ainda não foi liberado no saldo. A lista pode crescer: trate um valor desconhecido sem falhar. */
  status: string;
  /** Método de pagamento. A lista pode crescer: trate um valor desconhecido sem falhar. */
  paymentMethod: string;
  /** Descrição. */
  description: string;
  /** Endereço da imagem do QR Code, quando houver. Pode vir vazio. */
  pixQrCode: string;
  /** Pix copia e cola. No boleto, repete a linha digitável. */
  pixCopyPaste: string;
  /** Endereço de pagamento, quando houver. Pode vir vazio. */
  paymentLink: string;
  /** Endereço do boleto. No Pix, pode repetir `payment_link` ou vir vazio. */
  boletoUrl: string;
  /** `true` quando há PDF do boleto. */
  boletoPdfAvailable: boolean;
  /** Linha digitável do boleto. Vazio no Pix. */
  barcode: string;
  /** Identificador na instituição de pagamento. Pode vir vazio. */
  externalChargeId: string;
  customer: Customer;
  /** Criação. */
  createdAt: string;
  /** Expiração, ou `null`. */
  expiresAt: string | null;
  /** Pagamento, ou `null`. */
  paidAt: string | null;
}

export interface ChargeDetail {
  /** Identificador opaco. Nas consultas, use `uuid`. */
  id: string;
  object: string;
  /** Identificador da cobrança. */
  uuid: string;
  /** Valor da cobrança. Em centavos. */
  amount: number;
  /** Valor da cobrança. Em reais. */
  amountReais: string;
  currency: string;
  /** Status da cobrança. `paid` e `paid_pending_settlement` são pagamentos confirmados; no segundo, o valor ainda não foi liberado no saldo. A lista pode crescer: trate um valor desconhecido sem falhar. */
  status: string;
  /** Método de pagamento. A lista pode crescer: trate um valor desconhecido sem falhar. */
  paymentMethod: string;
  /** Descrição. */
  description: string;
  /** Endereço da imagem do QR Code, quando houver. Pode vir vazio. */
  pixQrCode: string;
  /** Pix copia e cola. No boleto, repete a linha digitável. */
  pixCopyPaste: string;
  /** Endereço de pagamento, quando houver. Pode vir vazio. */
  paymentLink: string;
  /** Endereço do boleto. No Pix, pode repetir `payment_link` ou vir vazio. */
  boletoUrl: string;
  /** `true` quando há PDF do boleto. */
  boletoPdfAvailable: boolean;
  /** Linha digitável do boleto. Vazio no Pix. */
  barcode: string;
  /** Identificador na instituição de pagamento. Pode vir vazio. */
  externalChargeId: string;
  customer: Customer;
  /** Criação. */
  createdAt: string;
  /** Expiração, ou `null`. */
  expiresAt: string | null;
  /** Pagamento, ou `null`. */
  paidAt: string | null;
  success: boolean;
  /** Campo antigo, sempre `false` nas consultas. */
  idempotencyHit: boolean;
  /** Igual a `uuid`. */
  transactionId: string;
  /** Igual a `amount`. Em centavos. */
  amountCents: number;
  /** Taxa da cobrança. Só no Pix. Em centavos. */
  feeCents?: number;
  /** Valor líquido. Só no Pix. Em centavos. */
  netCents?: number;
}

export interface ChargeStatus {
  /** Identificador opaco. Nas consultas, use o `uuid`. */
  id: string;
  /** Status da cobrança. `paid` e `paid_pending_settlement` são pagamentos confirmados; no segundo, o valor ainda não foi liberado no saldo. A lista pode crescer: trate um valor desconhecido sem falhar. */
  status: string;
  /** `true` quando o pagamento foi confirmado. */
  paid: boolean;
}

export interface ChargePage {
  object: string;
  data: Charge[];
  hasMore: boolean;
  url: string;
}

export interface Payout {
  /** Identificador do saque. */
  payoutId: string;
  /** O valor enviado na criação. `null` em saque feito fora da API. */
  referenceId: string | null;
  /** Status do saque. A lista pode crescer: trate um valor desconhecido sem falhar. */
  status: string;
  /** Valor solicitado. Em centavos. */
  amountCents: number;
  /** Taxa. Em centavos. */
  feeCents: number;
  /** Valor enviado para a chave Pix. Em centavos. */
  netCents: number;
  /** Chave Pix de destino. */
  pixKey: string;
  /** Tipo da chave. */
  pixKeyType: string;
  /** Solicitação. */
  createdAt: string;
}

export interface BalanceAmount {
  /** Saldo. Em centavos. */
  amount: number;
  currency: string;
}

export interface BalanceSummary {
  /** Saldo disponível. Texto formatado para exibição, não use em cálculo. */
  availableBalance: string;
  /** Saldo pendente. Texto formatado para exibição, não use em cálculo. */
  pendingBalance: string;
  /** Total recebido. Texto formatado para exibição, não use em cálculo. */
  totalEarned: string;
  /** Total sacado. Texto formatado para exibição, não use em cálculo. */
  totalWithdrawn: string;
  currency: string;
}

export interface Balance {
  object: string;
  /** Saldo disponível. */
  available: BalanceAmount[];
  /** Saldo pendente. */
  pending: BalanceAmount[];
  summary: BalanceSummary;
  livemode: boolean;
}

export interface TransactionFee {
  /** Taxa. Em centavos. */
  amount: number;
  /** Igual a `amount`. Em centavos. */
  amountCents: number;
  /** Taxa. Texto formatado para exibição, não use em cálculo. */
  amountLabel: string;
  /** Valor líquido. Em centavos. */
  netAmount: number;
  /** Igual a `net_amount`. Em centavos. */
  netAmountCents: number;
  /** Valor líquido. Texto formatado para exibição, não use em cálculo. */
  netAmountLabel: string;
}

export interface Transaction {
  /** Identificador opaco, usado em `starting_after`. */
  id: string;
  /** Tipo. A lista pode crescer: trate um valor desconhecido sem falhar. */
  object: string;
  /** Valor. Em centavos. */
  amount: number;
  /** Igual a `amount`. Em centavos. */
  amountCents: number;
  /** Valor. Texto formatado para exibição, não use em cálculo. */
  amountLabel: string;
  currency: string;
  /** Status. `succeeded` é cobrança paga ou saque concluído. A lista pode crescer: trate um valor desconhecido sem falhar. */
  status: string;
  /** Descrição. */
  description: string;
  customer: Customer;
  fee: TransactionFee;
  /** Método da cobrança. Pode vir vazio. */
  paymentMethod: string;
  /** Pode vir vazio. */
  pixQrCode: string;
  /** Pode vir vazio. */
  pixCopyPaste: string;
  /** Pode vir vazio. */
  paymentLink: string;
  /** Pode vir vazio. */
  externalChargeId: string;
  /** Criação. */
  createdAt: string;
  /** Pagamento, ou `null`. */
  paidAt: string | null;
  /** Expiração, ou `null`. */
  expiresAt: string | null;
  livemode: boolean;
}

export interface TransactionPage {
  object: string;
  data: Transaction[];
  hasMore: boolean;
  /** Total encontrado com os filtros. */
  total: number;
  url: string;
}

export interface WebhookData {
  /** `uuid` da cobrança ou `payoutId` do saque. */
  transactionId: string;
  /** Tipo da transação. A lista pode crescer: trate um valor desconhecido sem falhar. */
  type: string;
  /** Status da transação. A lista pode crescer: trate um valor desconhecido sem falhar. */
  status: string;
  /** Valor bruto. Em reais. */
  amount: string;
  /** Taxa. Em reais. */
  feeAmount: string;
  /** Valor líquido. Em reais. */
  netAmount: string;
  currency: string;
  /** Criação da transação. */
  createdAt: string;
  /** Pagamento, ou `null`. */
  paidAt: string | null;
  /** Saque na Flare. Ausente em saque feito fora da API. */
  payoutId?: string;
  /** O valor enviado na criação. Ausente em saque feito fora da API. */
  referenceId?: string;
}

export interface CustomerInput {
  /** Nome completo. */
  name?: string;
  /** E-mail. */
  email?: string;
  /** CPF ou CNPJ válido. */
  document?: string;
  /** DDD e telefone, com 10 ou 11 dígitos. */
  phone?: string;
}

export interface BillingAddress {
  /** CEP com 8 dígitos. */
  zip: string;
  /** UF com 2 letras. */
  state: string;
  /** Cidade. */
  city: string;
  /** Rua ou avenida. */
  street: string;
  /** Bairro. */
  neighborhood: string;
  /** Número. */
  number: string;
  /** Complemento. */
  complement?: string;
}

export interface ChargeRequest {
  /** Valor da cobrança. Mínimo de R$ 5,00. Em centavos. */
  amount: number;
  /** `pix` ou `boleto`. */
  paymentMethod: string;
  /** Descrição. */
  description?: string;
  /** Identificador da cobrança no seu sistema. Repetir o mesmo valor com os mesmos dados devolve a cobrança existente. `null` equivale a não enviar; texto vazio é recusado. */
  referenceId?: string | null;
  /** Dados do pagador. */
  customer?: CustomerInput;
  /** Dados livres do seu sistema. */
  metadata?: Record<string, unknown>;
  /** Endereço de cobrança. */
  billingAddress?: BillingAddress;
}

export interface PayoutRequest {
  /** Identificador do saque no seu sistema. */
  referenceId: string;
  /** Valor do saque. A taxa é descontada dele. Em centavos. */
  amountCents: number;
  /** Chave Pix, no formato do tipo informado. */
  pixKey: string;
  pixKeyType: string;
}

export type Campo = readonly [fio: string, nome: string, tipo: string, obrigatorio: boolean, nulo: boolean];

export const CAMPOS: Record<string, readonly Campo[]> = {
  Customer: [
    ["name", "name", "str", true, false],
    ["email", "email", "str", true, false],
    ["document", "document", "str", true, false],
  ],
  CreatedCharge: [
    ["success", "success", "bool", true, false],
    ["uuid", "uuid", "str", true, false],
    ["amount", "amount", "int", true, false],
    ["feeCents", "feeCents", "int", false, false],
    ["netCents", "netCents", "int", false, false],
    ["expires_at", "expiresAt", "str", true, true],
    ["pix_copy_paste", "pixCopyPaste", "str", false, false],
    ["referenceId", "referenceId", "str", false, false],
    ["boleto_url", "boletoUrl", "str", false, false],
    ["barcode", "barcode", "str", false, false],
  ],
  Charge: [
    ["id", "id", "str", true, false],
    ["object", "object", "str", true, false],
    ["uuid", "uuid", "str", true, false],
    ["amount", "amount", "int", true, false],
    ["amount_reais", "amountReais", "dec", true, false],
    ["currency", "currency", "str", true, false],
    ["status", "status", "str", true, false],
    ["payment_method", "paymentMethod", "str", true, false],
    ["description", "description", "str", true, false],
    ["pix_qr_code", "pixQrCode", "str", true, false],
    ["pix_copy_paste", "pixCopyPaste", "str", true, false],
    ["payment_link", "paymentLink", "str", true, false],
    ["boleto_url", "boletoUrl", "str", true, false],
    ["boleto_pdf_available", "boletoPdfAvailable", "bool", true, false],
    ["barcode", "barcode", "str", true, false],
    ["external_charge_id", "externalChargeId", "str", true, false],
    ["customer", "customer", "Customer", true, false],
    ["created_at", "createdAt", "str", true, false],
    ["expires_at", "expiresAt", "str", true, true],
    ["paid_at", "paidAt", "str", true, true],
  ],
  ChargeDetail: [
    ["id", "id", "str", true, false],
    ["object", "object", "str", true, false],
    ["uuid", "uuid", "str", true, false],
    ["amount", "amount", "int", true, false],
    ["amount_reais", "amountReais", "dec", true, false],
    ["currency", "currency", "str", true, false],
    ["status", "status", "str", true, false],
    ["payment_method", "paymentMethod", "str", true, false],
    ["description", "description", "str", true, false],
    ["pix_qr_code", "pixQrCode", "str", true, false],
    ["pix_copy_paste", "pixCopyPaste", "str", true, false],
    ["payment_link", "paymentLink", "str", true, false],
    ["boleto_url", "boletoUrl", "str", true, false],
    ["boleto_pdf_available", "boletoPdfAvailable", "bool", true, false],
    ["barcode", "barcode", "str", true, false],
    ["external_charge_id", "externalChargeId", "str", true, false],
    ["customer", "customer", "Customer", true, false],
    ["created_at", "createdAt", "str", true, false],
    ["expires_at", "expiresAt", "str", true, true],
    ["paid_at", "paidAt", "str", true, true],
    ["success", "success", "bool", true, false],
    ["idempotency_hit", "idempotencyHit", "bool", true, false],
    ["transaction_id", "transactionId", "str", true, false],
    ["amount_cents", "amountCents", "int", true, false],
    ["feeCents", "feeCents", "int", false, false],
    ["netCents", "netCents", "int", false, false],
  ],
  ChargeStatus: [
    ["id", "id", "str", true, false],
    ["status", "status", "str", true, false],
    ["paid", "paid", "bool", true, false],
  ],
  ChargePage: [
    ["object", "object", "str", true, false],
    ["data", "data", "[]Charge", true, false],
    ["has_more", "hasMore", "bool", true, false],
    ["url", "url", "str", true, false],
  ],
  Payout: [
    ["payoutId", "payoutId", "str", true, false],
    ["referenceId", "referenceId", "str", true, true],
    ["status", "status", "str", true, false],
    ["amountCents", "amountCents", "int", true, false],
    ["feeCents", "feeCents", "int", true, false],
    ["netCents", "netCents", "int", true, false],
    ["pixKey", "pixKey", "str", true, false],
    ["pixKeyType", "pixKeyType", "str", true, false],
    ["createdAt", "createdAt", "str", true, false],
  ],
  BalanceAmount: [
    ["amount", "amount", "int", true, false],
    ["currency", "currency", "str", true, false],
  ],
  BalanceSummary: [
    ["available_balance", "availableBalance", "str", true, false],
    ["pending_balance", "pendingBalance", "str", true, false],
    ["total_earned", "totalEarned", "str", true, false],
    ["total_withdrawn", "totalWithdrawn", "str", true, false],
    ["currency", "currency", "str", true, false],
  ],
  Balance: [
    ["object", "object", "str", true, false],
    ["available", "available", "[]BalanceAmount", true, false],
    ["pending", "pending", "[]BalanceAmount", true, false],
    ["summary", "summary", "BalanceSummary", true, false],
    ["livemode", "livemode", "bool", true, false],
  ],
  TransactionFee: [
    ["amount", "amount", "int", true, false],
    ["amount_cents", "amountCents", "int", true, false],
    ["amount_label", "amountLabel", "str", true, false],
    ["net_amount", "netAmount", "int", true, false],
    ["net_amount_cents", "netAmountCents", "int", true, false],
    ["net_amount_label", "netAmountLabel", "str", true, false],
  ],
  Transaction: [
    ["id", "id", "str", true, false],
    ["object", "object", "str", true, false],
    ["amount", "amount", "int", true, false],
    ["amount_cents", "amountCents", "int", true, false],
    ["amount_label", "amountLabel", "str", true, false],
    ["currency", "currency", "str", true, false],
    ["status", "status", "str", true, false],
    ["description", "description", "str", true, false],
    ["customer", "customer", "Customer", true, false],
    ["fee", "fee", "TransactionFee", true, false],
    ["payment_method", "paymentMethod", "str", true, false],
    ["pix_qr_code", "pixQrCode", "str", true, false],
    ["pix_copy_paste", "pixCopyPaste", "str", true, false],
    ["payment_link", "paymentLink", "str", true, false],
    ["external_charge_id", "externalChargeId", "str", true, false],
    ["created_at", "createdAt", "str", true, false],
    ["paid_at", "paidAt", "str", true, true],
    ["expires_at", "expiresAt", "str", true, true],
    ["livemode", "livemode", "bool", true, false],
  ],
  TransactionPage: [
    ["object", "object", "str", true, false],
    ["data", "data", "[]Transaction", true, false],
    ["has_more", "hasMore", "bool", true, false],
    ["total", "total", "int", true, false],
    ["url", "url", "str", true, false],
  ],
  WebhookData: [
    ["transaction_id", "transactionId", "str", true, false],
    ["type", "type", "str", true, false],
    ["status", "status", "str", true, false],
    ["amount", "amount", "dec", true, false],
    ["fee_amount", "feeAmount", "dec", true, false],
    ["net_amount", "netAmount", "dec", true, false],
    ["currency", "currency", "str", true, false],
    ["created_at", "createdAt", "str", true, false],
    ["paid_at", "paidAt", "str", true, true],
    ["payoutId", "payoutId", "str", false, false],
    ["referenceId", "referenceId", "str", false, false],
  ],
  CustomerInput: [
    ["name", "name", "str", false, false],
    ["email", "email", "str", false, false],
    ["document", "document", "str", false, false],
    ["phone", "phone", "str", false, false],
  ],
  BillingAddress: [
    ["zip", "zip", "str", true, false],
    ["state", "state", "str", true, false],
    ["city", "city", "str", true, false],
    ["street", "street", "str", true, false],
    ["neighborhood", "neighborhood", "str", true, false],
    ["number", "number", "str", true, false],
    ["complement", "complement", "str", false, false],
  ],
  ChargeRequest: [
    ["amount", "amount", "int", true, false],
    ["payment_method", "paymentMethod", "str", true, false],
    ["description", "description", "str", false, false],
    ["referenceId", "referenceId", "str", false, true],
    ["customer", "customer", "CustomerInput", false, false],
    ["metadata", "metadata", "map", false, false],
    ["billing_address", "billingAddress", "BillingAddress", false, false],
  ],
  PayoutRequest: [
    ["referenceId", "referenceId", "str", true, false],
    ["amountCents", "amountCents", "int", true, false],
    ["pixKey", "pixKey", "str", true, false],
    ["pixKeyType", "pixKeyType", "str", true, false],
  ],
};
