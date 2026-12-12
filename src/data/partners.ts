// Real city services, from their own sites and public directories (checked 12.12.2026).
// PULSE only links out: calls, sites and apps open in the service's own channels. No data is sent anywhere.

export type Link = { kind: 'call' | 'site' | 'whatsapp' | 'viber' | 'app'; label: string; href: string; note?: string }

export type TaxiService = { id: string; name: string; phone: string; links: Link[]; featured?: boolean; note?: string }

const call = (display: string, digits: string, note?: string): Link => ({ kind: 'call', label: display, href: `tel:${digits}`, note })

export const taxiServices: TaxiService[] = [
  {
    id: 't1517',
    name: 'Такси 15-17',
    phone: '15-17',
    featured: true,
    note: 'Есть заказ на сайте, в приложении и в мессенджерах',
    links: [
      call('15-17', '1517'),
      call('14440', '14440', 'для Moldcell и Orange'),
      { kind: 'site', label: 'Заказ на сайте', href: 'https://1517.md/' },
      { kind: 'whatsapp', label: 'WhatsApp', href: 'https://wa.me/37377732520' },
      { kind: 'viber', label: 'Viber', href: 'viber://chat?number=%2B37377732520' },
    ],
  },
  { id: 't1516', name: 'Такси 15-16', phone: '15-16', links: [call('15-16', '1516')] },
  { id: 't1585', name: 'Такси 15-85', phone: '+373 533 555 20', links: [call('+373 533 555 20', '+37353355520')] },
  { id: 't50707', name: 'Такси 50707', phone: '+373 533 507 07', links: [call('+373 533 507 07', '+37353350707')] },
  { id: 't77707', name: 'Такси 77707', phone: '+373 533 777 07', links: [call('+373 533 777 07', '+37353377707')] },
  { id: 't99993', name: 'Такси 99993', phone: '+373 533 999 93', links: [call('+373 533 999 93', '+37353399993')] },
  { id: 't88888', name: 'Такси 88888', phone: '+373 533 888 88', links: [call('+373 533 888 88', '+37353388888')] },
  { id: 't60000', name: 'Такси 60000', phone: '+373 533 600 00', links: [call('+373 533 600 00', '+37353360000')] },
]

export const loveSushi = {
  id: 'lovesushi',
  name: 'Love Sushi & Pizza',
  tags: 'Роллы · Пицца · Wok',
  address: 'Тирасполь, ул. Синева, 3А',
  site: 'https://lovesushi-pmr.md/',
  categories: ['Новинки', 'Пиццы', 'Ассорти', 'Холодные роллы', 'Тёплые роллы', 'Ланчи', 'Wok', 'Онигири', 'Бургеры и фри', 'Салаты', 'Суши-бургер', 'Десерты', 'Напитки'],
  links: [
    call('+373 777 72 244', '+37377772244'),
    call('+373 777 24 824', '+37377724824'),
    { kind: 'site', label: 'Меню на сайте', href: 'https://lovesushi-pmr.md/' },
    { kind: 'app', label: 'Приложение для Android', href: 'https://play.google.com/store/apps/details?id=com.lovesushipizza' },
  ] as Link[],
}
