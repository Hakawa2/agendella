import { colors } from '@/lib/theme'
import { localTime } from '@/lib/format'
import { dateLabel, type Site, type Day, type Service } from '@/public/api'
type Line = { date: string; hours: string }
function lines(days: Day[], zone: string) {
  const rows: Line[] = []
  for (const { day, starts } of days) {
    for (let i = 0; i < starts.length; i += 5) {
      rows.push({
        date: dateLabel(day, {
          weekday: 'short',
          day: '2-digit',
          month: '2-digit',
        }),
        hours: starts
          .slice(i, i + 5)
          .map((t) => localTime(new Date(t), zone).time)
          .join('    '),
      })
    }
  }
  return rows
}
export async function render(
  site: Site,
  service: Service,
  days: Day[],
  generated: string,
) {
  const rows = lines(days, site.timezone)
  const total = Math.max(1, Math.ceil(rows.length / 9))
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1920
  const c = canvas.getContext('2d')
  if (!c) throw Error('CANVAS')
  const theme = colors(site.tokens)
  const display = theme.font === 'modern' ? 'Montserrat' : '"Playfair Display"'
  await Promise.allSettled([
    document.fonts.load('400 68px ' + display),
    document.fonts.load('400 38px Montserrat'),
    document.fonts.load('700 32px Montserrat'),
  ])
  const results: File[] = []
  const range = [days[0]!, days[days.length - 1]!].map((d) =>
    dateLabel(d.day, { day: '2-digit', month: 'long' }),
  )
  function center(
    text: string,
    y: number,
    size: number,
    font = 'Montserrat',
    color = theme.ink,
  ) {
    c!.font = size + 'px ' + font
    c!.textAlign = 'center'
    c!.fillStyle = color
    c!.fillText(text, 540, y, 870)
  }
  function wrap(text: string, y: number, size: number) {
    c!.font = size + 'px ' + display
    const chars = Array.from(text)
    let line = ''
    for (let i = 0; i < chars.length; i++) {
      if (c!.measureText(line + chars[i]).width > 840) {
        const space = line.lastIndexOf(' ')
        const cut = space > line.length / 2 ? space : line.length
        center(line.slice(0, cut), y, size, display)
        center(
          line.slice(cut).trimStart() + chars.slice(i).join(''),
          y + size + 8,
          size,
          display,
        )
        return
      }
      line += chars[i]
    }
    center(line, y, size, display)
  }
  for (let page = 0; page < total; page++) {
    c.fillStyle = theme.paper
    c.fillRect(0, 0, 1080, 1920)
    c.strokeStyle = theme.accent
    c.lineWidth = 2
    c.strokeRect(42, 80, 996, 1760)
    c.beginPath()
    c.arc(540, 153, 9, 0, 2 * Math.PI)
    c.fillStyle = theme.accent
    c.fill()
    wrap(site.name, 232, 52)
    center(
      'A G E N D A    •    ' + (page + 1) + ' / ' + total,
      360,
      30,
      'Montserrat',
      theme.accent,
    )
    wrap(service.name, 465, 68)
    center(days.length === 1 ? range[0]! : range.join(' a '), 655, 44, display)
    if (!rows.length)
      center('Sem horários livres neste período', 1070, 53, display)
    rows.slice(page * 9, page * 9 + 9).forEach((line, i) => {
      const y = 770 + i * 86
      c.textAlign = 'left'
      c.font = 'bold 32px Montserrat'
      c.fillStyle = theme.accent
      c.fillText(line.date, 100, y, 236)
      c.font = '38px Montserrat'
      c.fillStyle = theme.ink
      c.fillText(line.hours, 362, y, 610)
      c.globalAlpha = 0.24
      c.fillRect(100, y + 25, 880, 2)
      c.globalAlpha = 1
    })
    c.fillStyle = theme.ink
    c.fillRect(95, 1530, 890, 126)
    center('Consulte a agenda pelo link', 1608, 46, display, theme.paper)
    center('Atualizado em ' + generated, 1740, 31)
    results.push(
      await new Promise<File>((resolve, reject) =>
        canvas.toBlob(
          (blob) =>
            blob
              ? resolve(
                  new File(
                    [blob],
                    'agenda-' + days[0]!.day + '-' + (page + 1) + '.png',
                    { type: 'image/png' },
                  ),
                )
              : reject(Error('PNG')),
          'image/png',
        ),
      ),
    )
  }
  canvas.width = 0
  return results
}
