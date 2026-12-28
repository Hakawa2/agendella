# Concorrência e isolamento · 28/12/2026

Em PostgreSQL temporário com as 15 migrações, Auth e catálogo Storage simulados, duas conexões independentes chamaram book simultaneamente com IDs distintos em dez datas. Uma solicitou 90 minutos às 09h e a outra 30 minutos às 09h ou às 10h. A janela estava livre ao início de cada rodada.

| Disputa | Rodadas | Sucessos | SLOT_TAKEN |
| --- | ---: | ---: | ---: |
| Mesmo início | 5 | 5 | 5 |
| Sobreposição parcial | 5 | 5 | 5 |

A conferência encontrou dez pedidos e dez ocupações. Ver [revogação de mídia](us5.md) e [instalações](installations.md).

## Homologação pendente

1. Preparar projetos independentes A e B com contas e material de teste distintos. Conferir IDs e origens.
2. Repetir as dez rodadas com iPhone e Android. Anotar aparelhos, horários, resposta em cada tela e total de pedidos e ocupações. Exigir um sucesso, uma mensagem de conflito e possibilidade de escolher outro horário.
3. Como visitante, titular B e conta sem acesso de A, consultar diretamente dados privados, RPCs de gestão e originais de A. Exigir recusa sem dados. Repetir com A e B invertidos. Links privados de A devem falhar em B.
4. Derivados publicados são públicos. Após revogar exigir 404 em nova requisição ao endereço antigo. Conferir galeria e capa em nova aba.
5. Bloquear uso real diante de qualquer falha ou evidência ausente. Corrigir e repetir a matriz completa. Registrar versão e resultado sem dados pessoais, links privados ou credenciais.
