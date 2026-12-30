// Set these three values together once the studio confirms its schedule.
// timeZone must be an IANA identifier. hours is the public, local-time schedule.
const studio = { city: 'Москва', timeZone: 'Europe/Moscow', hours: '10:00–22:00' }
export function studioHours({ city, timeZone, hours } = studio) {
  if (!city || !timeZone || !hours) return ''
  new Intl.DateTimeFormat('ru-RU', { timeZone })
  const escape = (value) =>
    value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
  return `<div class="studio-hours"><div>${escape(city)} <time data-zone="${escape(timeZone)}" hidden></time></div><p>Часы работы · ${escape(hours)}</p></div>`
}
