# Legenda Pronta

Aplicativo que cria legendas e roteiros de Reels para Instagram. Feito para afiliados e pequenos negócios que precisam divulgar produtos e têm pouco tempo para escrever.

**Aplicativo publicado:** https://legenda-pronta-social.lovable.app

## Como funciona

1. **Gatilho:** a pessoa preenche o formulário e clica em "Gerar conteúdo".
2. O servidor do app envia os dados por POST a um Webhook do n8n, protegido por chave no cabeçalho `X-API-KEY`.
3. No n8n: Webhook → Editar campos → Agente de IA (Google Gemini 3 Flash Preview) → Responder ao Webhook.
4. O app mostra o texto formatado, com botão de copiar.

**Entrada:** `tema` (produto e, se informado, o preço), `formato` (Legenda ou Roteiro de Reels) e `perfil` (`nicho`, `publico`, `tom`, `objetivo`).

**Saída:** campo `output`, em Markdown.

## Instrução do agente (system message)

> Você cria conteúdo de Instagram para afiliados e pequenos negócios. Responda em português do Brasil, respeitando o tema, o nicho, o público, o tom de voz e o objetivo recebidos. Se o formato for Legenda, entregue um gancho, o texto, uma chamada para ação e de 5 a 8 hashtags. Se for Roteiro de Reels, entregue um gancho, três cenas com texto e direção visual, legenda, chamada para ação e hashtags. Não invente preços, descontos nem características de produtos. Não cite anos nem datas.

**Limite conhecido:** a IA ainda pode inventar detalhes do produto. Revise o texto antes de publicar.

## Custo por uso e preço

- **Hoje:** R$ 0, com o nível gratuito do Gemini e o período de teste do n8n Cloud.
- **Gemini 3 Flash Preview, plano pago (estimativa):** US$ 0,50 por 1 milhão de tokens de entrada e US$ 3,00 por 1 milhão de saída. Com cerca de 500 tokens de entrada e 800 de saída, fica perto de US$ 0,003 por uso.
- **n8n Cloud Starter:** a partir de 20 euros por mês (cobrança anual) para 2.500 execuções, cerca de 0,008 euro por uso se o limite for todo usado.
- **Preço ao usuário:** gratuito nesta fase de teste.

Valores consultados em dezembro de 2026 e sujeitos a mudança.

## Configuração

Cadastre dois segredos no projeto (os valores não ficam no repositório):

- `N8N_WEBHOOK_URL`: endereço de produção do Webhook.
- `N8N_API_KEY`: chave usada no cabeçalho `X-API-KEY`.

Feito com [Lovable](https://lovable.dev) e [n8n](https://n8n.io).
## Histórico

Cada geração é gravada em uma planilha do Google Sheets (nó "Adicionar linha à planilha", depois do Agente de IA) com data, tema, formato, nicho, público, tom, objetivo e resposta.

## Imagens do funcionamento

### Fluxo no n8n
![Fluxo no n8n](1-fluxo-n8n.jpg)

### Execução com sucesso
![Execução com sucesso](2-execucao-com-sucesso.jpg)

### Resposta no aplicativo
![Resposta no aplicativo](3-resposta-no-app.jpg)

### Histórico na planilha
![Histórico na planilha](4-historico-na-planilha.jpg)
