# Supabase remoto

O desenvolvimento e a validação usam um projeto hospedado exclusivo para dados sintéticos. Apenas o frontend roda na máquina do desenvolvedor.

- Execute `npm ci` com Node 22.12+ da linha 22. Copie .env.example para .env.local e informe a URL do projeto e a chave sb_publishable_ do painel. Execute `npm run dev`.
- Em produção e preview, preencha supabaseUrl e publishableKey em dist/installation.json após o build, por instalação. O modelo versionado permanece vazio. Não use service_role, banco ou segredo OAuth no navegador.
- Confira o projeto de destino por referência no MCP. Consulte list_migrations antes de aplicar cada SQL pendente com apply_migration em ordem. Concilie versões por nome e conteúdo. Não reaplique uma migração existente nem execute reset remoto.
- Valide os privilégios com execute_sql. Use transações com rollback para dados sintéticos e gere tipos por generate_typescript_types quando o catálogo estiver disponível.
- Siga [acesso da titular](../docs/owner.md). Configure ALLOWED_ORIGINS nos segredos da função conforme functions/.env.example. Publique agenda com verify_jwt=false para aceitar a ação pública book. Mantenha a validação de sessão dentro da função nas ações privadas. A RPC book é exclusiva do service_role. Configure a origem HTTPS da instalação antes da publicação.
