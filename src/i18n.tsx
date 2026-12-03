import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text as NativeText, useWindowDimensions } from 'react-native';
import type { TextProps } from 'react-native';
import { useLocales } from 'expo-localization';
import { typography } from './theme';

export type Language = 'fr' | 'en';
const LanguageContext = createContext<Language>('fr');
const LanguageSetterContext = createContext<(language: Language) => void>(() => undefined);
const LANGUAGE_STORAGE_KEY = 'campusflow.language.v1';

const en: Record<string, string> = {
  'ESPACE DE GESTION':'MANAGEMENT SPACE',
  'Espace famille':'Family space',
  'Votre établissement':'Your school',
  'Dossier financier':'Payment record',
  'Dossier financier sélectionné':'Selected payment record',
  'Année non définie':'School year not set',
  'Année scolaire indisponible':'School year unavailable',
  'Aucune année scolaire n’est configurée pour cet établissement.':'No school year has been configured for this school.',
  'Ouvrir les messages':'Open messages',
  'Retour aux rubriques scolaires':'Back to school services',
  'Retour à la liste des élèves':'Back to children list',
  'Retour à l’écran précédent':'Back to previous screen',
  'Aucune donnée financière à afficher.':'No payment information to display.',
  'Aucun élève trouvé.':'No children found.',
  'Aucun cours à afficher':'No classes to show',
  'Les cours publiés par votre établissement apparaîtront ici.':'Classes published by your school will appear here.',
  'Période non précisée':'Period not specified',
  'Aucune facture pour cette année scolaire.':'No invoices for this school year.',
  'Aucun paiement enregistré pour cette année scolaire.':'No payments recorded for this school year.',
  'Rechercher un élève':'Search for a child',
  'Ouvrir le menu':'Open menu',
  'Ouvrir mon profil':'Open my profile',
  'COMPTE CAMPUSFLOW':'CAMPUSFLOW ACCOUNT',
  'Établissement':'School',
  'Aucun établissement sélectionné':'No school selected',
  'Adresse e-mail':'Email address',
  'Sécurité du compte':'Account security',
  'Choisissez un mot de passe d’au moins 8 caractères, avec des lettres et des chiffres.':'Choose a password with at least 8 characters, including letters and numbers.',
  'Mot de passe actuel':'Current password',
  'Saisissez votre mot de passe actuel':'Enter your current password',
  'Nouveau mot de passe':'New password',
  '8 caractères minimum':'At least 8 characters',
  'Confirmer le nouveau mot de passe':'Confirm new password',
  'Répétez le nouveau mot de passe':'Re-enter your new password',
  'Utilisez au moins 8 caractères, avec des lettres et des chiffres.':'Use at least 8 characters, including letters and numbers.',
  'Les mots de passe ne correspondent pas.':'Passwords do not match.',
  'Modifier le mot de passe':'Change password',
  'Se déconnecter':'Sign out',
  'Afficher le mot de passe':'Show password',
  'Masquer le mot de passe':'Hide password',
  'ESPACE FAMILLE':'FAMILY SPACE',
  'Bienvenue sur votre espace scolaire':'Welcome to your school space',
  'Suivez votre scolarité, consultez vos résultats et restez informé.':'Follow your school life, check your results, and stay informed.',
  'Parents et élèves':'Parents and students',
  'Connectez-vous':'Sign in',
  'Saisissez les identifiants fournis par votre établissement pour continuer.':'Enter the login details provided by your school to continue.',
  ' sur ':' of ',
  'GESTION SCOLAIRE':'SCHOOL MANAGEMENT',
  'ESPACE MANAHIJ':'MANAHIJ SPACE',
  'Accueil':'Home',
  'Élèves':'Children',
  'Enfants':'Children',
  'École':'School',
  'Vie scolaire':'School life',
  'Suivi scolaire':'School life',
  'Finances':'Payments',
  'Rapports':'Reports',
  'Rapports financiers':'Financial reports',
  'Mon profil':'My profile',
  'Profil':'Profile',
  'Cours':'Classes',
  'Bonjour,':'Hello,',
  'Messages':'Messages',
  'Portail':'Portal',
  'Portail web':'Web portal',
  'Accès rapides':'Quick access',
  'Vue d’ensemble':'Overview',
  'Bonjour, ':'Good morning, ',
  'bienvenue':'welcome',
  'Retrouvez vos rubriques et les informations de votre établissement.':'Access your school information and services.',
  'Rechercher un dossier':'Find a student record',
  'Cours et messages':'Classes and messages',
  'Encaissements':'Payments received',
  'Suivi des périodes':'Period overview',
  'Élèves actifs':'Active students',
  'Encaissements du mois':'Payments this month',
  'Décaissements du mois':'Expenses this month',
  'Solde net du mois':'Net balance this month',
  'Année scolaire':'School year',
  'VOTRE ESPACE ÉCOLE':'YOUR SCHOOL SPACE',
  'Connexion sécurisée':'Secure sign-in',
  'Suivi':'School life',
  'Paiements':'Payments',
  'Classes':'Classes',
  'Consulter leurs dossiers':'View their records',
  'Emploi du temps et résultats':'Timetable and results',
  'Échanger avec l’établissement':'Contact your school',
  'Identifiant':'Username',
  'Mot de passe':'Password',
  'Votre identifiant':'Your username',
  'Votre mot de passe':'Your password',
  'Afficher':'Show',
  'Masquer':'Hide',
  'Se connecter':'Sign in',
  'Vos identifiants sont transmis de façon sécurisée. Le mot de passe n’est pas enregistré sur cet appareil.':'Your sign-in details are sent securely. Your password is not stored on this device.',
  'Configuration de l’établissement':'School setup',
  'CONFIGURATION DE L’ÉTABLISSEMENT':'SCHOOL SETUP',
  'Connectez votre école':'Connect your school',
  'Saisissez l’adresse de votre établissement pour accéder à votre espace CampusFlow.':'Enter your school address to access CampusFlow.',
  'Adresse de l’application':'App address',
  'Continuer':'Continue',
  'Retour':'Back',
  'Dissocier cette école':'Unlink this school',
  'Un espace simple et sécurisé pour votre établissement.':'A simple, secure space for your school.',
  'Utilisez l’adresse HTTPS publique de votre école. Sur un téléphone, « localhost » ne désigne pas votre ordinateur.':'Use your school’s public HTTPS address. On a phone, “localhost” does not point to your computer.',
  'Votre mot de passe n’est pas enregistré. Le jeton de session est conservé dans le stockage sécurisé de l’appareil.':'Your password is not saved. Your session token is kept in your device’s secure storage.',
  'Les résultats suivent les droits de votre compte.':'The results shown depend on your account access.',
  'Nom, classe ou référence…':'Name, class or reference…',
  'Mise à jour…':'Updating…',
  'sur':'of',
  'Chargement…':'Loading…',
  'Charger la suite':'Load more',
  'Facturé':'Billed',
  'Payé':'Paid',
  'Solde':'Balance',
  'Ouvrir le dossier financier':'View payment record',
  'Le solde tient compte des règlements et remises actifs.':'The balance includes recorded payments and discounts.',
  'Classe non définie':'Class not set',
  'Accédez directement à chaque rubrique scolaire.':'Go directly to each school service.',
  'Emploi du temps':'Timetable',
  'Présences':'Attendance',
  'Notes publiées':'Published grades',
  'Transport par élève':'Transport by student',
  'Messages reçus':'Inbox',
  'Cours, horaires et classes':'Classes and schedules',
  'Choisir un élève pour consulter son suivi':'Choose a child to view their record',
  'Choisir un élève pour consulter ses notes':'Choose a child to view their grades',
  'Boîte de réception à jour':'Your inbox is up to date',
  'Cours et horaires':'Classes and schedules',
  'Aucun créneau disponible pour ce compte.':'No timetable entries are available.',
  'Période : ':'Period: ',
  'Justifiée':'Excused',
  'Aucune présence pour cette période.':'No attendance for this period.',
  'Aucune note publiée pour cet élève.':'No grades have been published for this student.',
  'Aucun élève avec transport actif pour ce mois.':'No students have active transport this month.',
  'Aucun message reçu.':'No messages received.',
  'Lu':'Read',
  'Non lu':'Unread',
  'Choisir un élève':'Choose a child',
  'Sélectionnez un élève pour afficher ses présences.':'Select a child to view attendance.',
  'Sélectionnez un élève pour afficher ses notes publiées.':'Select a child to view published grades.',
  'Ouvrir la liste des élèves':'Open children list',
  'Circuit non affecté':'Route not assigned',
  'Tarif non défini':'No fare set',
  'non lus':'unread',
  'non lu':'unread',
  'consulter la boîte':'open inbox',
  'Langue':'Language',
  
  'Anglais':'English',
  'Fermer le menu':'Close menu',
  'Changer de langue':'Change language',
  'Mon espace':'My account',
  'Fermer':'Close',
  'Une erreur est survenue.':'Something went wrong.',
  'Votre session a expiré. Connectez-vous de nouveau.':'Your session has expired. Please sign in again.',
  'Connexion impossible pour vérifier votre session. Vérifiez le réseau puis reconnectez-vous.':'Unable to verify your session. Check your connection and sign in again.',
  'Le stockage sécurisé est indisponible. Connectez-vous de nouveau sur cet appareil.':'Secure storage is unavailable. Please sign in again on this device.',
  'Aucun établissement actif n’est associé à ce compte.':'No active school is linked to this account.',
  'Reçu PDF indisponible':'Receipt PDF unavailable',
  'Transport actif':'Active transport'

};

