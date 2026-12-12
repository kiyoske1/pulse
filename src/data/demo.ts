// Demo data only. Venue and people names are fictional; street names follow Tiraspol's real map.

export type Hue = 'violet' | 'lime' | 'sky' | 'amber' | 'rose' | 'teal'

export const hues: Record<Hue, { from: string; to: string; glow: string; text: string }> = {
  violet: { from: '#8957FF', to: '#3a1d8f', glow: 'rgba(137,87,255,.45)', text: '#c7b0ff' },
  lime: { from: '#B7FF72', to: '#3f7a12', glow: 'rgba(183,255,114,.35)', text: '#B7FF72' },
  sky: { from: '#6fb6ff', to: '#1b3b8a', glow: 'rgba(111,182,255,.35)', text: '#a9d3ff' },
  amber: { from: '#ffb86b', to: '#8a3d12', glow: 'rgba(255,184,107,.35)', text: '#ffd3a0' },
  rose: { from: '#ff7aa8', to: '#7a1846', glow: 'rgba(255,122,168,.35)', text: '#ffb3cd' },
  teal: { from: '#5ef0d0', to: '#0f5f60', glow: 'rgba(94,240,208,.3)', text: '#9ff6e2' },
}

export const user = {
  name: 'Алина Морозова',
  first: 'Алина',
  initials: 'АМ',
  phone: '+373 777 12 345',
  balance: 1284.5,
  bonus: 340,
  level: 'PULSE Plus',
}

export const weather = {
  temp: 3,
  feels: -1,
  text: 'Облачно, без осадков',
  wind: 4,
  humidity: 78,
  hours: [
    { t: '21:00', v: 3 },
    { t: '22:00', v: 2 },
    { t: '23:00', v: 1 },
    { t: '00:00', v: 0 },
    { t: '01:00', v: -1 },
  ],
}

export type PlaceCat = 'food' | 'shop' | 'service' | 'culture'

export type Place = {
  id: string
  name: string
  cat: PlaceCat
  kind: string
  x: number
  y: number
  rating: number
  address: string
  hours: string
  hue: Hue
}

export const placeCats: { id: PlaceCat | 'all'; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'food', label: 'Еда' },
  { id: 'shop', label: 'Магазины' },
  { id: 'service', label: 'Услуги' },
  { id: 'culture', label: 'Досуг' },
]

// x/y are coordinates on the stylised 400×600 city map
export const places: Place[] = [
  { id: 'p1', name: 'Кофейня «Берег»', cat: 'food', kind: 'Кофейня', x: 150, y: 330, rating: 4.9, address: 'ул. 25 Октября, 94', hours: 'до 23:00', hue: 'amber' },
  { id: 'p2', name: 'Бистро «Левый берег»', cat: 'food', kind: 'Ресторан', x: 232, y: 262, rating: 4.7, address: 'ул. Карла Либкнехта, 160', hours: 'до 00:00', hue: 'rose' },
  { id: 'p3', name: 'Пекарня «Колос»', cat: 'food', kind: 'Пекарня', x: 296, y: 372, rating: 4.8, address: 'ул. Шевченко, 81', hours: 'до 21:00', hue: 'amber' },
  { id: 'p4', name: 'Маркет «Свежесть»', cat: 'shop', kind: 'Супермаркет', x: 270, y: 182, rating: 4.6, address: 'ул. Ленина, 41', hours: 'круглосуточно', hue: 'lime' },
  { id: 'p5', name: 'ТЦ «Галерея»', cat: 'shop', kind: 'Торговый центр', x: 198, y: 402, rating: 4.5, address: 'ул. Свердлова, 70', hours: 'до 22:00', hue: 'sky' },
  { id: 'p6', name: 'Цветы «Пион»', cat: 'shop', kind: 'Цветочный', x: 330, y: 260, rating: 4.9, address: 'ул. Краснодонская, 32', hours: 'до 20:00', hue: 'rose' },
  { id: 'p7', name: 'Автосервис «Мотор»', cat: 'service', kind: 'Автосервис', x: 340, y: 470, rating: 4.4, address: 'ул. Мира, 19', hours: 'до 19:00', hue: 'sky' },
  { id: 'p8', name: 'Барбершоп «Лезвие»', cat: 'service', kind: 'Барбершоп', x: 252, y: 330, rating: 4.8, address: 'ул. Правды, 12', hours: 'до 21:00', hue: 'violet' },
  { id: 'p9', name: 'Химчистка «Блеск»', cat: 'service', kind: 'Химчистка', x: 300, y: 140, rating: 4.6, address: 'ул. Юности, 7', hours: 'до 20:00', hue: 'teal' },
  { id: 'p10', name: 'Драмтеатр', cat: 'culture', kind: 'Театр', x: 178, y: 300, rating: 4.9, address: 'ул. 25 Октября, 95', hours: 'спектакль в 18:30', hue: 'violet' },
  { id: 'p11', name: 'Набережная Днестра', cat: 'culture', kind: 'Прогулки', x: 108, y: 410, rating: 4.9, address: 'Набережная', hours: 'открыто', hue: 'teal' },
  { id: 'p12', name: 'Кинотеатр «Взлёт»', cat: 'culture', kind: 'Кино', x: 224, y: 200, rating: 4.6, address: 'ул. Манойлова, 28', hours: 'сеанс в 21:40', hue: 'sky' },
]

