# Verificação móvel

Em 28/12/2026, Chromium headless em viewport 360 × 800, HTTPS local, API simulada, sem limitação de CPU ou rede. Três contextos novos na instalação A produziram LCP de 188, 116 e 96 ms e CLS de 0,0021 em cada carga. A mediana de 116 ms e 0,0021 ficou abaixo das metas locais de 2,5 s e 0,1. A largura da página e dos Stories permaneceu em 360 px. Repetir após a atualização visual. Não inferir INP de campo dessas medições.

Antes de liberar, validar em Safari iOS e Chrome Android, com teclado aberto, foco visível, leitor de tela, movimento reduzido, contraste, mensagens de erro e rede indisponível. Registrar aparelho, versão e resultado para cada roteiro.

- [ ] US1. Configurar serviço, pausa e dia de exceção.
- [ ] US2. Reservar, disputar um horário e desistir do WhatsApp.
- [ ] US3. Confirmar, remarcar e cancelar.
- [ ] US4. Baixar e compartilhar todas as páginas.
- [ ] US5. Enviar par, comparar pelo teclado e revogar.
- [ ] US6. Recuperar acesso em outro aparelho.
- [ ] US7. Solicitar e desistir de troca, verificar validade e recarga.

## Comparativo final · 28/12/2026

Builds a333cba e b611970 com o mesmo catálogo de três serviços e três dias disponíveis. Chromium headless em HTTPS local, respostas simuladas e sem limitação de CPU ou rede. Três contextos novos por tela e versão. LCP e CLS até a primeira interação.

| Versão e tela | LCP em ms | Mediana em ms | Mediana CLS |
| --- | --- | ---: | ---: |
| Anterior 360 × 800 | 184, 116, 128 | 128 | 0,0021 |
| Atual 360 × 800 | 200, 116, 124 | 124 | 0 |
| Anterior 1400 × 900 | 180, 168, 148 | 168 | 0,1333 |
| Atual 1400 × 900 | 160, 152, 156 | 156 | 0,00055 |

Antecipamos as fontes e reservamos espaço para dados assíncronos. O JS de Home em gzip passou de 5,83 para 6,15 kB. O CSS passou de 2,52 para 3,77 kB. O módulo opcional de Three.js passou de 133,11 para 133,15 kB em gzip e mantém o alerta de tamanho do Vite.

Em cada ensaio móvel selecionamos um serviço, abrimos o formulário, simulamos conflito no envio, escolhemos outro horário e verificamos nome preservado, comprovante e link opcional de WhatsApp. Sem envio de mensagens. Entre o clique e o segundo quadro solicitado, as 15 amostras por versão variaram de 23 a 39 ms antes e de 18 a 48 ms depois. A amostra pequena não demonstra ganho de latência. Isso não mede INP de campo. Medir no p75 real LCP ≤ 2,5 s, CLS ≤ 0,1 e INP ≤ 200 ms.

Com movimento reduzido em ambas as telas, zero animações e zero requisições de jewel após passar o ponteiro pelo retrato. Enter no convite abriu #agenda. Permanecem as verificações físicas acima.

- [Celular antes à esquerda e depois à direita](celular.webp)
- [Desktop antes acima e depois abaixo](desktop.webp)
- [Vídeo até o formulário](lp.mp4), montado com capturas do navegador em cadência de revisão.

## Fase 12 · T078 e T079 · 28/12/2026

[360 px](capa-360.jpg) · [390 px](capa-390.jpg) · [768 px](capa-768.jpg) · [1024 px](capa-1024.jpg) · [1440 px](capa-1440.jpg) · [Duas trocas no desktop](trocas.mp4)

Capturas de produção local com catálogo sintético e ícones configurados. O clipe silencioso mostra a área dos destaques em 141 capturas sequenciais a 8 quadros por segundo para revisão. A cadência do clipe não mede o desempenho do site.

### Verificações no Chromium

- Desktop com ponteiro fino e WebGL por software. A sequência passou de 1–2–3–4–5 para 2–3–4–5–1 e depois 3–4–5–1–2. Em 1.054 amostras de quadros, o menor espaço vertical entre caixas visíveis foi de 21,3 px. Nenhuma ficou abaixo de 12 px.
- Pausa, retomada, estabilização por foco, rolagem de ida e volta e desaparecimento do reflexo ao retornar à capa. Um WebM sintético confirmou pausa conjunta, troca por corte configurado e suspensão do vídeo fora da tela.
- Preferência por movimento reduzido, ausência de contexto, perda provocada de WebGL e vídeo indisponível. A alternativa HTML permaneceu utilizável. Testamos ampliação com fonte raiz a 200% e reenquadramento equivalente a 200% em 720 × 450 CSS com DPR 2. O diálogo e a capa couberam na largura e o acesso à agenda funcionou.
- Teclado, Escape com retorno de foco, gesto horizontal em tela emulada, último grupo com um item, nome longo e acesso por /agendar e #servicos. Catálogos com 0, 1, 5 e 6 serviços, preço oculto, troca depois de escolher horário e retirada de serviço com detalhe aberto e com seleção ativa.
- Pedido preenchido com dados fictícios e resposta simulada até “Solicitação recebida”. O teste validou o ID enviado. Nenhum pedido chegou a uma instalação real.
- Passaram `npm run lint`, `npm run typecheck` e `npm run build`. O Vite sinaliza o módulo assíncrono de 555 kB (138 kB gzip).

### Comparação local com a capa T066

Mediana de três contextos novos por tamanho e versão, builds servidos pelo Vite na mesma máquina, sem limitação de rede, com as mesmas respostas sintéticas e sem vídeo. Base de comparação em `30a4046`, com a capa T066 anterior à integração da Fase 12. O perfil de desempenho usa a configuração padrão em ambas as versões. O volume soma encodedBodySize dos recursos até dois segundos depois da primeira exibição do catálogo. A cadência mede callbacks do navegador a partir de 500 ms, não renderizações da GPU. A cena limita o desenho a 40 Hz.

| Tela e versão | LCP (ms) | CLS | Recursos (KiB) | Quadros do navegador/s | Cargas de jewel |
| --- | ---: | ---: | ---: | ---: | ---: |
| 390 × 844 · T066 | 124 | 0 | 223,5 | 60 | 0 |
| 390 × 844 · atual | 124 | 0,031 | 298,8 | 60 | 0 |
| 1440 × 900 · T066 | 208 | 0,001 | 283,5 | 60 | 0 |
| 1440 × 900 · atual | 184 | 0,001 | 432,1 | 60 | 1 |

A versão atual transfere mais dados e apresentou maior deslocamento no celular. Reavaliar o tamanho do pôster para telas menores e o espaço reservado para os destaques com o catálogo final. As medições locais não representam p75 de campo. Permanecem pendentes testes em aparelhos físicos, com a mídia definitiva e com a infraestrutura do piloto.
