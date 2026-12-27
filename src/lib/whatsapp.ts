export function whatsapp(contact?: string | null, text = '') {
  let digits = contact?.replace(/\D/g, '') || ''
  if (digits.length === 11) digits = '55' + digits
  return /^55[1-9]\d9\d{8}$/.test(digits)
    ? 'https://wa.me/' + digits + '?text=' + encodeURIComponent(text)
    : null
}