export const quickAddresses = [
  { title: 'Дом', sub: 'ул. Юности, 18/2' },
  { title: 'Работа', sub: 'ул. 25 Октября, 101' },
  { title: 'Ж/д вокзал', sub: 'ул. Ленина, 1' },
  { title: 'Площадь Суворова', sub: 'ул. 25 Октября' },
  { title: 'Стадион', sub: 'ул. Сакриера, 1' },
]

export const carClasses = [
  { id: 'eco', name: 'Эконом', eta: 3, base: 20, perKm: 4, seats: 4, note: 'Самый доступный' },
  { id: 'comfort', name: 'Комфорт', eta: 5, base: 28, perKm: 5.5, seats: 4, note: 'Новые авто, климат' },
  { id: 'business', name: 'Бизнес', eta: 8, base: 45, perKm: 8, seats: 4, note: 'Премиум-класс' },
  { id: 'van', name: 'Минивэн', eta: 11, base: 40, perKm: 7, seats: 7, note: 'До 7 пассажиров' },
] as const

export const driver = {
  name: 'Виктор',
  car: 'Skoda Octavia · графит',
  plate: 'Т 482 КМ',
  rating: 4.93,
  trips: 2140,
}

export type Venue = {
  id: string
  name: string
  cat: string
  tags: string
  rating: number
  time: string
  fee: number
  hue: Hue
  promo?: string
  menu: { id: string; name: string; desc: string; price: number }[]
}

export const deliveryCats = ['Все', 'Рестораны', 'Продукты', 'Кофе', 'Пекарни', 'Аптеки']

export const venues: Venue[] = [
  {
    id: 'v1', name: 'Бистро «Левый берег»', cat: 'Рестораны', tags: 'Европейская · Гриль', rating: 4.8, time: '30–40', fee: 15, hue: 'rose', promo: '−20% на первый заказ',
    menu: [
      { id: 'v1a', name: 'Плацинда с брынзой', desc: 'Тонкое тесто, брынза, зелень', price: 38 },
      { id: 'v1b', name: 'Мамалыга с шкварками', desc: 'Сметана, брынза, шкварки', price: 55 },
      { id: 'v1c', name: 'Стейк из свинины', desc: 'Овощи гриль, соус демиглас', price: 119 },
      { id: 'v1d', name: 'Салат с печёным перцем', desc: 'Перец, томаты, брынза', price: 49 },
    ],
  },
  {
    id: 'v2', name: 'Маркет «Свежесть»', cat: 'Продукты', tags: 'Продукты · Фермерское', rating: 4.7, time: '20–30', fee: 0, hue: 'lime', promo: 'Бесплатная доставка',
    menu: [
      { id: 'v2a', name: 'Молоко фермерское 1 л', desc: 'Жирность 3,2%', price: 16 },
      { id: 'v2b', name: 'Хлеб «Бородинский»', desc: '400 г, свежая выпечка', price: 9 },
      { id: 'v2c', name: 'Яблоки «Голден», 1 кг', desc: 'Местный урожай', price: 14 },
      { id: 'v2d', name: 'Сыр брынза, 300 г', desc: 'Овечья, рассольная', price: 42 },
    ],
  },
  {
    id: 'v3', name: 'Кофейня «Берег»', cat: 'Кофе', tags: 'Кофе · Десерты', rating: 4.9, time: '15–25', fee: 10, hue: 'amber',
    menu: [
      { id: 'v3a', name: 'Флэт уайт', desc: '300 мл, зерно Эфиопия', price: 32 },
      { id: 'v3b', name: 'Раф лавандовый', desc: '350 мл', price: 38 },
      { id: 'v3c', name: 'Чизкейк Сан-Себастьян', desc: 'Кусочек 140 г', price: 45 },
    ],
  },
  {
    id: 'v4', name: 'Пекарня «Колос»', cat: 'Пекарни', tags: 'Выпечка · Завтраки', rating: 4.8, time: '20–30', fee: 10, hue: 'violet', promo: '2 круассана по цене 1',
    menu: [
      { id: 'v4a', name: 'Круассан классический', desc: 'Сливочное масло 82%', price: 18 },
      { id: 'v4b', name: 'Синнабон', desc: 'Корица, сливочный крем', price: 24 },
      { id: 'v4c', name: 'Хлеб на закваске', desc: '600 г', price: 22 },
    ],
  },
  {
    id: 'v5', name: 'Аптека «Здоровье+»', cat: 'Аптеки', tags: 'Аптека · 24/7', rating: 4.6, time: '25–35', fee: 12, hue: 'teal',
    menu: [
      { id: 'v5a', name: 'Витамин D3, 60 капс.', desc: '2000 МЕ', price: 89 },
      { id: 'v5b', name: 'Спрей для горла', desc: '30 мл', price: 64 },
    ],
  },
  {
    id: 'v6', name: 'Суши «Нори»', cat: 'Рестораны', tags: 'Японская · Роллы', rating: 4.5, time: '40–50', fee: 15, hue: 'sky',
    menu: [
      { id: 'v6a', name: 'Филадельфия', desc: '8 шт, лосось, сливочный сыр', price: 98 },
      { id: 'v6b', name: 'Том ям', desc: 'Креветки, кокосовое молоко', price: 79 },
    ],
  },
]

