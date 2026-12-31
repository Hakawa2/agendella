import { useRef, useState } from 'react'
import { ArrowRight, BookOpen, CalendarDays, CalendarCheck, Clock3, Images, Layers3, Share2, X } from 'lucide-react'

const steps = [
  { title: 'Cadastre seus procedimentos', icon: Layers3, section: 'settings', tab: 1,
    path: 'Configurar agenda › Serviços',
    body: 'Toque em Novo serviço ou no lápis para editar. Confira a duração e a pausa entre clientes. Preencha o preço avulso e, se oferecer um pacote, o valor total. Marque Serviço ativo e salve.' },
  { title: 'Abra a agenda', icon: CalendarDays, section: 'settings', tab: 0,
    path: 'Configurar agenda › Semana',
    body: 'Em Períodos publicados, escolha as datas que quer oferecer. Defina os horários na Semana padrão. Use Exceções por data para feriados e Bloqueios para pausas. Toque em Salvar agenda.' },
  { title: 'Confira as vagas', icon: Clock3, section: 'settings', tab: 2,
    path: 'Configurar agenda › Prévia',
    body: 'Selecione um procedimento e uma data publicada. Confira os horários livres. Se alguma vaga não aparecer, revise a duração do serviço, as pausas e a antecedência mínima.' },
  { title: 'Organize o dia', icon: CalendarCheck, section: 'agenda', tab: 0,
    path: 'Atendimentos',
    body: 'Revise as pendências antes de confirmar cada pedido. Para incluir uma cliente que falou com você por fora do site, escolha a data em Agenda do dia e toque em Novo atendimento.' },
  { title: 'Personalize o site', icon: Images, section: 'brand', tab: 0,
    path: 'Marca e fotos',
    body: 'Confira o nome, o WhatsApp e as cores da sua página. Adicione apenas fotos autorizadas. Use Ver site para conferir como a página aparece para as clientes.' },
  { title: 'Divulgue os horários', icon: Share2, section: 'stories', tab: 0,
    path: 'Stories',
    body: 'Escolha o serviço e o período e toque em Gerar prévia. Confira a arte antes de compartilhar. Inclua o link da agenda no Story para a cliente consultar as vagas atualizadas.' },
] as const

export function Tutorial({ open }: { open: (section: string, tab: number) => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState(0)
  const step = steps[index]!
  const last = index === steps.length - 1
  return <>
    <button className="guideLaunch" onClick={() => {
      setIndex(0)
      dialog.current?.showModal()
    }}><BookOpen size={17} /> Tutorial</button>
    <dialog ref={dialog} className="guide" aria-labelledby="guide-title">
      <div className="guideTop">
        <span>Guia do painel · {index + 1} de {steps.length}</span>
        <button aria-label="Fechar tutorial" onClick={() => dialog.current?.close()}><X size={19} /></button>
      </div>
      <progress value={index + 1} max={steps.length} aria-label="Progresso do tutorial" />
      <div aria-live="polite" aria-atomic="true">
        <step.icon className="guideIcon" size={32} />
        <h2 id="guide-title">{step.title}</h2>
        <p>{step.body}</p>
        <button className="guideGo" onClick={() => {
          dialog.current?.close()
          open(step.section, step.tab)
        }}>{step.path} <ArrowRight size={16} /></button>
      </div>
      <div className="guideBottom">
        <button disabled={!index} onClick={() => setIndex(index - 1)}>Voltar</button>
        <button onClick={() => last ? dialog.current?.close() : setIndex(index + 1)}>
          {last ? 'Concluir' : 'Próximo'} <ArrowRight size={16} />
        </button>
      </div>
    </dialog>
  </>
}
