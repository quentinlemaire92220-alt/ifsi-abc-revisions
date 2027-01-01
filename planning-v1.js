(()=>{'use strict';
const $=id=>document.getElementById(id);
const SECTION='planningPromo';
const NAV_ID='vPlanningNav';
const K_PROMO='ifsiabc_planning_promo_v1';
const K_WEEK='ifsiabc_planning_week_v1';
const K_SUBGROUP='ifsiabc_planning_subgroup_v1';
const K_TIER='ifsiabc_planning_tier_v1';
const K_DAY='ifsiabc_planning_day_v1';
const K_SNAPSHOT='ifsiabc_planning_snapshot_v1';
const K_PENDING='ifsiabc_planning_changes_pending_v1';
const UPDATED_AT='2026-11-04';
const SOURCE='CFDC - IFSI Antoine Béclère • Promotion 2026/2029 • Planning prévisionnel';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let promo=(window.IFSI_PROGRESS_STORAGE||localStorage).getItem(K_PROMO)==='A'?'A':'B';
let subgroup=(window.IFSI_PROGRESS_STORAGE||localStorage).getItem(K_SUBGROUP)||'all';
let tier=['1','2','3'].includes((window.IFSI_PROGRESS_STORAGE||localStorage).getItem(K_TIER))?(window.IFSI_PROGRESS_STORAGE||localStorage).getItem(K_TIER):'all';
function subgroupOptions(){return promo==='A'?['all','A1','A2']:['all','B1','B2']}
function subgroupLabel(x){return x==='all'?'Tous':x}
function validSubgroup(){if(!subgroupOptions().includes(subgroup)){subgroup='all';(window.IFSI_PROGRESS_STORAGE||localStorage).setItem(K_SUBGROUP,subgroup)}}
function validTier(){if(!['all','1','2','3'].includes(tier)){tier='all';(window.IFSI_PROGRESS_STORAGE||localStorage).setItem(K_TIER,tier)}}

const WEEKS=[
 {id:'S5',label:'S5',start:'2026-09-28',end:'2026-10-02',range:'28 sept. - 2 oct.',events:[
  {date:'2026-09-28',start:'08:30',end:'12:30',promo:'all',ue:'UE B1 S1',type:'CM',title:'Appareil digestif',courseId:'systeme_digestif',room:'Amphi KB',teacher:'V Petit'},
  {date:'2026-09-28',start:'13:30',end:'16:30',promo:'all',ue:'UE B1 S1',type:'CM',title:'Maladies rhumato et inflammatoires',courseId:'rhumatismes_inflammatoires',room:'Amphi KB',teacher:'S Bitoun'},
  {date:'2026-09-29',start:'08:30',end:'12:30',promo:'all',ue:'UE B1 S1',type:'CM',title:'Appareil urinaire',courseId:'systeme_urinaire',room:'Amphi KB',teacher:'V Petit'},
  {date:'2026-09-29',start:'13:30',end:'17:30',promo:'all',ue:'UE B1 S1',type:'CM',title:'Infections bactériennes et virales, IST bactériennes',room:'Amphi KB',teacher:'M Dorbet • N Bourgeois'},
  {date:'2026-09-30',start:'09:00',end:'12:30',promo:'A',ue:'UE B3 S1',type:'TD',title:'Introduction aux plaies et pansements',room:'S10',teacher:'Mme Ecorcheville'},
  {date:'2026-09-30',start:'09:00',end:'12:00',promo:'B',ue:'UE B3 S1',type:'TD',title:'Repérage PSSM',room:'S11',teacher:'LBN'},
  {date:'2026-09-30',start:'13:30',end:'14:00',promo:'all',ue:'',type:'Info',title:'Présentation plateforme MyK',room:'Amphi ABC',teacher:'A Fournier - secrétaire'},
  {date:'2026-09-30',start:'14:00',end:'15:30',promo:'all',ue:'',type:'Info',title:'Élections des délégués',room:'Amphi ABC',teacher:'Frs 1èreA'},
  {date:'2026-09-30',start:'15:30',end:'16:30',promo:'all',ue:'UE E3 S1',type:'TD',title:'Présentation Blason collectif de promotion',room:'Amphi ABC',teacher:'P Quach • Frs 1èreA'},
  {date:'2026-09-30',start:'16:30',end:'17:00',promo:'all',ue:'UE E3 S1',type:'Asynchrone',title:'Test de personnalité (Big Five)',room:'Distanciel',teacher:''},
  {date:'2026-10-01',start:'09:00',end:'10:30',promo:'all',ue:'UE B1 S1',type:'CM',title:'Appareil respiratoire',courseId:'systeme_respiratoire',room:'Amphi KB',teacher:'S Dulong'},
  {date:'2026-10-01',start:'10:30',end:'12:30',promo:'all',ue:'UE A1 S1',type:'CM',title:'Fondamentaux, modèles conceptuelles et cliniques',room:'Amphi KB',teacher:'Mme Pierre'},
  {date:'2026-10-01',start:'13:30',end:'15:30',promo:'all',ue:'UE A1 S1',type:'CM',title:'Théorie des soins infirmiers et pratiques cliniques',room:'Amphi KB',teacher:'Mme Pierre'},
  {date:'2026-10-01',start:'15:30',end:'18:00',promo:'all',ue:'UE B2 S1',type:'CM',title:'Psychologie de la santé',courseId:'psychologie_sante',room:'Amphi KB',teacher:'Mme Khatir'},
  {date:'2026-10-02',start:'09:00',end:'12:30',promo:'B',ue:'UE B3 S1',type:'TP',title:'Simulation en santé J1',detail:'Tri des déchets • Hygiène des mains et FHA • Bionettoyage et environnement/chariot • EPI',room:'S13 • S3/Cafétéria • S2/S4/S5 • S10',teacher:'A. Fleurant AS • W Bernabelah AS • S Soufi AS • 2 Frs • 1 Fr'},
  {date:'2026-10-02',start:'09:00',end:'12:30',promo:'A',ue:'UE Stage',type:'Asynchrone',title:'Simulation Serious Game et Quizz',detail:'Visionnage film sur la toilette complète • fiche technique sur la toilette complète',room:'Distanciel',teacher:''},
  {date:'2026-10-02',start:'13:30',end:'17:00',promo:'A',ue:'UE B3 S1',type:'TP',title:'Simulation en santé J1',detail:'Tri des déchets • Hygiène des mains et FHA • Bionettoyage et environnement/chariot • EPI',room:'S13 • S3/Cafétéria • S2/S4/S5 • S10',teacher:'A. Fleurant AS • W Bernabelah AS • S Soufi AS • 2 Frs • 1 Fr'},
  {date:'2026-10-02',start:'13:30',end:'17:00',promo:'B',ue:'UE Stage',type:'Asynchrone',title:'Simulation Serious Game et Quizz',detail:'Visionnage film sur la toilette complète • fiche technique sur la toilette complète',room:'Distanciel',teacher:''}
 ]},
 {id:'S6',label:'S6',start:'2026-10-05',end:'2026-10-09',range:'5 - 9 oct.',events:[
  {date:'2026-10-05',start:'08:30',end:'12:30',promo:'all',ue:'UE B1 S1',type:'CM',title:'Appareil cardio-vasculaire',courseId:'systeme_cardiovasculaire',room:'Amphi KB',teacher:'S Dulong'},
  {date:'2026-10-05',start:'13:30',end:'17:30',promo:'all',ue:'UE B1 S1',type:'CM',title:'IST bactériennes, infections pulmonaires bactériennes, infections respiratoires virales',room:'Amphi KB',teacher:'Abgrall • Collarino'},
  {date:'2026-10-06',start:'09:00',end:'12:30',promo:'all',ue:'UE A2 S1',type:'CM',title:'Droit de la santé et droit de l’homme',room:'Amphi KB',teacher:'L Chevreau'},
  {date:'2026-10-06',start:'13:30',end:'17:30',promo:'all',ue:'UE B1 S1',type:'CM',title:'Introduction pharmacologie et thérapeutiques',courseId:'pharmacologie',room:'Amphi KB',teacher:'Dr Ait Taeb'},
  {date:'2026-10-07',start:'09:00',end:'12:00',promo:'A',ue:'UE B3 S1',type:'CM 1+2',title:'Initiation à l’administration médicamenteuse et sécurisation du médicament',room:'S10',teacher:'SL • MP'},
  {date:'2026-10-07',start:'09:00',end:'12:00',promo:'B',ue:'UE B3 S1',type:'CM 1+2',title:'Initiation à l’administration médicamenteuse et sécurisation du médicament',room:'S11',teacher:'SL • MP'},
  {date:'2026-10-07',start:'13:00',end:'16:30',promo:'B',ue:'UE B3 S1',type:'CM 1+2',title:'Introduction aux plaies et pansements',room:'S10',teacher:'Mme Ecorcheville'},
  {date:'2026-10-07',start:'13:30',end:'16:30',promo:'A',ue:'UE B3 S1',type:'TD',title:'PSSM repérage',room:'S11',teacher:'SL'},
  {date:'2026-10-08',start:'09:00',end:'12:30',promo:'all',ue:'UE A2 S1',type:'CM',title:'Les droits du patient',detail:'Des droits généraux aux droits relatifs à la santé mentale et à la psychiatrie',room:'Amphi KB',teacher:'Timothy JAMES'},
  {date:'2026-10-08',start:'13:30',end:'15:30',promo:'all',ue:'UE B1 S1',type:'CM',title:'Appareil reproducteur',room:'Amphi KB',teacher:'Vanessa PETIT'},
  {date:'2026-10-08',start:'15:30',end:'17:30',promo:'all',ue:'UE B1 S1',type:'Annulé',title:'Pharmacologie des antalgiques (E Campus) — non assuré',detail:'Cours non assuré le 8 octobre : ressource distancielle introuvable, en attente de clarification de l’université.',courseId:'pharmacologie',room:'',teacher:''},
  {date:'2026-10-09',start:'09:00',end:'12:30',promo:'A',ue:'UE Simulation',type:'TD',title:'Simulation en santé J2',detail:'Toilette complète au lit • Chambre des erreurs • Prescriptions et calculs • Découverte des dispositifs médicaux • Prise des paramètres vitaux',room:'S1 • S4 • S5 • S6 • S2/S3/S10/S13',teacher:'W Bernabelah AS • S Soufi AS • A Laleg AS • A Benatia AS • ID/SL/AC SSO'},
  {date:'2026-10-09',start:'09:00',end:'12:30',promo:'B',ue:'UE Simulation',type:'Asynchrone',title:'Réalisation de cas concrets et outil de révision PV',room:'Distanciel',teacher:''},
  {date:'2026-10-09',start:'13:30',end:'17:00',promo:'B',ue:'UE Simulation',type:'TD',title:'Simulation en santé J2',detail:'Toilette complète au lit • Chambre des erreurs • Prescriptions et calculs • Découverte des dispositifs médicaux • Prise des paramètres vitaux',room:'S1 • S4 • S5 • S6 • S2/S3/S10/S13',teacher:'W Bernabelah AS • S Soufi AS • A Laleg AS • A Benatia AS • ID/SL/AC SSO'},
  {date:'2026-10-09',start:'13:30',end:'17:00',promo:'A',ue:'UE Simulation',type:'Asynchrone',title:'Réalisation de cas concrets et outil de révision PV',room:'Distanciel',teacher:''}
 ]}
 ,{id:'S7',label:'S7',start:'2026-10-12',end:'2026-10-16',range:'12 - 16 oct.',events:[
  {date:'2026-10-12',start:'09:00',end:'10:30',promo:'B',groups:['B1'],groupLabel:'Groupe B1',ue:'UE A1 S1',type:'TD',title:'Rôles et missions de l’IDE',room:'S11',teacher:''},
  {date:'2026-10-12',start:'09:00',end:'10:30',promo:'B',groups:['B2'],groupLabel:'Groupe B2',ue:'UE A1 S1',type:'TD',title:'Rôles et missions de l’IDE',room:'S3',teacher:''},
  {date:'2026-10-12',start:'09:00',end:'10:30',promo:'A',groupLabel:'Promo A',ue:'UE B3.3 S1',type:'TD',title:'Stomathérapie',room:'S10',teacher:'PANDION Odile'},
  {date:'2026-10-12',start:'10:30',end:'12:00',promo:'A',groups:['A1','A2'],groupLabel:'Groupes A1 / A2',ue:'UE A1 S1',type:'TD',title:'Rôles et missions de l’IDE',room:'S11 • S3',teacher:'BOURRIGAN Lucille • LEBRE Stéphanie'},
  {date:'2026-10-12',start:'10:30',end:'12:00',promo:'B',groupLabel:'Promo B',ue:'UE B3.3 S1',type:'TD',title:'Stomathérapie',room:'S10',teacher:''},
  {date:'2026-10-12',start:'13:15',end:'16:15',promo:'A',groups:['A1'],groupLabel:'Groupe A1',ue:'UE B3.2.1 S1',type:'TD',title:'Gestion du stress',room:'S10',teacher:'MARCEAU Patrice'},
  {date:'2026-10-12',start:'13:15',end:'16:15',promo:'all',groups:['A2','B2'],groupLabel:'Groupes A2 / B2',ue:'UE B3.2.1 S1',type:'TD',title:'1ère intervention PSSM',room:'S11 • S3',teacher:'BOURRIGAN Lucille • SOARES Sonia • DIETRICH Anne • LEBRE Stéphanie'},
  {date:'2026-10-12',start:'13:15',end:'16:15',promo:'B',groups:['B1'],groupLabel:'Groupe B1 (D)',ue:'',type:'TD',title:'Temps d’Appropriation des Connaissances',room:'',teacher:''},

  {date:'2026-10-13',start:'09:00',end:'12:00',promo:'all',groups:['A1','B1'],groupLabel:'Groupes A1 / B1',ue:'UE B3.2.1 S1',type:'TD',title:'1ère intervention PSSM',room:'S11 • S3',teacher:'BOURRIGAN Lucille • SOARES Sonia • DIETRICH Anne • LEBRE Stéphanie'},
  {date:'2026-10-13',start:'09:00',end:'12:00',promo:'A',groups:['A2'],groupLabel:'Groupe A2',ue:'UE A2.1 S1',type:'TD',title:'Gestion du stress',room:'S10',teacher:'MARCEAU Patrice'},
  {date:'2026-10-13',start:'09:00',end:'12:00',promo:'B',groups:['B2'],groupLabel:'Groupe B2 (D)',ue:'',type:'TD',title:'Temps d’Appropriation des Connaissances',room:'',teacher:''},
  {date:'2026-10-13',start:'14:00',end:'16:00',promo:'all',groupLabel:'Groupes Niveau 1 (1), (2) et (3)',ue:'UE B3.1 S1',type:'TD',title:'Atelier de soutien en calculs ESI Nv1',courseId:'calculs_doses_mathematiques',room:'S3 • S10 • S13',teacher:'BOURRIGAN Lucille • DIETRICH Anne • LEBRE Stéphanie'},
  {date:'2026-10-13',start:'14:00',end:'17:00',promo:'all',groupLabel:'Groupes Niveau 2 (1) et (2) (D)',ue:'UE B3.1 S1',type:'Asynchrone',title:'Connexion Mischool (pour ESI Nv2)',courseId:'calculs_doses_mathematiques',room:'Distanciel',teacher:''},
  {date:'2026-10-13',start:'14:00',end:'16:00',promo:'all',groupLabel:'Groupe Niveau 3 (D)',ue:'UE B3.1 S1',type:'Asynchrone',title:'Atelier calculs ESI Nv3',courseId:'calculs_doses_mathematiques',room:'Distanciel',teacher:''},

  {date:'2026-10-14',start:'09:00',end:'12:00',promo:'A',groupLabel:'Promo A',ue:'UE B3.3 S1',type:'TD',title:'Les plaies simples et soins courants',room:'S10',teacher:''},
  {date:'2026-10-14',start:'09:00',end:'12:00',promo:'B',groupLabel:'Promo B',ue:'UE D1.1 S1',type:'CM',title:'L’entretien infirmier',room:'S11',teacher:'GRARE Pascaline'},
  {date:'2026-10-14',start:'13:30',end:'16:30',promo:'all',groupLabel:'Distanciel',ue:'UE D4 S1',type:'TD',title:'Temps d’Appropriation des Connaissances',room:'Distanciel',teacher:''},
  {date:'2026-10-14',start:'16:30',end:'17:30',promo:'all',groupLabel:'Distanciel',ue:'UE 5.08 S1',type:'Asynchrone',title:'Visionnage du film sur « Les objectifs de stage »',room:'Distanciel',teacher:''},

  {date:'2026-10-15',start:'09:00',end:'12:00',promo:'all',groupLabel:'Cf groupe',ue:'UE 5.08 S1',type:'TD',title:'Simulation J3 — Pansement simple avec pinces',room:'TP4 • Informatique • S12 • S2',teacher:'DIETRICH Anne'},
  {date:'2026-10-15',start:'09:30',end:'12:00',promo:'all',groupLabel:'Cf groupe',ue:'UE 5.08 S1',type:'TD',title:'Simulation J3 — Jeu de rôle et communication / chambre d’observation',room:'S3 • S13 • S10 • S11',teacher:'BOURRIGAN Lucille • DELABARRE Isabelle • LEBRE Stéphanie • SOARES Sonia'},
  {date:'2026-10-15',start:'13:30',end:'16:30',promo:'all',groupLabel:'Cf groupe',ue:'UE 5.08 S1',type:'TD',title:'Simulation J3 — Pansement simple avec pinces',room:'TP4 • Informatique • S12 • S2',teacher:'SERRE Manon • MANGIN Elsa'},
  {date:'2026-10-15',start:'14:00',end:'16:30',promo:'all',groupLabel:'Cf groupe',ue:'UE 5.08 S1',type:'TD',title:'Simulation J3 — Jeu de rôle et communication / chambre d’observation',room:'S3 • S10 • S13 • S11',teacher:'BOURRIGAN Lucille • DELABARRE Isabelle • LEBRE Stéphanie • SOARES Sonia • DIETRICH Anne'},

  {date:'2026-10-16',start:'09:00',end:'12:00',promo:'A',groupLabel:'Promo A',ue:'UE D1.1 S1',type:'CM',title:'L’entretien IDE',room:'S11',teacher:'GRARE Pascaline'},
  {date:'2026-10-16',start:'09:00',end:'12:00',promo:'B',groupLabel:'Promo B',ue:'UE B3.3 S1',type:'TD',title:'Plaies et pansements simples',room:'S10',teacher:''},
  {date:'2026-10-16',start:'13:30',end:'16:30',promo:'all',groupLabel:'Groupes Niveau 1 et Niveau 3 (D)',ue:'UE E2.1 S1',type:'Asynchrone',title:'Connexion plateforme Mischool (ESI Nv1 et 3)',courseId:'calculs_doses_mathematiques',room:'Distanciel',teacher:''},
  {date:'2026-10-16',start:'14:00',end:'16:00',promo:'all',groupLabel:'Groupes Niveau 2 (1) et (2)',ue:'UE B3.1 S1',type:'TD',title:'Atelier de soutien pour ESI Nv2',courseId:'calculs_doses_mathematiques',room:'S3 • S2',teacher:'DELABARRE Isabelle • DIETRICH Anne'}
 ]},
 {id:'S8',label:'S8',start:'2026-10-19',end:'2026-10-24',range:'19 - 24 oct.',events:[
  {date:'2026-10-19',start:'09:00',end:'12:00',promo:'B',groups:['B1'],groupLabel:'Groupe B1',ue:'UE B3.2.1 S1',type:'TD',title:'Gestion du stress',room:'Grande Salle',teacher:'MARCEAU Patrice',site:'IFSI ABC'},
  {date:'2026-10-19',start:'09:00',end:'12:00',promo:'B',groups:['B2'],groupLabel:'Groupe B2 (D)',ue:'UE E2.1 S1',type:'Asynchrone',title:'Connexion plateforme Myschool',room:'Distanciel',teacher:'',site:'Distanciel'},
  {date:'2026-10-19',start:'09:00',end:'12:00',promo:'A',groupLabel:'Promo A (D)',ue:'',type:'Asynchrone',title:'Temps d’Appropriation des Connaissances',room:'Distanciel',teacher:'',site:'Distanciel'},
  {date:'2026-10-19',start:'13:00',end:'16:00',promo:'all',groups:['B1','A1','A2'],groupLabel:'B1 (D) + Promo A (D)',ue:'UE E2.1 S1',type:'Asynchrone',title:'Connexion plateforme Myschool',room:'Distanciel',teacher:'',site:'Distanciel'},
  {date:'2026-10-19',start:'13:00',end:'16:00',promo:'B',groups:['B2'],groupLabel:'Groupe B2',ue:'UE B3.2.1 S1',type:'TD',title:'Gestion du stress',room:'Grande Salle',teacher:'MARCEAU Patrice',site:'IFSI ABC'},

  {date:'2026-10-20',start:'09:00',end:'12:30',promo:'all',groupLabel:'Promo entière',ue:'UE A2.1 S1',type:'CM',title:'Initiation à la philosophie éthique',room:'KB Faculté de médecine du Kremlin-Bicêtre',teacher:'Fabrice GZIL',site:'FAC KB'},
  {date:'2026-10-20',start:'13:30',end:'16:30',promo:'all',groupLabel:'Promo entière',ue:'UE C1.1 S1',type:'CM',title:'Santé mondiale et santé en France',room:'KB Faculté de médecine du Kremlin-Bicêtre',teacher:'Sophie NOVELLI',site:'FAC KB'},

  {date:'2026-10-21',start:'09:00',end:'12:00',promo:'A',groupLabel:'Promo A',ue:'UE B3.3 S1',type:'CM',title:'La prise en charge de la douleur',room:'S10',teacher:'Catherine MACHADO',site:'IFSI ABC'},
  {date:'2026-10-21',start:'09:00',end:'12:00',promo:'B',groupLabel:'Promo B',ue:'UE A2.1 S1',type:'TD',title:'Les droits des patients',room:'S11',teacher:'LAGRAVE',site:'IFSI ABC'},
  {date:'2026-10-21',start:'13:30',end:'16:30',promo:'A',groupLabel:'Promo A',ue:'UE A2.1 S1',type:'TD',title:'Les droits des patients',room:'S11',teacher:'LAGRAVE',site:'IFSI ABC'},
  {date:'2026-10-21',start:'13:30',end:'16:30',promo:'B',groupLabel:'Promo B',ue:'UE B3.3 S1',type:'CM',title:'La prise en charge de la douleur',room:'S10',teacher:'Catherine MACHADO',site:'IFSI ABC'},

  {date:'2026-10-22',start:'09:00',end:'12:30',promo:'all',groupLabel:'Promo entière',ue:'UE A2.1 S1',type:'CM',title:'Responsabilité, exercice professionnel, confidentialité et secret professionnel',detail:'Référence opérationnelle : site officiel de la promo. Le planning CM FAC mentionne Timothy JAMES pour ce même créneau.',room:'KB Faculté de médecine du Kremlin-Bicêtre',teacher:'Laura CHEVREAU',site:'FAC KB'},
  {date:'2026-10-22',start:'13:30',end:'17:30',promo:'all',groupLabel:'Promo entière',ue:'UE B2.1.1 S1',type:'CM',title:'Psychologie de la santé',courseId:'psychologie_sante',room:'KB Faculté de médecine du Kremlin-Bicêtre',teacher:'Nathalie KHATIR',site:'FAC KB'},

  {date:'2026-10-23',start:'09:00',end:'10:30',promo:'A',groupLabel:'Promo A',ue:'UE A1 S1',type:'TD',title:'La théorie des symptômes',room:'S10',teacher:'BOURRIGAN Lucille',site:'IFSI ABC'},
  {date:'2026-10-23',start:'09:00',end:'10:30',promo:'B',groupLabel:'Promo B',ue:'UE D1.1 S1',type:'TD',title:'La bientraitance, de quoi parle-t-on ?',room:'S11',teacher:'DELABARRE Isabelle • POULAIN Muriel',site:'IFSI ABC'},
  {date:'2026-10-23',start:'10:45',end:'12:15',promo:'A',groupLabel:'Promo A',ue:'UE D1.1 S1',type:'TD',title:'La bientraitance, de quoi parle-t-on ?',room:'S11',teacher:'DELABARRE Isabelle • POULAIN Muriel',site:'IFSI ABC'},
  {date:'2026-10-23',start:'10:45',end:'12:15',promo:'B',groupLabel:'Promo B',ue:'UE A1 S1',type:'TD',title:'La théorie des symptômes',room:'S10',teacher:'BOURRIGAN Lucille',site:'IFSI ABC'},
  {date:'2026-10-23',start:'13:30',end:'16:30',promo:'A',groupLabel:'Promo A',ue:'UE D1.1 S1',type:'CM',title:'La relation soignant/soigné et l’écoute active',room:'S10',teacher:'DELABARRE Isabelle • POULAIN Muriel',site:'IFSI ABC'},
  {date:'2026-10-23',start:'13:30',end:'16:30',promo:'B',groupLabel:'Promo B',ue:'UE D1.1 S1',type:'CM',title:'La relation soignant/soigné et l’écoute active',room:'S11',teacher:'DELABARRE Isabelle • POULAIN Muriel',site:'IFSI ABC'}
 ]}
 ,{id:'S9',label:'S9',start:'2026-10-26',end:'2026-10-31',range:'26 - 30 oct.',events:[
  {date:'2026-10-26',start:'08:30',end:'12:30',promo:'all',groupLabel:'Promo entière',ue:'UE C1.1 S1',type:'CM',title:'Offre de soins et système de santé',room:'KB Faculté de médecine du Kremlin-Bicêtre',teacher:'',site:'FAC KB'},
  {date:'2026-10-26',start:'13:30',end:'16:30',promo:'all',groupLabel:'Promo entière',ue:'UE B2.1.1 S1',type:'CM',title:'Psychopathologie de la santé et psychologie sociale',room:'KB Faculté de médecine du Kremlin-Bicêtre',teacher:'',site:'FAC KB'},
  {date:'2026-10-26',start:'16:30',end:'17:30',promo:'all',groupLabel:'Promo entière',ue:'UE B2.1.1 S1',type:'CM',title:'Psychométrie',room:'KB Faculté de médecine du Kremlin-Bicêtre',teacher:'',site:'FAC KB'},

  {date:'2026-10-27',start:'08:30',end:'12:30',promo:'all',groupLabel:'Promo entière',ue:'UE B1.3 S1',type:'CM',title:'Fièvre au retour de voyage, paludisme, HIV, hépatite',room:'KB Faculté de médecine du Kremlin-Bicêtre',teacher:'',site:'FAC KB'},
  {date:'2026-10-27',start:'13:30',end:'17:30',promo:'all',groupLabel:'Promo entière',ue:'UE B2.1.1 S1',type:'CM',title:'Psychologie sociale',room:'KB Faculté de médecine du Kremlin-Bicêtre',teacher:'',site:'FAC KB'},

  {date:'2026-10-28',start:'09:00',end:'12:00',promo:'A',groupLabel:'Promo A',ue:'UE A2.1 S1',type:'TD',title:'Exercice professionnel',room:'S10',teacher:'LEBRE Stéphanie',site:'IFSI ABC'},
  {date:'2026-10-28',start:'09:30',end:'12:00',promo:'B',groupLabel:'Promo B',ue:'UE B3.3 S1',type:'TD',title:'TD2 : Douleurs aiguës de l’adulte',room:'S11',teacher:'SOARES Sonia',site:'IFSI ABC'},
  {date:'2026-10-28',start:'13:30',end:'16:00',promo:'A',groupLabel:'Promo A',ue:'UE B3.3 S1',type:'TD',title:'TD2 : Douleurs aiguës chez l’adulte',room:'S11',teacher:'LEBRE Stéphanie',site:'IFSI ABC'},
  {date:'2026-10-28',start:'13:30',end:'16:30',promo:'B',groupLabel:'Promo B',ue:'UE A2.1 S1',type:'TD',title:'Exercice professionnel',room:'S10',teacher:'DIETRICH Anne',site:'IFSI ABC'},

  {date:'2026-10-29',start:'09:00',end:'10:30',promo:'all',groupLabel:'Distanciel',ue:'UE E2.1 S1',type:'Asynchrone',title:'Connexion Mischool',room:'Distanciel',teacher:'',site:'Distanciel'},
  {date:'2026-10-29',start:'10:30',end:'12:30',promo:'all',groupLabel:'Promo entière',ue:'UE B1.1 S1',type:'CM',title:'Les organes des sens',detail:'Lieu non précisé sur le planning fourni.',room:'',teacher:'',site:'Lieu à confirmer'},
  {date:'2026-10-29',start:'13:30',end:'17:30',promo:'all',groupLabel:'Promo entière',ue:'UE B2.1.1 S1',type:'CM',title:'Psychopathologie et psychométrie',room:'KB Faculté de médecine du Kremlin-Bicêtre',teacher:'',site:'FAC KB'},

  {date:'2026-10-30',start:'09:00',end:'12:00',promo:'B',groups:['B1'],groupLabel:'Groupe B1',ue:'UE D1.1 S1',type:'TD',title:'Analyse d’une situation relationnelle',room:'S10',teacher:'DELABARRE Isabelle',site:'IFSI ABC'},
  {date:'2026-10-30',start:'09:00',end:'12:00',promo:'B',groups:['B2'],groupLabel:'Groupe B2',ue:'UE D1.1 S1',type:'TD',title:'Analyse d’une situation relationnelle',room:'S3',teacher:'POULAIN Muriel',site:'IFSI ABC'},
  {date:'2026-10-30',start:'09:00',end:'12:00',promo:'A',groupLabel:'Promo A',ue:'UE A2.1 S1',type:'TD',title:'Les piliers éthiques',room:'S11',teacher:'',site:'IFSI ABC'},
  {date:'2026-10-30',start:'13:30',end:'16:30',promo:'A',groups:['A1'],groupLabel:'Groupe A1',ue:'UE D1.1 S1',type:'TD',title:'Analyse d’une situation relationnelle',room:'S10',teacher:'DELABARRE Isabelle',site:'IFSI ABC'},
  {date:'2026-10-30',start:'13:30',end:'16:30',promo:'A',groups:['A2'],groupLabel:'Groupe A2',ue:'UE D1.1 S1',type:'TD',title:'Analyse d’une situation relationnelle',room:'S3',teacher:'POULAIN Muriel',site:'IFSI ABC'},
  {date:'2026-10-30',start:'13:30',end:'16:30',promo:'B',groupLabel:'Promo B',ue:'UE A2.1 S1',type:'TD',title:'Les piliers éthiques',room:'S11',teacher:'',site:'IFSI ABC'}
 ]}
 ,{
 "id": "S10",
 "label": "S10",
 "start": "2026-11-02",
 "end": "2026-11-07",
 "range": "2 - 6 nov.",
 "events": [
  {
   "date": "2026-11-02",
   "start": "08:30",
   "end": "12:30",
   "promo": "all",
   "groupLabel": "Promo entière",
   "ue": "UE B1.3 S1",
   "type": "CM",
   "title": "Diarrhées infectieuses, hygiène, précautions standards et complémentaires",
   "room": "KB Faculté de médecine du Kremlin-Bicêtre",
   "teacher": "",
   "site": "FAC KB"
  },
  {
   "date": "2026-11-02",
   "start": "13:30",
   "end": "17:30",
   "promo": "all",
   "groupLabel": "Promo entière",
   "ue": "UE B2.1.1 S1",
   "type": "CM",
   "title": "Psychologie du développement",
   "room": "KB Faculté de médecine du Kremlin-Bicêtre",
   "teacher": "KHATIR Nathalie",
   "site": "FAC KB"
  },
  {
   "date": "2026-11-03",
   "start": "09:00",
   "end": "12:00",
   "promo": "all",
   "groupLabel": "Promo entière",
   "ue": "UE B1.1 S1",
   "type": "CM",
   "title": "Les étapes de la vie",
   "room": "KB Faculté de médecine du Kremlin-Bicêtre",
   "teacher": "PETIT Vanessa",
   "site": "FAC KB"
  },
  {
   "date": "2026-11-03",
   "start": "13:30",
   "end": "17:30",
   "promo": "all",
   "groupLabel": "Promo entière",
   "ue": "UE C1.1 S1",
   "type": "CM",
   "title": "Déterminants de santé",
   "room": "",
   "teacher": "NOVELLI Sophie",
   "site": "Lieu à confirmer",
   "detail": "La salle n'est pas renseignée pour ce créneau sur la photo."
  },
  {
   "date": "2026-11-04",
   "start": "09:00",
   "end": "09:45",
   "promo": "A",
   "groupLabel": "Promo A",
   "ue": "UE B2.1.1 S1",
   "type": "TD",
   "title": "Présentation de la validation B2.1.1 S1",
   "room": "S10",
   "teacher": "SOARES Sonia",
   "site": "IFSI ABC"
  },
  {
   "date": "2026-11-04",
   "start": "09:00",
   "end": "09:45",
   "promo": "B",
   "groupLabel": "Promo B",
   "ue": "UE B2.1.1 S1",
   "type": "TD",
   "title": "Présentation de la validation B2.1.1 S1",
   "room": "S11",
   "teacher": "POULAIN Muriel",
   "site": "IFSI ABC"
  },
  {
   "date": "2026-11-04",
   "start": "09:45",
   "end": "12:30",
   "promo": "all",
   "groupLabel": "Selon affectation de groupe",
   "ue": "UE B2.1.1 S1",
   "type": "TD",
   "title": "TD1 : Préparation du temps 1 / mécanismes de défenses et stratégies de coping (temps 1/2)",
   "room": "Salle selon groupe (à confirmer)",
   "teacher": "",
   "site": "IFSI ABC",
   "detail": "Salles indiquées sur la photo : informatique, S10, S11, S12, S13, S2, S3, TP1, TP4 et TP5. Correspondance groupes/salles non précisée."
  },
  {
   "date": "2026-11-04",
   "start": "13:30",
   "end": "16:30",
   "promo": "all",
   "groupLabel": "Groupe 1/3",
   "ue": "UE E3.1 S1",
   "type": "TD",
   "title": "Recueil de données, présentation synthétique, méthodologie des objectifs",
   "room": "S10",
   "teacher": "DIETRICH Anne",
   "site": "IFSI ABC",
   "tier": "1"
  },
  {
   "date": "2026-11-04",
   "start": "13:30",
   "end": "16:30",
   "promo": "all",
   "groupLabel": "Groupe 2/3",
   "ue": "UE E3.1 S1",
   "type": "TD",
   "title": "Recueil de données, présentation synthétique, méthodologie des objectifs",
   "room": "S11",
   "teacher": "LEBRE Stéphanie",
   "site": "IFSI ABC",
   "tier": "2"
  },
  {
   "date": "2026-11-04",
   "start": "13:30",
   "end": "16:30",
   "promo": "all",
   "groupLabel": "Groupe 3/3",
   "ue": "UE E3.1 S1",
   "type": "TD",
   "title": "Recueil de données, présentation synthétique, méthodologie des objectifs",
   "room": "S3",
   "teacher": "POULAIN Muriel",
   "site": "IFSI ABC",
   "tier": "3"
  },
  {
   "date": "2026-11-05",
   "start": "09:00",
   "end": "12:00",
   "promo": "A",
   "groupLabel": "Promo A",
   "ue": "UE B3.1 S1",
   "type": "TP",
   "title": "Psychogestuelle",
   "room": "S13 / S2 / S3 / TP4 / TP5 (selon groupe)",
   "teacher": "DELABARRE Isabelle • DIETRICH Anne • LEBRE Stéphanie • POULAIN Muriel • SOARES Sonia",
   "site": "IFSI ABC",
   "detail": "Répartition entre les cinq salles et formatrices selon l'affectation locale ; non détaillée par sous-groupe dans la photo."
  },
  {
   "date": "2026-11-05",
   "start": "09:00",
   "end": "10:00",
   "promo": "B",
   "groupLabel": "Promo B",
   "ue": "UE 5.08 S1",
   "type": "Asynchrone",
   "title": "Réalisation des objectifs de stage",
   "room": "Distanciel",
   "teacher": "",
   "site": "Distanciel",
   "detail": "À déposer sur Yikiforma dans le groupe de suivi pédagogique avant le 07/11 à 09:00."
  },
  {
   "date": "2026-11-05",
   "start": "10:00",
   "end": "11:30",
   "promo": "B",
   "groupLabel": "Promo B",
   "ue": "UE E3.1 S1",
   "type": "TD",
   "title": "Recherche documentaire, typologie des documents, données probantes (sur le site de Picpus)",
   "room": "S6 Informatique",
   "teacher": "",
   "site": "IFSI ABC"
  },
  {
   "date": "2026-11-05",
   "start": "13:30",
   "end": "17:00",
   "promo": "all",
   "groupLabel": "Selon affectation de groupe",
   "ue": "UE B2.1.1 S1",
   "type": "TD",
   "title": "Préparation des saynètes en groupe — temps 2/2",
   "room": "Informatique • S12 • S13 • S2 • S3 • TP1 • TP4 • TP5 (selon groupe)",
   "teacher": "",
   "site": "IFSI ABC",
   "detail": "Répartition individuelle des salles à consulter sur place."
  },
  {
   "date": "2026-11-06",
   "start": "09:00",
   "end": "10:00",
   "promo": "A",
   "groupLabel": "Promo A",
   "ue": "UE 5.08 S1",
   "type": "Asynchrone",
   "title": "Réalisation des objectifs de stage",
   "room": "Distanciel",
   "teacher": "",
   "site": "Distanciel",
   "detail": "À déposer sur Yikiforma dans le groupe de suivi pédagogique avant le 07/11 à 09:00."
  },
  {
   "date": "2026-11-06",
   "start": "09:00",
   "end": "12:00",
   "promo": "B",
   "groupLabel": "Promo B",
   "ue": "UE B3.1 S1",
   "type": "TP",
   "title": "Psychogestuelle",
   "room": "S13 / S2 / S3 / TP4 / TP5 (selon groupe)",
   "teacher": "DELABARRE Isabelle • DIETRICH Anne • LEBRE Stéphanie • POULAIN Muriel • SOARES Sonia",
   "site": "IFSI ABC",
   "detail": "Répartition entre les cinq salles et formatrices selon l'affectation locale ; non détaillée par sous-groupe dans la photo."
  },
  {
   "date": "2026-11-06",
   "start": "10:00",
   "end": "11:30",
   "promo": "A",
   "groupLabel": "Promo A",
   "ue": "UE E3.1 S1",
   "type": "TD",
   "title": "Recherche documentaire, typologie des documents, données probantes (sur le site de Picpus)",
   "room": "S10",
   "teacher": "",
   "site": "IFSI ABC"
  },
  {
   "date": "2026-11-06",
   "start": "14:00",
   "end": "16:00",
   "promo": "A",
   "groupLabel": "Promo A",
   "ue": "UE B3.3 S1",
   "type": "TD",
   "title": "Douleurs chroniques chez les personnes âgées",
   "room": "S10",
   "teacher": "LEBRE Stéphanie",
   "site": "IFSI ABC"
  },
  {
   "date": "2026-11-06",
   "start": "14:00",
   "end": "16:00",
   "promo": "B",
   "groupLabel": "Promo B",
   "ue": "UE B3.3 S1",
   "type": "TD",
   "title": "Douleurs chroniques chez les personnes âgées",
   "room": "S11",
   "teacher": "SOARES Sonia",
   "site": "IFSI ABC"
  },
  {
   "date": "2026-11-06",
   "start": "16:00",
   "end": "17:00",
   "promo": "all",
   "groupLabel": "Groupe 1/3",
   "ue": "UE E3.1 S1",
   "type": "TD",
   "title": "Utilisation des cartes mécanographiques",
   "room": "S10",
   "teacher": "DELABARRE Isabelle",
   "site": "IFSI ABC",
   "tier": "1"
  },
  {
   "date": "2026-11-06",
   "start": "16:00",
   "end": "17:00",
   "promo": "all",
   "groupLabel": "Groupe 2/3",
   "ue": "UE E3.1 S1",
   "type": "TD",
   "title": "Utilisation des cartes mécanographiques",
   "room": "S11",
   "teacher": "DIETRICH Anne",
   "site": "IFSI ABC",
   "tier": "2"
  },
  {
   "date": "2026-11-06",
   "start": "16:00",
   "end": "17:00",
   "promo": "all",
   "groupLabel": "Groupe 3/3",
   "ue": "UE E3.1 S1",
   "type": "TD",
   "title": "Utilisation des cartes mécanographiques",
   "room": "S3",
   "teacher": "POULAIN Muriel",
   "site": "IFSI ABC",
   "tier": "3"
  }
 ]
}
 ,{
 "id": "S11",
 "label": "S11",
 "start": "2026-11-09",
 "end": "2026-11-14",
 "range": "9 - 13 nov.",
 "events": [
  {
   "date": "2026-11-09",
   "start": "08:30",
   "end": "12:30",
   "promo": "all",
   "groupLabel": "Promotion entière",
   "ue": "UE C1.1 S1",
   "type": "CM",
   "title": "Prévention et promotion de la santé",
   "room": "Faculté de médecine du Kremlin-Bicêtre",
   "teacher": "",
   "site": "FAC KB"
  },
  {
   "date": "2026-11-09",
   "start": "13:30",
   "end": "17:30",
   "promo": "all",
   "groupLabel": "Promotion entière",
   "ue": "UE B1.3 S1",
   "type": "CM",
   "title": "IAS, AES, vaccins, prévention de l’antibiorésistance",
   "room": "Faculté de médecine du Kremlin-Bicêtre",
   "teacher": "",
   "site": "FAC KB"
  },
  {
   "date": "2026-11-10",
   "start": "09:30",
   "end": "12:30",
   "promo": "all",
   "groupLabel": "Promotion entière",
   "ue": "UE B2.1.1 S1",
   "type": "CM",
   "title": "Psychologie du développement",
   "room": "Faculté de médecine du Kremlin-Bicêtre",
   "teacher": "",
   "site": "FAC KB"
  },
  {
   "date": "2026-11-10",
   "start": "13:30",
   "end": "16:30",
   "promo": "all",
   "groupLabel": "Promotion entière",
   "ue": "UE B2.1.1 S1",
   "type": "CM",
   "title": "Psychologie du développement",
   "room": "Faculté de médecine du Kremlin-Bicêtre",
   "teacher": "",
   "site": "FAC KB"
  },
  {
   "date": "2026-11-11",
   "start": "00:00",
   "end": "23:59",
   "promo": "all",
   "groupLabel": "Promotion entière",
   "ue": "",
   "type": "Férié",
   "title": "Armistice 1918 — jour férié",
   "room": "",
   "teacher": "",
   "site": "Férié"
  },
  {
   "date": "2026-11-12",
   "start": "09:30",
   "end": "12:30",
   "promo": "A",
   "groupLabel": "Promo A",
   "ue": "UE B2.1.1 S1",
   "type": "TD",
   "title": "Mécanismes de défense et stratégies de coping",
   "room": "S10",
   "teacher": "",
   "site": "IFSI ABC"
  },
  {
   "date": "2026-11-12",
   "start": "09:30",
   "end": "12:30",
   "promo": "B",
   "groupLabel": "Promo B",
   "ue": "UE Stage S1",
   "type": "TD",
   "title": "Simulation J4 — Accueil en stage",
   "room": "S3 • TP4 (selon groupe)",
   "teacher": "",
   "site": "IFSI ABC"
  },
  {
   "date": "2026-11-12",
   "start": "13:30",
   "end": "16:30",
   "promo": "A",
   "groupLabel": "Promo A",
   "ue": "UE Stage S1",
   "type": "TD",
   "title": "Simulation J4 — Accueil en stage",
   "room": "S13 • S3 • TP4 (selon groupe)",
   "teacher": "",
   "site": "IFSI ABC"
  },
  {
   "date": "2026-11-12",
   "start": "13:30",
   "end": "16:30",
   "promo": "B",
   "groupLabel": "Promo B",
   "ue": "UE B2.1.1 S1",
   "type": "TD",
   "title": "Mécanismes de défense et stratégies de coping",
   "room": "S10",
   "teacher": "",
   "site": "IFSI ABC"
  },
  {
   "date": "2026-11-13",
   "start": "09:00",
   "end": "12:00",
   "promo": "all",
   "groupLabel": "Promotion entière",
   "ue": "UE B2.1.1 S1",
   "type": "TD",
   "title": "Préparation à la validation",
   "room": "Amphi ABC / amphithéâtre Faculté (libellé à confirmer)",
   "teacher": "DELABARRE Isabelle • SOARES Sonia",
   "site": "Lieu à confirmer"
  },
  {
   "date": "2026-11-13",
   "start": "13:30",
   "end": "17:00",
   "promo": "all",
   "groupLabel": "Groupes de suivi AD / ID / LBN / MP / SL / SSO",
   "ue": "UE Stage S1",
   "type": "TD",
   "title": "Préparation de stage : objectifs personnels, bilan de compétences, planning, portfolio, AES, CAT si maladie et réseaux sociaux",
   "room": "Selon groupe de suivi pédagogique",
   "teacher": "DELABARRE Isabelle • BOURRIGAN Lucille • POULAIN Muriel • SOARES Sonia • autres référents selon groupe",
   "site": "IFSI ABC",
   "detail": "Salles manuscrites : AD → S2 ; ID → S3 ; LBN → S11 ; MP → S10 ; SL → S13 ; SSO → S4. Affectation individuelle à confirmer."
  }
 ]
}
]; 

function todayISO(){const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
function weekForDate(date){return WEEKS.find(w=>date>=w.start&&date<=w.end)||null}
// Keep historical data for course tracking and change detection.
const VISIBLE_WEEKS=WEEKS.filter(w=>w.id==='S11');
let selectedWeek=(window.IFSI_PROGRESS_STORAGE||localStorage).getItem(K_WEEK);
if(!VISIBLE_WEEKS.some(w=>w.id===selectedWeek))selectedWeek=VISIBLE_WEEKS[0].id;
if(window.IFSI_APP_FEATURES?.planning===true)(window.IFSI_PROGRESS_STORAGE||localStorage).setItem(K_WEEK,selectedWeek);

function css(){
 if($('planningPromoCss'))return;
 const s=document.createElement('style');s.id='planningPromoCss';s.textContent=`
 #v87Nav.vplanning-nav{grid-template-columns:repeat(6,minmax(0,1fr))}
 #planningPromo{padding:8px 0 132px}
 .vp-toolbar,.vp-card{border:1px solid var(--line);background:var(--card);border-radius:19px;box-shadow:0 7px 22px rgba(55,39,94,.05)}
 .vp-toolbar{padding:10px 12px;margin-bottom:10px;display:grid;gap:8px}
 .vp-control-row{display:flex;align-items:center;gap:8px;min-width:0}.vp-control-icon{width:28px;text-align:center;font-size:16px;flex:0 0 auto}
 .vp-segment{display:flex;gap:5px;flex:1;min-width:0;padding:4px;background:#eeeaf3;border-radius:14px}
 .vp-segment button{flex:1;border:0;border-radius:11px;padding:9px 11px;background:transparent;color:#625c6e;font-weight:850;cursor:pointer;white-space:nowrap}
 .vp-segment button.on{background:#7046d9;color:#fff;box-shadow:0 5px 14px rgba(95,57,190,.2)}
 .vp-week-segment{flex-wrap:wrap;max-width:100%;box-sizing:border-box}.vp-week-segment button{min-width:58px;flex:1 1 58px}.vp-stage-note{margin:0 0 10px;color:var(--muted);font-size:12px;line-height:1.5;overflow-wrap:anywhere}.vp-subgroups{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-left:36px}
 .vp-subgroup-label{font-size:10px;font-weight:900;color:var(--muted);text-transform:uppercase;letter-spacing:.04em;margin-right:2px}
 .vp-subgroup{border:1px solid var(--line);background:transparent;color:var(--ink);border-radius:999px;padding:6px 10px;font:inherit;font-size:11px;font-weight:800;cursor:pointer}
 .vp-subgroup.on{border-color:#8c68df;background:#f0eaff;color:#6237c5}
 .vp-card{padding:14px;margin:10px 0}.vp-row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
 .vp-today-title,.vp-week-title{display:flex;align-items:center;gap:9px;font-weight:900;font-size:17px}.vp-date{font-size:12px;color:var(--muted)}
 .vp-agenda{display:grid;gap:7px;margin-top:10px}.vp-agenda-row{position:relative;display:grid;grid-template-columns:118px minmax(0,1fr) auto;gap:12px;align-items:center;border:1px solid var(--line);border-radius:14px;padding:10px 11px 10px 14px;background:var(--card);overflow:hidden}
 .vp-agenda-row.current{border-color:#8060d6;background:linear-gradient(90deg,rgba(112,70,217,.14),transparent)}.vp-agenda-row.current:before{content:'';position:absolute;left:0;top:0;bottom:0;width:4px;background:#7046d9}
 .vp-agenda-time{font-weight:900;font-size:14px;line-height:1.25}.vp-agenda-time small{display:block;color:var(--muted);font-size:10px;font-weight:700;margin-bottom:3px}
 .vp-status{display:inline-flex;align-items:center;width:max-content;border-radius:999px;padding:4px 7px;font-size:9px;font-weight:950;letter-spacing:.03em;text-transform:uppercase;background:#eee8ff;color:#6941c6;margin-bottom:4px}
 .vp-status.live{background:#e5f7f3;color:#087a75}.vp-agenda-main{min-width:0}.vp-ue{font-size:10px;font-weight:900;color:#6941c6;text-transform:uppercase;letter-spacing:.04em}.vp-title{font-size:14px;font-weight:850;line-height:1.25;margin:2px 0}.vp-meta,.vp-detail{font-size:11px;color:var(--muted);line-height:1.35}.vp-detail{margin-top:4px}
 .vp-type{font-size:10px;font-weight:900;border-radius:999px;padding:5px 8px;background:#efe8ff;color:#6941c6;white-space:nowrap}.vp-type.td{background:#e6f7f4;color:#087a75}.vp-type.tp{background:#e8f2ff;color:#2368b7}.vp-type.async{background:#eaf8ee;color:#187a3c}.vp-type.info{background:#fff2df;color:#9a5d08}
 .vp-week-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px}.vp-sourcechip{display:inline-flex;align-items:center;gap:5px;border:1px solid var(--line);border-radius:999px;padding:6px 9px;font-size:10px;color:var(--muted);background:rgba(112,70,217,.06)}
 .vp-days{display:grid;gap:6px}.vp-day{border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--card)}
 .vp-day-toggle{width:100%;border:0;background:transparent;color:var(--ink);padding:10px 12px;display:grid;grid-template-columns:auto 1fr auto auto auto;align-items:center;gap:9px;text-align:left;cursor:pointer;font:inherit}
 .vp-day.open>.vp-day-toggle{background:rgba(112,70,217,.10)}.vp-chevron{font-size:15px;transition:transform .18s ease}.vp-day.open .vp-chevron{transform:rotate(90deg)}
 .vp-day-name{font-weight:900;font-size:13px}.vp-day-count{font-size:11px;color:var(--muted);white-space:nowrap}.vp-today-dot{font-size:9px;color:#6941c6;font-weight:900}.vp-site-pill{display:inline-flex;align-items:center;border-radius:999px;padding:4px 7px;font-size:9px;font-weight:950;letter-spacing:.03em;white-space:nowrap}.vp-site-pill.ifsi{background:#e5f7f3;color:#087a75}.vp-site-pill.fac{background:#e8efff;color:#3157a8}.vp-site-pill.dist{background:#ececf2;color:#5f6170}.vp-site-pill.mix{background:#fff0dc;color:#9a5d08}
 .vp-day-body{display:none;padding:0 8px 8px}.vp-day.open .vp-day-body{display:block}
 .vp-event{position:relative;display:grid;grid-template-columns:74px minmax(0,1fr) auto;gap:10px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:9px 9px 9px 13px;margin:6px 0 0;background:var(--card);overflow:hidden}
 .vp-event:before{content:'';position:absolute;left:0;top:0;bottom:0;width:4px;background:#7046d9}.vp-event[data-kind="TD"]:before{background:#0fa7a0}.vp-event[data-kind="TP"]:before{background:#3182e4}.vp-event[data-kind="ASYNC"]:before{background:#27a85e}.vp-event[data-kind="INFO"]:before{background:#d98a20}
 .vp-time{font-weight:900;font-size:12px;line-height:1.25}.vp-time small{display:block;font-weight:600;color:var(--muted);font-size:10px}.vp-main{min-width:0}
 .vp-resource-btn{margin-top:5px;border:1px solid #d4c8ee;background:transparent;color:#6038bf;border-radius:9px;padding:5px 8px;font:inherit;font-size:10px;font-weight:850;cursor:pointer}
 .vp-empty{border:1px dashed #cfc4e1;background:#faf8ff;border-radius:12px;padding:11px;text-align:center;color:var(--muted);font-size:11px;margin-top:6px}
 .vp-week-foot{display:flex;align-items:center;justify-content:space-between;gap:9px;flex-wrap:wrap;border-top:1px solid var(--line);margin-top:10px;padding-top:10px}.vp-source{color:var(--muted);font-size:10px;line-height:1.35;max-width:70%}.vp-export{padding:8px 10px!important;font-size:11px!important;width:auto!important}
 .vp-changes{border-color:#f1cf94;background:#fffaf0}.vp-changes .vp-change-lines{margin:8px 0 0;padding-left:18px;font-size:11px;color:var(--muted);line-height:1.45}.vp-change-ack{border:0;background:transparent;color:#6941c6;font-weight:850;cursor:pointer;padding:4px 0}
 body.v72-dark .vp-toolbar,body.v72-dark .vp-card,body.v72-dark .vp-day,body.v72-dark .vp-event,body.v72-dark .vp-agenda-row,body.v72-dark .vp-empty{background:#211e2a;color:#f4f0fb;border-color:#3b3548}
 body.v72-dark .vp-segment{background:#191720}body.v72-dark .vp-subgroup.on{background:#382c57;color:#eadfff}body.v72-dark .vp-agenda-row.current{background:linear-gradient(90deg,rgba(112,70,217,.18),#211e2a)}
 @media(max-width:700px){#planningPromo{padding:4px 0 126px}.vp-toolbar{padding:8px}.vp-subgroups{margin-left:0}.vp-control-icon{display:none}.vp-agenda-row{grid-template-columns:88px minmax(0,1fr);gap:8px}.vp-agenda-row>.vp-type{grid-column:2;justify-self:start}.vp-event{grid-template-columns:58px minmax(0,1fr);gap:8px}.vp-event>.vp-type{grid-column:2;justify-self:start}.vp-week-head{align-items:flex-start}.vp-sourcechip{width:100%;justify-content:center}.vp-week-foot{display:grid}.vp-source{max-width:none}.vp-export{width:100%!important}.vp-day-toggle{grid-template-columns:auto 1fr auto auto}.vp-day-toggle .vp-today-dot{display:none}}
 `;document.head.appendChild(s)
}
function frDate(iso,opts={weekday:'long',day:'numeric',month:'long'}){const [y,m,d]=iso.split('-').map(Number);return new Intl.DateTimeFormat('fr-FR',opts).format(new Date(y,m-1,d,12))}
function kind(type){const t=String(type||'').toUpperCase();if(t==='FÉRIÉ')return'FERIE';if(t.startsWith('TD'))return'TD';if(t.startsWith('TP'))return'TP';if(t.includes('ASYN'))return'ASYNC';if(t==='INFO')return'INFO';return'CM'}
function typeClass(type){const k=kind(type);return k==='TD'?'td':k==='TP'?'tp':k==='ASYNC'?'async':k==='INFO'?'info':''}
function eventVisible(e){if(!(e.promo==='all'||e.promo===promo))return false;if(subgroup!=='all'&&Array.isArray(e.groups)&&e.groups.length&&!e.groups.includes(subgroup))return false;if(tier!=='all'&&e.tier&&e.tier!==tier)return false;return true}
function eventsFor(w,date){validSubgroup();validTier();return w.events.filter(e=>e.date===date&&eventVisible(e)).sort((a,b)=>a.start.localeCompare(b.start))}
function eventSite(e){
 if(e.site)return e.site;
 const r=String(e.room||'').toLowerCase();
 if(r.includes('kb')||r.includes('kremlin'))return 'FAC KB';
 if(r.includes('distanciel'))return 'Distanciel';
 return 'IFSI ABC'
}
function siteForEvents(es){
 const sites=[...new Set(es.map(eventSite))],physical=sites.filter(x=>x!=='Distanciel');
 if(physical.length===1)return physical[0];if(physical.length>1)return 'Mixte';return sites.length===1?sites[0]:''
}
function daySite(w,date){return siteForEvents(eventsFor(w,date))}
function sitePill(site){
 if(!site)return '';
 const cls=site==='FAC KB'?'fac':site==='IFSI ABC'?'ifsi':site==='Distanciel'||site==='Férié'?'dist':'mix';
 return `<span class="vp-site-pill ${cls}">${esc(site)}</span>`
}
function registryCourse(id){return (window.IFSI_V741?.getRegistry?.()?.courses||[]).find(c=>c.id===id)||null}
function resourcesFor(id){return id?window.IFSI_V741?.resourcesForCourse?.(id):null}
function hasResources(id){const r=resourcesFor(id);return !!r&&['questions','sheets','infographics','vocals'].some(k=>Array.isArray(r[k])&&r[k].length)}
function openCourseResources(id){
 const c=registryCourse(id);
 if(window.IFSI_V813?.openCourse){window.IFSI_V813.openCourse(id);return}
 if(c?.label&&typeof window.openCourse74==='function'){window.openCourse74(c.label);return}
 window.showCourses74?.()
}
function eventMeta(e){return [e.groupLabel&&'👥 '+e.groupLabel,e.room&&'📍 '+e.room,e.teacher&&'👤 '+e.teacher].filter(Boolean).join(' • ')}
function eventCard(e){
 const meta=eventMeta(e),resource=hasResources(e.courseId)?`<button type="button" class="vp-resource-btn" data-vcourse="${esc(e.courseId)}">📚 Ressources</button>`:'';
 return `<article class="vp-event" data-kind="${kind(e.type)}"><div class="vp-time">${esc(e.start)}<small>${esc(e.end)}</small></div><div class="vp-main">${e.ue?`<div class="vp-ue">${esc(e.ue)}</div>`:''}<div class="vp-title">${esc(e.title)}</div>${meta?`<div class="vp-meta">${esc(meta)}</div>`:''}${e.detail?`<div class="vp-detail">${esc(e.detail)}</div>`:''}${resource}</div><span class="vp-type ${typeClass(e.type)}">${esc(e.type)}</span></article>`
}
function allPromoEvents(){validSubgroup();return WEEKS.flatMap(w=>w.events).filter(eventVisible).sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start))}
function eventDateTime(e,field){return new Date(e.date+'T'+e[field]+':00')}
function agendaRow(e,status){
 const meta=eventMeta(e),live=status==='live',label=live?'● En cours':'À suivre',dateExtra=e.date!==todayISO()?frDate(e.date,{weekday:'short',day:'numeric',month:'short'}):'';
 return `<article class="vp-agenda-row ${live?'current':''}"><div class="vp-agenda-time"><span class="vp-status ${live?'live':''}">${label}</span><div>${esc(e.start)} – ${esc(e.end)}</div>${dateExtra?`<small>${esc(dateExtra)}</small>`:''}</div><div class="vp-agenda-main">${e.ue?`<div class="vp-ue">${esc(e.ue)}</div>`:''}<div class="vp-title">${esc(e.title)}</div>${meta?`<div class="vp-meta">${esc(meta)}</div>`:''}</div><span class="vp-type ${typeClass(e.type)}">${esc(e.type)}</span></article>`
}
function todaySummary(){
 const now=new Date(),today=todayISO(),dayEvents=allPromoEvents().filter(e=>e.date===today);
 const current=dayEvents.filter(e=>eventDateTime(e,'start')<=now&&now<eventDateTime(e,'end'));
 const future=dayEvents.filter(e=>eventDateTime(e,'start')>now);
 const nextStart=future.length?future[0].start:null;
 const next=nextStart?future.filter(e=>e.start===nextStart):[];
 const rows=[...current.map(e=>agendaRow(e,'live')),...next.map(e=>agendaRow(e,'next'))];
 const label=frDate(today,{weekday:'short',day:'numeric',month:'short',year:'numeric'}),empty=dayEvents.length?'Les cours d’aujourd’hui sont terminés.':'Aucun cours aujourd’hui.',site=siteForEvents(dayEvents);
 const currentWeek=weekForDate(today),weekLabel=currentWeek?` · ${currentWeek.label}`:'';
 const audience=`Promo ${promo}${subgroup==='all'?' · Tous groupes':` · Groupe ${subgroup}`}${tier==='all'?'':' · Tiers '+tier}`;
 return `<div class="vp-card"><div class="vp-today-title">📅 Aujourd’hui — ${esc(label)}${esc(weekLabel)} ${sitePill(site)}</div><div class="vp-date">${esc(audience)} · Indépendant de la semaine consultée</div><div class="vp-agenda">${rows.length?rows.join(''):`<div class="vp-empty">${empty}</div>`}</div></div>`
}
function snapshot(){
 const out={};
 for(const e of WEEKS.flatMap(w=>w.events)){const k=[e.date,e.start,e.promo,(e.groups||[]).join(','),e.tier||'',e.groupLabel||'',e.ue||'',e.title].join('|');out[k]={start:e.start,end:e.end,room:e.room||'',type:e.type||''}}
 return out
}
function changeLabel(key,obj){const [date,start,,,,,ue,title]=key.split('|');return `${frDate(date,{weekday:'short',day:'numeric',month:'short'})} • ${ue?ue+' • ':''}${title}${start?' • '+start:''}`}
function reconcilePlanningChanges(){
 const cur=snapshot(),raw=(window.IFSI_PROGRESS_STORAGE||localStorage).getItem(K_SNAPSHOT);
 if(raw){try{const old=JSON.parse(raw),added=[],removed=[],modified=[];for(const [k,v] of Object.entries(cur)){if(!old[k])added.push(changeLabel(k,v));else if(JSON.stringify(old[k])!==JSON.stringify(v))modified.push(changeLabel(k,v))}for(const [k,v] of Object.entries(old))if(!cur[k])removed.push(changeLabel(k,v));if(added.length||removed.length||modified.length)(window.IFSI_PROGRESS_STORAGE||localStorage).setItem(K_PENDING,JSON.stringify({added,removed,modified,at:UPDATED_AT}))}catch{}}
 (window.IFSI_PROGRESS_STORAGE||localStorage).setItem(K_SNAPSHOT,JSON.stringify(cur))
}
function pendingChanges(){try{return JSON.parse((window.IFSI_PROGRESS_STORAGE||localStorage).getItem(K_PENDING)||'null')}catch{return null}}
function changesCard(){
 const c=pendingChanges();if(!c)return '';
 const total=(c.added?.length||0)+(c.removed?.length||0)+(c.modified?.length||0),lines=[...(c.modified||[]).map(x=>'Modifié : '+x),...(c.added||[]).map(x=>'Ajouté : '+x),...(c.removed||[]).map(x=>'Retiré : '+x)].slice(0,4);
 return `<div class="vp-card vp-changes"><div class="vp-row"><div><b>🔔 Planning modifié</b><div class="small">${total} changement${total>1?'s':''} détecté${total>1?'s':''} depuis ta dernière consultation.</div></div><button type="button" id="vpAckChanges" class="vp-change-ack">J’ai vu</button></div>${lines.length?`<ul class="vp-change-lines">${lines.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</div>`
}
function weekDates(w){const [y,m,d]=w.start.split('-').map(Number),base=new Date(y,m-1,d,12);return Array.from({length:5},(_,i)=>{const x=new Date(base);x.setDate(base.getDate()+i);const p=n=>String(n).padStart(2,'0');return x.getFullYear()+'-'+p(x.getMonth()+1)+'-'+p(x.getDate())})}
function weekSource(w){
 if(w.id==='S11')return {chip:'S11 · photo IFSI semaine civile 46 · MAJ 04/11/2026',detail:'S11 transcrite de la photo affichée à l’IFSI (éditée le 28/10), avec corrections manuscrites. Séance barrée du 12/11 non reprise. Salles de certains groupes à confirmer.',ics:'S11 photo planning IFSI semaine civile 46, contrôlée le 04/11/2026'};
 if(w.id==='S10')return {chip:'S10 · photo IFSI semaine civile 45 · MAJ 04/11/2026',detail:'S10 rectifiée avec la photo affichée à l’IFSI. Préparation des saynètes le jeudi après-midi, tiers 1/2/3 le mercredi et vendredi. Vérifier les salles non détaillées.',ics:'S10 photo planning IFSI semaine civile 45, rectifiée le 04/11/2026'};
 if(w.id==='S9')return {chip:'S9 · photo du planning IFSI · MAJ 20/10/2026',detail:'S9 saisie à partir de la photo du planning affiché à l’IFSI (datée du 19/10). Horaires, groupes et salles recopiés ; salle des organes des sens non précisée sur la source. Planning prévisionnel.',ics:'S9 photo du planning IFSI, transcrite le 20/10/2026'};
 if(w.id==='S8')return {chip:'S8 · site promo officiel + contrôle FAC · MAJ 11/10/2026',detail:'S8 recroisée avec le site officiel de la promo et le planning CM FAC. Divergence le 22/10 matin : site promo = Laura CHEVREAU, PDF FAC = Timothy JAMES ; l’app suit le site promo.',ics:'S8 site officiel promo, contrôlée avec planning CM FAC'};
 if(w.id==='S7')return {chip:'Prévisionnel · S7 saisie depuis photo · MAJ 07/10/2026',detail:'S7 saisie à partir de la photo du planning. Une modification communiquée par l’IFSI reste prioritaire.',ics:'S7 saisie depuis photo du planning prévisionnel'};
 return {chip:`Prévisionnel · ${w.id} support IFSI · MAJ 07/10/2026`,detail:`${w.id} importée depuis le support IFSI. Le planning reste prévisionnel.`,ics:SOURCE};
}
function defaultOpenDay(w){const dates=weekDates(w),today=todayISO();return dates.includes(today)?today:dates[0]}
function openDayFor(w){const saved=(window.IFSI_PROGRESS_STORAGE||localStorage).getItem(K_DAY);if(saved===`none:${w.id}`)return '';return weekDates(w).includes(saved)?saved:defaultOpenDay(w)}
function weekCard(w){
 const t=todayISO(),openDay=openDayFor(w),source=weekSource(w);
 return `<div class="vp-card"><div class="vp-week-head"><div><div class="vp-week-title">📅 ${esc(w.label)} · ${esc(w.range)} · Promo ${promo}</div>${(subgroup!=='all'||tier!=='all')?`<div class="vp-date">${subgroup!=='all'?'Sous-groupe '+esc(subgroup):''}${subgroup!=='all'&&tier!=='all'?' · ':''}${tier!=='all'?'Tiers '+esc(tier):''}</div>`:''}</div><span class="vp-sourcechip">ⓘ ${esc(source.chip)}</span></div>
 <div class="vp-days">${weekDates(w).map(date=>{const es=eventsFor(w,date),open=date===openDay,today=date===t;return `<section class="vp-day ${open?'open':''}" data-vday-wrap="${date}"><button type="button" class="vp-day-toggle" data-vday="${date}" aria-expanded="${open}"><span class="vp-chevron">›</span><span class="vp-day-name">${esc(frDate(date,{weekday:'short',day:'numeric',month:'long'}))}</span>${sitePill(daySite(w,date))}${today?'<span class="vp-today-dot">AUJ.</span>':'<span></span>'}<span class="vp-day-count">${es.length} cours</span></button><div class="vp-day-body">${es.length?es.map(eventCard).join(''):'<div class="vp-empty">Aucun cours pour ce filtre.</div>'}</div></section>`}).join('')}</div>
 <div class="vp-week-foot"><div class="vp-source">${esc(source.detail)}</div><button id="vpExportIcs" class="btn outline vp-export">📅 Exporter ${esc(w.label)} (.ics)</button></div></div>`
}
function icsEscape(s){return String(s??'').replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;')}
function icsStamp(date,time){return date.replaceAll('-','')+'T'+time.replace(':','')+'00'}
function exportIcs(){
 const w=WEEKS.find(x=>x.id===selectedWeek);if(!w)return;
 validSubgroup();validTier();const es=w.events.filter(e=>eventVisible(e)&&e.type!=='Annulé'&&e.type!=='Férié'),source=weekSource(w);
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//IFSI ABC Révisions//Planning Promo//FR','CALSCALE:GREGORIAN','X-WR-CALNAME:IFSI Promo '+promo+' '+w.id+(tier==='all'?'':' Tiers '+tier),'X-WR-TIMEZONE:Europe/Paris'];
 es.forEach((e,i)=>{lines.push('BEGIN:VEVENT','UID:ifsi-'+w.id+'-'+promo+'-'+e.date+'-'+e.start.replace(':','')+'-'+i+'@ifsi-abc','DTSTART;TZID=Europe/Paris:'+icsStamp(e.date,e.start),'DTEND;TZID=Europe/Paris:'+icsStamp(e.date,e.end),'SUMMARY:'+icsEscape((e.ue?e.ue+' - ':'')+e.type+' : '+e.title),'LOCATION:'+icsEscape(e.room||''),'DESCRIPTION:'+icsEscape([e.groupLabel&&'Groupe : '+e.groupLabel,e.detail,e.teacher&&'Intervenant : '+e.teacher,'Source : '+source.ics].filter(Boolean).join('\n')),'END:VEVENT')});
 lines.push('END:VCALENDAR');
 const blob=new Blob([lines.join('\r\n')],{type:'text/calendar;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='IFSI_'+w.id+'_Promo_'+promo+(subgroup!=='all'?'_'+subgroup:'')+(tier!=='all'?'_tiers_'+tier:'')+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)
}
function toolbar(){
 validSubgroup();
 validTier();return `<div class="vp-toolbar"><div class="vp-control-row"><span class="vp-control-icon">👥</span><div class="vp-segment" role="group" aria-label="Choisir la promotion"><button type="button" data-vpromo="A" class="${promo==='A'?'on':''}" aria-pressed="${promo==='A'}">Promo A</button><button type="button" data-vpromo="B" class="${promo==='B'?'on':''}" aria-pressed="${promo==='B'}">Promo B</button></div></div><div class="vp-control-row"><span class="vp-control-icon">📅</span><div class="vp-segment vp-week-segment" role="group" aria-label="Choisir la semaine">${VISIBLE_WEEKS.map(x=>`<button type="button" class="${x.id===selectedWeek?'on':''}" data-vweek="${x.id}">${x.label}</button>`).join('')}</div></div><div class="vp-subgroups"><span class="vp-subgroup-label">Sous-groupe</span>${subgroupOptions().map(x=>`<button type="button" class="vp-subgroup ${subgroup===x?'on':''}" data-vsubgroup="${x}">${subgroupLabel(x)}</button>`).join('')}</div><div class="vp-subgroups"><span class="vp-subgroup-label">Tiers de promotion</span>${['all','1','2','3'].map(x=>`<button type="button" class="vp-subgroup ${tier===x?'on':''}" data-vtier="${x}">${x==='all'?'Tous':'Tiers '+x}</button>`).join('')}</div></div>`
}
function render(){
 const sec=$(SECTION);if(!sec)return;
 const w=WEEKS.find(x=>x.id===selectedWeek)||WEEKS[WEEKS.length-1];
 sec.innerHTML=toolbar()+'<p class="vp-stage-note">Stage de 5 semaines après la S11. Reprise des mises à jour du planning en 2027.</p>'+changesCard()+todaySummary()+weekCard(w);
 sec.querySelectorAll('[data-vpromo]').forEach(b=>b.onclick=()=>{promo=b.dataset.vpromo;subgroup='all';(window.IFSI_PROGRESS_STORAGE||localStorage).setItem(K_PROMO,promo);(window.IFSI_PROGRESS_STORAGE||localStorage).setItem(K_SUBGROUP,subgroup);render()});
 sec.querySelectorAll('[data-vsubgroup]').forEach(b=>b.onclick=()=>{subgroup=b.dataset.vsubgroup;(window.IFSI_PROGRESS_STORAGE||localStorage).setItem(K_SUBGROUP,subgroup);render()});
 sec.querySelectorAll('[data-vtier]').forEach(b=>b.onclick=()=>{tier=b.dataset.vtier;(window.IFSI_PROGRESS_STORAGE||localStorage).setItem(K_TIER,tier);render()});
 sec.querySelectorAll('[data-vweek]').forEach(b=>b.onclick=()=>{selectedWeek=b.dataset.vweek;(window.IFSI_PROGRESS_STORAGE||localStorage).setItem(K_WEEK,selectedWeek);(window.IFSI_PROGRESS_STORAGE||localStorage).setItem(K_DAY,defaultOpenDay(WEEKS.find(x=>x.id===selectedWeek)));render()});
 sec.querySelectorAll('[data-vday]').forEach(b=>b.onclick=()=>{const d=b.dataset.vday,wrap=sec.querySelector('[data-vday-wrap="'+d+'"]'),isOpen=wrap?.classList.contains('open');(window.IFSI_PROGRESS_STORAGE||localStorage).setItem(K_DAY,isOpen?`none:${selectedWeek}`:d);render()});
 $('vpExportIcs')?.addEventListener('click',exportIcs);
 sec.querySelectorAll('[data-vcourse]').forEach(b=>b.onclick=()=>openCourseResources(b.dataset.vcourse));
 $('vpAckChanges')?.addEventListener('click',()=>{(window.IFSI_PROGRESS_STORAGE||localStorage).removeItem(K_PENDING);render()})
}
function addSection(){if($(SECTION))return true;const app=document.querySelector('.app');if(!app)return false;const sec=document.createElement('section');sec.id=SECTION;sec.className='hidden';const anchor=$('settings87')||document.querySelector('.app>nav');if(anchor)app.insertBefore(sec,anchor);else app.appendChild(sec);render();return true}
function hidePlanning(){$(SECTION)?.classList.add('hidden');$(NAV_ID)?.classList.remove('on')}
function showPlanning(){if(window.IFSI_APP_FEATURES?.planning!==true||!addSection())return;document.querySelectorAll('.app>section').forEach(x=>x.classList.add('hidden'));$(SECTION)?.classList.remove('hidden');render();document.querySelectorAll('#v87Nav button').forEach(b=>b.classList.remove('on'));$(NAV_ID)?.classList.add('on');window.scrollTo({top:0,behavior:'smooth'})}
function addNav(){const nav=$('v87Nav');if(!nav)return false;nav.classList.add('vplanning-nav');nav.style.gridTemplateColumns='repeat('+(window.IFSI_APP_FEATURES?.pathologies===true?7:6)+',minmax(0,1fr))';let b=$(NAV_ID);if(!b){b=document.createElement('button');b.id=NAV_ID;b.innerHTML='<span>🗓️</span>Planning';const home=$('v87Home');home?.insertAdjacentElement('afterend',b);b.onclick=showPlanning}if(!nav.dataset.planningBound){nav.dataset.planningBound='1';nav.addEventListener('click',e=>{const hit=e.target.closest('button');if(hit&&hit.id!==NAV_ID)hidePlanning()},true)}return true}
function init(){css();reconcilePlanningChanges();const a=addSection(),b=addNav();return a&&b}
if(window.IFSI_APP_FEATURES?.planning===true){
 let tries=0;const t=setInterval(()=>{tries++;if(init()||tries>240)clearInterval(t)},100);
}
window.IFSI_PLANNING={show:showPlanning,render,weeks:WEEKS,version:'1.6',updatedAt:UPDATED_AT};
})();
