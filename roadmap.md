# Tarefas abertas

- Validar uma resposta real com `output` do n8n após o proprietário corrigir a autenticação do webhook e o segredo `N8N_API_KEY`. A chamada real retornou HTTP 401; carregamento, Markdown, erros, nova tentativa e cópia passaram nos testes.
- Salvar o endereço do webhook no segredo `N8N_WEBHOOK_URL`; o código lê esse segredo no servidor e não guarda o endereço em arquivo nenhum.