export type CityEvent = {
  id: string
  title: string
  cat: string
  date: string
  day: string
  time: string
  place: string
  price: string
  hue: Hue
  when: 'today' | 'weekend' | 'week'
  going?: number
  about: string
  image?: string
  link?: string
  address?: string
  source?: 'novostipmr' | 'biletpmr' | 'pulse'
  startsAt?: string
}

export const events: CityEvent[] = [
  { id: 'e1', title: 'Джазовый вечер на набережной', cat: 'Концерт', date: '12 дек', day: 'Сб', time: '19:00', place: 'Набережная Днестра', price: 'от 60 руб.', hue: 'violet', when: 'today', going: 214, about: 'Живой джаз в зимнем шатре у реки: квартет, глинтвейн и огни набережной.' },
  { id: 'e2', title: 'Новогодняя ярмарка', cat: 'Ярмарка', date: '13 дек', day: 'Вс', time: '11:00', place: 'Площадь Суворова', price: 'Вход свободный', hue: 'lime', when: 'weekend', going: 1320, about: 'Ремесленники, горячая выпечка, каток и праздничная ель в центре города.' },
  { id: 'e3', title: '«Ревизор» — премьера сезона', cat: 'Театр', date: '14 дек', day: 'Пн', time: '18:30', place: 'Драмтеатр', price: 'от 80 руб.', hue: 'rose', when: 'week', going: 386, about: 'Классика Гоголя в новой постановке. Продолжительность 2 ч 40 мин.' },
  { id: 'e4', title: 'Кинопоказ под открытым небом', cat: 'Кино', date: '12 дек', day: 'Сб', time: '21:40', place: 'Кинотеатр «Взлёт»', price: '45 руб.', hue: 'sky', when: 'today', going: 97, about: 'Пледы, горячий шоколад и культовое кино на большом экране.' },
  { id: 'e5', title: 'Забег «Зимний Днестр»', cat: 'Спорт', date: '13 дек', day: 'Вс', time: '09:00', place: 'Стадион', price: 'Регистрация 50 руб.', hue: 'teal', when: 'weekend', going: 540, about: 'Дистанции 5 и 10 км вдоль реки. Медаль каждому финишёру.' },
  { id: 'e6', title: 'Выставка «Свет города»', cat: 'Выставка', date: '16 дек', day: 'Ср', time: '10:00', place: 'Художественная галерея', price: '30 руб.', hue: 'amber', when: 'week', going: 158, about: 'Фотографии ночного Тирасполя за 50 лет — от архива до дронов.' },
]

export type Pro = {
  id: string
  name: string
  initials: string
  cat: string
  title: string
  rating: number
  reviews: number
  price: string
  years: number
  hue: Hue
  online: boolean
}

export const serviceCats = [
  { id: 'electric', label: 'Электрик' },
  { id: 'plumber', label: 'Сантехник' },
  { id: 'repair', label: 'Ремонт' },
  { id: 'cleaning', label: 'Уборка' },
  { id: 'appliance', label: 'Техника' },
  { id: 'locks', label: 'Замки' },
] as const

