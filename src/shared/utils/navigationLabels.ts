import type { SchoolPage, Tab } from '../../types';

export function tabTitle(tab: Tab, page: SchoolPage = 'home') {
  if (tab === 'school' && page !== 'home') {
    return ({ timetable: 'Emploi du temps', attendance: 'Présences', learning: 'Notes publiées', transport: 'Transport par élève', messages: 'Messages' } as Record<Exclude<SchoolPage, 'home'>, string>)[page];
  }
  return ({ home: 'Accueil', students: 'Enfants', school: 'Vie scolaire', finance: 'Finances', reports: 'Rapports financiers', profile: 'Mon profil', portal: 'Portail web' } as Record<Tab, string>)[tab];
}

export function tabLabel(tab: Tab) {
  return ({ home: 'Accueil', students: 'Enfants', school: 'Vie scolaire', finance: 'Paiements', reports: 'Rapports', profile: 'Profil', portal: 'Portail' } as Record<Tab, string>)[tab];
}

export function tabGlyph(tab: Tab) {
  return ({ home: '⌂', students: '♙', school: '▦', finance: '▣', reports: '▥', profile: '♙', portal: '↗' } as Record<Tab, string>)[tab];
}
