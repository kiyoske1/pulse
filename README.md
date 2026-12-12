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
| Афиша ПМР | «Новости Приднестровья» (ежедневные анонсы, перепечатка разрешена со ссылкой) и biletpmr.com (страницы событий, ссылка на покупку билета); собирает функция `api/events.ts` на Vercel, кэш 1 ч | не нужны |
| Такси города, Love Sushi | звонок, сайт, мессенджеры службы | не нужны |

## Своя база (Supabase): аккаунты, афиша, заявки, избранное

С подключённым Supabase работают по-настоящему:
- **вход по email** (ссылка в письме), профиль;
- **афиша из базы**: события с фото публикует администратор в разделе «Админка»;
- **заявки мастерам**: пользователь отправляет адрес, время и телефон, администратор видит заявки и меняет статус, пользователь видит статус в профиле;
- **избранное** синхронизируется между устройствами.

Без Supabase приложение работает в демо-режиме, как прототип.

Пока демо всегда: список мастеров, доставка (кроме Love Sushi), баланс, платежи, уведомления.

### Подключение (10 минут, бесплатно)

1. https://supabase.com → New project (регион Frankfurt ближе всего).
2. SQL Editor → New query → вставьте содержимое `supabase/schema.sql` → Run.
3. Authentication → URL Configuration: в **Site URL** укажите адрес приложения на Vercel
   (например `https://pulse-xxx.vercel.app`), его же добавьте в **Redirect URLs**.
4. Project Settings → API: скопируйте **Project URL** и **anon public key**.
5. Vercel → проект → Settings → Environment Variables: добавьте
   `VITE_SUPABASE_URL` и `VITE_SUPABASE_ANON_KEY` → Deployments → Redeploy.
   Для локального запуска положите их в `.env` (см. `.env.example`).
6. Войдите в приложение своей почтой, затем в SQL Editor назначьте себя администратором:
   ```sql
   update public.profiles set is_admin = true
   where id = (select id from auth.users where email = 'ваша@почта');
   ```
   В профиле появится кнопка «Админка».

Ключ anon публичный, его можно хранить в браузере: доступ ограничен правилами RLS из `schema.sql`
(чужие заявки и избранное не видны, события публикует только администратор).
Бесплатный SMTP Supabase отправляет несколько писем в час; для реальной аудитории подключите свой
SMTP в Authentication → SMTP Settings.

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
