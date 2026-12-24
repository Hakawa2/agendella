# Decisões técnicas da P0

[Plano](plan.md) · 24 de dezembro de 2026 · Critérios de escolha: autonomia, custo do piloto e tempo para repetir uma instalação.

| Decisão | Motivo e alternativa considerada | Como validar |
|---|---|---|
| Uma aplicação Vite por instalação, mesmo artefato versionado, configuração pública externa | Um projeto Supabase e um site estático sob controle de cada titular evitam bifurcações de código e um painel central. Exigem aplicar atualizações instalação por instalação. | Publicar A e B com a mesma versão e alterar apenas a marca B. |
| Supabase Auth com Google para a titular do piloto | O [SMTP padrão](https://supabase.com/docs/guides/auth/auth-smtp) tem restrições de destinatários e envio. [OAuth Google](https://supabase.com/docs/guides/auth/social-sign-in/auth-google) delega recuperação à conta da titular. Requer conta Google recuperável, projeto OAuth dela e URLs de retorno cadastradas. Se a cliente não usar Google, planejar SMTP próprio antes de contratar essa variante. | Confirmar pré-requisito na entrada. Provisionar o UID após verificar a identidade. Uma segunda conta autenticada não recebe nenhuma permissão. |
| Regra de agenda em funções transacionais do PostgreSQL | Uma consulta seguida de inserção no navegador deixa uma janela de corrida. [Intervalos e exclusão](https://www.postgresql.org/docs/current/rangetypes.html#RANGETYPES-CONSTRAINT) protegem todas as ocupações. Serializar escritas por agenda é aceitável para uma profissional. | Disputar horários parcialmente sobrepostos, inclusive com remarcação. |
| Vencimento calculado na leitura e efetivado na escrita | A hora atual varia e não cabe no predicado imutável de um [índice parcial](https://www.postgresql.org/docs/current/sql-createindex.html). A correção independe de cron e de painel aberto. | Reservar logo após o vencimento sem tarefa agendada. |
| Uma Edge Function para operações públicas sensíveis | Centraliza validação, transformação de credenciais e respostas mínimas. Usar RPC direta para consultas públicas limitadas e operações da titular com identidade verificada. Evitar uma API de servidor adicional. | Tentar chamada sem sessão, com token inválido e com usuário sem vínculo. |
| [Storage privado](https://supabase.com/docs/guides/storage/buckets/fundamentals) e entrega mediada de derivados | Uma URL pública permanente dificulta revogação. Checar a publicação em cada leitura de foto de paciente. A revogação na origem não recolhe cópias já baixadas. | Repetir a consulta da URL anterior após despublicar. |
| [Clique para conversar](https://faq.whatsapp.com/5913398998672934/) e Canvas no dispositivo | Evitam disparo pago e renderização em servidor. Há dependência de ação humana e limites de memória no celular. | Fechar o WhatsApp sem enviar. Gerar as páginas do Story em sequência e baixar se o compartilhamento falhar. |

## Decisões de borda para validação no piloto

- O prazo da troca termina no primeiro entre vencimento configurado, início original e início proposto. Sem expiração antecipada, valem os dois inícios. O limite para pedir a troca é avaliado no envio. O pedido nunca é aprovado por decurso de tempo.
- Na P0, a troca pública mantém o procedimento e oferece apenas intervalos livres sem sobreposição com o original. A profissional pode ajustar diretamente o horário em uma operação atômica.
- A antecedência de agendamento vale para a oferta pública e a arte. A profissional pode registrar um encaixe futuro mais próximo respeitando expediente e conflitos.
- Sem CAPTCHA ou cotas específicas no piloto. A validação restrita impede repetições do mesmo pedido, mas pedidos falsos diferentes ainda podem ocupar vagas. A titular pode recusá-los. Rever se houver abuso observado.
