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
