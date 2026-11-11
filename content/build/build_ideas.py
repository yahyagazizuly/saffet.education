#!/usr/bin/env python3
# Generates ideas-<lang>.html from the idea lists below. Run render.sh afterwards.
from html import escape as e
from pathlib import Path

ACCENTS = ["#0a79c2", "#12895a", "#6a4fd6", "#e07f00", "#c23a6b"]
SOFTS = ["#eaf6fe", "#e6f6ef", "#efecfc", "#fff4e3", "#fcebf2"]
# Format of each of the 50 ideas: i interview, v vlog, c on camera, s screen, t street
FORMATS = (
    "iiiii"  # students
    "vvvvt"  # life
    "icvis"  # money
    "csccc"  # applying
    "cccci"  # myths
    "ivcii"  # parents
    "tiivv"  # Kazakhstan
    "vvvvv"  # cities
    "iiiic"  # careers
    "ivsvc"  # team
)
STARS = {1, 4, 6, 11, 21, 26, 31, 33, 46, 48}

T = {}

T["ru"] = dict(
    file="ideas-ru", title="50 идей для съёмки", kicker="Для съёмочной команды",
    h1a="50 идей", h1b="для съёмки",
    lead="Настоящие студенты, жизнь в Турции и путь из Казахстана. Берите любую идею, но начните с десяти отмеченных.",
    stats=[("50", "идей для видео"), ("10", "разных тем"), ("10", "снимаем первыми"), ("КЗ", "главная аудитория: Казахстан")],
    themes_title="Темы", foot="Saffet Education · идеи для съёмки",
    brief_eyebrow="Бриф", brief_title="Перед съёмкой",
    rules_title="Обязательные правила", rules=[
        ("Согласие.", "Берём письменное согласие у каждого в кадре. Если человеку нет 18 лет, то и у родителей."),
        ("Разрешение.", "В кампусе, общежитии и на частной территории снимаем только с разрешения."),
        ("Честность.", "Прошлые студенты поступали через Saffet bey до создания компании. Клиентами компании их не называем."),
        ("Об оплате.", "Не говорим, что вузы платят компании. Про бесплатную консультацию говорить можно."),
        ("Без обещаний.", "Не обещаем поступление, визу или работу."),
        ("Факты.", "Цены, сроки и правила сверяем с консультантом перед публикацией."),
    ],
    tech_title="Как снимаем", tech=[
        ("9:16", "Только вертикально"), ("20–60 сек", "Длина готового видео"),
        ("Звук", "Петличный микрофон на интервью"), ("Титры", "Обязательно в каждом видео"),
    ],
    live_title="С людьми в кадре",
    live="Не давайте заучивать текст: задайте вопрос и дайте человеку ответить своими словами. Интервью снимаем на языке, на котором человеку удобно: казахском, русском или турецком.",
    top_title="Снимаем первыми", formats_title="Форматы",
    fmt=dict(i="Интервью", v="Влог", c="На камеру", s="Экран", t="Улица"),
    fmt_d=dict(i="Разговор со студентом или родителем", v="Живая съёмка от первого лица", c="Эксперт говорит в камеру", s="Запись экрана и голос", t="Короткие разговоры с людьми на улице"),
    themes=[
        ("Истории студентов", "Реальные люди и их путь", [
            ("Как я поступил из Казахстана", "Один студент рассказывает весь путь: от решения до первого дня в Турции."),
            ("Почему я выбрал Турцию", "Какие страны рассматривал и что перевесило в итоге."),
            ("Мой первый день в Турции", "Что удивило, что пугало, кто помог. Добавляем старые фото и видео."),
            ("Что бы я сделал иначе", "Три ошибки при поступлении и как их избежать."),
            ("Год спустя", "Каким студент приехал и каким стал. Фото тогда и сейчас."),
        ]),
        ("Жизнь студента", "Как выглядят обычные дни", [
            ("Мой день за 60 секунд", "От подъёма до вечера: дорога, пары, обед, город."),
            ("Экскурсия по общежитию", "Комната, кухня, прачечная, зона для учёбы."),
            ("Квартира или общежитие", "Два студента сравнивают плюсы и минусы."),
            ("Что я ем за неделю", "Рынок, столовая, домашняя еда и сколько это стоит."),
            ("Как здесь находят друзей", "Студенты из разных стран рассказывают, как познакомились."),
        ]),
        ("Деньги", "Реальные суммы без общих слов", [
            ("Мои расходы за месяц", "Студент показывает траты: жильё, еда, транспорт, отдых."),
            ("Вся сумма за год", "Складываем учёбу, жильё, перелёты и жизнь в одну цифру."),
            ("Один чек из магазина", "Что купили на неделю и сколько заплатили."),
            ("Подработка во время учёбы", "Опыт студентов. Правила заранее уточняем у консультанта."),
            ("Как сравнить две программы", "На сайте сравниваем цену, язык, город и длительность."),
        ]),
        ("Поступление", "Понятные шаги", [
            ("Все документы на одном столе", "Раскладываем по одному и объясняем, зачем нужен каждый."),
            ("Найти программу за 30 секунд", "Показываем поиск на сайте по городу, языку и цене."),
            ("Три вопроса перед выбором вуза", "Консультант объясняет, с чего начать."),
            ("Что будет, если опоздать", "Два набора в году и как спокойно спланировать сроки."),
            ("После письма о зачислении", "Что происходит дальше: виза, жильё, билет, приезд."),
        ]),
        ("Мифы", "Разбираем страхи и слухи", [
            ("«Без турецкого не поступить»", "Показываем цифры: 1 748 программ на английском."),
            ("«Без IELTS никак»", "Экзамен вуза и подготовительный год."),
            ("«Этот диплом никому не нужен»", "Что говорят студенты и выпускники. Признание проверяем заранее."),
            ("«В частный вуз берут всех»", "Какие требования есть на самом деле."),
            ("«Там опасно»", "Студенты честно рассказывают о своём опыте, без громких обещаний."),
        ]),
        ("Для родителей", "Решение принимают вместе", [
            ("Чего мы боялись", "Родитель студента рассказывает о страхах и о том, что вышло."),
            ("Звонок домой", "Как студент остаётся на связи с семьёй."),
            ("Вопросы родителей консультанту", "Пять самых частых вопросов и короткие ответы."),
            ("Когда дети приезжают домой", "Каникулы, перелёты и встреча с семьёй."),
            ("Что я хочу сказать родителям", "Студент говорит слова благодарности. Тёплое короткое видео."),
        ]),
        ("Из Казахстана в Турцию", "Близко нашей главной аудитории", [
            ("Студенты из Казахстана в Стамбуле", "Знакомимся и спрашиваем, откуда приехали и что изучают."),
            ("Чего не хватает из дома", "Еда, привычки, люди, и как с этим справляются."),
            ("Казахский и турецкий: похожие слова", "Лёгкая игра-угадайка со студентами."),
            ("Дорога из Казахстана в Турцию", "Студент показывает весь путь от дома до общежития."),
            ("Чемодан студента", "Что взять с собой, а что легко купить на месте."),
        ]),
        ("Города и кампусы", "Показываем красиво и честно", [
            ("Стамбул глазами студента", "Любимые места, дорога на учёбу, вечерний город."),
            ("Анкара: спокойная столица", "Студенческие районы и ритм жизни."),
            ("Измир: море и набережная", "Почему студенты любят этот город."),
            ("Анталья и Трабзон", "Море, горы и тихая жизнь для учёбы."),
            ("Кампус за одну минуту", "Аудитории, библиотека, столовая. Только с разрешения вуза."),
        ]),
        ("Профессии", "Чему учатся и кем становятся", [
            ("Будущий врач", "Студент-медик рассказывает об учёбе и нагрузке."),
            ("IT в Турции", "Чему учат на программировании и какие бывают проекты."),
            ("Психология", "Почему студент выбрал это направление и что оказалось неожиданным."),
            ("Бизнес и менеджмент", "Как проходит учёба и какие навыки появляются."),
            ("Не знаю, кем хочу стать", "Как выбрать направление, если решения пока нет."),
        ]),
        ("Команда", "Показываем людей за компанией", [
            ("Знакомьтесь: Saffet bey", "Как всё начиналось, сколько студентов уже поступило и зачем теперь компания."),
            ("Один день консультанта", "Звонки, документы, вопросы, ответы студентам."),
            ("Разбор заявки на камеру", "Условный пример: оценки, бюджет и подбор 3 программ."),
            ("Как мы делаем сервис", "Закулисье: что уже работает и над чем трудимся."),
            ("Ответы на вопросы подписчиков", "Собираем вопросы и отвечаем на них коротко."),
        ]),
    ],
)

