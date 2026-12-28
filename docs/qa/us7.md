# Gestão por link

Em 28/12, o ensaio isolado em PostgreSQL temporário repetiu us3.sql e controlou o relógio de private.begin_write apenas dentro da transação de QA. O relógio da instalação permanece inalterado.

- A 12 horas do início, o pedido entrou. Um minuto após o limite, retornou DEADLINE_PASSED.
- A segunda proposta com versão atual retornou STALE_VERSION. A expiração antes da decisão gerou um evento expire, impediu a aprovação e liberou apenas a proposta.
- Reemissão invalidou o link anterior. Desistência e recusa preservaram o original. Aprovação mudou o horário lido pelo mesmo link. Cancelamento liberou ambos. Repetir o cancelamento retornou o mesmo recibo.
- A tela remove o fragmento antes da importação da rota e exige reabertura do link após recarga. A emissão é explícita para evitar invalidar links apenas ao consultar o painel.

Repetir com a sessão real da titular e uma paciente de homologação antes da abertura.