export const pros: Pro[] = [
  { id: 's1', name: 'Андрей Ковальчук', initials: 'АК', cat: 'electric', title: 'Электромонтаж, щитки, розетки', rating: 4.97, reviews: 312, price: 'от 80 руб.', years: 12, hue: 'amber', online: true },
  { id: 's2', name: 'Сергей Бондарь', initials: 'СБ', cat: 'plumber', title: 'Сантехника, бойлеры, протечки', rating: 4.92, reviews: 228, price: 'от 90 руб.', years: 9, hue: 'sky', online: true },
  { id: 's3', name: 'Мастерская «Уют»', initials: 'УТ', cat: 'repair', title: 'Ремонт квартир под ключ', rating: 4.88, reviews: 141, price: 'от 250 руб./м²', years: 7, hue: 'violet', online: false },
  { id: 's4', name: 'Ольга Чебан', initials: 'ОЧ', cat: 'cleaning', title: 'Генеральная и регулярная уборка', rating: 4.95, reviews: 403, price: 'от 300 руб.', years: 6, hue: 'lime', online: true },
  { id: 's5', name: 'Дмитрий Руссу', initials: 'ДР', cat: 'appliance', title: 'Ремонт стиральных машин и холодильников', rating: 4.86, reviews: 175, price: 'от 120 руб.', years: 11, hue: 'teal', online: false },
  { id: 's6', name: 'Игорь Лунгу', initials: 'ИЛ', cat: 'locks', title: 'Вскрытие и замена замков', rating: 4.9, reviews: 96, price: 'от 100 руб.', years: 8, hue: 'rose', online: true },
  { id: 's7', name: 'Виталий Гуцу', initials: 'ВГ', cat: 'electric', title: 'Освещение, умный дом', rating: 4.85, reviews: 88, price: 'от 70 руб.', years: 5, hue: 'violet', online: true },
  { id: 's8', name: 'Клининг «Чисто»', initials: 'ЧС', cat: 'cleaning', title: 'Уборка после ремонта, мойка окон', rating: 4.8, reviews: 264, price: 'от 450 руб.', years: 4, hue: 'sky', online: true },
]

export const offers = [
  { id: 'o1', title: 'Такси −30%', sub: 'На 3 поездки до конца недели', hue: 'violet' as Hue, target: 'taxi' as const },
  { id: 'o2', title: 'Кэшбэк 10%', sub: 'В кофейнях партнёров PULSE', hue: 'lime' as Hue, target: 'delivery' as const },
  { id: 'o3', title: 'Уборка за 1 руб.', sub: 'Первый заказ клининга', hue: 'teal' as Hue, target: 'services' as const },
]

export type Notice = {
  id: string
  kind: 'taxi' | 'delivery' | 'event' | 'pay' | 'promo'
  title: string
  text: string
  time: string
  group: 'Сегодня' | 'Вчера'
  unread: boolean
}

export const notices: Notice[] = [
  { id: 'n1', kind: 'delivery', title: 'Заказ доставлен', text: 'Кофейня «Берег» · 2 позиции. Приятного аппетита!', time: '19:42', group: 'Сегодня', unread: true },
  { id: 'n2', kind: 'event', title: 'Джаз через 2 часа', text: 'Набережная Днестра, начало в 19:00. Билет в профиле.', time: '17:00', group: 'Сегодня', unread: true },
  { id: 'n3', kind: 'promo', title: 'Для вас −30% на такси', text: 'Промокод уже применён к трём ближайшим поездкам.', time: '12:15', group: 'Сегодня', unread: true },
  { id: 'n4', kind: 'pay', title: 'Оплата коммунальных услуг', text: 'Списано 412,60 руб. Квитанция сохранена.', time: '20:08', group: 'Вчера', unread: false },
  { id: 'n5', kind: 'taxi', title: 'Поездка завершена', text: 'ул. Юности → ул. 25 Октября · 38 руб. Оцените водителя.', time: '08:51', group: 'Вчера', unread: false },
]

export const orders = [
  { id: 'h1', kind: 'taxi' as const, title: 'Такси · Комфорт', sub: 'ул. Юности → Площадь Суворова', sum: 38, date: 'Сегодня, 08:51' },
  { id: 'h2', kind: 'delivery' as const, title: 'Кофейня «Берег»', sub: 'Флэт уайт, чизкейк', sum: 87, date: 'Сегодня, 19:12' },
  { id: 'h3', kind: 'service' as const, title: 'Ольга Чебан', sub: 'Генеральная уборка, 2 комнаты', sum: 420, date: '8 декабря' },
  { id: 'h4', kind: 'event' as const, title: 'Джазовый вечер', sub: '2 билета', sum: 120, date: '5 декабря' },
]

export const bills = [
  { id: 'b1', name: 'Коммунальные услуги', sub: 'Лицевой счёт 40-118-2207', due: 412.6, icon: 'home' as const },
  { id: 'b2', name: 'Мобильная связь', sub: '+373 777 12 345', due: 50, icon: 'phone' as const },
  { id: 'b3', name: 'Домашний интернет', sub: 'Тариф 200 Мбит/с', due: 120, icon: 'wifi' as const },
  { id: 'b4', name: 'Штрафы и пошлины', sub: 'Нет задолженности', due: 0, icon: 'shield' as const },
]
