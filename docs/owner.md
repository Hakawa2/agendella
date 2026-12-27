# Acesso da titular

Use contas separadas para homologação e produção. A titular controla o projeto Supabase e o cliente OAuth no Google Cloud.

1. Ative Google em Authentication → Providers. Registre no Google a URL de callback exibida pelo Supabase. Guarde o segredo do cliente apenas no painel do provedor no Supabase.
2. Em URL Configuration, autorize as URLs exatas de retorno, incluindo http://localhost:5173/login e http://localhost:4173/login apenas no projeto de desenvolvimento. Configure a URL HTTPS definitiva na instalação comercial.
3. Peça à titular que entre uma vez. Ela verá acesso negado até o vínculo. Confirme a identidade por outro canal e compare o UID com Authentication → Users. Não promova automaticamente o primeiro usuário.
4. No SQL Editor do projeto correto, execute a instrução abaixo substituindo o marcador pelo UUID conferido. A chave única impede duas titulares.

~~~sql
insert into private.owner(user_id)
select id from auth.users
where id = '<UID_VERIFICADO>'::uuid and email_confirmed_at is not null
returning user_id;
~~~

5. Confirme uma linha, saia e entre novamente. Verifique /admin com a titular e com uma conta sem vínculo. Teste a recuperação Google em outro dispositivo após remover o implantador.
6. Em caso de perda de acesso, a titular recupera a conta no Google. Para mudar de identidade, verificar o novo UID antes de transferir o vínculo em transação administrativa e revogar sessões antigas. As RPCs privadas devem sempre conferir o vínculo atual.
