# Direção visual da Agendella

## Referências consultadas em 28/12/2026

Os trechos abaixo orientaram a proposta. A adaptação móvel é uma recomendação de design. Não medimos os gestos nem o desempenho dos sites de terceiros.

| Página e trecho | Decisão para o celular | Risco a evitar |
| --- | --- | --- |
| [Aesop](https://www.aesop.com/us/) · categorias e seleção editorial | Usar hierarquia tipográfica para separar a promessa da lista de cuidados | Menu com vários níveis |
| [Rhode](https://www.rhodeskin.com/) · faixa de acesso antecipado | Reservar uma linha para a situação real do mês | Urgência artificial e carrossel |
| [Tatcha](https://www.tatcha.com/) · Ritual Finder e abertura do sérum | Dar contexto ao procedimento com uma descrição curta antes do toque | Questionário obrigatório |
| [Glossier](https://www.glossier.com/) · controles de navegação e destaque | Manter o controle do antes e depois acessível pelo toque e teclado | Gesto sem indicação |
| [La Mer](https://www.lamer.com/) · destaques e categorias | Iluminar um retrato principal e usar uma lista leve de procedimentos | Fotos concorrentes na primeira dobra |
| [Apple AirPods Pro](https://www.apple.com/airpods-pro/) · aproximação do produto | Usar profundidade e reflexo para destacar a foto | Vídeo pesado e rolagem controlada por script |

## Duas propostas

**Órbita de luz, escolhida.** A tipografia editorial e o retrato sobre um halo de luz mantêm o botão de agendamento separado da foto, mesmo quando o enquadramento muda. No desktop o convite fica à esquerda. No celular ele aparece antes da foto. Ver a primeira dobra no [celular](../qa/celular.webp) e no [desktop](../qa/desktop.webp).

**Estúdio noturno.** Foto de tela cheia, fundo grafite, título sobre o retrato e botões de vidro. A passagem por capítulos facilitaria explorar um portfólio extenso, mas exigiria reenquadrar cada retrato para evitar sobreposição e retestar contraste a cada troca.

O botão principal leva à agenda. Quem explora os serviços vê duração e preço e pode tocar no procedimento para preencher o seletor. O painel escuro separa a escolha do mês e dia. Ao tocar no horário, a paciente abre o pedido. Depois do envio bem-sucedido pode avisar pelo WhatsApp.

| Gatilho | Técnica e propósito | Movimento reduzido |
| --- | --- | --- |
| Primeira dobra | CSS, reflexo e alinhamento do halo em 1,4 s. Reflexo após 140 ms e linha de apoio em 650 ms. O título e a foto ficam visíveis. | Moldura estática |
| Rolagem | CSS ligado ao gesto, selo e órbita durante a passagem da foto e procedimentos nos primeiros 90% da entrada | Lista estática |
| Ponteiro fino no retrato | Three.js sob demanda, uma atualização por quadro solicitado, só enquanto visível | Sem importar o módulo |
| Toque e foco | CSS em 180 ms, destacar ação e indicar destino | Contraste imediato |
| Seleção e abertura | CSS em 260 ms, evidenciar dia, horários e formulário | Abertura imediata |

O WebP responsivo prioriza LCP. Reservar espaço e antecipar fontes reduz CLS. Limitar JS na interação ajuda a preservar INP. Ver [medições locais](../qa/mobile.md). As cores e fontes vêm da marca. Durações e curvas ficam em motion.css.