T["tr"] = dict(
    file="ideas-tr", title="Çekim İçin 50 Fikir", kicker="Çekim ekibi için",
    h1a="50 fikir", h1b="çekime hazır",
    lead="Gerçek öğrenciler, Türkiye'de yaşam ve Kazakistan'dan gelen yol. İstediğiniz fikri seçin, ama işaretli on fikirle başlayın.",
    stats=[("50", "video fikri"), ("10", "farklı tema"), ("10", "ilk çekilecek"), ("KZ", "ana kitle: Kazakistan")],
    themes_title="Temalar", foot="Saffet Education · çekim fikirleri",
    brief_eyebrow="Brif", brief_title="Çekimden önce",
    rules_title="Zorunlu kurallar", rules=[
        ("Onay.", "Kadraja giren herkesten yazılı onay alıyoruz. Kişi 18 yaşından küçükse ailesinden de."),
        ("İzin.", "Kampüs, yurt ve özel alanlarda yalnızca izinle çekim yapıyoruz."),
        ("Dürüstlük.", "Önceki öğrenciler, şirket kurulmadan önce Saffet Bey aracılığıyla kaydoldu. Onlara şirketin müşterisi demiyoruz."),
        ("Ödeme konusu.", "Üniversitelerin şirkete ödeme yaptığını söylemiyoruz. Ücretsiz danışmanlıktan bahsedilebilir."),
        ("Vaat yok.", "Kabul, vize veya iş sözü vermiyoruz."),
        ("Bilgiler.", "Fiyat, tarih ve kuralları yayından önce danışmanla kontrol ediyoruz."),
    ],
    tech_title="Nasıl çekiyoruz", tech=[
        ("9:16", "Yalnızca dikey"), ("20–60 sn", "Bitmiş video süresi"),
        ("Ses", "Röportajda yaka mikrofonu"), ("Altyazı", "Her videoda zorunlu"),
    ],
    live_title="Kadrajdaki insanlarla",
    live="Ezberletmeyin: soruyu sorun, kişi kendi sözleriyle yanıtlasın. Röportajı kişinin rahat ettiği dilde çekiyoruz: Kazakça, Rusça veya Türkçe.",
    top_title="İlk çekilecekler", formats_title="Formatlar",
    fmt=dict(i="Röportaj", v="Vlog", c="Kameraya", s="Ekran", t="Sokak"),
    fmt_d=dict(i="Öğrenci veya aileyle sohbet", v="Birinci ağızdan canlı çekim", c="Uzman kameraya konuşur", s="Ekran kaydı ve ses", t="Sokakta kısa sohbetler"),
    themes=[
        ("Öğrenci hikâyeleri", "Gerçek insanlar, gerçek yollar", [
            ("Kazakistan'dan nasıl kaydoldum", "Bir öğrenci tüm yolu anlatıyor: karardan Türkiye'deki ilk güne."),
            ("Neden Türkiye'yi seçtim", "Hangi ülkelere baktı, sonunda ne ağır bastı."),
            ("Türkiye'deki ilk günüm", "Ne şaşırttı, ne korkuttu, kim yardım etti. Eski fotoğraf ve videolarla."),
            ("Neyi farklı yapardım", "Başvuruda üç hata ve bunlardan nasıl kaçınılır."),
            ("Bir yıl sonra", "Öğrenci nasıl geldi, nasıl değişti. O zaman ve şimdi fotoğrafları."),
        ]),
        ("Öğrenci hayatı", "Sıradan günler nasıl geçiyor", [
            ("60 saniyede günüm", "Sabahtan akşama: yol, dersler, öğle yemeği, şehir."),
            ("Yurt turu", "Oda, mutfak, çamaşırhane, çalışma alanı."),
            ("Ev mi, yurt mu", "İki öğrenci artıları ve eksileri karşılaştırıyor."),
            ("Bir haftada ne yiyorum", "Pazar, yemekhane, ev yemeği ve maliyeti."),
            ("Burada nasıl arkadaş ediniliyor", "Farklı ülkelerden öğrenciler tanışma hikâyelerini anlatıyor."),
        ]),
        ("Para", "Genel sözler değil, gerçek tutarlar", [
            ("Aylık harcamalarım", "Öğrenci giderlerini gösteriyor: konut, yemek, ulaşım, eğlence."),
            ("Bir yılın toplamı", "Eğitim, konut, uçuş ve yaşamı tek rakamda topluyoruz."),
            ("Bir market fişi", "Bir haftada ne alındı, ne kadar ödendi."),
            ("Okurken çalışmak", "Öğrenci deneyimleri. Kurallar önceden danışmana sorulur."),
            ("İki program nasıl karşılaştırılır", "Sitede fiyat, dil, şehir ve süreyi karşılaştırıyoruz."),
        ]),
        ("Başvuru", "Anlaşılır adımlar", [
            ("Tüm belgeler tek masada", "Tek tek diziyor, her birinin ne işe yaradığını anlatıyoruz."),
            ("30 saniyede program bulmak", "Sitede şehir, dil ve fiyata göre aramayı gösteriyoruz."),
            ("Üniversite seçmeden önce üç soru", "Danışman nereden başlanacağını anlatıyor."),
            ("Geç kalırsanız ne olur", "Yılda iki dönem ve takvimi sakince planlamak."),
            ("Kabul mektubundan sonra", "Sırada ne var: vize, konut, bilet, varış."),
        ]),
        ("Mitler", "Korkuları ve söylentileri ele alıyoruz", [
            ("“Türkçe bilmeden olmaz”", "Rakamları gösteriyoruz: İngilizce 1.748 program."),
            ("“IELTS'siz olmaz”", "Üniversitenin sınavı ve hazırlık yılı."),
            ("“Bu diploma kimsenin işine yaramaz”", "Öğrenci ve mezunlar anlatıyor. Denklik önceden kontrol edilir."),
            ("“Özel üniversite herkesi alır”", "Gerçekte hangi şartlar var."),
            ("“Orası tehlikeli”", "Öğrenciler kendi deneyimlerini dürüstçe anlatıyor, büyük vaatler olmadan."),
        ]),
        ("Aileler için", "Karar birlikte alınır", [
            ("Nelerden korktuk", "Öğrencinin annesi veya babası korkularını ve sonucu anlatıyor."),
            ("Eve telefon", "Öğrenci ailesiyle nasıl bağ kuruyor."),
            ("Ailelerin danışmana soruları", "En sık beş soru ve kısa yanıtlar."),
            ("Çocuklar eve ne zaman dönüyor", "Tatiller, uçuşlar ve aileyle buluşma."),
            ("Aileme söylemek istediklerim", "Öğrenci teşekkür ediyor. Sıcak, kısa bir video."),
        ]),
        ("Kazakistan'dan Türkiye'ye", "Ana kitlemize yakın konular", [
            ("İstanbul'daki Kazakistanlı öğrenciler", "Tanışıyor, nereden geldiklerini ve ne okuduklarını soruyoruz."),
            ("Evden en çok ne eksik", "Yemek, alışkanlıklar, insanlar ve bununla nasıl başa çıkılıyor."),
            ("Kazakça ve Türkçe: benzer kelimeler", "Öğrencilerle eğlenceli bir tahmin oyunu."),
            ("Kazakistan'dan Türkiye'ye yol", "Öğrenci evden yurda kadar tüm yolu gösteriyor."),
            ("Öğrenci bavulu", "Ne getirmeli, ne buradan kolayca alınır."),
        ]),
        ("Şehirler ve kampüsler", "Güzel ve dürüst gösteriyoruz", [
            ("Öğrenci gözüyle İstanbul", "Sevilen yerler, okul yolu, akşam şehri."),
            ("Ankara: sakin başkent", "Öğrenci semtleri ve yaşam ritmi."),
            ("İzmir: deniz ve Kordon", "Öğrenciler bu şehri neden seviyor."),
            ("Antalya ve Trabzon", "Deniz, dağlar ve okumak için sakin bir hayat."),
            ("Bir dakikada kampüs", "Derslikler, kütüphane, yemekhane. Yalnızca üniversitenin izniyle."),
        ]),
        ("Meslekler", "Ne okunuyor, ne olunuyor", [
            ("Geleceğin doktoru", "Tıp öğrencisi eğitimi ve yoğunluğu anlatıyor."),
            ("Türkiye'de bilişim", "Yazılım bölümünde neler öğretiliyor, ne tür projeler var."),
            ("Psikoloji", "Öğrenci neden bu bölümü seçti, onu ne şaşırttı."),
            ("İşletme ve yönetim", "Eğitim nasıl geçiyor, hangi beceriler kazanılıyor."),
            ("Ne olmak istediğimi bilmiyorum", "Henüz karar yoksa bölüm nasıl seçilir."),
        ]),
        ("Ekip", "Şirketin arkasındaki insanlar", [
            ("Tanışın: Saffet Bey", "Her şey nasıl başladı, kaç öğrenci kaydoldu ve şirket neden kuruldu."),
            ("Danışmanın bir günü", "Telefonlar, belgeler, sorular, öğrencilere yanıtlar."),
            ("Kamera önünde başvuru analizi", "Temsili örnek: notlar, bütçe ve 3 program seçimi."),
            ("Hizmeti nasıl kuruyoruz", "Kamera arkası: neler çalışıyor, neler üzerinde çalışıyoruz."),
            ("Takipçi sorularına yanıtlar", "Soruları topluyor, kısaca yanıtlıyoruz."),
        ]),
    ],
)

