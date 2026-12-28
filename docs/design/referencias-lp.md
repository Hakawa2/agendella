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

## Fase 12 · Capa da Rhay Silva

[T067 · US2](../../specs/001-agenda-p0/tasks.md) · [FR-006](../../specs/001-agenda-p0/spec.md)

A mão que acompanha o contorno do rosto liga a imagem à frase de abertura. O fio dourado prolonga esse gesto até os tratamentos. A imagem apresenta o cuidado, os balões permitem explorar serviços e o botão principal leva direto à agenda.

### Conteúdo e materiais

| Elemento | Direção para a instalação da Rhay |
| --- | --- |
| Marca | Assinatura “Rhay Silva”, lótus de traço fino e legenda “Estética Humanizada”. Usar o arquivo aprovado pela profissional. Enquanto faltar, exibir o nome em texto. |
| Local | Sousas • Campinas, SP |
| Título | “Sua autoestima” na primeira linha e “em boas mãos.” na segunda, quando couber. Cormorant Garamond, com ênfase em itálico na segunda linha. |
| Apoio | Estética facial e corporal com o toque de Rhay Silva. |
| Ação | “Agendar meu horário” em Manrope sobre fundo espresso, disponível desde o primeiro quadro e ligada a `#agenda`. |
| Serviços | Até cinco cápsulas de vidro fosco, cada uma com símbolo dourado e nome em HTML. Manter os nomes completos e reservar duas linhas ou mais quando necessário. |

Usar os [tokens de marca](../../src/lib/theme.ts). Na paleta de referência, marfim `--paper` (#FAF7F0) e espresso `--ink` (#38271E) têm contraste de 13,29:1. Bronze `--bronze` (#945938) sobre marfim tem 5,24:1. Reservar ouro champagne (#C6A46C) para o fio, a borda e os símbolos decorativos. Sobre vídeo, tornar o centro do vidro mais opaco até o texto atingir 4,5:1 no quadro mais desfavorável. Usar marfim sólido se necessário.

**Uso das imagens.** A mulher de olhos fechados nas propostas é uma modelo conceitual. Para a campanha, usar material autorizado com luz lateral quente, pele natural e gesto de massagem. Identificar Rhay apenas em retrato real aprovado por ela. Reservar o antes e depois a registros reais autorizados. Na ausência de vídeo, conservar o enquadramento com um pôster. Sem mídia aprovada, usar fundo marfim e assinatura.

### Desktop · referência de 1440 × 900 px

Reservar a faixa superior para assinatura à esquerda, navegação central e “Agendar” à direita. Abaixo dela, distribuir a largura útil da capa, descontadas as margens, em três áreas de referência.

| Faixa horizontal | Conteúdo e limites |
| --- | --- |
| 0–40% | Local, título, apoio e botão em coluna. Fundo claro contínuo. Manter a região inferior dos controles de reprodução livre. |
| 40–72% | Enquadrar rosto, mão e ombro. A luz acompanha a linha da mandíbula. O fio pode cruzar o ombro. Preservar olhos, nariz, boca e gesto da mão. |
| 72–100% | Distribuir os cinco balões em arco irregular, com alturas e profundidades diferentes. Alternar entre duas composições a cada mudança de cena. |

Os percentuais orientam o enquadramento inicial. Para cada clipe, reservar a união das áreas ocupadas pelo rosto e pela mão do início ao fim, incluindo a transição entre modelos. Expandir essa área, o bloco de texto, o cabeçalho, o CTA e os controles em 16 px. Manter ao menos 12 px entre as caixas dos balões, considerando escala máxima, ícone, rótulo e foco.

Verificar todo o trajeto das trocas, inclusive a aproximação pelo ponteiro. Se faltar espaço, reduzir primeiro a amplitude, depois suspender a troca e, se preciso, deslocar os serviços para uma faixa abaixo da foto. O alvo para ao receber foco ou aproximação. A ordem de teclado segue o catálogo. Pausar congela vídeo, fio e balões juntos.

### Celular e tablet

Em 390 × 844 px, seguir esta ordem de leitura.

1. Assinatura à esquerda e menu à direita, com margens laterais de 20 px.
2. Retrato vertical com rosto e mão livres. Reservar a base da foto para o fio e a transição suave para marfim.
3. Dois serviços por vez em faixa horizontal na base do retrato, com controles e indicação de página abaixo. Ao faltar largura para os nomes completos, mostrar um por vez. Não avançar automaticamente.
4. Local, título, apoio e botão centralizados. O botão ocupa a largura disponível entre as margens.

Em 360 px, usar margens de 16 px. Reservar alvos de toque de pelo menos 44 × 44 px. Em telas baixas, encurtar a foto até o limite do enquadramento. Se o CTA ficar fora da primeira tela, antecipar o bloco de texto e botão para antes da imagem. Permitir rolagem natural com texto ampliado. Em 768 e 1024 px, usar a faixa de serviços sempre que o arco invadir uma área protegida.

### Conferência antes da animação

- Em 360, 390, 768, 1024 e 1440 px, verificar título completo, foco visível e acesso à agenda com o vídeo parado e sem WebGL.
- Conferir os cinco nomes da bio, especialmente “Massagem modeladora” e “Microagulhamento”, com zoom de 200%. Nenhum rótulo pode cobrir outro controle.
- Com movimento reduzido, manter a composição estática e permitir seleção por teclado e toque. Preservar a ordem da página após a capa — comparação real disponível, serviços, galeria e agenda.
- Registrar as verificações da interface em T078 e T079. As capturas e medições da fase anterior documentam apenas a versão com anel.

## Histórico · propostas da fase 11

**Órbita de luz, escolhida em T066.** A tipografia editorial e o retrato sobre um halo de luz mantêm o botão de agendamento separado da foto, mesmo quando o enquadramento muda. No desktop o convite fica à esquerda. No celular ele aparece antes da foto. Ver a primeira dobra no [celular](../qa/celular.webp) e no [desktop](../qa/desktop.webp).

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
