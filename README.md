# Legenda Pronta

Aplicativo que cria legendas e roteiros de Reels para Instagram. Feito para afiliados e pequenos negócios que precisam divulgar produtos e têm pouco tempo para escrever.

**Aplicativo publicado:** https://legenda-pronta-social.lovable.app (o formulário e o painel descritos abaixo ainda estão na prévia, aguardando publicação)

## A dor

Sou afiliado do Magazine Luiza e tenho uma lojinha virtual. Para vender, preciso divulgar os produtos com frequência, mas nem sempre sei o que escrever. Isso toma tempo, e às vezes o produto fica sem divulgação ou o texto sai sem graça. Muitos pequenos vendedores e afiliados podem passar pelo mesmo.

O Legenda Pronta ajuda: a pessoa informa o nicho da loja e o produto, e recebe uma legenda pronta para adaptar e postar.

## Por que é um negócio

Quem vende pela internet precisa de textos o tempo todo. Uma ferramenta simples, em português, pode economizar tempo de quem trabalha e não tem como criar cada postagem do zero.

## Tamanho do mercado

| Recorte | Estimativa | Base |
|---|---|---|
| TAM (mercado total) | cerca de 24,6 milhões | pequenos negócios com CNPJ no Brasil ([Agência Sebrae](https://agenciasebrae.com.br/?p=45329)) |
| SAM (mercado alcançável) | cerca de 18 milhões | cálculo próprio: 73% vendem por redes sociais, apps ou internet ([Estado de Minas](https://www.em.com.br/mundo-corporativo/2026/12/7558229-loja-virtual-propria-perde-espaco-entre-pequenos-negocios.html)) |
| SOM (meta inicial) | 100 usuários no primeiro ano | meta própria |

Como referência de canal, 8 em cada 10 usam o WhatsApp como principal canal de venda on-line ([Sebrae](https://agenciasebrae.com.br/dados/whatsapp-se-consolida-nas-vendas-on-line-enquanto-facebook-e-lojas-proprias-perdem-folego/)).

## Business Model Canvas

| Bloco | Descrição |
|---|---|
| Clientes | Pequenos vendedores e afiliados |
| Proposta de valor | Legendas prontas para divulgar produtos |
| Canais | Grupos e canal do Telegram |
| Relacionamento | Atendimento direto pelo Telegram |
| Receita | Grátis para testar; depois, um valor pequeno mensal se houver interesse |
| Custos | Meu tempo e créditos das ferramentas |
| Parceiros | Lovable e n8n |
| Recursos | O app, um celular e tempo para responder |
| Atividades | Divulgar, responder interessados e melhorar o que pedirem |

## Tese e o que fica manual

Acredito que pequenos vendedores e afiliados têm interesse em uma ferramenta que escreve legendas para eles. O teste é ver se preenchem o formulário e chamam no Telegram.

No começo, o resto é manual: eu respondo cada interessado, combino as entregas e acompanho tudo pelo painel. Não há pagamento dentro do app.

## Novidades do MVP de negócio

- Geração de legendas (integração com n8n)
- Formulário "Quero usar no meu negócio", com consentimento de uso dos dados
- Botão "Chamar no Telegram" depois do envio
- Painel administrativo com login: leads, clientes, entregas e lembretes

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

### Página inicial (prévia)
![Página inicial](5-pagina-inicial.jpg)

### Formulário
![Formulário](6-formulario.jpg)

### Painel administrativo, com cadastro fictício
![Painel](7-painel.jpg)

## Mega prompt

> Sem remover nada do que já funciona (incluindo o envio para o n8n), transforme o Legenda Pronta em um MVP de negócio, tudo em português do Brasil, usando o Lovable Cloud como back-end: 1) Na página inicial, explique a proposta: ajudar pequenos vendedores e afiliados que não sabem o que escrever para divulgar seus produtos. 2) Crie um formulário "Quero usar no meu negócio" com nome, WhatsApp, nome da loja, o que vende e quantos posts por semana, com aviso de consentimento de uso dos dados; salve cada envio como lead. 3) Depois do envio, mostre um botão para falar no WhatsApp com a mensagem já preenchida com os dados do formulário; deixe o número em uma única constante com valor provisório, sem inventar número. 4) Crie um painel em /admin, protegido por login, em que somente o administrador vê e edita leads, clientes, entregas e lembretes, podendo transformar um lead em cliente sem digitar tudo de novo. Proteja os dados com regras de acesso: o público só pode inserir leads, nunca ler. Não publique.

## Correções

**1. Contato pelo Telegram**

> Continue de onde parou, gastando o mínimo de créditos: 1) coloque na página inicial a explicação da proposta e o formulário "Quero usar no meu negócio" salvando os leads; 2) termine o painel /admin protegido por login; 3) MUDANÇA: não use WhatsApp no botão de contato. Depois do envio, mostre o botão "Chamar no Telegram" abrindo https://t.me/zedafaculdade. Mantenha o envio para o n8n funcionando. Não publique.

**2. Segurança (enviada, ainda não concluída por falta de créditos)**

> Gaste o mínimo de créditos. Corrija somente o aviso de segurança "Anyone can add any record to leads": o formulário público continua salvando leads, mas a regra de inserção deve exigir os campos obrigatórios preenchidos, com limite de tamanho, e o consentimento marcado. O público continua sem poder ler, editar ou apagar. Não mude mais nada. Não publique.

## Testes

Em 28/12/2026, na prévia: login do administrador, envio de um cadastro fictício, exibição do botão do Telegram e chegada do cadastro ao painel.

## Segurança

A verificação do Lovable em 28/12/2026 apontou três avisos, a corrigir antes da publicação:

- inserção de leads sem validação do conteúdo;
- data de consentimento que pode ser falsificada;
- usuário logado consegue verificar se outra conta é de administrador.
