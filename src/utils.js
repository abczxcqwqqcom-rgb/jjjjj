export const engines = {
  google: ['Google', 'https://www.google.com/search?q='],
  baidu: ['百度', 'https://www.baidu.com/s?wd='],
  bing: ['必应', 'https://www.bing.com/search?q='],
  duck: ['DuckDuckGo', 'https://duckduckgo.com/?q='],
}

// Accept explicit HTTP(S) addresses or a host with an optional port and path.
export function webAddress(input) {
  const text = input.trim()
  if (!text || /[\s\\]/.test(text)) return null
  const explicit = /^https?:\/\//i.test(text)
  if (!explicit && /^[.\d]+$/.test(text) && text.split('.').length !== 4) return null
  if (
    !explicit &&
    !/^(?:localhost|\[[a-f\d:]+\]|[\p{L}\p{N}.-]+\.(?:[\p{L}][\p{L}\d-]+|\d+))(?::\d+)?(?:[/?#]|$)/iu.test(
      text,
    )
  )
    return null
  try {
    const url = new URL(explicit ? text : 'https://' + text)
    return url.username || url.password ? null : url.href
  } catch {
    return null
  }
}

export function destination(input, engine) {
  const text = input.trim()
  return text && (webAddress(text) || engines[engine][1] + encodeURIComponent(text))
}

const calendar = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', { month: 'long', day: 'numeric' })
export function lunarDate(date) {
  if (calendar.resolvedOptions().calendar !== 'chinese') return ''
  const parts = calendar.formatToParts(date)
  const month = parts.find((p) => p.type === 'month')?.value
  const day = Number(parts.find((p) => p.type === 'day')?.value)
  if (!month || !day) return ''
  const tens = { 10: '初十', 20: '二十', 30: '三十' }
  const suffix = tens[day] || '初十廿'[Math.floor(day / 10)] + '〇一二三四五六七八九'[day % 10]
  return month + suffix
}
