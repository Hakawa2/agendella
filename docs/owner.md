# Super admin do Agendella

Um único super admin por instalação. Ele administra todo o negócio por meio das operações da aplicação. A tabela privada de titularidade continua vinculada ao UID do Supabase Auth. A sessão, o e-mail e os metadados do perfil isoladamente não concedem esse acesso. Cada futura RPC administrativa deve validar public.is_owner() no servidor.

## Provisionamento

1. No Supabase habilite o provedor de e-mail com confirmação. Autorize a URL de recuperação da instalação em Authentication → URL Configuration, por exemplo http://localhost:5173/login?reset=1 em desenvolvimento. Em produção use a origem HTTPS da cliente. Para destinatários fora da equipe do projeto configure SMTP próprio.
2. Em uma nova instalação crie a conta via Supabase Auth e confira a identidade da titular. Não forneça uma senha padrão. Para uma conta já vinculada, pule a criação e o SQL.
3. Em uma instalação vazia substitua o UID abaixo pelo da conta verificada. A restrição de linha única impede sobrescrever uma titular existente.

~~~sql
insert into private.owner(user_id)
select id from auth.users
where id = '<UID_VERIFICADO>'::uuid and email_confirmed_at is not null
returning user_id;
~~~

## Ativação e recuperação

Confirme o e-mail da conta. Em /login escolha “Primeiro acesso ou esqueci a senha”. Solicite um link e abra-o no mesmo navegador e dispositivo. Defina uma senha exclusiva de ao menos 12 caracteres. Não compartilhe o link. A sessão autenticada também permite alterar a senha pelo painel.

No projeto de desenvolvimento, se a URL do site ainda for o padrão http://localhost:3000, use `npm run dev -- --port 3000` e abra http://localhost:3000/login. O retorno de recuperação com código pela raiz é encaminhado para a tela de senha.

## Aceite

Verifique entrada e saída no celular, recuperação em outro aparelho iniciada e concluída nesse mesmo aparelho e recusa de uma conta sem vínculo. Em caso de perda do e-mail, a responsável pelo projeto deve confirmar a identidade antes de transferir o vínculo por UID e revogar as sessões antigas.