T["kk"] = dict(
    file="ideas-kk", title="Түсірілімге 50 идея", kicker="Түсірілім тобына",
    h1a="50 идея", h1b="түсірілімге",
    lead="Нағыз студенттер, Түркиядағы өмір және Қазақстаннан басталатын жол. Кез келген идеяны таңдаңыз, бірақ белгіленген оннан бастаңыз.",
    stats=[("50", "видео идеясы"), ("10", "түрлі тақырып"), ("10", "алдымен түсіріледі"), ("KZ", "негізгі аудитория: Қазақстан")],
    themes_title="Тақырыптар", foot="Saffet Education · түсірілім идеялары",
    brief_eyebrow="Бриф", brief_title="Түсірілім алдында",
    rules_title="Міндетті ережелер", rules=[
        ("Келісім.", "Кадрға түскен әр адамнан жазбаша келісім аламыз. 18 жасқа толмаса, ата-анасынан да."),
        ("Рұқсат.", "Кампуста, жатақханада және жеке аумақта тек рұқсатпен түсіреміз."),
        ("Адалдық.", "Бұрынғы студенттер компания құрылғанға дейін Saffet bey арқылы түскен. Оларды компания клиенті деп атамаймыз."),
        ("Төлем туралы.", "Университеттер компанияға төлейді деп айтпаймыз. Тегін кеңес туралы айтуға болады."),
        ("Уәдесіз.", "Түсуге, визаға немесе жұмысқа уәде бермейміз."),
        ("Деректер.", "Бағаны, мерзімді және ережелерді жарияламас бұрын кеңесшімен тексереміз."),
    ],
    tech_title="Қалай түсіреміз", tech=[
        ("9:16", "Тек тік форматта"), ("20–60 сек", "Дайын видео ұзақтығы"),
        ("Дыбыс", "Сұхбатта петлич микрофон"), ("Субтитр", "Әр видеода міндетті"),
    ],
    live_title="Кадрдағы адамдармен",
    live="Мәтінді жаттатпаңыз: сұрақ қойып, адамға өз сөзімен жауап беруге мүмкіндік беріңіз. Сұхбатты адамға ыңғайлы тілде түсіреміз: қазақша, орысша немесе түрікше.",
    top_title="Алдымен түсіреміз", formats_title="Форматтар",
    fmt=dict(i="Сұхбат", v="Влог", c="Камераға", s="Экран", t="Көше"),
    fmt_d=dict(i="Студентпен немесе ата-анамен әңгіме", v="Бірінші жақтан тікелей түсірілім", c="Сарапшы камераға сөйлейді", s="Экран жазбасы және дауыс", t="Көшеде қысқа әңгімелер"),
    themes=[
        ("Студент әңгімелері", "Нағыз адамдар және олардың жолы", [
            ("Қазақстаннан қалай түстім", "Бір студент бүкіл жолды айтады: шешімнен Түркиядағы алғашқы күнге дейін."),
            ("Неге Түркияны таңдадым", "Қай елдерді қарады және соңында не шешті."),
            ("Түркиядағы алғашқы күнім", "Не таңғалдырды, не қорқытты, кім көмектесті. Ескі фото мен видеомен."),
            ("Нені басқаша істер едім", "Түсу кезіндегі үш қате және олардан қалай сақтану керек."),
            ("Бір жылдан кейін", "Студент қандай болып келді, қандай болды. Сол кездегі және қазіргі фото."),
        ]),
        ("Студент өмірі", "Қарапайым күндер қалай өтеді", [
            ("60 секундтағы бір күнім", "Таңнан кешке дейін: жол, сабақ, түскі ас, қала."),
            ("Жатақхана бойынша экскурсия", "Бөлме, ас үй, кір жуатын орын, оқу аймағы."),
            ("Пәтер ме, жатақхана ма", "Екі студент артықшылығы мен кемшілігін салыстырады."),
            ("Бір аптада не жеймін", "Базар, асхана, үй тамағы және оның бағасы."),
            ("Мұнда қалай дос табады", "Әр елден келген студенттер қалай танысқанын айтады."),
        ]),
        ("Ақша", "Жалпы сөз емес, нақты сома", [
            ("Айлық шығындарым", "Студент шығынын көрсетеді: баспана, тамақ, көлік, демалыс."),
            ("Бір жылдың толық сомасы", "Оқу, баспана, ұшақ және тұрмысты бір санға жинаймыз."),
            ("Дүкеннен бір чек", "Бір аптаға не алды және қанша төледі."),
            ("Оқып жүріп жұмыс істеу", "Студенттер тәжірибесі. Ережесін алдын ала кеңесшіден нақтылаймыз."),
            ("Екі бағдарламаны қалай салыстыру керек", "Сайтта баға, тіл, қала және ұзақтықты салыстырамыз."),
        ]),
        ("Түсу", "Түсінікті қадамдар", [
            ("Барлық құжат бір үстелде", "Бір-бірден қойып, әрқайсысы не үшін керегін түсіндіреміз."),
            ("30 секундта бағдарлама табу", "Сайтта қала, тіл және баға бойынша іздеуді көрсетеміз."),
            ("Университет таңдар алдындағы үш сұрақ", "Кеңесші неден бастау керегін түсіндіреді."),
            ("Кешіксеңіз не болады", "Жылына екі қабылдау және мерзімді сабырмен жоспарлау."),
            ("Қабылдау хатынан кейін", "Әрі қарай не болады: виза, баспана, билет, келу."),
        ]),
        ("Мифтер", "Қорқыныш пен қауесеттерді талдаймыз", [
            ("«Түрік тілінсіз түсу мүмкін емес»", "Сандарды көрсетеміз: ағылшын тіліндегі 1 748 бағдарлама."),
            ("«IELTS-сіз болмайды»", "Университет емтиханы және дайындық жылы."),
            ("«Бұл диплом ешкімге керек емес»", "Студенттер мен түлектер не айтады. Мойындалуын алдын ала тексереміз."),
            ("«Жеке университет бәрін қабылдайды»", "Шын мәнінде қандай талаптар бар."),
            ("«Ол жақ қауіпті»", "Студенттер өз тәжірибесін шынайы айтады, үлкен уәдесіз."),
        ]),
        ("Ата-аналарға", "Шешім бірге қабылданады", [
            ("Неден қорықтық", "Студенттің ата-анасы қорқынышы мен нәтижесі туралы айтады."),
            ("Үйге қоңырау", "Студент отбасымен байланысты қалай сақтайды."),
            ("Ата-ананың кеңесшіге сұрақтары", "Ең жиі бес сұрақ және қысқа жауаптар."),
            ("Балалар үйге қашан келеді", "Демалыс, ұшу және отбасымен кездесу."),
            ("Ата-анама айтқым келетін сөз", "Студент алғысын айтады. Жылы әрі қысқа видео."),
        ]),
        ("Қазақстаннан Түркияға", "Негізгі аудиториямызға жақын", [
            ("Ыстамбұлдағы қазақстандық студенттер", "Танысып, қайдан келгенін және не оқитынын сұраймыз."),
            ("Үйден не жетпейді", "Тамақ, әдет, адамдар және мұны қалай жеңеді."),
            ("Қазақша мен түрікше: ұқсас сөздер", "Студенттермен жеңіл тапқырлық ойыны."),
            ("Қазақстаннан Түркияға жол", "Студент үйден жатақханаға дейінгі жолды көрсетеді."),
            ("Студент чемоданы", "Не алу керек, ал нені сол жерден оңай сатып алуға болады."),
        ]),
        ("Қалалар мен кампустар", "Әдемі әрі шынайы көрсетеміз", [
            ("Студент көзімен Ыстамбұл", "Сүйікті орындар, оқуға жол, кешкі қала."),
            ("Анкара: тыныш астана", "Студенттік аудандар және өмір ырғағы."),
            ("Измир: теңіз және жағалау", "Студенттер бұл қаланы неге жақсы көреді."),
            ("Анталья мен Трабзон", "Теңіз, таулар және оқуға қолайлы тыныш өмір."),
            ("Бір минуттағы кампус", "Аудитория, кітапхана, асхана. Тек университет рұқсатымен."),
        ]),
        ("Мамандықтар", "Не оқиды, кім болады", [
            ("Болашақ дәрігер", "Медицина студенті оқуы мен жүктемесі туралы айтады."),
            ("Түркиядағы IT", "Бағдарламалауда не оқытады және қандай жобалар болады."),
            ("Психология", "Студент бұл бағытты неге таңдады, не күтпеген жерден болды."),
            ("Бизнес және менеджмент", "Оқу қалай өтеді және қандай дағдылар пайда болады."),
            ("Кім болғым келетінін білмеймін", "Шешім әлі болмаса, бағытты қалай таңдауға болады."),
        ]),
        ("Команда", "Компанияның артындағы адамдар", [
            ("Танысыңыз: Saffet bey", "Бәрі қалай басталды, қанша студент түсті және компания не үшін құрылды."),
            ("Кеңесшінің бір күні", "Қоңыраулар, құжаттар, сұрақтар, студенттерге жауаптар."),
            ("Камера алдында өтінішті талдау", "Шартты мысал: бағалар, бюджет және 3 бағдарлама таңдау."),
            ("Сервисті қалай жасап жатырмыз", "Сахна артынан: не жұмыс істейді, неге кірісіп жатырмыз."),
            ("Жазылушылардың сұрақтарына жауап", "Сұрақтарды жинап, қысқа жауап береміз."),
        ]),
    ],
)

