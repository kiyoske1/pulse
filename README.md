# PULSE — городское приложение Тирасполя

Мобильное веб-приложение (PWA): открывается по ссылке, ставится на главный экран телефона.
React 19 + TypeScript + Vite + Tailwind CSS 4 + Framer Motion + Lucide + Leaflet.

## Что работает на реальных данных

| Раздел | Источник | Ключ/регистрация |
|---|---|---|
| Карта | OpenStreetMap, тайлы CARTO (тёмная тема) | не нужны |
| Места на карте (кафе, магазины, аптеки, банки…) | OpenStreetMap через Overpass API, кэш 24 ч | не нужны |
| Маршрутки и троллейбусы (схемы) | OpenStreetMap через Overpass API, кэш 7 дней | не нужны |
| Маршрут до места | OSRM (публичный демо-сервер) | не нужны |
| Погода | Open-Meteo, кэш 20 мин | не нужны |
| Такси города, Love Sushi | звонок, сайт, мессенджеры службы | не нужны |

Пока на демо-данных: афиша, мастера, доставка (кроме Love Sushi), баланс, платежи, уведомления.
Для них нужна своя база (этап 2, например Supabase + админка).

Ограничения: OSRM-демо и CARTO бесплатны для небольшой нагрузки. При росте аудитории
поднимите свой OSRM и возьмите тарифный провайдер тайлов. Положение маршруток в реальном
времени перевозчики не публикуют, поэтому показываются только схемы.

## Запуск

```bash
npm install
npm run dev            # http://localhost:5173
npm run build          # сборка в dist/
```

## Публикация на Vercel (бесплатно)

1. Зайдите на https://vercel.com, войдите через GitHub.
2. Add New → Project → выберите этот репозиторий → Deploy (настройки Vite подставятся сами).
3. Через минуту будет ссылка вида `pulse-xxx.vercel.app`. Откройте её на телефоне и
   выберите «На экран Домой», чтобы установить как приложение.

Каждый новый коммит в `main` публикуется автоматически.

## Структура

- `src/lib/live.ts` — загрузка реальных данных (Overpass, Open-Meteo, OSRM) и кэш
- `src/data/partners.ts` — реальные службы такси и доставки (только ссылки и телефоны)
- `src/data/demo.ts` — демо-данные разделов, которые ждут своей базы
- `src/components` — дизайн-система: GlassCard, ServiceTile, BottomNavigation, SearchBar, EventCard, BusinessCard, AnimatedButton, Modal, Toast…
- `src/screens` — Home, MapScreen, Taxi, Delivery, Events, Services, Profile, Notifications, Sheets

Данные карты © участники OpenStreetMap (ODbL), тайлы © CARTO.
