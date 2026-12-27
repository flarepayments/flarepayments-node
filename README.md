# SDK Flare Payments para Node.js e TypeScript

Requer Node.js 20 ou superior.

> Toda chamada é real: cobrança cria Pix ou boleto e saque movimenta saldo. Use a chave de API somente no servidor.

## Instalação

```sh
npm install @flarepayments/sdk
```

## Começo

```js
import { FlarePayments, UncertainResultError, webhooks } from "@flarepayments/sdk";

const flare = new FlarePayments(process.env.FLARE_API_KEY);
```

## Cobrança

Gere um UUID para cada pedido e grave no seu banco antes de chamar. Com o mesmo `referenceId`, repetir a chamada devolve a cobrança que já existe. Valores em centavos.

```js
try {
  const cobranca = await flare.charges.create({
    amount: 1000,
    paymentMethod: "pix",
    referenceId: "7c9e6679-7425-40de-944b-e07fc1f90ae7",
    customer: { name: "Maria Silva", email: "maria@example.com", document: "12345678909" },
  });
  console.log(cobranca.uuid, cobranca.pixCopyPaste);
} catch (e) {
  if (!(e instanceof UncertainResultError)) throw e;
  console.log("Resultado incerto. Repita com o mesmo referenceId:", e.referenceId);
}
```

Sem `referenceId`, a biblioteca nunca repete a criação. Se você enviou `referenceId` e ele voltou vazio na resposta, a cobrança foi criada, mas a API não confirmou a proteção contra repetição: não repita a chamada.

## Saque

O `referenceId` é obrigatório e precisa ser diferente em cada saque.

```js
const saque = await flare.withdrawals.create({
  referenceId: "0b9f3c1e-5d1c-4f53-9a55-0a8f3f6f3b11",
  amountCents: 5000,
  pixKey: "maria@example.com",
  pixKeyType: "email",
});
console.log(saque.payoutId, saque.status);
```

Confira o status da resposta. Saque recusado não gera erro: ele volta como `failed`, e o valor retorna ao saldo. Para tentar de novo, use um `referenceId` novo.

## Listagem

As páginas são buscadas conforme o uso.

```js
for await (const cobranca of flare.charges.listAll({ status: "paid" })) {
  console.log(cobranca.id, cobranca.amount);
}
```

## Webhook

Passe o corpo original, antes de converter o JSON. A biblioteca confere a assinatura e recusa avisos com mais de 5 minutos.

```js
function receber(corpo, cabecalhos) {
  const evento = webhooks.verify(corpo, cabecalhos, process.env.FLARE_WEBHOOK_SECRET);
  console.log(evento.event, evento.eventId);
}
```

O mesmo evento pode chegar mais de uma vez: guarde o `eventId` e ignore os repetidos. Os valores do webhook vêm em reais, como texto com duas casas.

## Erros

| Erro | Significado |
|---|---|
| `AuthenticationError` | Chave ausente, inválida ou revogada. |
| `PermissionDeniedError` | A conta ou a chave não tem permissão. |
| `NotFoundError` | Não encontrado. |
| `ValidationError` | Dados recusados pela API. |
| `ConflictError` | Conflito com outra operação. |
| `InsufficientBalanceError` | Saldo disponível insuficiente para o saque. |
| `RejectedError` | A API respondeu que o provedor recusou o saque. |
| `RateLimitError` | Limite de requisições atingido. |
| `ServerError` | Falha da API em uma consulta. |
| `ApiConnectionError` | Falha de conexão em uma consulta. |
| `UncertainResultError` | A cobrança ou o saque pode ter sido criado. Não crie outro. |
| `ProcessingError` | O boleto existe e ainda está em registro. Repita depois com o mesmo `referenceId`. |
| `InvalidResponseError` | A resposta não segue o contrato da API. |
| `InvalidArgumentError` | Pedido recusado antes do envio. |
| `SignatureVerificationError` | Assinatura ou horário do webhook inválido. |

No resultado incerto, repita com o mesmo `referenceId` e os mesmos dados. Um `referenceId` novo pode cobrar ou sacar duas vezes.

Consultas são repetidas até 2 vezes em falha de conexão, limite de requisições ou erro da API. Cobrança e saque seguem a mesma regra somente com `referenceId`.

Documentação da API: https://docs.flarepayments.com

## Licença

MIT. Veja o arquivo `LICENSE`.
