// Vercel Function: GET /api/events
// Collects upcoming events in Pridnestrovie from two public sources and returns one JSON list.
//  1. «Новости Приднестровья» (novostipmr.com) — the official agency's daily «Анонс мероприятий».
//     The site allows reuse with an active link to the source; every event carries that link.
//  2. biletpmr.com — the ticket office's public event pages (allowed by its robots.txt).
//     Every event links to its page so tickets are bought there.
// The response is cached on Vercel's CDN for an hour, so the sources get a handful of requests a day.

type Ev = {
  id: string
  title: string
  category: string
  starts_at: string // ISO, local time Europe/Chisinau
  place: string
  address?: string
  price?: string
  image?: string
  link: string
  source: 'novostipmr' | 'biletpmr'
}

const UA = 'Mozilla/5.0 (compatible; PULSE-city-app/1.0; +https://github.com/kiyoske1/pulse)'
const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря']
const MONTHS_LAT = ['yanvarya', 'fevralya', 'marta', 'aprelya', 'maya', 'iyunya', 'iyulya', 'avgusta', 'sentyabrya', 'oktyabrya', 'noyabrya', 'dekabrya']

const pad = (n: number) => String(n).padStart(2, '0')

async function get(url: string, ms = 8000): Promise<string | null> {
  try {
    const res = await fetch(url, { headers: { 'user-agent': UA, accept: 'text/html' }, signal: AbortSignal.timeout(ms) })
    return res.ok ? await res.text() : null
  } catch {
    return null
  }
}

const decode = (s: string) =>
  s
    .replace(/&nbsp;/g, ' ')
    .replace(/&laquo;/g, '«')
    .replace(/&raquo;/g, '»')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, '&')

/** HTML → lines of visible text, one per block element. */
function lines(html: string): string[] {
  return decode(
    html
      .replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|li|h\d|tr|section|article)>/gi, '\n')
      .replace(/<[^>]+>/g, ' '),
  )
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
}

export function categorize(title: string): string {
  const t = title.toLowerCase()
  if (/концерт|вокал|оркестр|джаз|рок|фестиваль песни|музык/.test(t)) return 'Концерт'
  if (/спектакл|театр|премьер|постановк/.test(t)) return 'Театр'
  if (/кино|фильм|мульт|сеанс/.test(t)) return 'Кино'
  if (/выставк|экспозици|музей/.test(t)) return 'Выставка'
  if (/турнир|первенств|чемпионат|соревнован|забег|матч|кубок|спартакиад/.test(t)) return 'Спорт'
  if (/мастер-класс|тренинг|лекци|семинар|урок/.test(t)) return 'Мастер-класс'
  if (/ярмарк|праздник|новогод|ёлк|елк|фестивал/.test(t)) return 'Праздник'
  if (/дет|школьник|малыш/.test(t)) return 'Детям'
  return 'Событие'
}

const iso = (y: number, m: number, d: number, hh = 12, mm = 0) => `${y}-${pad(m + 1)}-${pad(d)}T${pad(hh)}:${pad(mm)}:00+02:00`

// ---------- novostipmr.com ----------

/** Parses one «Анонс мероприятий на N месяца» article into events on that date. */
export function parseAnons(html: string, y: number, m: number, d: number, url: string): Ev[] {
  const ls = lines(html)
  const start = ls.findIndex((l) => /^Анонс мероприятий на/i.test(l))
  const body = start >= 0 ? ls.slice(start + 1) : ls
  const out: Ev[] = []
  const timeRe = /^(?:с\s*)?(\d{1,2})[:.](\d{2})(?:\s*(?:до|-|–)\s*\d{1,2}[:.]\d{2})?\s+(.{6,})$/i
  const placeRe = /^(г\.|п\.|с\.|пгт|ст\.|город|село|посёлок|поселок)/i
  for (let i = 0; i < body.length; i++) {
    const m1 = body[i].match(timeRe)
    if (!m1) {
      if (/^(Поделиться|Теги|Читайте также|Похожие|Новости Приднестровья ©|©)/i.test(body[i]) && out.length) break
      continue
    }
    let place = ''
    for (let j = i + 1; j <= i + 3 && j < body.length; j++) {
      if (placeRe.test(body[j])) {
        place = body[j]
        break
      }
      if (timeRe.test(body[j])) break
    }
    const title = m1[3].replace(/[.;]$/, '')
    out.push({
      id: `np-${y}${pad(m + 1)}${pad(d)}-${out.length}`,
      title,
      category: categorize(title),
      starts_at: iso(y, m, d, Number(m1[1]), Number(m1[2])),
      place: place || 'Приднестровье',
      link: url,
      source: 'novostipmr',
    })
  }
  return out
}

async function fromNovosti(today: Date): Promise<Ev[]> {
  const jobs: Promise<Ev[]>[] = []
  for (let k = 0; k < 4; k++) {
    const day = new Date(today.getTime() + k * 86400000)
    const y = day.getUTCFullYear(), m = day.getUTCMonth(), d = day.getUTCDate()
    const slug = `anons-meropriyatiy-na-${d}-${MONTHS_LAT[m]}`
    // The announcement is usually published the day before (sometimes two days before).
    const pubs = [1, 2].map((b) => new Date(day.getTime() - b * 86400000))
    jobs.push(
      (async () => {
        for (const p of pubs) {
          const url = `https://novostipmr.com/ru/news/${String(p.getUTCFullYear()).slice(2)}-${pad(p.getUTCMonth() + 1)}-${pad(p.getUTCDate())}/${slug}`
          const html = await get(url)
          if (html) return parseAnons(html, y, m, d, url)
        }
        return []
      })(),
    )
  }
  return (await Promise.all(jobs)).flat()
}

