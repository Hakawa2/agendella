# Configuração da capa · T068 e T069

Acrescente a propriedade opcional `hero` ao objeto de `installation.json`, mantendo as chaves de conexão existentes. Os identificadores e caminhos abaixo são exemplos. Substitua pelos IDs da lista pública de serviços desta instalação e pelos caminhos de mídia autorizada. Não publique o exemplo como configuração real.

```json
{
  "hero": {
    "highlights": [
      { "id": "id-drenagem", "icon": "waves" },
      { "id": "id-modeladora", "icon": "ribbon" },
      { "id": "id-limpeza", "icon": "drop" },
      { "id": "id-microagulhamento", "icon": "sphere" },
      { "id": "id-peim", "icon": "branch" }
    ],
    "desktop": {
      "poster": "/media/capa.webp",
      "video": "/media/capa.mp4",
      "focus": [62, 44]
    },
    "mobile": {
      "poster": "/media/capa-vertical.webp",
      "video": "/media/capa-vertical.mp4",
      "focus": [50, 38]
    }
  }
}
```

## Catálogo

`heroHighlights(site)` resolve até cinco IDs distintos na ordem configurada. Serviços ausentes ou inativos são ignorados. Nome, duração e preço vêm do objeto público atual. Símbolos desconhecidos usam `neutral`. Omitir `highlights` seleciona os primeiros cinco do catálogo com símbolo neutro. Use `[]` para desativar os destaques. Com retorno vazio, omita o conjunto de balões. Continue usando `site.services` na lista completa e na agenda.

## Mídia

Distribua os arquivos públicos junto com a instalação. Use caminhos locais iniciados por barra, sem espaços, com nome e extensão simples. Omita o vídeo enquanto não houver autorização. Exporte o clipe sem trilha sonora. O reprodutor também inicia mudo. O foco é um par de percentuais horizontais e verticais de 0 a 100. Até 740 px cada propriedade móvel ausente herda a correspondente de desktop. O foco padrão é o centro.

`HeroMedia` recebe `hero`, `portrait`, `paused` e `onPlayingChange`. O controle de pausa da capa atua sobre o vídeo e a cena 3D. O pôster aparece antes da reprodução. Na falha do pôster, usa-se o retrato aprovado da instalação e, na ausência dele, a imagem editorial gerada para a capa (`/capa.webp`). A modelo é ilustrativa e não representa a profissional nem um resultado de atendimento. Se a imagem também falhar, resta o fundo da marca. O vídeo é decorativo e fica desativado com preferência por movimento reduzido.

A capa está integrada em `Landing.tsx`. A partir de 72 em, os destaques aparecem em arco. Abaixo desse limite, há dois itens por página ou um em larguras inferiores a 24 em. Ver [direção visual](referencias-lp.md#fase-12--capa-da-rhay-silva).


### Movimento

Em `hero`, use por exemplo `"cuts": [4, 8, 12]` para iniciar as trocas nesses tempos em segundos. O reinício do clipe também sinaliza uma troca. Ajuste os tempos à edição do vídeo e deixe pelo menos 2,4 segundos entre cortes. Com pôster, o intervalo de repouso é de seis segundos. O foco ou a aproximação interrompe o movimento e não acumula trocas atrasadas.

Em telas a partir de 72 em com ponteiro preciso, a cena é importada quando a capa entra na tela. Redução de movimento, economia de dados ou até dois processadores lógicos priorizam a capa estática. A perda de WebGL mantém os botões HTML com símbolos vetoriais. Os ícones flutuam dentro dos balões da capa. A rolagem preserva os links do catálogo sem projetar cópias sobre as seções seguintes.
