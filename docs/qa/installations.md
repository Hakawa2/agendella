# Instalações A e B

Foram gerados dois pacotes do mesmo build com configuração pública sintética distinta. Em HTTPS local com certificado de teste nas portas 8040 e 8041, respostas simuladas diferentes retornaram as marcas A e B. Verificados título, acesso direto a /agendar com seleção, /reserva, limpeza do fragmento, cancelamento explícito, recarga sem segredo, negação em /admin com sessão sem vínculo e exportação autorizada. Uma conta não vinculada retornou à tela de acesso sem chamar dashboard.

A segunda execução do empacotador levou 0,203 s. Esse tempo exclui configuração e publicação. Não representa SC-006. A origem local usa fallback SPA equivalente e o navegador de QA aceitou o certificado local.

Pendente repetir em duas contas independentes, com domínios reais, projetos, sessão e mídia próprios. Verificar o SHA em version.json e comparar o pacote com o checkout de release. Cronometrar trabalho ativo, volume de conteúdo, retrabalho, espera externa e treinamento em separado. Meta de quatro horas de trabalho ativo.
