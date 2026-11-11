#!/usr/bin/env python3
# Generates report-<lang>.html from the texts below. Run render.sh afterwards.
from html import escape as e
from pathlib import Path

T = {}

T["ru"] = dict(
    title="Отчёт о работе", kicker="Отчёт для Saffet bey",
    h1a="Что мы сделали", h1b="и что дальше",
    lead="Опыт Saffet bey с реальными студентами теперь становится компанией. Основа уже готова: сайт, материалы и план съёмок.",
    stats=[("42", "вуза в каталоге"), ("5 225", "программ с ценами"), ("8", "языков на сайте"), ("50", "идей для съёмки")],
    done_title="Что уже готово", done=[
        ("Сайт", "Каталог вузов и программ. Поиск по городу, языку и цене."),
        ("Заявки", "Форма на сайте и кнопка WhatsApp. Заявки записываются в таблицу."),
        ("Печать", "Два постера с QR-кодом и анкета для студентов."),
        ("Контент-план", "План на месяц: 12 видео и 4 карусели."),
        ("Идеи для съёмки", "50 идей на русском, турецком и казахском."),
        ("Бриф для команды", "Правила съёмки и 10 видео, которые снимаем первыми."),
    ],
    next_eyebrow="Следующие шаги", next_title="План на ближайший месяц",
    plan=[
        ("Казахстан", "Начинаем с одной страны: первые студенты будут оттуда."),
        ("Настоящие студенты", "Снимаем тех, кто уже поступил через Saffet bey, с их согласия."),
        ("Первые заявки", "Люди видят видео, пишут в WhatsApp, консультант подбирает программу."),
    ],
    dec_title="Нужны ваши решения", decisions=[
        "Готовы ли вы лично сняться в видео о своём опыте?",
        "Кто из прошлых студентов согласится на съёмку и кто им позвонит?",
        "С какими вузами уже есть договорённости?",
        "Какой бюджет выделяем на съёмку?",
        "Сколько студентов уже поступило через вас? Нужна точная цифра.",
    ],
    todo_title="Что ещё нужно закрыть", todo=[
        "Запустить сайт на домене и проверить заявки",
        "Оформить Instagram и добавить ссылку на сайт",
        "Определить, кто отвечает на заявки и как быстро",
        "Подготовить условия для студентов и согласие на обработку данных",
        "Сверить цены и сроки с вузами перед публикацией",
    ],
    note_b="Срок.", note="У большинства открытых программ в каталоге дедлайн 30 ноября, старт в январе. Уточним у вузов, продлят ли приём.",
)

T["tr"] = dict(
    title="Çalışma Raporu", kicker="Saffet Bey için rapor",
    h1a="Neler yaptık,", h1b="sırada ne var",
    lead="Saffet Bey'in gerçek öğrencilerle kazandığı tecrübe artık bir şirkete dönüşüyor. Temel hazır: site, materyaller ve çekim planı.",
    stats=[("42", "üniversite katalogda"), ("5.225", "fiyatlı program"), ("8", "dilde site"), ("50", "çekim fikri")],
    done_title="Hazır olanlar", done=[
        ("Site", "Üniversite ve program kataloğu. Şehir, dil ve fiyata göre arama."),
        ("Başvurular", "Sitede form ve WhatsApp düğmesi. Başvurular tabloya kaydediliyor."),
        ("Basılı materyal", "QR kodlu iki afiş ve öğrenci anket formu."),
        ("İçerik planı", "Bir aylık plan: 12 video ve 4 karusel."),
        ("Çekim fikirleri", "Rusça, Türkçe ve Kazakça 50 fikir."),
        ("Ekip brifi", "Çekim kuralları ve ilk çekilecek 10 video."),
    ],
    next_eyebrow="Sonraki adımlar", next_title="Önümüzdeki ayın planı",
    plan=[
        ("Kazakistan", "Tek ülkeyle başlıyoruz: ilk öğrenciler oradan gelecek."),
        ("Gerçek öğrenciler", "Saffet Bey aracılığıyla kaydolanları, onayları ile çekiyoruz."),
        ("İlk başvurular", "İnsanlar videoyu görür, WhatsApp'tan yazar, danışman program seçer."),
    ],
    dec_title="Kararınız gereken konular", decisions=[
        "Tecrübenizi anlatan bir videoda yer almak ister misiniz?",
        "Önceki öğrencilerden kim çekime katılır, onları kim arayacak?",
        "Hangi üniversitelerle anlaşmamız var?",
        "Çekim için ne kadar bütçe ayırıyoruz?",
        "Sizin aracılığınızla kaç öğrenci kaydoldu? Net rakam gerekiyor.",
    ],
    todo_title="Tamamlanması gerekenler", todo=[
        "Siteyi alan adında yayına almak ve başvuruları test etmek",
        "Instagram'ı hazırlamak ve bağlantıyı siteye eklemek",
        "Başvurulara kimin, ne kadar sürede döneceğini belirlemek",
        "Öğrenci koşullarını ve veri işleme onayını hazırlamak",
        "Yayından önce fiyat ve tarihleri üniversitelerle doğrulamak",
    ],
    note_b="Tarih.", note="Katalogdaki açık programların çoğunda son başvuru 30 Kasım, başlangıç ocakta. Başvurunun uzatılıp uzatılmayacağını üniversitelerden öğreneceğiz.",
)


def build(lang, d):
    stats = "".join(f"<div><b>{e(a)}</b><span>{e(b)}</span></div>" for a, b in d["stats"])
    done = "".join(f"<li><b>{e(a)}</b><span>{e(b)}</span></li>" for a, b in d["done"])
    plan = "".join(f"<div><i>{i + 1}</i><b>{e(a)}</b><span>{e(b)}</span></div>" for i, (a, b) in enumerate(d["plan"]))
    dec = "".join(f"<li>{e(x)}</li>" for x in d["decisions"])
    todo = "".join(f"<li>{e(x)}</li>" for x in d["todo"])
    doc = f'''<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><title>{e(d["title"])} · Saffet Education</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@600;700;800&display=block" rel="stylesheet">
<link rel="stylesheet" href="plan.css"><link rel="stylesheet" href="report.css"></head><body>
<section class="page cover"><div class="blob b1"></div><div class="blob b2"></div>
<img class="logo" src="logo.png" alt="Saffet Education">
<div class="cover-main"><span class="kicker">{e(d["kicker"])}</span>
<h1>{e(d["h1a"])}<br><span>{e(d["h1b"])}</span></h1><p class="lead">{e(d["lead"])}</p></div>
<div class="stats">{stats}</div>
<h2 class="road-title">{e(d["done_title"])}</h2><ul class="done">{done}</ul>
<div class="foot"><span>+90 541 747 34 33</span><b>Saffet Education</b></div></section>
<section class="page"><header class="ph"><div><span class="eyebrow">{e(d["next_eyebrow"])}</span><h2>{e(d["next_title"])}</h2></div><img src="logo.png" alt=""></header>
<div class="plan3">{plan}</div>
<h3 class="sec">{e(d["dec_title"])}</h3><ol class="dec">{dec}</ol>
<h3 class="sec">{e(d["todo_title"])}</h3><ul class="check">{todo}</ul>
<div class="deadline"><b>{e(d["note_b"])}</b> {e(d["note"])}</div></section>
</body></html>
'''
    Path(__file__).with_name(f"report-{lang}.html").write_text(doc, encoding="utf8")


for lang, d in T.items():
    build(lang, d)
