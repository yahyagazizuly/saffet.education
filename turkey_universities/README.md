# Университеты Турции — данные

```
turkey_universities/
├── sitconnect_turkey/   данные с sitconnect.net (42 вуза, 5 городов, 5 203 программы)
└── official_sites/      данные с официальных сайтов 5 вузов (обновляются скриптом)
```

## 1. sitconnect_turkey

- `istanbul/`, `ankara/`, `izmir/`, `antalya/`, `trabzon/`: в каждой папке лежат `universities.json`, `programs.json`, `full.json` и `by_university/`.
- `universities_turkey.md`: сворачиваемый обзор (город → вуз → уровень → программы).

Как обновить (из папки `sitconnect_turkey`):

```bash
python3 scrape.py ./istanbul Istanbul    # и так же Ankara, Izmir, Antalya, Trabzon
python3 make_md.py                       # пересобрать universities_turkey.md
```

Перед повторным запуском удалите папку `raw/` внутри города. Иначе скрипт возьмёт уже скачанные ответы, а не свежие.

## 2. official_sites

Скрипты берут программы и цены прямо с сайтов вузов:

| Вуз | Скрипт | Откуда берутся данные |
|---|---|---|
| Üsküdar | `uskudar.py` | international.uskudar.edu.tr/en/tuition-fee |
| Fenerbahçe | `fenerbahce.py` | international.fbu.edu.tr → Tuition Fees |
| Medipol | `medipol.py` | mio.medipol.edu.tr → PDF с ценами (скрипт сам выбирает самый свежий год) |
| Kent | `kent.py` | international.kent.edu.tr/programs-tuition-fees |
| Kültür | `kultur.py` | aday.iku.edu.tr (программы, квоты, цены в TL) + цены для иностранцев с SIT Connect |

Запуск (из папки `official_sites`):

```bash
python3 run_all.py              # все 5 вузов
python3 run_all.py medipol      # только один вуз
```

Нужны Python 3 и `pdftotext` (для PDF Medipol). Если `pdftotext` нет, установите его командой `brew install poppler`.

Что получается после запуска:
- `data/<вуз>/programs.json`: актуальные программы.
- `data/<вуз>/changes.json`: что изменилось по сравнению с прошлым запуском (новые программы, удалённые, изменённые цены).
- `data/<вуз>/history/`: снимок данных на каждую дату.
- `data/<вуз>/sources/`: скачанные страницы и PDF, чтобы можно было проверить вручную.
- `data/all_universities.json`: все 5 вузов в одном файле.
- `CHANGES.md`: понятный отчёт об изменениях за последний запуск.

Формат одной программы:

```json
{
  "name": "Computer Engineering", "degree": "Bachelor", "language": "English",
  "faculty": "Faculty of Engineering and Natural Sciences", "duration": 4, "duration_unit": "years",
  "thesis": null,
  "fees": {"currency": "USD", "per_year": 10000, "per_year_advance_payment": null, "per_term": null,
           "whole_program": null, "whole_program_advance_payment": null, "notes": "..."},
  "audience": "international",
  "source_url": "...", "extra": {...}
}
```

`per_year` означает цену за год. `whole_program` означает цену за всю программу: так вузы обычно указывают цены магистратуры и PhD.

Особенности по вузам:
- **Kültür.** Основной сайт и страница международного офиса закрыты для скриптов (защита Cloudflare и «Access denied»). Поэтому в данных Kültür два вида записей:
  - `audience: "turkish_students_yks"`: официальные данные для турецких абитуриентов по системе YKS (квоты, проходные баллы, цены в TL, описание программ);
  - `audience: "international (source: SIT Connect)"`: цены для иностранцев с SIT Connect.
- **Medipol.** Указаны цены по прайсу, до скидок. Скидки (10% при оплате вперёд и другие) перечислены в поле `notes`.
- **Kent.** У части программ на сайте не указана цена (например, у Computer Engineering). В данных у них стоит `null`.
- **Если сайт вуза изменит вёрстку**, скрипт этого вуза выдаст ошибку или вернёт меньше программ. Остальные вузы при этом обновятся как обычно, а данные сломавшегося вуза останутся с прошлого запуска.
