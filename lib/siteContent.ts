export type SiteLanguage = 'el' | 'en'

export type LocalizedText = {
  el: string
  en: string
}

export type HeroMatch = {
  match: string
  tip: LocalizedText
  odd: string
}

export type HeroMetric = {
  value: string
  label: LocalizedText
}

export type StatsCardItem = {
  value: number
  suffix: string
  label: LocalizedText
  icon: string
  color: string
}

export type ServiceItem = {
  icon: string
  title: LocalizedText
  description: LocalizedText
  features: {
    el: string[]
    en: string[]
  }
  href: string
}

export type RecentSummaryItem = {
  label: LocalizedText
  val: string
  sub: string
}

export type RecentTipItem = {
  sport: string
  tag: string
  title: string
  odds: string
  result: 'WIN' | 'LOSS'
  date: LocalizedText
}

export type SiteContentData = {
  key: 'homepage'
  tickerItems: LocalizedText[]
  heroMetrics: HeroMetric[]
  heroMatches: HeroMatch[]
  statsCards: StatsCardItem[]
  services: ServiceItem[]
  serviceBrands: string[]
  recentSummary: RecentSummaryItem[]
  recentTips: RecentTipItem[]
}

export const defaultSiteContent: SiteContentData = {
  key: 'homepage',
  tickerItems: [
    { el: '⚽ Man City vs Arsenal — Over 2.5 — @1.72', en: '⚽ Man City vs Arsenal — Over 2.5 — @1.72' },
    { el: '🏀 Lakers vs Warriors — Over 220.5 — @1.88', en: '🏀 Lakers vs Warriors — Over 220.5 — @1.88' },
    { el: '🎾 Sinner vs Alcaraz — Sinner Win — @2.10', en: '🎾 Sinner vs Alcaraz — Sinner Win — @2.10' },
    { el: '⚽ Barcelona vs Real Madrid — BTTS — @1.65', en: '⚽ Barcelona vs Real Madrid — BTTS — @1.65' },
    { el: '🏀 Celtics vs Heat — -7.5 AH — @1.90', en: '🏀 Celtics vs Heat — -7.5 AH — @1.90' },
    { el: '⚽ Liverpool vs Chelsea — Under 3.5 — @1.55', en: '⚽ Liverpool vs Chelsea — Under 3.5 — @1.55' },
  ],
  heroMetrics: [
    { value: '10+', label: { el: 'Χρόνια στην αγορά', en: 'Years in market' } },
    { value: '200+', label: { el: 'Ενεργά μέλη', en: 'Active members' } },
    { value: '78%', label: { el: 'Μηνιαίο edge', en: 'Monthly edge' } },
  ],
  heroMatches: [
    { match: 'Man City vs Arsenal', tip: { el: 'Over 2.5', en: 'Over 2.5' }, odd: '@1.72' },
    { match: 'Lakers vs Warriors', tip: { el: 'Over 220.5', en: 'Over 220.5' }, odd: '@1.88' },
    { match: 'Sinner vs Alcaraz', tip: { el: 'Sinner Win', en: 'Sinner Win' }, odd: '@2.10' },
  ],
  statsCards: [
    { value: 200, suffix: '+', label: { el: 'VIP Μέλη', en: 'VIP Members' }, icon: '01', color: 'brand-accent' },
    { value: 10, suffix: '+', label: { el: 'Χρόνια Εμπειρίας', en: 'Years of Experience' }, icon: '02', color: 'brand-accent' },
    { value: 78, suffix: '%', label: { el: 'Ποσοστό ROI', en: 'ROI Rate' }, icon: '03', color: 'brand-accent' },
    { value: 3, suffix: '+', label: { el: 'Βασικά Αθλήματα', en: 'Core Sports' }, icon: '04', color: 'brand-accent' },
  ],
  services: [
    {
      icon: '⚽',
      title: { el: 'Football Tips', en: 'Football Tips' },
      description: {
        el: 'Καθημερινές αναλύσεις αγώνων από τα μεγαλύτερα πρωταθλήματα. Premier League, La Liga, Serie A, Champions League και άλλα.',
        en: 'Daily match analysis from the biggest leagues. Premier League, La Liga, Serie A, Champions League and more.',
      },
      features: {
        el: ['Pre-match & In-play', 'BTTS / Over-Under', 'Asian Handicap', 'Accumulators'],
        en: ['Pre-match & In-play', 'BTTS / Over-Under', 'Asian Handicap', 'Accumulators'],
      },
      href: 'https://t.me/andreasmatt4',
    },
    {
      icon: '🏀',
      title: { el: 'Basketball Picks', en: 'Basketball Picks' },
      description: {
        el: 'NBA, EuroLeague και Basket League tips. Στατιστικά, form teams & matchup analysis για να μένεις πάντα ένα βήμα μπροστά.',
        en: 'NBA, EuroLeague and domestic basketball picks. Stats, team form and matchup analysis that keep you one step ahead.',
      },
      features: {
        el: ['NBA Daily Picks', 'Spread Betting', 'Player Props', 'Live Alerts'],
        en: ['NBA Daily Picks', 'Spread Betting', 'Player Props', 'Live Alerts'],
      },
      href: 'https://t.me/andreasmatt4',
    },
    {
      icon: '🎾',
      title: { el: 'Tennis Advice', en: 'Tennis Advice' },
      description: {
        el: 'Grand Slams, ATP, WTA. Αναλυτικές προβλέψεις για surface performance, form και head-to-head στατιστικά.',
        en: 'Grand Slams, ATP and WTA coverage with focused insights on surface performance, form and head-to-head edges.',
      },
      features: {
        el: ['Set Betting', 'Match Winner', 'Game Spreads', 'Live Tennis Tips'],
        en: ['Set Betting', 'Match Winner', 'Game Spreads', 'Live Tennis Tips'],
      },
      href: 'https://t.me/andreasmatt4',
    },
  ],
  serviceBrands: ['Stoiximan', 'Bet365', 'Novibet', 'Betway', 'Winmasters', 'Vistabet', 'Fonbet'],
  recentSummary: [
    { label: { el: 'Αυτόν τον μήνα', en: 'This month' }, val: '76%', sub: 'Win Rate' },
    { label: { el: 'Τελευταίοι 30 αγώνες', en: 'Last 30 bets' }, val: '23W / 7L', sub: 'Record' },
    { label: { el: 'Συνολικό Profit', en: 'Total Profit' }, val: '+124u', sub: 'Units' },
  ],
  recentTips: [
    { sport: '⚽', tag: 'Football', title: 'BTTS + Over 2.5 | Arsenal vs Man Utd', odds: '@1.95', result: 'WIN', date: { el: 'Σήμερα', en: 'Today' } },
    { sport: '🏀', tag: 'Basketball', title: 'Lakers ML | Lakers vs Warriors', odds: '@1.72', result: 'WIN', date: { el: 'Χθες', en: 'Yesterday' } },
    { sport: '🎾', tag: 'Tennis', title: 'Alcaraz Win | Alcaraz vs Medvedev', odds: '@1.60', result: 'LOSS', date: { el: '28/04', en: '28/04' } },
    { sport: '⚽', tag: 'Football', title: 'Over 2.5 | Barcelona vs Valencia', odds: '@1.55', result: 'WIN', date: { el: '27/04', en: '27/04' } },
    { sport: '🏀', tag: 'Basketball', title: 'Celtics -7.5 | Celtics vs Bucks', odds: '@1.88', result: 'WIN', date: { el: '26/04', en: '26/04' } },
    { sport: '⚽', tag: 'Football', title: 'Asian HCP -0.5 | PSG vs Nice', odds: '@2.05', result: 'WIN', date: { el: '25/04', en: '25/04' } },
  ],
}

export function localizeText(value: LocalizedText, language: SiteLanguage) {
  return value[language]
}