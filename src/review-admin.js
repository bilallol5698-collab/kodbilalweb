;(() => {
  const token = location.hash.slice(1)
  history.replaceState(null, '', location.pathname)
  const buttons = document.querySelectorAll('button')
  const info = document.querySelector('[role=status]')
  const preview = document.querySelector('article')
  function disable() {
    for (const button of buttons) button.disabled = true
  }
  window.addEventListener('hashchange', () => {
    disable()
    if (location.hash) location.reload()
  })
  if (!/^[a-f0-9]{64}$/.test(token)) {
    info.textContent = 'Откройте личную ссылку из сообщения бота.'
    return
  }
  let published = false
  async function act(action) {
    if (action === 'delete' && !confirm('Удалить отзыв без возможности восстановления?')) return
    disable()
    info.textContent = action === 'inspect' ? 'Открываем отзыв…' : 'Сохраняем…'
    try {
      const response = await fetch('/api/review-decision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        redirect: 'error',
        body: JSON.stringify({ token, action }),
        signal: AbortSignal.timeout(18000),
      })
      if (response.status === 404) {
        info.textContent = 'Отзыв удалён или ссылка недействительна.'
        preview.hidden = true
        return
      }
      if (!response.ok) throw Error()
      const result = await response.json()
      if (action === 'inspect') {
        const { author, rating, body } = result.review
        published = result.review.published
        preview.textContent = author + ' · ' + rating + '/5\n\n' + body
        preview.hidden = false
      } else if (result.ok !== true) throw Error()
      else if (action === 'delete') {
        info.textContent = 'Отзыв удалён.'
        preview.hidden = true
        return
      } else published = true
      info.textContent = published ? 'Отзыв опубликован.' : 'Ожидает проверки. На сайте пока не виден.'
    } catch {
      info.textContent = 'Ответ не получен. Заново откройте ссылку из сообщения бота.'
      return
    }
    for (const button of buttons) button.disabled = published && button.value === 'publish'
  }
  for (const button of buttons) button.onclick = () => act(button.value)
  act('inspect')
})()
