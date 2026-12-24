# Supabase local

Na raiz, use Node 22.12+ da linha 22, Docker em execução e `npm ci`. O projeto fixa a CLI 2.122.1 para usar `config.toml`. A configuração já existe, portanto não repita `supabase init`.

1. Execute `npx supabase start` e aguarde os serviços ficarem saudáveis.
2. Confira `npx supabase status`. A API local deve responder em http://127.0.0.1:54321. Não publique a saída completa, que contém chaves.
3. Copie .env.example da raiz para .env.local e preencha apenas a URL e a chave publicável do ambiente local.
4. Para segredos adicionais das funções, copie supabase/functions/.env.example para supabase/functions/.env. Nunca coloque credenciais administrativas em variáveis VITE_.
5. Execute `npm run dev` e acesse http://localhost:5173. A conexão da interface ao projeto será feita na T005.
6. Finalize com `npx supabase stop`.

Para concluir a T004, registre no PR a versão da CLI e o resultado da inicialização local sem expor chaves. Não é necessário vincular um projeto remoto.
