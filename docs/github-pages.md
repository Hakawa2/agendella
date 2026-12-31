# GitHub Pages

Para uma instalação de teste, use um projeto Supabase dedicado e dados fictícios. O site pode ficar público mesmo com repositório privado. O Pages não aplica as regras de cache e cabeçalhos de `public/_headers`. Antes de usar dados reais, confira os requisitos de [implantação por cliente](deploy.md).

## Antes do primeiro deploy

1. Em Settings → Pages → Build and deployment, escolha GitHub Actions. Confira se o plano oferece Pages para repositórios privados.
2. Em Settings → Secrets and variables → Actions → Variables, cadastre `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` (prefixo `sb_publishable_`). Ambas são públicas e vão para `dist/installation.json`. Nunca use a chave administrativa.
3. No Supabase de teste, configure Site URL como `https://hakawa2.github.io/agendella/` e inclua `https://hakawa2.github.io/agendella/login/?reset=1` nos Redirect URLs. Inclua a origem `https://hakawa2.github.io` em ALLOWED_ORIGINS da função agenda. Essa origem é compartilhada por outros sites Pages da mesma conta. Para isolar a sessão, prefira um domínio próprio.
4. Após integrar na main, acompanhe o workflow Deploy GitHub Pages em Actions. Cada push na main publica uma nova versão. Para repetir, use Run workflow. Em domínio próprio ajuste as URLs do Supabase conforme o endereço final.

## Verificação local

Com Node 22.12+ da linha 22, rode `npm ci`, exporte as duas variáveis públicas no shell e execute `npm run build:pages`. Para testar sem reescrita de URLs, copie dist para uma pasta agendella dentro de um diretório temporário vazio e sirva o diretório pai via HTTP. Abra /agendella/ e recarregue agendar/, reserva/, login/ e admin/ diretamente.

O workflow obtém PAGES_BASE_PATH de configure-pages. Localmente o padrão é /agendella. Os comandos `npm run dev` e `npm run build` seguem usando a raiz.