// ---------- biletpmr.com ----------

const EVENT_HREF = /href="((?:https:\/\/biletpmr\.com)?\/(concert|concerts|spectacle|leisures|kids|children|sport|cinema|free|trainings|tourism)\/(\d+))"/gi

export function parseBiletList(html: string): string[] {
  const urls = new Set<string>()
  for (const m of html.matchAll(EVENT_HREF)) {
    if (m[2].toLowerCase() === 'cinema') continue // films repeat daily; keep the list to events
    urls.add(m[1].startsWith('http') ? m[1] : `https://biletpmr.com${m[1]}`)
  }
  return [...urls]
}

export function parseBiletEvent(html: string, url: string, now: Date): Ev | null {
  const raw = decode(html.match(/<title>([^<]+)<\/title>/i)?.[1] ?? '')
    .replace(/\s*[—-]\s*купить билеты.*$/i, '')
    .trim()
  // Many listings are in CAPS: show them in sentence case
  const title = raw === raw.toUpperCase() ? raw.charAt(0) + raw.slice(1).toLowerCase() : raw
  if (!title) return null
  const text = lines(html).join('\n')
  const dm = text.match(new RegExp(`(\\d{1,2})\\s+(${MONTHS.join('|')})(?:\\s+(\\d{4}))?(?:\\s*(?:г\\.)?\\s*(?:в|,)\\s*(\\d{1,2})[:.](\\d{2}))?`, 'i'))
  if (!dm) return null
  const m = MONTHS.indexOf(dm[2].toLowerCase())
  let y = dm[3] ? Number(dm[3]) : now.getUTCFullYear()
  if (!dm[3] && m < now.getUTCMonth() - 1) y += 1
  const image = html.match(/<meta[^>]+property="og:image"[^>]+content="([^"]+)"/i)?.[1] ?? html.match(/<meta[^>]+content="([^"]+)"[^>]+property="og:image"/i)?.[1]
  const address = text.match(/(Тирасполь|Бендеры|Рыбница|Дубоссары|Григориополь|Слободзея|Днестровск|Каменка)[^\n]{0,60}?(ул\.|пр\.|проспект|пер\.|площадь)[^\n]{2,50}/i)?.[0]
  const city = address?.match(/^[А-Яа-яё]+/)?.[0] ?? text.match(/\n(Тирасполь|Бендеры|Рыбница|Дубоссары|Григориополь|Слободзея|Днестровск)\n/)?.[1]
  const priceNum = text.match(/(\d+(?:[.,]\d{2})?)\s*руб/i)?.[1]
  const id = url.match(/\/(\d+)$/)?.[1] ?? title
  return {
    id: `bp-${id}`,
    title,
    category: categorize(title + ' ' + url),
    starts_at: iso(y, m, Number(dm[1]), dm[4] ? Number(dm[4]) : 12, dm[5] ? Number(dm[5]) : 0),
    place: city ?? 'Приднестровье',
    address: address?.trim(),
    price: /free\//.test(url) ? 'Бесплатно' : priceNum ? `от ${priceNum.replace('.', ',').replace(/,00$/, '')} руб.` : undefined,
    image: image ? new URL(image, 'https://biletpmr.com').toString() : undefined,
    link: url,
    source: 'biletpmr',
  }
}

async function fromBilet(now: Date): Promise<Ev[]> {
  const pages = await Promise.all(['https://biletpmr.com/', 'https://biletpmr.com/leisures', 'https://biletpmr.com/spectacle'].map((u) => get(u)))
  const urls = [...new Set(pages.flatMap((h) => (h ? parseBiletList(h) : [])))].slice(0, 40)
  const evs = await Promise.all(urls.map(async (u) => {
    const h = await get(u, 6000)
    return h ? parseBiletEvent(h, u, now) : null
  }))
  return evs.filter((e): e is Ev => !!e)
}

// ---------- handler ----------

export async function GET() {
  const now = new Date(Date.now() + 2 * 3600 * 1000) // Chisinau (UTC+2; summer +3 is close enough for dates)
  const [a, b] = await Promise.all([fromNovosti(now).catch(() => []), fromBilet(now).catch(() => [])])
  const cutoff = Date.now() - 3 * 3600 * 1000
  const horizon = Date.now() + 60 * 86400000
  const seen = new Set<string>()
  const events = [...b, ...a]
    .filter((e) => {
      const t = Date.parse(e.starts_at)
      const key = e.title.toLowerCase().slice(0, 40) + e.starts_at.slice(0, 10)
      if (t < cutoff || t > horizon || seen.has(key)) return false
      seen.add(key)
      return true
    })
    .sort((x, y) => x.starts_at.localeCompare(y.starts_at))

  return new Response(JSON.stringify({ updated: new Date().toISOString(), count: events.length, events }), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
