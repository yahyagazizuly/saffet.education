# Saffet Education — всё, что сделано

Передаточный архив проекта: сайт, рекламные материалы, отчёт, QR-коды, видео и данные по вузам Турции.

## Где что лежит

| Папка | Что внутри |
|---|---|
| [`content/report/`](content/report) | **Отчёт**: `Отчёт.pdf` (RU) и `Rapor.pdf` (TR) |
| [`content/`](content) | Контент-план на месяц (`Контент-план на месяц.pdf`, `Aylık İçerik Planı.pdf`), идеи для постов (`ideas/`), исходники в `build/` |
| [`print/`](print) | Печать: `Анкета-для-печати.pdf`, `Постер-анкета-QR.pdf`, `Постер-сайт-QR.pdf` |
| [`print/qr-codes/`](print/qr-codes) | **QR-коды** в PNG: на сайт (`saffet-education.png`) и на анкету (`form-ru.png`); SVG-версии в `print/build/` |
| [`video/out/`](video/out) | Готовые промо-ролики: `saffet-promo-ru.mp4`, `saffet-promo-tr.mp4`, `saffet-promo-tr-v2.mp4` |
| [`video/`](video) | Исходники роликов (Remotion): `src/`, `public/`, скрипты съёмки страниц |
| [`screenshots/`](screenshots) | Скриншоты сайта (PNG и JPG) |
| [`website/`](website) | Сайт (Next.js). Свой README: [`website/README.md`](website/README.md) |
| [`website/google-sheets/`](website/google-sheets) | Код приёма заявок в Google Таблицу (`leads.gs`) и инструкция |
| [`turkey_universities/`](turkey_universities) | Парсеры и собранные данные по вузам и программам (Стамбул, Анкара, Измир, Анталья, Трабзон + официальные сайты 5 вузов) |

## Ключи и доступы — не включены

В репозитории **нет** секретных значений. Файл `website/.env.local` специально не загружен.
Новый владелец подключает свою Google Таблицу сам за ~5 минут:

1. Создать Google Таблицу → **Расширения → Apps Script** → вставить код из [`website/google-sheets/leads.gs`](website/google-sheets/leads.gs).
2. Запустить функцию `setup` — в журнале появится свой `SHEETS_TOKEN=…`.
3. Развернуть как веб-приложение (выполнять как «Я», доступ «Все») → получить URL, заканчивающийся на `/exec`.
4. Скопировать `website/.env.example` в `website/.env.local` и вписать `SHEETS_WEBHOOK_URL` и `SHEETS_TOKEN` (на Vercel — в Environment Variables).

Подробно: [`website/google-sheets/README.md`](website/google-sheets/README.md).

Также нужно передать/переоформить отдельно (здесь их нет): доступ к хостингу Vercel, к домену и к Google-аккаунту с таблицей заявок.

## Запуск

```bash
cd website && npm install && npm run dev     # сайт на http://localhost:3000
cd video && npm install && npm run dev        # редактор роликов (Remotion Studio)
```

Отдельная история коммитов сайта хранится в репозитории `tetttet/saffet.education`.
