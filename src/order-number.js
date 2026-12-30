// Allocate outside Render's ephemeral filesystem. No lead fields leave the order server here.
export async function nextOrderNumber(env, transport) {
  const project = env.ORDER_COUNTER_PROJECT
  const key = env.ORDER_COUNTER_PUBLISHABLE_KEY
  const secret = env.ORDER_COUNTER_SECRET
  if (!project && !key && !secret) return null
  try {
    if (!/^[a-z0-9]{20}$/.test(project) || !key || !secret) throw Error()
    const response = await transport(
      'https://' + project + '.supabase.co/rest/v1/rpc/kbw_order_number',
      {
        method: 'POST',
        headers: { apikey: key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_key: secret, p_reserve: true }),
        redirect: 'error',
        signal: AbortSignal.timeout(3500),
      },
    )
    const number = response.ok && (await response.json())
    if (Number.isSafeInteger(number) && number > 0) return String(number)
  } catch {
    // Never log a transport error containing request details or retry an ambiguous increment.
  }
  console.warn('Order counter unavailable. Continuing Telegram delivery without a number.')
  return null
}
