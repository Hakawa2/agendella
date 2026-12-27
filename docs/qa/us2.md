# US2 — solicitação pública em 27/12/2026

![Prévia com dados sintéticos](./us2.webp)

## Evidências

- Build Vite e lint aprovados. Chromium local, perfil novo por visita, sem limitação de rede ou CPU, API simulada e banner de dois dias. Em 360 × 820, LCP de 152, 120 e 168 ms, CLS aproximado de 0,002. Maior duração de evento de interação em cada visita de 48, 72 e 72 ms. Em 1360 × 820, LCP de 180 ms e CLS de 0,023. Canvas criado após passar o ponteiro pela foto.
- Selecionar um serviço e horário, preencher nome e telefone, disparar dois envios seguidos. Uma requisição por tentativa. Simular conflito 409, selecionar outro horário e conferir o nome preservado. Repetir o envio duplo e fechar o recibo sem abrir o WhatsApp. Duas requisições no total, sem novo envio ao fechar.
- No Supabase de desenvolvimento, transação sintética revertida. Conferidos preço oculto, repetição da mesma intenção com recibo único, evento único, bloqueio de sobreposição parcial e restrição da RPC. A função agenda respondeu 409 SLOT_TAKEN para serviço inexistente.
- O arquivo de Three.js gera alerta de tamanho no build (539,85 kB, 133,11 kB gzip). Carregamento condicionado à interação com ponteiro fino em tela larga e movimento permitido.

## Antes da publicação

Trocar o retrato ilustrativo por material autorizado. Cadastrar serviços, marca, contato, domínio e horários. Validar a instalação HTTPS no celular real, inclusive compartilhamento e indexação. Medir no percentil 75 em campo com metas de LCP até 2,5 s, INP até 200 ms e CLS até 0,1. Event Timing local não mede o INP de campo.