Object.assign(en, {
  'échanges':'payments',
  'Classes':'Classes',
  'Espace de gestion':'Management space',
  'Total facturé':'Total billed',
  'Total réglé':'Total paid',
  'Solde restant':'Balance due',
  'Factures':'Invoices',
  'Historique des paiements':'Payment history',
  'Chargement du dossier de ':'Loading the payment record for ',
  'Annulé':'Cancelled',
  'Montant ':'Amount ',
  'Motif : ':'Reason: ',
  'Non précisé':'Not specified',
  'Préparation…':'Preparing…',
  'Enregistrer en PDF':'Save as PDF',
  'Partager le PDF':'Share PDF',
  'Facturé ':'Billed ',
  'Réglé ':'Paid ',
  'Reste ':'Due ',
  'Espèces':'Cash',
  'Virement':'Bank transfer',
  'Chèque':'Cheque',
  'Accédez directement à chaque rubrique scolaire.':'Open your school services.',
  'Cours':'Class',
  'Matière':'Subject',
  'Votre compte ne dispose pas de l’autorisation de consulter le transport.':'Your account cannot view transport information.',
  'élèves actifs':'active children',
  'non lus':'unread',
  'non lu':'unread',
  'Ouvrir le dossier financier':'View payment details',
  'Retour':'Back',
  'Retrouvez facilement les informations scolaires de votre famille.':'Quick access to your family’s school information.',
  'Consulter leurs dossiers':'View their records',
  'Emploi du temps et résultats':'Timetable and grades',
  'Échanger avec l’établissement':'Message your school',
  'Votre mot de passe a été modifié. Les autres appareils devront se reconnecter.':'Your password has been changed. Other devices will need to sign in again.',
  'Le nouveau mot de passe doit contenir au moins 8 caractères, une lettre et un chiffre.':'The new password must contain at least 8 characters, including a letter and a number.',
  'La confirmation ne correspond pas au nouveau mot de passe.':'The confirmation does not match the new password.',
  'Sélectionnez un enfant':'Select a child',
  'Ouvrir la liste des enfants':'Open children list',
  'Aucune observation enregistrée.':'No notes recorded.'

});

