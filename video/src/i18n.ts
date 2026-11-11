export type Lang = 'ru' | 'tr';

export type Copy = {
  kicker: string;
  heroCap: string;
  statNum: string;
  statWord: string;
  statSub: string;
  wallTitle: string;
  wallSub: string;
  citiesCap: string;
  fieldsCap: string;
  priceCap: string;
  searchCap: string;
  programCap: string;
  freeWords: { text: string; accent?: boolean; br?: boolean }[];
  freeSub: string;
  stepsCap: string;
  cta: string;
  url: string;
  phone: string;
};

export const COPY: Record<Lang, Copy> = {
  ru: {
    kicker: 'Учёба в Турции без лишних шагов',
    heroCap: 'Подбор вуза · документы · переезд',
    statNum: '5 225',
    statWord: 'программ',
    statSub: 'в 42 университетах Турции',
    wallTitle: '42 университета',
    wallSub: 'Сравнивайте цены, языки и условия в одном каталоге',
    citiesCap: 'Стамбул, Анкара, Измир, Анталья, Трабзон',
    fieldsCap: 'Медицина, IT, бизнес — на английском и турецком',
    priceCap: 'Скидки до 85% — цена уже со скидкой',
    searchCap: 'Специальность, уровень, язык — пара кликов',
    programCap: 'Всё о программе на одной странице',
    freeWords: [
      { text: 'Для' },
      { text: 'студента —', br: true },
      { text: 'бесплатно', accent: true },
    ],
    freeSub: 'Консультация и подача без комиссий',
    stepsCap: '4 шага — мы рядом на каждом',
    cta: 'Бесплатная консультация',
    url: 'saffet-education.vercel.app',
    phone: '+90 541 747 34 33',
  },
  tr: {
    kicker: "Türkiye'de eğitim, gereksiz zahmet olmadan",
    heroCap: 'Program seçimi · belgeler · taşınma',
    statNum: '5.225',
    statWord: 'program',
    statSub: "Türkiye'de 42 üniversitede",
    wallTitle: '42 üniversite',
    wallSub: 'Ücret, dil ve koşulları tek katalogda karşılaştırın',
    citiesCap: 'İstanbul, Ankara, İzmir, Antalya, Trabzon',
    fieldsCap: 'Tıp, BT, işletme — İngilizce ve Türkçe',
    priceCap: "%85'e varan indirim — fiyatlar zaten indirimli",
    searchCap: 'Fakülte, düzey, dil — birkaç tıkla',
    programCap: 'Programla ilgili her şey tek sayfada',
    freeWords: [
      { text: 'Öğrenciler' },
      { text: 'için', br: true },
      { text: 'ücretsiz', accent: true },
    ],
    freeSub: 'Danışmanlık ve başvuru, komisyon yok',
    stepsCap: '4 adım — her adımda yanınızdayız',
    cta: 'Ücretsiz danışmanlık',
    url: 'saffet-education.vercel.app',
    phone: '+90 541 747 34 33',
  },
};