assert len(FORMATS) == 50


def row(n, title, desc, d):
    star = '<i class="st">★</i>' if n in STARS else ""
    code = FORMATS[n - 1]
    return (f'<li class="{"hot" if n in STARS else ""}"><b class="n">{n}</b><div><h4>{e(title)}{star}</h4><p>{e(desc)}</p></div>'
            f'<span class="ft">{e(d["fmt"][code])}</span></li>')


def theme(idx, name, sub, ideas, start, d):
    rows = "".join(row(start + i, t, x, d) for i, (t, x) in enumerate(ideas))
    return (f'<section class="th" style="--a:{ACCENTS[idx % 5]};--s:{SOFTS[idx % 5]}"><header><span>{idx + 1}</span>'
            f'<div><h3>{e(name)}</h3><p>{e(sub)}</p></div></header><ol>{rows}</ol></section>')


def build(d):
    all_ideas = [i for th in d["themes"] for i in th[2]]
    assert len(d["themes"]) == 10 and len(all_ideas) == 50, d["file"]
    stats = "".join(f"<div><b>{e(a)}</b><span>{e(b)}</span></div>" for a, b in d["stats"])
    chips = "".join(f"<div><i>{i + 1}</i><span>{e(t[0])}</span></div>" for i, t in enumerate(d["themes"]))
    cover = f'''<section class="page cover"><div class="blob b1"></div><div class="blob b2"></div>
<img class="logo" src="logo.png" alt="Saffet Education">
<div class="cover-main"><span class="kicker">{e(d["kicker"])}</span>
<h1>{e(d["h1a"])}<br><span>{e(d["h1b"])}</span></h1><p class="lead">{e(d["lead"])}</p></div>
<div class="stats">{stats}</div><h2 class="road-title">{e(d["themes_title"])}</h2><div class="chips">{chips}</div>
<div class="foot"><span>+90 541 747 34 33</span><b>Saffet Education</b></div></section>'''
    rules = "".join(f"<li><b>{e(a)}</b> {e(b)}</li>" for a, b in d["rules"])
    tech = "".join(f"<div><b>{e(a)}</b><span>{e(b)}</span></div>" for a, b in d["tech"])
    fmts = "".join(f'<div><b>{e(d["fmt"][c])}</b><span>{e(d["fmt_d"][c])}</span></div>' for c in "ivcst")
    top = "".join(f'<li><b>{n}</b><span>{e(all_ideas[n - 1][0])}</span></li>' for n in sorted(STARS))
    brief = f'''<section class="page"><header class="ph"><div><span class="eyebrow">{e(d["brief_eyebrow"])}</span><h2>{e(d["brief_title"])}</h2></div><img src="logo.png" alt=""></header>
<h3 class="sec first">{e(d["top_title"])}</h3><ol class="toplist">{top}</ol>
<h3 class="sec">{e(d["rules_title"])}</h3><ul class="check">{rules}</ul>
<h3 class="sec">{e(d["tech_title"])}</h3><div class="rules">{tech}</div>
<div class="live"><b>{e(d["live_title"])}.</b> {e(d["live"])}</div>
<h3 class="sec">{e(d["formats_title"])}</h3><div class="fmts">{fmts}</div></section>'''
    pages, start = [], 1
    for p in range(5):
        a, b = d["themes"][p * 2], d["themes"][p * 2 + 1]
        html = theme(p * 2, a[0], a[1], a[2], start, d) + theme(p * 2 + 1, b[0], b[1], b[2], start + 5, d)
        start += 10
        pages.append(f'<section class="page ideas"><div class="ih"><img src="logo.png" alt=""><span>{e(d["foot"])}</span></div>{html}</section>')
    lang = d["file"].split("-")[1]
    doc = (f'<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><title>{e(d["title"])} · Saffet Education</title>\n'
           '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Manrope:wght@600;700;800&display=block" rel="stylesheet">\n'
           '<link rel="stylesheet" href="plan.css"><link rel="stylesheet" href="ideas.css"></head><body>\n'
           + cover + brief + "".join(pages) + "\n</body></html>\n")
    Path(__file__).with_name(d["file"] + ".html").write_text(doc, encoding="utf8")


for d in T.values():
    build(d)
