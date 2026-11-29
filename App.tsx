import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { WebView } from 'react-native-webview';

const STORAGE_KEY = 'manahij.webAppUrl';
type Tab = 'home' | 'students' | 'finance' | 'reports' | 'portal';
type Student = { name: string; className: string; reference: string; balance: string; status: 'À jour' | 'À régler' };
const students: Student[] = [
  { name: 'Rihab Es-Sebaghi', className: 'CP-2', reference: 'CF-DJZCY4TBEDIL', balance: '750,00 MAD', status: 'À régler' },
  { name: 'Assia Aoudiy', className: 'CM2-1', reference: '2023_0000121', balance: '0,00 MAD', status: 'À jour' },
  { name: 'Aya Rami', className: '2BAC SPF-1', reference: '2023_0000414', balance: '850,00 MAD', status: 'À régler' },
  { name: 'Inas Arrab', className: '2BAC SPF-2', reference: '2023_0000423', balance: '0,00 MAD', status: 'À jour' },
];
const monthBars = [
  { label: 'Sept.', value: 42 }, { label: 'Oct.', value: 67 }, { label: 'Nov.', value: 88 },
  { label: 'Déc.', value: 55 }, { label: 'Janv.', value: 72 }, { label: 'Févr.', value: 34 },
];

export default function App() {
  const [url, setUrl] = useState('');
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<Tab>('home');
  const [studentQuery, setStudentQuery] = useState('');
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then(saved => {
      if (saved) { setUrl(saved); setDraft(saved); setTab('portal'); }
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const openPortal = async () => {
    const value = draft.trim().replace(/\/$/, '');
    let parsed: URL;
    try { parsed = new URL(value); }
    catch { setError('Saisissez l’adresse complète de votre école, par exemple https://ecole.example.'); return; }
    if (!['http:', 'https:'].includes(parsed.protocol) || !parsed.hostname || parsed.username || parsed.password) {
      setError('Cette adresse n’est pas valide. Utilisez une adresse http:// ou https:// sans identifiant intégré.'); return;
    }
    try { await AsyncStorage.setItem(STORAGE_KEY, value); setError(''); setUrl(value); setShowSettings(false); setTab('portal'); }
    catch { setError('Impossible d’enregistrer cette adresse sur l’appareil.'); }
  };
  const forgetPortal = async () => { await AsyncStorage.removeItem(STORAGE_KEY); setUrl(''); setDraft(''); setShowSettings(false); setTab('home'); };
  const visibleStudents = useMemo(() => students.filter(s => `${s.name} ${s.className} ${s.reference}`.toLowerCase().includes(studentQuery.toLowerCase())), [studentQuery]);

  if (loading) return <SafeAreaView style={styles.loading}><ActivityIndicator color={C.green} /></SafeAreaView>;

  return <SafeAreaView style={styles.root}>
    <StatusBar style="dark" />
    <View style={styles.topbar}>
      <View style={styles.logo}><Text style={styles.logoText}>M</Text></View>
      <View style={{ flex: 1 }}><Text style={styles.brand}>Manahij</Text><Text style={styles.brandSub}>ESPACE ÉDUCATION</Text></View>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel="Paramètres de connexion" style={styles.roundButton} onPress={() => { setDraft(url); setShowSettings(true); }}><Text style={styles.roundIcon}>⚙</Text></TouchableOpacity>
    </View>

    {showSettings || !url ? <ScrollView contentContainerStyle={styles.settingsPage} keyboardShouldPersistTaps="handled">
      <View style={styles.connectionHero}><View style={styles.connectionMark}><Text style={styles.connectionMarkText}>M</Text></View><Text style={styles.eyebrow}>VOTRE ESPACE ÉCOLE</Text><Text style={styles.pageTitle}>Connectez-vous à Manahij</Text><Text style={styles.muted}>Indiquez l’adresse fournie par votre établissement. Vous serez ensuite dirigé vers sa page de connexion sécurisée.</Text></View>
      <Text style={styles.label}>Adresse de l’application</Text>
      <TextInput accessibilityLabel="Adresse de l’application" autoCapitalize="none" autoCorrect={false} keyboardType="url" placeholder="https://votre-ecole.example" value={draft} onChangeText={setDraft} style={styles.input} />
      <Text style={styles.help}>Sur téléphone, utilisez l’adresse publique de votre école, pas « localhost ».</Text>
      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
      <TouchableOpacity accessibilityRole="button" onPress={openPortal} style={styles.primaryButton}><Text style={styles.primaryText}>{url ? 'Enregistrer et ouvrir mon espace' : 'Continuer vers la connexion'}</Text></TouchableOpacity>
      <View style={styles.privacyNote}><Text style={styles.privacyIcon}>✓</Text><Text style={styles.privacyText}>Vos identifiants de connexion ne sont pas enregistrés par cette application.</Text></View>
      {url ? <TouchableOpacity accessibilityRole="button" onPress={forgetPortal} style={styles.secondaryButton}><Text style={styles.dangerText}>Dissocier cette adresse</Text></TouchableOpacity> : null}
      {url ? <TouchableOpacity accessibilityRole="button" onPress={() => { setError(''); setShowSettings(false); }} style={styles.secondaryButton}><Text style={styles.secondaryText}>Retour à mon espace</Text></TouchableOpacity> : null}
    </ScrollView> : tab === 'portal' && url ? <WebView key={url} source={{ uri: url }} startInLoadingState renderLoading={() => <View style={styles.loading}><ActivityIndicator color={C.green} /></View>} onError={() => setError('Connexion impossible. Vérifiez l’adresse et votre réseau.')} sharedCookiesEnabled javaScriptEnabled domStorageEnabled /> : <>
      <View style={styles.screenHeader}><View><Text style={styles.eyebrow}>{tab === 'home' ? 'MANAHIJ SCHOOL PRIVATE' : 'ESPACE DE GESTION'}</Text><Text style={styles.pageTitle}>{tabTitle(tab)}</Text></View><View style={styles.schoolBadge}><Text style={styles.schoolDot}>●</Text><Text style={styles.schoolName}>MANAHIJ-HS</Text></View></View>
      <View style={styles.previewNote}><Text style={styles.previewMark}>i</Text><Text style={styles.previewText}>Maquette des écrans mobiles · chiffres d’exemple</Text></View>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {tab === 'home' && <HomeScreen go={setTab} />}
        {tab === 'students' && <StudentsScreen rows={visibleStudents} query={studentQuery} setQuery={setStudentQuery} />}
        {tab === 'finance' && <FinanceScreen />}
        {tab === 'reports' && <ReportsScreen />}
      </ScrollView>
      <View style={styles.bottomNav}>
        {(['home','students','finance','reports','portal'] as Tab[]).map(item => <TouchableOpacity key={item} accessibilityRole="tab" accessibilityState={{ selected: tab === item }} style={styles.navItem} onPress={() => item === 'portal' && !url ? setShowSettings(true) : setTab(item)}>
          <Text style={[styles.navGlyph, tab === item && styles.navGlyphActive]}>{tabGlyph(item)}</Text><Text style={[styles.navLabel, tab === item && styles.navLabelActive]}>{tabLabel(item)}</Text>
        </TouchableOpacity>)}
      </View>
    </>}
  </SafeAreaView>;
}

function HomeScreen({go}:{go:(tab:Tab)=>void}) {
  return <>
    <View style={styles.welcome}><View style={{flex:1}}><Text style={styles.welcomeCaption}>MARDI 24 NOVEMBRE</Text><Text style={styles.welcomeTitle}>Bonjour, OUIAME</Text><Text style={styles.welcomeSub}>Voici la situation de votre établissement.</Text></View><View style={styles.avatar}><Text style={styles.avatarText}>OH</Text></View></View>
    <View style={styles.sectionHeading}><Text style={styles.sectionTitle}>Vue d’ensemble</Text><Text style={styles.sectionHint}>2026 / 2027</Text></View>
    <View style={styles.metricGrid}><Metric label="Élèves actifs" value="486" icon="É" tone="green"/><Metric label="Encaissements du mois" value="144 173 MAD" icon="↗" tone="blue"/><Metric label="Reste à payer" value="62 450 MAD" icon="!" tone="amber"/><Metric label="Présence aujourd’hui" value="94 %" icon="✓" tone="violet"/></View>
    <View style={styles.sectionHeading}><Text style={styles.sectionTitle}>Accès rapide</Text></View>
    <View style={styles.quickGrid}><Quick label="Élèves" mark="É" onPress={()=>go('students')}/><Quick label="Paiements" mark="د" onPress={()=>go('finance')}/><Quick label="Rapports" mark="▥" onPress={()=>go('reports')}/></View>
    <View style={styles.panel}><View style={styles.panelHeading}><Text style={styles.sectionTitle}>Activité récente</Text><Text style={styles.liveDot}>● En direct</Text></View><ActivityRow title="Paiement reçu" detail="Rihab Es-Sebaghi · Frais annuels" amount="1 150 MAD"/><ActivityRow title="Nouveau paiement" detail="Aya Rami · Scolarité" amount="850 MAD"/><ActivityRow title="Présence enregistrée" detail="Classe CM2-1 · 28 élèves" amount="Aujourd’hui" last/></View>
  </>;
}
function StudentsScreen({rows,query,setQuery}:{rows:Student[];query:string;setQuery:(v:string)=>void}) {
  return <><Text style={styles.muted}>Retrouvez un élève par nom, classe ou référence.</Text><TextInput accessibilityLabel="Rechercher un élève" placeholder="Rechercher un élève…" value={query} onChangeText={setQuery} style={styles.input}/><View style={styles.filterRow}><Text style={styles.pillActive}>Tous · {rows.length}</Text><Text style={styles.pill}>À régler</Text><Text style={styles.pill}>À jour</Text></View><View style={styles.panel}>{rows.map((s,i)=><View key={s.reference} style={[styles.studentRow, i===rows.length-1&&styles.noBorder]}><View style={styles.studentAvatar}><Text style={styles.studentInitial}>{initials(s.name)}</Text></View><View style={{flex:1}}><Text style={styles.studentName}>{s.name}</Text><Text style={styles.studentMeta}>{s.className} · {s.reference}</Text></View><View style={styles.alignEnd}><Text style={[styles.studentBalance,s.status==='À régler'&&styles.amberText]}>{s.balance}</Text><Text style={[styles.status,s.status==='À régler'?styles.amberStatus:styles.greenStatus]}>{s.status}</Text></View></View>)}</View>{rows.length===0&&<Text style={styles.empty}>Aucun élève trouvé.</Text>}</>;
}
function FinanceScreen() {
  return <><Text style={styles.muted}>Suivi des règlements et des soldes de l’année scolaire.</Text><View style={styles.financeTotal}><Text style={styles.financeTotalLabel}>TOTAL ENCAISSÉ · NOVEMBRE</Text><Text style={styles.financeTotalValue}>144 173,00 MAD</Text><Text style={styles.financeTotalFoot}>86 règlements · comparaison au mois précédent +8,4 %</Text></View><View style={styles.metricGrid}><Metric label="Espèces" value="94 180 MAD" icon="E" tone="green"/><Metric label="Virement" value="24 743 MAD" icon="V" tone="blue"/><Metric label="Chèque" value="25 250 MAD" icon="C" tone="violet"/><Metric label="Annulés" value="2" icon="↶" tone="amber"/></View><View style={styles.panel}><View style={styles.panelHeading}><Text style={styles.sectionTitle}>Derniers encaissements</Text><Text style={styles.linkText}>Tout voir</Text></View><ActivityRow title="Rihab Es-Sebaghi" detail="Frais annuels · Espèces" amount="1 150 MAD"/><ActivityRow title="Aya Rami" detail="Scolarité · Chèque" amount="850 MAD"/><ActivityRow title="Inas Arrab" detail="Scolarité · Virement" amount="1 000 MAD" last/></View></>;
}
function ReportsScreen() {
  return <><Text style={styles.muted}>Indicateurs financiers de votre établissement.</Text><View style={styles.periodRow}><Text style={styles.pillActive}>Cette semaine</Text><Text style={styles.pill}>Ce mois</Text><Text style={styles.pill}>Cette année</Text></View><View style={styles.metricGrid}><Metric label="Encaissements" value="144 173 MAD" icon="↗" tone="green"/><Metric label="Décaissements" value="18 420 MAD" icon="↘" tone="amber"/><Metric label="Différence nette" value="125 753 MAD" icon="=" tone="blue"/><Metric label="Impayés" value="62 450 MAD" icon="!" tone="violet"/></View><View style={styles.panel}><View style={styles.panelHeading}><Text style={styles.sectionTitle}>Encaissements par mois</Text><Text style={styles.sectionHint}>MAD</Text></View><View style={styles.chart}>{monthBars.map(bar=><View key={bar.label} style={styles.chartItem}><Text style={styles.chartValue}>{bar.value===88?'144k':bar.value===67?'121k':bar.value===72?'130k':'—'}</Text><View style={styles.chartTrack}><View style={[styles.chartBar,{height:`${bar.value}%`}]} /></View><Text style={styles.chartLabel}>{bar.label}</Text></View>)}</View></View><View style={styles.panel}><Text style={styles.sectionTitle}>Encaissements annulés</Text><ActivityRow title="Reçu REC-2026-0041" detail="Motif : erreur de saisie · 18 nov." amount="350 MAD" last/></View></>;
}
function Metric({label,value,icon,tone}:{label:string;value:string;icon:string;tone:string}){return <View style={styles.metric}><View style={[styles.metricIcon,{backgroundColor:tones[tone].bg}]}><Text style={{color:tones[tone].fg,fontWeight:'800'}}>{icon}</Text></View><Text style={styles.metricLabel}>{label}</Text><Text style={styles.metricValue}>{value}</Text></View>}
function Quick({label,mark,onPress}:{label:string;mark:string;onPress:()=>void}){return <TouchableOpacity onPress={onPress} style={styles.quick}><View style={styles.quickMark}><Text style={styles.quickMarkText}>{mark}</Text></View><Text style={styles.quickLabel}>{label}</Text><Text style={styles.quickArrow}>↗</Text></TouchableOpacity>}
function ActivityRow({title,detail,amount,last=false}:{title:string;detail:string;amount:string;last?:boolean}){return <View style={[styles.activityRow,last&&styles.noBorder]}><View style={styles.activityMark}><Text style={styles.activityMarkText}>{title.startsWith('Paiement')?'✓':title.startsWith('Nouveau')?'↗':'•'}</Text></View><View style={{flex:1}}><Text style={styles.activityTitle}>{title}</Text><Text style={styles.activityDetail}>{detail}</Text></View><Text style={styles.activityAmount}>{amount}</Text></View>}
function tabTitle(tab:Tab){return ({home:'Accueil',students:'Élèves',finance:'Finances',reports:'Rapports financiers',portal:'Portail web'} as Record<Tab,string>)[tab]}
function tabLabel(tab:Tab){return ({home:'Accueil',students:'Élèves',finance:'Finances',reports:'Rapports',portal:'Portail'} as Record<Tab,string>)[tab]}
function tabGlyph(tab:Tab){return ({home:'⌂',students:'♙',finance:'▣',reports:'▥',portal:'↗'} as Record<Tab,string>)[tab]}
function initials(name:string){return name.split(/\s+/).slice(0,2).map(v=>v[0]).join('').toUpperCase()}

const C={green:'#117d72',dark:'#163f3a',text:'#1d3735',muted:'#758784',border:'#e2ebe7',canvas:'#f4f7f5',white:'#ffffff'};
const tones:Record<string,{bg:string;fg:string}>={green:{bg:'#e3f3ec',fg:'#117d72'},blue:{bg:'#e9efff',fg:'#526fc2'},amber:{bg:'#fff2dc',fg:'#b77818'},violet:{bg:'#f0ebff',fg:'#7958bd'}};
const styles=StyleSheet.create({
 root:{flex:1,backgroundColor:C.canvas},loading:{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:C.canvas},topbar:{height:65,backgroundColor:C.white,borderBottomWidth:1,borderBottomColor:C.border,flexDirection:'row',alignItems:'center',paddingHorizontal:17,gap:11},logo:{width:39,height:39,backgroundColor:C.green,borderRadius:13,alignItems:'center',justifyContent:'center'},logoText:{fontSize:22,fontWeight:'900',color:C.white},brand:{fontSize:17,fontWeight:'800',color:C.dark},brandSub:{fontSize:9,letterSpacing:1.3,color:C.muted,marginTop:2},roundButton:{width:38,height:38,borderWidth:1,borderColor:C.border,borderRadius:13,alignItems:'center',justifyContent:'center'},roundIcon:{fontSize:17,color:C.green},
 screenHeader:{paddingHorizontal:19,paddingTop:18,paddingBottom:12,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},eyebrow:{color:C.green,fontSize:9,fontWeight:'800',letterSpacing:1.5,marginBottom:5},pageTitle:{fontSize:24,fontWeight:'800',letterSpacing:-.6,color:C.dark},schoolBadge:{flexDirection:'row',alignItems:'center',gap:6,paddingHorizontal:10,paddingVertical:8,borderRadius:20,borderWidth:1,borderColor:C.border,backgroundColor:C.white},schoolDot:{fontSize:9,color:'#51a58e'},schoolName:{fontSize:10,fontWeight:'700',color:C.dark},previewNote:{marginHorizontal:17,marginBottom:12,paddingHorizontal:12,paddingVertical:9,borderRadius:10,backgroundColor:'#fff7e8',flexDirection:'row',alignItems:'center',gap:8},previewMark:{width:17,height:17,textAlign:'center',textAlignVertical:'center',fontSize:11,fontWeight:'800',color:'#986617',borderRadius:9,borderWidth:1,borderColor:'#d9b263'},previewText:{fontSize:11,color:'#86652c',fontWeight:'600'},content:{paddingHorizontal:17,paddingBottom:24},welcome:{backgroundColor:C.dark,borderRadius:18,padding:18,flexDirection:'row',alignItems:'center',marginBottom:21},welcomeCaption:{fontSize:9,color:'#8ed0bb',fontWeight:'700',letterSpacing:1.4},welcomeTitle:{fontSize:20,color:C.white,fontWeight:'800',marginTop:8},welcomeSub:{color:'#d1e1dc',fontSize:12,marginTop:5,lineHeight:17},avatar:{width:42,height:42,borderRadius:21,backgroundColor:'#e4f3ed',alignItems:'center',justifyContent:'center'},avatarText:{color:C.green,fontSize:13,fontWeight:'800'},sectionHeading:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:11,marginTop:4},sectionTitle:{fontSize:14,fontWeight:'800',color:C.dark},sectionHint:{fontSize:10,color:C.muted},metricGrid:{flexDirection:'row',flexWrap:'wrap',gap:10,marginBottom:17},metric:{width:'48%',flexGrow:1,minHeight:100,backgroundColor:C.white,borderRadius:14,borderWidth:1,borderColor:C.border,padding:12},metricIcon:{width:27,height:27,borderRadius:9,alignItems:'center',justifyContent:'center',marginBottom:9},metricLabel:{fontSize:10,color:C.muted,marginBottom:4},metricValue:{fontSize:14,fontWeight:'800',color:C.dark},quickGrid:{flexDirection:'row',gap:9,marginBottom:17},quick:{flex:1,backgroundColor:C.white,borderRadius:14,borderWidth:1,borderColor:C.border,padding:11,minHeight:83},quickMark:{height:27,width:27,borderRadius:9,backgroundColor:'#e3f3ec',alignItems:'center',justifyContent:'center',marginBottom:8},quickMarkText:{fontWeight:'800',color:C.green},quickLabel:{fontSize:10,fontWeight:'700',color:C.dark},quickArrow:{position:'absolute',right:10,top:10,color:C.muted,fontSize:12},panel:{backgroundColor:C.white,borderRadius:15,borderWidth:1,borderColor:C.border,paddingHorizontal:13,paddingTop:14,paddingBottom:4,marginBottom:13},panelHeading:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:4},liveDot:{fontSize:9,color:C.green,fontWeight:'700'},activityRow:{minHeight:63,flexDirection:'row',alignItems:'center',gap:9,borderBottomWidth:1,borderBottomColor:'#edf1ef'},activityMark:{width:29,height:29,borderRadius:10,backgroundColor:'#eaf5ef',alignItems:'center',justifyContent:'center'},activityMarkText:{fontWeight:'800',color:C.green},activityTitle:{fontSize:11,fontWeight:'700',color:C.text},activityDetail:{fontSize:9,color:C.muted,marginTop:4},activityAmount:{fontSize:10,fontWeight:'800',color:C.dark},noBorder:{borderBottomWidth:0},
 bottomNav:{minHeight:63,backgroundColor:C.white,borderTopWidth:1,borderTopColor:C.border,flexDirection:'row',alignItems:'center',justifyContent:'space-around',paddingBottom:3},navItem:{alignItems:'center',justifyContent:'center',minWidth:55,paddingVertical:5,gap:3},navGlyph:{fontSize:18,color:'#84948f'},navGlyphActive:{color:C.green},navLabel:{fontSize:9,fontWeight:'600',color:'#84948f'},navLabelActive:{color:C.green,fontWeight:'800'},muted:{fontSize:12,color:C.muted,lineHeight:18,marginBottom:13},input:{height:46,borderRadius:12,borderWidth:1,borderColor:'#d8e4de',backgroundColor:C.white,paddingHorizontal:13,fontSize:13,color:C.text,marginBottom:12},filterRow:{flexDirection:'row',gap:7,marginBottom:13},pill:{paddingHorizontal:12,paddingVertical:7,borderRadius:20,overflow:'hidden',backgroundColor:'#eaf0ed',color:C.muted,fontSize:10,fontWeight:'700'},pillActive:{paddingHorizontal:12,paddingVertical:7,borderRadius:20,overflow:'hidden',backgroundColor:C.dark,color:C.white,fontSize:10,fontWeight:'700'},studentRow:{minHeight:69,flexDirection:'row',alignItems:'center',gap:9,borderBottomWidth:1,borderBottomColor:'#edf1ef'},studentAvatar:{width:34,height:34,borderRadius:12,backgroundColor:'#e5f2ec',alignItems:'center',justifyContent:'center'},studentInitial:{color:C.green,fontSize:10,fontWeight:'800'},studentName:{fontSize:11,fontWeight:'800',color:C.dark},studentMeta:{fontSize:9,color:C.muted,marginTop:4},alignEnd:{alignItems:'flex-end',gap:5},studentBalance:{fontSize:10,fontWeight:'800',color:C.dark},amberText:{color:'#ad6c0f'},status:{fontSize:9,fontWeight:'700'},amberStatus:{color:'#ad6c0f'},greenStatus:{color:C.green},empty:{fontSize:12,color:C.muted,textAlign:'center',padding:20},
 financeTotal:{backgroundColor:C.dark,borderRadius:16,padding:18,marginBottom:12},financeTotalLabel:{fontSize:9,letterSpacing:1.2,fontWeight:'700',color:'#9bd3c2'},financeTotalValue:{fontSize:24,fontWeight:'900',color:C.white,marginTop:9},financeTotalFoot:{fontSize:10,color:'#d2e4df',marginTop:6},periodRow:{flexDirection:'row',gap:7,marginBottom:13},chart:{height:150,flexDirection:'row',justifyContent:'space-around',alignItems:'flex-end',paddingTop:15},chartItem:{flex:1,alignItems:'center',height:'100%',justifyContent:'flex-end'},chartValue:{fontSize:8,color:C.muted,marginBottom:4},chartTrack:{height:100,width:20,backgroundColor:'#edf3f0',borderRadius:8,justifyContent:'flex-end',overflow:'hidden'},chartBar:{width:'100%',backgroundColor:'#54aa91',borderRadius:8},chartLabel:{fontSize:8,color:C.muted,marginTop:5},linkText:{fontSize:10,color:C.green,fontWeight:'700'},
 settingsPage:{padding:22,paddingTop:30,flexGrow:1},connectionHero:{alignItems:'flex-start',marginBottom:10},connectionMark:{width:58,height:58,borderRadius:19,backgroundColor:'#e3f3ec',alignItems:'center',justifyContent:'center',marginBottom:22},connectionMarkText:{fontSize:30,fontWeight:'900',color:C.green},privacyNote:{flexDirection:'row',alignItems:'flex-start',gap:9,backgroundColor:'#edf6f1',borderRadius:12,padding:13,marginTop:16},privacyIcon:{width:19,height:19,borderRadius:10,overflow:'hidden',textAlign:'center',textAlignVertical:'center',fontWeight:'800',fontSize:12,color:C.green,backgroundColor:'#d8eee3'},privacyText:{flex:1,fontSize:11,lineHeight:17,color:C.dark},label:{fontSize:11,fontWeight:'700',color:C.dark,marginBottom:7,marginTop:20},help:{fontSize:11,lineHeight:17,color:C.muted,marginTop:3},primaryButton:{height:49,borderRadius:12,backgroundColor:C.green,alignItems:'center',justifyContent:'center',marginTop:17},primaryText:{color:C.white,fontSize:13,fontWeight:'800'},secondaryButton:{height:44,borderRadius:12,borderWidth:1,borderColor:C.border,backgroundColor:C.white,alignItems:'center',justifyContent:'center',marginTop:11},secondaryText:{color:C.dark,fontSize:12,fontWeight:'700'},dangerText:{color:'#b33b3b',fontSize:12,fontWeight:'700'},error:{color:'#b33b3b',fontSize:12,marginTop:7},
});