Object.assign(en, {
  'ESPACE FAMILLE':'FAMILY SPACE',
  'Voir mes enfants':'View my children',
  'Accès rapides':'Quick access',
  'Tout votre espace':'Your space at a glance',
  'Mes enfants':'My children',
  'Mon profil':'My profile',
  'Retrouvez les informations de vos enfants et accédez à leur dossier.':'Find your children’s information and open their records.',
  'Choisissez un profil pour consulter son suivi.':'Choose a profile to view their school record.',
  'Ouvre le dossier financier':'Opens the payment record',
  'Aucun élève trouvé.':'No students found.',
  'Tout votre suivi scolaire, au même endroit':'Your family’s school life, in one place',
  'Tout le suivi scolaire, au même endroit':'Your family’s school life, in one place'
});
Object.assign(en, {
  'ESPACE PARENTS & ÉLÈVES':'PARENT & STUDENT SPACE',
  'Menu':'Menu',
  'Accédez rapidement à votre espace CampusFlow.':'Quick access to your CampusFlow space.',
  'Compte famille':'Family account',
  'Compte CampusFlow':'CampusFlow account',
  'Navigation':'Navigation',
  'Préférences':'Preferences',
  'Choisissez la langue de l’application.':'Choose your app language.',
  'Français':'French',
  'Accueil':'Home',
  'Mes enfants':'My children',
  'Vie scolaire':'School life',
  'Messages':'Messages',
  'Mon profil':'My profile',
  'Fermer le menu':'Close menu',
  'Ouvrir le menu':'Open menu',
  'Bonjour,':'Hello,',
  'Bienvenue dans votre espace scolaire':'Welcome to your school space',
  'Consultez la scolarité de vos enfants, échangez avec leur établissement et retrouvez les informations utiles.':'Follow your children’s school life, contact their school, and find useful information.',
  'Accès rapides':'Quick access',
  'Emploi du temps':'Timetable',
  'Notes et résultats':'Grades and results',
  'Présences et retards':'Attendance',
  'Paiements':'Payments',
  'Transport scolaire':'School transport',
  'Prochains cours':'Upcoming classes',
  'Voir tout':'See all',
  'Aucun cours communiqué pour le moment.':'No classes have been shared yet.',
  'Choisissez un enfant pour consulter ses résultats.':'Choose a child to view their grades.',
  'Choisissez un enfant pour consulter ses présences.':'Choose a child to view their attendance.',
  'CAMPUSFLOW · ESPACE FAMILLE':'CAMPUSFLOW · FAMILY SPACE',
  'BIENVENUE':'WELCOME',
  'Ignorer':'Skip',
  'Suivant':'Next',
  'Commencer':'Get started',
  'Écran':'Screen',
  'Présentation de l’application':'App introduction',
  'Votre espace scolaire':'Your school space',
  'Un suivi clair au quotidien':'A clear daily overview',
  'Tout reste à portée de main':'Everything within reach',
  'Bienvenue sur CampusFlow':'Welcome to CampusFlow',
  'Retrouvez les informations de votre école et de votre famille dans une seule application.':'Find your school and family information in one app.',
  'Suivez la vie scolaire':'Keep up with school life',
  'Consultez les emplois du temps, les résultats, les présences et les informations de vos enfants.':'View your children’s timetables, grades, attendance and school updates.',
  'Restez en lien avec l’école':'Stay connected with your school',
  'Retrouvez les messages de l’établissement et consultez les informations de paiement disponibles.':'Read school messages and check available payment information.',
  'Bienvenue 👋':'Welcome 👋',
  'Accédez à votre espace scolaire':'Sign in to your school account',
  'Identifiant (e-mail ou CIN)':'Username (email or ID number)',
  'Vos accès sont transmis de façon sécurisée.':'Your sign-in details are transmitted securely.',
  'ÉCOLE':'SCHOOL'
});
export function t(language: Language, value: string): string { return language === 'fr' ? value : (en[value] ?? value); }
export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const locales = useLocales();
  const deviceLanguage: Language = locales[0]?.languageCode?.toLowerCase().startsWith('en') ? 'en' : 'fr';
  const [language, setLanguage] = useState<Language>(deviceLanguage);
  useEffect(() => {
    let alive = true;
    void AsyncStorage.getItem(LANGUAGE_STORAGE_KEY).then(saved => {
      if (alive && (saved === 'fr' || saved === 'en')) setLanguage(saved);
    }).catch(() => undefined);
    return () => { alive = false; };
  }, []);
  const chooseLanguage = (next: Language) => {
    setLanguage(next);
    void AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, next).catch(() => undefined);
  };
  return <LanguageSetterContext.Provider value={chooseLanguage}><LanguageContext.Provider value={language}>{children}</LanguageContext.Provider></LanguageSetterContext.Provider>;
}
export function useLanguage() { return useContext(LanguageContext); }
export function useSetLanguage() { return useContext(LanguageSetterContext); }
export function translateNode(value: React.ReactNode, language: Language): React.ReactNode {
  if (typeof value === 'string') return t(language, value);
  if (Array.isArray(value)) return value.map(child => translateNode(child, language));
  return value;
}
export function Text({ children, ...props }: TextProps) {
  const language = useLanguage();
  const { width } = useWindowDimensions();
  const scale = Math.min(1.06, Math.max(0.92, width / 390));
  const responsiveTextStyle = useMemo(() => {
    const flattened = StyleSheet.flatten(props.style);
    if (!flattened) return { fontFamily: typography.family };
    const fontSize = typeof flattened.fontSize === 'number' ? Math.max(9, Math.round(flattened.fontSize * scale)) : undefined;
    const lineHeight = typeof flattened.lineHeight === 'number' ? Math.max(fontSize ? fontSize + 3 : 12, Math.round(flattened.lineHeight * scale)) : undefined;
    return { ...flattened, fontFamily: typography.family, ...(fontSize ? { fontSize } : {}), ...(lineHeight ? { lineHeight } : {}) };
  }, [props.style, scale]);
  return <NativeText {...props} style={responsiveTextStyle}>{translateNode(children, language)}</NativeText>;
}


