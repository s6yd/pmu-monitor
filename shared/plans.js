/* ═══════════ بيانات الخطط — المصدر الوحيد ═══════════
   PLANS · PLAN_ALT · REG_CAL · GUIDE. كانت مضمّنة في pmu-schedule.html،
   فالسيرفر ما يقدر يقرأها والصفحة وحدها تعرفها. نُقلت هنا حرفياً — بلا
   تغيير حرف واحد في البيانات — عشان يقرأها الاثنان من مكان واحد.

   يشتغل في Node وفي المتصفح بلا أي خطوة بناء:
     Node      → require('./shared/plans.js')  ترجع {PLANS,PLAN_ALT,REG_CAL,GUIDE}
     المتصفح   → <script src="/plans.js">      يعرّف window.PLANS وأخواتها

   السيرفر يخدم هذا الملف نفسه بايت ببايت على /plans.js، فما فيه نسختان
   تختلفان — نفس الخطأ اللي وقع في التقويم قبل ما يُوحَّد في /calendar.js.

   بيانات صافية: ولا دالة ولا إشارة لشيء خارج الملف. */
(function (root) {
'use strict';

/* ===== خطط 20 تخصص — PMU ===== */
const PLANS={

/* ═══ الخطة القديمة للميكانيكال (2024/2025) ═══
   الفرق عن الجديدة ثماني مواد مقابل ثماني، و43 مادة مشتركة:
     ALIS 1211/1212/2211/2212  ←→  ISLM 1221 + UNIV 1221/2221/2222
     COMM 1311/1312/2311/2312  ←→  COMM 1321/1322/2321/2322
   المتطلبات السابقة منقولة من PDF الخطة القديمة كما هي. */
MEEN_OLD:{name:'Mechanical Engineering',ar:'الهندسة الميكانيكية',total:139,
tech:{
'MEEN 4312':['GEEN 3311','MEEN 3322'],
'MEEN 4315':['MEEN 3322','MEEN 3333'],
'MEEN 4331':['MEEN 3322','MEEN 3333'],
'MEEN 4332':['MEEN 3322','MEEN 3333'],
'MEEN 4341':['MEEN 3322','MEEN 2311','MEEN 3333'],
'MEEN 4344':['MEEN 3311','MEEN 4393'],
'MEEN 4351':['MEEN 3395'],
'MEEN 4394':['MEEN 4392']},
sems:[
{id:'F1',label:'Freshman — الترم الأول',hrs:18,courses:[
{c:'ALIS 1211',n:'Introduction to Islamic Culture',h:2,p:[]},
{c:'PHED 1111',n:'Active Living Lifestyle',h:1,p:[]},
{c:'COMM 1311',n:'Written Communication',h:3,p:[]},
{c:'UNIV 1211',n:'Professional Development and Competencies',h:2,p:[]},
{c:'MATH 1422',n:'Calculus I',h:4,p:[]},
{c:'PHYS 1421',n:'Physics for Engineers I',h:4,p:[]},
{c:'GEEN 1211',n:'Intro to Engineering',h:2,p:[]}]},

{id:'F2',label:'Freshman — الترم الثاني',hrs:17,courses:[
{c:'PHED 1112',n:'Healthy Behaviors and Management',h:1,p:[]},
{c:'COMM 1312',n:'Writing and Research',h:3,p:['COMM 1311']},
{c:'UNIV 1212',n:'Critical Thinking & Problem Solving',h:2,p:[]},
{c:'MATH 1423',n:'Calculus II',h:4,p:['MATH 1422']},
{c:'CHEM 1421',n:'Chemistry for Engineers I',h:4,p:[]},
{c:'GEEN 2311',n:'Engineering Mechanics I: Statics',h:3,p:['PHYS 1421']}]},

{id:'S1',label:'Sophomore — الترم الأول',hrs:18,courses:[
{c:'ASSE 2111',n:'Learning Outcome Assessment I',h:1,p:[],min:30},
{c:'COMM 2311',n:'Oral Communication',h:3,p:['COMM 1312']},
{c:'UNIV 1213',n:'Leadership And Teamwork',h:2,p:['UNIV 1212']},
{c:'MATH 1324',n:'Calculus III',h:3,p:['MATH 1423']},
{c:'PHYS 1422',n:'Physics for Engineers II',h:4,p:['PHYS 1421','MATH 1422']},
{c:'GEEN 2211',n:'Engineering Computing',h:2,p:['MATH 1423','GEEN 1211']},
{c:'MEEN 2312',n:'Engineering Mechanics II: Dynamics',h:3,p:['GEEN 2311']}]},

{id:'S2',label:'Sophomore — الترم الثاني',hrs:17,courses:[
{c:'MEEN 2311',n:'Materials Engineering',h:3,p:['GEEN 2311','CHEM 1421']},
{c:'GEEN 2313',n:'Thermodynamics I',h:3,p:['MATH 1423','CHEM 1421']},
{c:'MATH 2332',n:'Ordinary Differential Equations',h:3,p:['MATH 1324']},
{c:'MEEN 2313',n:'Solid Mechanics',h:3,p:['GEEN 2311']},
{c:'ALIS 1212',n:'The Social System in Islam',h:2,p:[]},
{c:'COMM 2312',n:'Technical & Professional Communication',h:3,p:['COMM 2311']}]},

{id:'J1',label:'Junior — الترم الأول',hrs:18,courses:[
{c:'MEEN 3394',n:'Computer Aided Design / Manufacturing',h:3,p:['MEEN 2313']},
{c:'GEEN 3311',n:'Intro to Fluid Mechanics',h:3,p:['GEEN 2313']},
{c:'MEEN 3311',n:'Manufacturing Processes',h:3,p:['MEEN 2311']},
{c:'MEEN 3101',n:'Machine Shop Practice and Safety',h:1,p:['MEEN 2313']},
{c:'MEEN 3322',n:'Thermodynamics II',h:3,p:['GEEN 2313']},
{c:'MEEN 3391',n:'Design Of Mechanisms',h:3,p:['MEEN 2312']},
{c:'ALIS 2211',n:'Linguistic Comm. Skills',h:2,p:[]}]},

{id:'J2',label:'Junior — الترم الثاني',hrs:16,courses:[
{c:'GEEN 3314',n:'Electric Circuits and Electronics',h:3,p:['PHYS 1422'],min:60},
{c:'ASSE 3211',n:'Learning Outcome Assessment II',h:2,p:['ASSE 2111'],min:60},
{c:'MEEN 3432',n:'Computational Methods',h:4,p:['GEEN 2211','MATH 2332']},
{c:'MEEN 3333',n:'Heat Transfer',h:3,p:['GEEN 3311']},
{c:'MEEN 3395',n:'Mechanical Vibrations',h:3,p:['MEEN 3391']},
{c:'MEEN 3111',n:'Thermofluids & Energy Lab',h:1,p:['GEEN 3311']}]},

{id:'SU',label:'Summer — التدريب',hrs:3,courses:[
{c:'MEEN 3301',n:'Internship',h:3,p:[],min:90}]},

{id:'R1',label:'Senior — الترم الأول',hrs:18,courses:[
{c:'MEEN 4392',n:'Feedback Control',h:3,p:['MEEN 3395','MEEN 3432','GEEN 3314']},
{c:'MEEN 4393',n:'Machine Design',h:3,p:['MEEN 3394','MEEN 3311']},
{c:'MEEN 4396',n:'ME Senior Design I',h:3,p:['MEEN 3395','MEEN 3333'],min:90},
{c:'GEEN 4311',n:'Engineering Economy',h:3,p:['MEEN 3311']},
{c:'MEEN 4322',n:'Power Generation',h:3,p:['MEEN 3322','MEEN 3333']},
{c:'ELEC 1',n:'ME Technical Elective 1',h:3,p:[],el:1}]},

{id:'R2',label:'Senior — الترم الثاني',hrs:14,courses:[
{c:'ALIS 2212',n:'The Biography of Prophet Mohammad',h:2,p:[]},
{c:'MEEN 4311',n:'Principles of HVAC',h:3,p:['MEEN 3322','MEEN 3333']},
{c:'MEEN 4397',n:'ME Senior Design II',h:3,p:['GEEN 4311','MEEN 4396']},
{c:'ELEC 3',n:'Social Science Elective',h:3,p:[],el:1},
{c:'ELEC 2',n:'ME Technical Elective 2',h:3,p:[],el:1}]}
]},

MEEN:{name:'Mechanical Engineering',ar:'الهندسة الميكانيكية',total:139,
tech:{
'MEEN 4312':['GEEN 3311','MEEN 3322'],
'MEEN 4315':['MEEN 3322','MEEN 3333'],
'MEEN 4331':['MEEN 3322','MEEN 3333'],
'MEEN 4332':['MEEN 3322','MEEN 3333'],
'MEEN 4341':['MEEN 3322','MEEN 2311'],
'MEEN 4344':['MEEN 3311','MEEN 4393'],
'MEEN 4351':['MEEN 3395'],
'MEEN 4394':['MEEN 4392']},
sems:[
{id:'F1',label:'Freshman — الترم الأول',hrs:18,courses:[
{c:'ISLM 1221',n:'Islamic Culture, Values & Society',h:2,p:[]},
{c:'PHED 1111',n:'Active Living Life Style',h:1,p:[]},
{c:'COMM 1321',n:'Oral Communication',h:3,p:[]},
{c:'UNIV 1211',n:'Professional Development',h:2,p:[]},
{c:'MATH 1422',n:'Calculus I',h:4,p:[]},
{c:'PHYS 1421',n:'Physics for Engineers I',h:4,p:[]},
{c:'GEEN 1211',n:'Intro to Engineering',h:2,p:[]}]},

{id:'F2',label:'Freshman — الترم الثاني',hrs:17,courses:[
{c:'PHED 1112',n:'Healthy Behaviors & Management',h:1,p:[]},
{c:'GEEN 2311',n:'Engineering Mechanics I: Statics',h:3,p:['PHYS 1421']},
{c:'COMM 1322',n:'Written Communication',h:3,p:['COMM 1321']},
{c:'UNIV 1212',n:'Critical Thinking',h:2,p:[]},
{c:'MATH 1423',n:'Calculus II',h:4,p:['MATH 1422']},
{c:'CHEM 1421',n:'Chemistry for Engineers I',h:4,p:[]}]},

{id:'S1',label:'Sophomore — الترم الأول',hrs:18,courses:[
{c:'ASSE 2111',n:'Learning Outcome Assessment I',h:1,p:[],min:30},
{c:'COMM 2321',n:'Technical & Professional Comm.',h:3,p:['COMM 1322']},
{c:'GEEN 2211',n:'Engineering Computing',h:2,p:['MATH 1423','GEEN 1211']},
{c:'UNIV 1213',n:'Leadership & Teamwork',h:2,p:['UNIV 1212']},
{c:'MATH 1324',n:'Calculus III',h:3,p:['MATH 1423']},
{c:'PHYS 1422',n:'Physics for Engineers II',h:4,p:['PHYS 1421','MATH 1422']},
{c:'MEEN 2312',n:'Engineering Mechanics II: Dynamics',h:3,p:['GEEN 2311','MATH 1423']}]},

{id:'S2',label:'Sophomore — الترم الثاني',hrs:17,courses:[
{c:'UNIV 1221',n:'Generative AI Prompt Eng. Basics',h:2,p:['UNIV 1211']},
{c:'COMM 2322',n:'Writing & Research',h:3,p:['COMM 2321']},
{c:'GEEN 2313',n:'Thermodynamics I',h:3,p:['MATH 1423','CHEM 1421']},
{c:'MEEN 2311',n:'Materials Engineering',h:3,p:['GEEN 2311','CHEM 1421']},
{c:'MATH 2332',n:'Differential Equations',h:3,p:['MATH 1324']},
{c:'MEEN 2313',n:'Solid Mechanics',h:3,p:['GEEN 2311']}]},

{id:'J1',label:'Junior — الترم الأول',hrs:18,courses:[
{c:'MEEN 3394',n:'Computer Aided Design',h:3,p:['MEEN 2313']},
{c:'MEEN 3311',n:'Manufacturing Processes',h:3,p:['MEEN 2311']},
{c:'MEEN 3322',n:'Thermodynamics II',h:3,p:['GEEN 2313']},
{c:'GEEN 3311',n:'Intro to Fluid Mechanics',h:3,p:['GEEN 2313']},
{c:'MEEN 3391',n:'Design of Mechanisms',h:3,p:['MEEN 2312']},
{c:'UNIV 2221',n:'Future Skills',h:2,p:['UNIV 1221']},
{c:'MEEN 3101',n:'Machine Shop Practice & Safety',h:1,p:['MEEN 2311']}]},

{id:'J2',label:'Junior — الترم الثاني',hrs:16,courses:[
{c:'GEEN 3314',n:'Electric Circuits & Electronics',h:3,p:['PHYS 1422'],min:60},
{c:'ASSE 3211',n:'Learning Outcome Assessment II',h:2,p:['ASSE 2111'],min:60},
{c:'MEEN 3432',n:'Computational Methods',h:4,p:['GEEN 2211','MATH 2332']},
{c:'MEEN 3333',n:'Heat Transfer',h:3,p:['GEEN 3311']},
{c:'MEEN 3395',n:'Mechanical Vibration',h:3,p:['MEEN 3391']},
{c:'MEEN 3111',n:'Thermofluids & Energy Lab',h:1,p:['GEEN 3311']}]},

{id:'SU',label:'Summer — التدريب',hrs:3,courses:[
{c:'MEEN 3301',n:'Internship',h:3,p:[],min:90}]},

{id:'R1',label:'Senior — الترم الأول',hrs:18,courses:[
{c:'MEEN 4393',n:'Machine Design',h:3,p:['MEEN 3394','MEEN 3311']},
{c:'MEEN 4392',n:'Feedback Control',h:3,p:['MEEN 3395','MEEN 3432','GEEN 3314']},
{c:'GEEN 4311',n:'Engineering Economy',h:3,p:['MEEN 3311']},
{c:'MEEN 4322',n:'Power Generation',h:3,p:['MEEN 3322','MEEN 3333']},
{c:'MEEN 4396',n:'ME Senior Design I',h:3,p:['MEEN 3395','MEEN 3333'],min:90},
{c:'ELEC 1',n:'ME Technical Elective 1',h:3,p:[],el:1}]},

{id:'R2',label:'Senior — الترم الثاني',hrs:14,courses:[
{c:'MEEN 4397',n:'ME Senior Design II',h:3,p:['GEEN 4311','MEEN 4396']},
{c:'UNIV 2222',n:'Systems Thinking for Innovations',h:2,p:['UNIV 2221']},
{c:'MEEN 4311',n:'Principles of HVAC',h:3,p:['MEEN 3322','MEEN 3333']},
{c:'ELEC 2',n:'ME Technical Elective 2',h:3,p:[],el:1},
{c:'ELEC 3',n:'Social Science Elective',h:3,p:[],el:1}]}
]},

COSC:{name:'Computer Science',ar:'علوم الحاسب',total:137,tech:{},sems:[
{id:'F1',hrs:16,courses:[
{c:'ALIS 1211',n:'Introduction to Islamic Culture',h:2,p:[]},
{c:'COMM 1311',n:'Written Communication',h:3,p:[]},
{c:'UNIV 1211',n:'Prof. Development and Competencies',h:2,p:[]},
{c:'MATH 1422',n:'Calculus I',h:4,p:[]},
{c:'GEIT 1411',n:'Computer Science I',h:4,p:[]},
{c:'PHED 1111',n:'Active Living Lifestyle',h:1,p:[]}]},

{id:'F2',hrs:19,courses:[
{c:'ALIS 1212',n:'The Social System in Islam',h:2,p:['ALIS 1211']},
{c:'COMM 1312',n:'Writing and Research',h:3,p:['COMM 1311']},
{c:'UNIV 1212',n:'Critical Thinking and Problem Solving',h:2,p:['UNIV 1211']},
{c:'PHYS 1421',n:'Physics for Engineers I',h:4,p:[]},
{c:'GEIT 1412',n:'Computer Science II',h:4,p:['GEIT 1411']},
{c:'MATH 1423',n:'Calculus II',h:4,p:['MATH 1422']}]},

{id:'S1',hrs:19,courses:[
{c:'ALIS 2211',n:'Linguistic Communication Skills',h:2,p:['ALIS 1212']},
{c:'UNIV 1213',n:'Leadership and Teamwork',h:2,p:['UNIV 1212']},
{c:'PHYS 1422',n:'Physics for Engineers II',h:4,p:['PHYS 1421','MATH 1422']},
{c:'MATH 1324',n:'Calculus III',h:3,p:['MATH 1423']},
{c:'GEIT 2421',n:'Data Structures',h:4,p:['GEIT 1412']},
{c:'COMM 2311',n:'Oral Communication',h:3,p:['COMM 1312']},
{c:'PHED 1112',n:'Healthy Behaviors and Management',h:1,p:['PHED 1111']}]},

{id:'S2',hrs:17,courses:[
{c:'ALIS 2212',n:'The Biography of Prophet Mohammad',h:2,p:['ALIS 2211']},
{c:'COMM 2312',n:'Technical and Professional Communications',h:3,p:['COMM 2311']},
{c:'ASSE 2111',n:'Learning Outcome Assessment I',h:1,p:[]},
{c:'GEIT 2331',n:'Mathematical Reasoning & Algorithmic Thinking',h:3,p:['GEIT 1412']},
{c:'COSC 2312',n:'Web Programming',h:3,p:['GEIT 1411']},
{c:'GEIT 2291',n:'Professional Ethics',h:2,p:[]},
{c:'MATH 2313',n:'Probability and Statistics',h:3,p:['MATH 1423']}]},

{id:'J1',hrs:18,courses:[
{c:'COSC 3332',n:'Discrete Structures and Combinatorial Analysis',h:3,p:['GEIT 2331']},
{c:'GEIT 3341',n:'Database I',h:3,p:['GEIT 1412']},
{c:'GEIT 3331',n:'Computer Organization',h:3,p:['GEIT 1412']},
{c:'MATH 3433',n:'Linear Algebra and Differential Equation',h:4,p:['MATH 1423']},
{c:'ASSE 3211',n:'Learning Outcome Assessment II',h:2,p:['ASSE 2111']},
{c:'COSC E1',n:'CS Elective I',h:3,p:[],el:1}]},

{id:'J2',hrs:17,courses:[
{c:'GEIT 3351',n:'Principles of Software Engineering',h:3,p:['GEIT 1412']},
{c:'COSC 3361',n:'Computer Networks',h:3,p:['MATH 2313','GEIT 2421']},
{c:'COSC 3351',n:'Algorithms',h:3,p:['GEIT 2421']},
{c:'COSC 3411',n:'Systems Programming',h:4,p:['GEIT 3331']},
{c:'COSC E2',n:'Natural Science Elective',h:4,p:[],el:1}]},

{id:'SU',hrs:3,courses:[
{c:'GEIT 4361',n:'Internship',h:3,p:[]}]},

{id:'R1',hrs:16,courses:[
{c:'COSC 4361',n:'Operating Systems',h:3,p:['COSC 3411']},
{c:'COSC 4461',n:'Programming Languages',h:4,p:['COSC 3411']},
{c:'ASSE 4311',n:'Learning Outcome Assessment III — CS',h:3,p:['ASSE 3211']},
{c:'COSC E3',n:'CS Elective II',h:3,p:[],el:1},
{c:'COSC E4',n:'Social Science Elective I',h:3,p:[],el:1}]},

{id:'R2',hrs:12,courses:[
{c:'COSC 4362',n:'Artificial Intelligence',h:3,p:['COSC 3351']},
{c:'COSC 4363',n:'Theory of Computation',h:3,p:['COSC 3351','MATH 3433']},
{c:'COSC E5',n:'CS Elective III',h:3,p:[],el:1},
{c:'COSC E6',n:'Social Science Elective II',h:3,p:[],el:1}]}
]},

COEN:{name:'Computer Engineering',ar:'هندسة الحاسب',total:135,tech:{},sems:[
{id:'F1',hrs:16,courses:[
{c:'ALIS 1211',n:'Introduction to Islamic Culture',h:2,p:[]},
{c:'COMM 1311',n:'Written Communication',h:3,p:[]},
{c:'UNIV 1211',n:'Prof. Development and Competencies',h:2,p:[]},
{c:'MATH 1422',n:'Calculus I',h:4,p:[]},
{c:'GEIT 1411',n:'Computer Science I',h:4,p:[]},
{c:'PHED 1111',n:'Active Living Lifestyle',h:1,p:[]}]},

{id:'F2',hrs:19,courses:[
{c:'ALIS 1212',n:'The Social System in Islam',h:2,p:['ALIS 1211']},
{c:'COMM 1312',n:'Writing and Research',h:3,p:['COMM 1311']},
{c:'UNIV 1212',n:'Critical Thinking and Problem Solving',h:2,p:['UNIV 1211']},
{c:'PHYS 1421',n:'Physics for Engineers I',h:4,p:[]},
{c:'GEIT 1412',n:'Computer Science II',h:4,p:['GEIT 1411']},
{c:'MATH 1423',n:'Calculus II',h:4,p:['MATH 1422']}]},

{id:'S1',hrs:19,courses:[
{c:'ALIS 2211',n:'Linguistic Communication Skills',h:2,p:['ALIS 1212']},
{c:'UNIV 1213',n:'Leadership and Teamwork',h:2,p:['UNIV 1212']},
{c:'PHYS 1422',n:'Physics for Engineers II',h:4,p:['PHYS 1421','MATH 1422']},
{c:'MATH 1324',n:'Calculus III',h:3,p:['MATH 1423']},
{c:'GEIT 2421',n:'Data Structures',h:4,p:['GEIT 1412']},
{c:'COMM 2311',n:'Oral Communication',h:3,p:['COMM 1312']},
{c:'PHED 1112',n:'Healthy Behaviors and Management',h:1,p:['PHED 1111']}]},

{id:'S2',hrs:18,courses:[
{c:'ALIS 2212',n:'The Biography of Prophet Mohammad',h:2,p:['ALIS 2211']},
{c:'COMM 2312',n:'Technical and Professional Communications',h:3,p:['COMM 2311']},
{c:'ASSE 2111',n:'Learning Outcome Assessment I',h:1,p:[]},
{c:'GEIT 2331',n:'Mathematical Reasoning & Algorithmic Thinking',h:3,p:['GEIT 1412']},
{c:'COEN 2411',n:'Circuits',h:4,p:['MATH 1423','PHYS 1422']},
{c:'GEIT 2291',n:'Professional Ethics',h:2,p:[]},
{c:'MATH 2313',n:'Probability and Statistics',h:3,p:['MATH 1423']}]},

{id:'J1',hrs:16,courses:[
{c:'GEIT 3341',n:'Database I',h:3,p:['GEIT 1412']},
{c:'GEIT 3331',n:'Computer Organization',h:3,p:['GEIT 1412']},
{c:'MATH 3433',n:'Linear Algebra and Differential Equation',h:4,p:['MATH 1423']},
{c:'COEN 3323',n:'Digital and Logic Design',h:3,p:['COEN 2411']},
{c:'COEN E1',n:'CE Elective I',h:3,p:[],el:1}]},

{id:'J2',hrs:15,courses:[
{c:'GEIT 3351',n:'Principles of Software Engineering',h:3,p:['GEIT 1412']},
{c:'COEN 3361',n:'Computer Networks',h:3,p:['MATH 2313','GEIT 2421']},
{c:'ASSE 3211',n:'Learning Outcome Assessment II',h:2,p:['ASSE 2111']},
{c:'COEN 3421',n:'Electronics',h:4,p:['COEN 2411']},
{c:'COEN E2',n:'CE Elective II',h:3,p:[],el:1}]},

{id:'SU',hrs:3,courses:[
{c:'GEIT 4361',n:'Internship',h:3,p:[]}]},

{id:'R1',hrs:16,courses:[
{c:'COEN 4361',n:'Operating Systems',h:3,p:['GEIT 3331']},
{c:'ASSE 4311',n:'Learning Outcome Assessment III — CE',h:3,p:['ASSE 3211']},
{c:'COEN E3',n:'Natural Science Elective',h:4,p:[],el:1},
{c:'COEN E4',n:'CE Elective III',h:3,p:[],el:1},
{c:'COEN E5',n:'Social Science Elective I',h:3,p:[],el:1}]},

{id:'R2',hrs:13,courses:[
{c:'COEN 4413',n:'Embedded Systems',h:4,p:['COEN 4361','GEIT 3351']},
{c:'COEN 4322',n:'Digital Signal Processing',h:3,p:['COEN 3323','MATH 2313']},
{c:'COEN E6',n:'CE Elective IV',h:3,p:[],el:1},
{c:'COEN E7',n:'Social Science Elective II',h:3,p:[],el:1}]}
]},

SOEN:{name:'Software Engineering',ar:'هندسة البرمجيات',total:132,tech:{},sems:[
{id:'F1',hrs:16,courses:[
{c:'ALIS 1211',n:'Introduction to Islamic Culture',h:2,p:[]},
{c:'COMM 1311',n:'Written Communication',h:3,p:[]},
{c:'UNIV 1211',n:'Prof. Development and Competencies',h:2,p:[]},
{c:'MATH 1422',n:'Calculus I',h:4,p:[]},
{c:'GEIT 1411',n:'Computer Science I',h:4,p:[]},
{c:'PHED 1111',n:'Active Living Lifestyle',h:1,p:[]}]},

{id:'F2',hrs:19,courses:[
{c:'ALIS 1212',n:'The Social System in Islam',h:2,p:['ALIS 1211']},
{c:'COMM 1312',n:'Writing and Research',h:3,p:['COMM 1311']},
{c:'UNIV 1212',n:'Critical Thinking and Problem Solving',h:2,p:['UNIV 1211']},
{c:'MATH 1423',n:'Calculus II',h:4,p:['MATH 1422']},
{c:'GEIT 1412',n:'Computer Science II',h:4,p:['GEIT 1411']},
{c:'PHYS 1421',n:'Physics for Engineers I',h:4,p:[]}]},

{id:'S1',hrs:19,courses:[
{c:'ALIS 2211',n:'Linguistic Communication Skills',h:2,p:['ALIS 1212']},
{c:'UNIV 1213',n:'Leadership and Teamwork',h:2,p:['UNIV 1212']},
{c:'PHYS 1422',n:'Physics for Engineers II',h:4,p:['PHYS 1421','MATH 1422']},
{c:'MATH 1324',n:'Calculus III',h:3,p:['MATH 1423']},
{c:'GEIT 2421',n:'Data Structures',h:4,p:['GEIT 1412']},
{c:'COMM 2311',n:'Oral Communication',h:3,p:['COMM 1312']},
{c:'PHED 1112',n:'Healthy Behaviors and Management',h:1,p:['PHED 1111']}]},

{id:'S2',hrs:17,courses:[
{c:'ALIS 2212',n:'The Biography of Prophet Mohammad',h:2,p:['ALIS 2211']},
{c:'COMM 2312',n:'Technical and Professional Communications',h:3,p:['COMM 2311']},
{c:'ASSE 2111',n:'Learning Outcome Assessment I',h:1,p:[]},
{c:'GEIT 2331',n:'Mathematical Reasoning & Algorithmic Thinking',h:3,p:['GEIT 1412']},
{c:'SOEN 2312',n:'Web Programming',h:3,p:['GEIT 1411']},
{c:'GEIT 2291',n:'Professional Ethics',h:2,p:[]},
{c:'SOEN E1',n:'Social Science Elective I',h:3,p:[],el:1}]},

{id:'J1',hrs:15,courses:[
{c:'GEIT 3341',n:'Database I',h:3,p:['GEIT 1412']},
{c:'GEIT 3331',n:'Computer Organization',h:3,p:['GEIT 1412']},
{c:'SOEN 2332',n:'Discrete Structure and Combinatorial Analysis',h:3,p:['GEIT 2331']},
{c:'GEIT 3351',n:'Principles of Software Engineering',h:3,p:['GEIT 1412']},
{c:'SOEN 3351',n:'Algorithms',h:3,p:['GEIT 2421']}]},

{id:'J2',hrs:14,courses:[
{c:'SOEN 3311',n:'Requirements Engineering',h:3,p:['GEIT 3351']},
{c:'SOEN 4361',n:'Operating Systems',h:3,p:['GEIT 3331']},
{c:'ASSE 3211',n:'Learning Outcome Assessment II',h:2,p:['ASSE 2111']},
{c:'SOEN 4371',n:'E-Commerce',h:3,p:['GEIT 3341','SOEN 2312']},
{c:'MATH 2313',n:'Probability and Statistics',h:3,p:['MATH 1423']}]},

{id:'SU',hrs:3,courses:[
{c:'GEIT 4361',n:'Internship',h:3,p:[]}]},

{id:'R1',hrs:17,courses:[
{c:'SOEN 4311',n:'Software Architecture and Design',h:3,p:['SOEN 3311']},
{c:'ASSE 4311',n:'Learning Outcome Assessment III — SE',h:3,p:['ASSE 3211']},
{c:'SOEN 4312',n:'Software Testing and Quality Assurance',h:3,p:['GEIT 3351']},
{c:'SOEN E2',n:'Natural Science Elective',h:4,p:[],el:1},
{c:'SOEN E3',n:'SE Elective I',h:4,p:[],el:1}]},

{id:'R2',hrs:12,courses:[
{c:'SOEN 4313',n:'Software Project Management',h:3,p:['GEIT 3351']},
{c:'SOEN E4',n:'CS / CE / IT Elective',h:3,p:[],el:1},
{c:'SOEN E5',n:'SE Elective II',h:3,p:[],el:1},
{c:'SOEN E6',n:'Social Science Elective II',h:3,p:[],el:1}]}
]},

CSEC:{name:'Cybersecurity',ar:'الأمن السيبراني',total:133,tech:{},sems:[
{id:'F1',hrs:18,courses:[
{c:'ALIS 1211',n:'Introduction to Islamic Culture',h:2,p:[]},
{c:'COMM 1311',n:'Written Communication',h:3,p:[]},
{c:'MATH 1311',n:'Finite Math for Business',h:3,p:[]},
{c:'UNIV 1211',n:'Prof. Development and Competencies',h:2,p:[]},
{c:'GEIT 1411',n:'Computer Science I',h:4,p:[]},
{c:'CSEC 1311',n:'Intro to Cybersecurity',h:3,p:[]},
{c:'PHED 1111',n:'Active Living Lifestyle',h:1,p:[]}]},

{id:'F2',hrs:18,courses:[
{c:'ALIS 1212',n:'The Social System in Islam',h:2,p:[]},
{c:'COMM 1312',n:'Writing and Research',h:3,p:['COMM 1311']},
{c:'UNIV 1212',n:'Critical Thinking and Problem Solving',h:2,p:[]},
{c:'MATH 1313',n:'Statistical Methods',h:3,p:[]},
{c:'GEIT 1412',n:'Computer Science II',h:4,p:['GEIT 1411']},
{c:'PHED 1112',n:'Healthy Behaviors and Management',h:1,p:[]},
{c:'CSEC E1',n:'Social Science Elective I',h:3,p:[],el:1}]},

{id:'S1',hrs:18,courses:[
{c:'ALIS 2211',n:'Linguistic Communication Skills',h:2,p:[]},
{c:'UNIV 1213',n:'Leadership and Teamwork',h:2,p:['UNIV 1212']},
{c:'ASSE 2111',n:'Learning Outcome Assessment I',h:1,p:[]},
{c:'GEIT 2421',n:'Data Structures',h:4,p:['GEIT 1412']},
{c:'CSEC 2431',n:'Network Management',h:4,p:['GEIT 1412']},
{c:'GEIT 2291',n:'Professional Ethics',h:2,p:[]},
{c:'COMM 2311',n:'Oral Communication',h:3,p:['COMM 1312']}]},

{id:'S2',hrs:17,courses:[
{c:'ALIS 2212',n:'The Biography of Prophet Mohammad',h:2,p:[]},
{c:'COMM 2312',n:'Technical and Professional Communications',h:3,p:['COMM 2311']},
{c:'GEIT 2331',n:'Mathematical Reasoning & Algorithmic Thinking',h:3,p:['GEIT 1412']},
{c:'CSEC 2331',n:'Digital Forensics',h:3,p:['GEIT 2291']},
{c:'GEIT 3331',n:'Computer Organization',h:3,p:['GEIT 1412']},
{c:'CSEC E2',n:'Social Science Elective II',h:3,p:[],el:1}]},

{id:'J1',hrs:15,courses:[
{c:'ASSE 3211',n:'Learning Outcome Assessment II',h:2,p:['ASSE 2111']},
{c:'GEIT 3341',n:'Database I',h:3,p:['GEIT 1412']},
{c:'CSEC 3431',n:'Network Security',h:4,p:['CSEC 2431']},
{c:'GEIT 3351',n:'Principles of Software Engineering',h:3,p:['GEIT 1412']},
{c:'CSEC E3',n:'CSEC Elective I',h:3,p:[],el:1}]},

{id:'J2',hrs:17,courses:[
{c:'CSEC 3352',n:'Secure Software Engineering',h:3,p:['GEIT 3351']},
{c:'CSEC 3432',n:'Cyber Operations',h:4,p:['CSEC 2431']},
{c:'CSEC 3354',n:'Introduction to Cryptography',h:3,p:['GEIT 2421']},
{c:'CSEC 3355',n:'Scripting Languages',h:3,p:['GEIT 1412']},
{c:'CSEC E4',n:'Natural Science Elective I',h:4,p:[],el:1}]},

{id:'SU',hrs:3,courses:[
{c:'GEIT 4361',n:'Internship',h:3,p:[]}]},

{id:'R1',hrs:12,courses:[
{c:'CSEC 4361',n:'Operating Systems',h:3,p:['GEIT 3331']},
{c:'CSEC 4362',n:'Machine Learning',h:3,p:['GEIT 2421']},
{c:'ASSE 4311',n:'Learning Outcome Assessment III — CSEC',h:3,p:['ASSE 3211']},
{c:'CSEC E5',n:'CSEC Elective II',h:3,p:[],el:1}]},

{id:'R2',hrs:15,courses:[
{c:'CSEC 4471',n:'Vulnerability and Penetration Testing',h:4,p:['CSEC 3355']},
{c:'CSEC 4472',n:'Systems Security',h:4,p:['CSEC 4361']},
{c:'CSEC E6',n:'CSEC Elective III',h:3,p:[],el:1},
{c:'CSEC E7',n:'Natural Science Elective II',h:4,p:[],el:1}]}
]},

AINT:{name:'Artificial Intelligence',ar:'الذكاء الاصطناعي',total:132,tech:{},sems:[
{id:'F1',hrs:16,courses:[
{c:'ALIS 1211',n:'Introduction to Islamic Culture',h:2,p:[]},
{c:'COMM 1311',n:'Written Communication',h:3,p:[]},
{c:'UNIV 1211',n:'Prof. Development and Competencies',h:2,p:[]},
{c:'MATH 1422',n:'Calculus I',h:4,p:[]},
{c:'GEIT 1411',n:'Computer Science I',h:4,p:[]},
{c:'PHED 1111',n:'Active Living Lifestyle',h:1,p:[]}]},

{id:'F2',hrs:19,courses:[
{c:'ALIS 1212',n:'The Social System in Islam',h:2,p:[]},
{c:'COMM 1312',n:'Writing and Research',h:3,p:['COMM 1311']},
{c:'UNIV 1212',n:'Critical Thinking and Problem Solving',h:2,p:[]},
{c:'PHYS 1421',n:'Physics for Engineers I',h:4,p:[]},
{c:'GEIT 1412',n:'Computer Science II',h:4,p:['GEIT 1411']},
{c:'MATH 1423',n:'Calculus II',h:4,p:['MATH 1422']}]},

{id:'S1',hrs:18,courses:[
{c:'ALIS 2211',n:'Linguistic Communication Skills',h:2,p:[]},
{c:'UNIV 1213',n:'Leadership and Teamwork',h:2,p:['UNIV 1212']},
{c:'PHYS 1422',n:'Physics for Engineers II',h:4,p:['PHYS 1421','MATH 1422']},
{c:'GEIT 2291',n:'Professional Ethics',h:2,p:[]},
{c:'GEIT 2421',n:'Data Structures',h:4,p:['GEIT 1412']},
{c:'COMM 2311',n:'Oral Communication',h:3,p:['COMM 1312']},
{c:'PHED 1112',n:'Healthy Behaviors and Management',h:1,p:[]}]},

{id:'S2',hrs:19,courses:[
{c:'ALIS 2212',n:'The Biography of Prophet Mohammad',h:2,p:[]},
{c:'COMM 2312',n:'Technical and Professional Communications',h:3,p:['COMM 2311']},
{c:'ASSE 2111',n:'Learning Outcome Assessment I',h:1,p:[]},
{c:'GEIT 2331',n:'Mathematical Reasoning & Algorithmic Thinking',h:3,p:['GEIT 1412']},
{c:'AINT 2412',n:'Scripting Languages for AI',h:4,p:['GEIT 1412']},
{c:'AINT 2311',n:'Introduction to AI',h:3,p:['GEIT 2421']},
{c:'MATH 2313',n:'Probability and Statistics',h:3,p:['MATH 1423']}]},

{id:'J1',hrs:19,courses:[
{c:'AINT 3332',n:'Discrete Structures and Combinatorial Analysis',h:3,p:['GEIT 2331']},
{c:'GEIT 3341',n:'Database I',h:3,p:['GEIT 1412']},
{c:'AINT 3411',n:'Introduction to Machine Learning',h:4,p:['AINT 2412','MATH 2313']},
{c:'MATH 3433',n:'Linear Algebra and Differential Equation',h:4,p:['MATH 1423']},
{c:'ASSE 3211',n:'Learning Outcome Assessment II',h:2,p:['ASSE 2111']},
{c:'GEIT 3331',n:'Computer Organization',h:3,p:['GEIT 1412']}]},

{id:'J2',hrs:17,courses:[
{c:'GEIT 3351',n:'Principles of Software Engineering',h:3,p:['GEIT 1412']},
{c:'AINT 3421',n:'Deep Learning',h:4,p:['AINT 3411']},
{c:'AINT 3351',n:'Algorithms',h:3,p:['GEIT 2421']},
{c:'AINT E1',n:'AI Elective I',h:3,p:[],el:1},
{c:'AINT E2',n:'Natural Science Elective',h:4,p:[],el:1}]},

{id:'SU',hrs:3,courses:[
{c:'GEIT 4361',n:'Internship',h:3,p:[]}]},

{id:'R1',hrs:12,courses:[
{c:'AINT 4373',n:'Computer Vision',h:3,p:['MATH 3433']},
{c:'ASSE 4311',n:'Learning Outcome Assessment III — AI',h:3,p:['ASSE 3211']},
{c:'AINT E3',n:'Social Science Elective I',h:3,p:[],el:1},
{c:'AINT E4',n:'AI Elective II',h:3,p:[],el:1}]},

{id:'R2',hrs:9,courses:[
{c:'AINT E5',n:'AI Elective III',h:3,p:[],el:1},
{c:'AINT E6',n:'Social Science Elective II',h:3,p:[],el:1},
{c:'AINT E7',n:'AI Elective IV',h:3,p:[],el:1}]}
]},

ITAP:{name:'Information Technology',ar:'تقنية المعلومات',total:132,tech:{},sems:[
{id:'F1',hrs:18,courses:[
{c:'ALIS 1211',n:'Introduction to Islamic Culture',h:2,p:[]},
{c:'COMM 1311',n:'Written Communication',h:3,p:[]},
{c:'UNIV 1211',n:'Prof. Development and Competencies',h:2,p:[]},
{c:'MATH 1311',n:'Finite Math for Business',h:3,p:[]},
{c:'ITAP 1311',n:'Intro to IT',h:3,p:[]},
{c:'GEIT 1411',n:'Computer Science I',h:4,p:[]},
{c:'PHED 1111',n:'Active Living Lifestyle',h:1,p:[]}]},

{id:'F2',hrs:15,courses:[
{c:'ALIS 1212',n:'The Social System in Islam',h:2,p:['ALIS 1211']},
{c:'COMM 1312',n:'Writing and Research',h:3,p:['COMM 1311']},
{c:'UNIV 1212',n:'Critical Thinking and Problem Solving',h:2,p:['UNIV 1211']},
{c:'MATH 1312',n:'Calculus for Business',h:3,p:['MATH 1311']},
{c:'GEIT 1412',n:'Computer Science II',h:4,p:['GEIT 1411']},
{c:'PHED 1112',n:'Healthy Behaviors and Management',h:1,p:['PHED 1111']}]},

{id:'S1',hrs:18,courses:[
{c:'ALIS 2211',n:'Linguistic Communication Skills',h:2,p:['ALIS 1212']},
{c:'UNIV 1213',n:'Leadership and Teamwork',h:2,p:['UNIV 1212']},
{c:'ASSE 2111',n:'Learning Outcome Assessment I',h:1,p:[]},
{c:'COMM 2311',n:'Oral Communication',h:3,p:['COMM 1312']},
{c:'GEIT 2421',n:'Data Structures',h:4,p:['GEIT 1412']},
{c:'MATH 1313',n:'Statistical Methods',h:3,p:[]},
{c:'ITAP E1',n:'Social Science Elective I',h:3,p:[],el:1}]},

{id:'S2',hrs:17,courses:[
{c:'ALIS 2212',n:'The Biography of Prophet Mohammad',h:2,p:['ALIS 2211']},
{c:'COMM 2312',n:'Technical and Professional Communications',h:3,p:['COMM 2311']},
{c:'ITAP 2312',n:'Web Programming',h:3,p:['GEIT 1411']},
{c:'GEIT 2291',n:'Professional Ethics',h:2,p:[]},
{c:'GEIT 2331',n:'Mathematical Reasoning & Algorithmic Thinking',h:3,p:['GEIT 1412']},
{c:'ITAP 2431',n:'Network Management',h:4,p:['GEIT 1412']}]},

{id:'J1',hrs:18,courses:[
{c:'ASSE 3211',n:'Learning Outcome Assessment II',h:2,p:['ASSE 2111']},
{c:'GEIT 3341',n:'Database I',h:3,p:['GEIT 1412']},
{c:'ITAP 3431',n:'Network Security',h:4,p:['ITAP 2431']},
{c:'GEIT 3331',n:'Computer Organization',h:3,p:['GEIT 1412']},
{c:'ITAP 3313',n:'User Interface Development',h:3,p:['GEIT 1412','ITAP 2312']},
{c:'ITAP E2',n:'IT Elective I',h:3,p:[],el:1}]},

{id:'J2',hrs:17,courses:[
{c:'ITAP 3471',n:'Web Server Administration',h:4,p:['ITAP 2312']},
{c:'ITAP 3411',n:'Systems Programming',h:4,p:['GEIT 3331']},
{c:'ITAP 3383',n:'Enterprise Resource Planning Systems',h:3,p:['GEIT 3341','GEIT 1412']},
{c:'GEIT 3351',n:'Principles of Software Engineering',h:3,p:['GEIT 1412']},
{c:'ITAP 3382',n:'Business Intelligence',h:3,p:['GEIT 3341']}]},

{id:'SU',hrs:3,courses:[
{c:'GEIT 4361',n:'Internship',h:3,p:[]}]},

{id:'R1',hrs:13,courses:[
{c:'ASSE 4311',n:'Learning Outcome Assessment III — IT',h:3,p:['ASSE 3211']},
{c:'ITAP 4371',n:'e-Commerce',h:3,p:['GEIT 3341','ITAP 2312']},
{c:'ITAP E3',n:'IT Elective II',h:3,p:[],el:1},
{c:'ITAP E4',n:'Natural Science Elective I',h:4,p:[],el:1}]},

{id:'R2',hrs:13,courses:[
{c:'ITAP 4316',n:'Introduction to Project Management',h:3,p:['GEIT 3351']},
{c:'ITAP E5',n:'IT Elective III',h:3,p:[],el:1},
{c:'ITAP E6',n:'Social Science Elective II',h:3,p:[],el:1},
{c:'ITAP E7',n:'Natural Science Elective II',h:4,p:[],el:1}]}
]},

CVEN:{name:'Civil Engineering',ar:'الهندسة المدنية',total:139,tech:{},sems:[
{id:'F1',hrs:18,courses:[
{c:'ALIS 1211',n:'Introduction to Islamic Culture',h:2,p:[]},
{c:'PHED 1111',n:'Active Living Lifestyle',h:1,p:[]},
{c:'COMM 1311',n:'Written Communication',h:3,p:[]},
{c:'UNIV 1211',n:'Prof. Development and Competencies',h:2,p:[]},
{c:'MATH 1422',n:'Calculus I',h:4,p:[]},
{c:'PHYS 1421',n:'Physics for Engineers I',h:4,p:[]},
{c:'GEEN 1211',n:'Intro to Engineering',h:2,p:[]}]},

{id:'F2',hrs:17,courses:[
{c:'PHED 1112',n:'Healthy Behaviors and Management',h:1,p:[]},
{c:'COMM 1312',n:'Writing and Research',h:3,p:['COMM 1311']},
{c:'UNIV 1212',n:'Critical Thinking and Problem Solving',h:2,p:[]},
{c:'MATH 1423',n:'Calculus II',h:4,p:['MATH 1422']},
{c:'CHEM 1421',n:'Chemistry for Engineers I',h:4,p:[]},
{c:'GEEN 2311',n:'Engineering Mechanics I: Statics',h:3,p:['PHYS 1421']}]},

{id:'S1',hrs:18,courses:[
{c:'COMM 2311',n:'Oral Communication',h:3,p:['COMM 1312']},
{c:'UNIV 1213',n:'Leadership and Teamwork',h:2,p:[]},
{c:'MATH 1324',n:'Calculus III',h:3,p:['MATH 1423']},
{c:'PHYS 1422',n:'Physics for Engineers II',h:4,p:['PHYS 1421','MATH 1422']},
{c:'GEEN 2211',n:'Engineering Computing',h:2,p:['MATH 1423']},
{c:'ASSE 2111',n:'Learning Outcome Assessment I',h:1,p:[]},
{c:'MEEN 2312',n:'Engineering Mechanics II: Dynamics',h:3,p:['GEEN 2311']}]},

{id:'S2',hrs:17,courses:[
{c:'CVEN 2311',n:'CAD for Civil Engineering',h:3,p:['MATH 1324']},
{c:'GEEN 2313',n:'Thermodynamics I',h:3,p:['MATH 1324','CHEM 1421']},
{c:'MATH 2332',n:'Ordinary Differential Equations',h:3,p:['MATH 1324']},
{c:'MEEN 2313',n:'Solid Mechanics',h:3,p:['GEEN 2311','MATH 1324']},
{c:'COMM 2312',n:'Technical and Professional Communications',h:3,p:['COMM 2311']},
{c:'ALIS 1212',n:'The Social System in Islam',h:2,p:[]}]},

{id:'J1',hrs:17,courses:[
{c:'ASSE 3211',n:'Learning Outcome Assessment II',h:2,p:['ASSE 2111']},
{c:'GEEN 3311',n:'Intro to Fluid Mechanics',h:3,p:['GEEN 2313']},
{c:'CVEN 3322',n:'Materials in Civil Engineering',h:3,p:['MEEN 2313']},
{c:'CVEN 3311',n:'Structural Analysis',h:3,p:['MEEN 2313']},
{c:'CVEN 3323',n:'Engineering Geology',h:3,p:['GEEN 2313']},
{c:'CVEN 3341',n:'Engineering Measurement',h:3,p:['CVEN 2311']}]},

{id:'J2',hrs:17,courses:[
{c:'CVEN 3331',n:'Environmental Engineering Fundamental',h:3,p:['GEEN 3311']},
{c:'CVEN 3332',n:'Hydraulic Engineering',h:3,p:['GEEN 3311']},
{c:'CVEN 3343',n:'Engineering Probability & Statistics',h:3,p:['MATH 1324']},
{c:'CVEN 3312',n:'Reinforced Concrete Design',h:3,p:['CVEN 3311']},
{c:'CVEN 3344',n:'Sustainable Engineering',h:3,p:['CVEN 3322']},
{c:'ALIS 2211',n:'Linguistic Communication Skills',h:2,p:[]}]},

{id:'SU',hrs:3,courses:[
{c:'CVEN 3301',n:'Internship',h:3,p:[]}]},

{id:'R1',hrs:18,courses:[
{c:'CVEN 4313',n:'Design of Steel Structures',h:3,p:['MEEN 2313','CVEN 3312']},
{c:'CVEN 4323',n:'Intro to Geotechnical Engineering',h:3,p:['CVEN 3322','CVEN 3323']},
{c:'CVEN 4396',n:'Civil Engineering Senior Design I',h:3,p:['CVEN 3301']},
{c:'GEEN 4311',n:'Engineering Economy',h:3,p:[]},
{c:'CVEN 4342',n:'Transportation Engineering',h:3,p:['CVEN 3341']},
{c:'CVEN E1',n:'CE Technical Elective I',h:3,p:[],el:1}]},

{id:'R2',hrs:14,courses:[
{c:'ALIS 2212',n:'The Biography of Prophet Mohammad',h:2,p:[]},
{c:'CVEN 4314',n:'Construction Management',h:3,p:['GEEN 4311']},
{c:'CVEN 4397',n:'Civil Engineering Senior Design II',h:3,p:['CVEN 4396','GEEN 4311']},
{c:'CVEN E2',n:'CE Technical Elective II',h:3,p:[],el:1},
{c:'CVEN E3',n:'Social Science Elective',h:3,p:[],el:1}]}
]},

/* ═══ الخطة القديمة للكيميكال (قبل خطة Spring 2026) ═══
   خطة CHEN قبل التحديث حرفاً بحرف — طلاب الخطة القديمة يختارونها من «خطتي».
   الفرق عن الجديدة ١٢ مادة مقابل ١٢، و٣٧ مشتركة:
     ALIS 1211/1212/2211/2212  ←→  ISLM 1221 + UNIV 1221/2221/2222
     COMM 1311/1312/2311/2312  ←→  COMM 1321/1322/2321/2322
     MEEN 2311 · MEEN 3333 · MEEN 3111 · CVEN 4344  ←→  CHEN 2312 · CHEN 3333 · CHEN 3111 · CHEN 3343 */
CHEN_OLD:{name:'Chemical Engineering',ar:'الهندسة الكيميائية',total:139,tech:{},sems:[
{id:'F1',hrs:19,courses:[
{c:'COMM 1311',n:'Written Communication',h:3,p:[]},
{c:'UNIV 1211',n:'Prof. Development and Competencies',h:2,p:[]},
{c:'MATH 1422',n:'Calculus I',h:4,p:[]},
{c:'PHYS 1421',n:'Physics for Engineers I',h:4,p:[]},
{c:'CHEM 1421',n:'Chemistry for Engineers I',h:4,p:[]},
{c:'GEEN 1211',n:'Intro to Engineering',h:2,p:[]}]},

{id:'F2',hrs:17,courses:[
{c:'ALIS 1211',n:'Arabic and Islamic Studies',h:2,p:[]},
{c:'PHED 1111',n:'Active Living Lifestyle',h:1,p:[]},
{c:'COMM 1312',n:'Writing and Research',h:3,p:['COMM 1311']},
{c:'UNIV 1212',n:'Critical Thinking and Problem Solving',h:2,p:[]},
{c:'MATH 1423',n:'Calculus II',h:4,p:['MATH 1422']},
{c:'CHEM 1422',n:'Chemistry for Engineers II',h:4,p:['CHEM 1421']},
{c:'PHED 1112',n:'Healthy Behaviors and Management',h:1,p:[]}]},

{id:'S1',hrs:17,courses:[
{c:'COMM 2311',n:'Oral Communication',h:3,p:['COMM 1312']},
{c:'UNIV 1213',n:'Leadership and Teamwork',h:2,p:['UNIV 1212']},
{c:'MATH 1324',n:'Calculus III',h:3,p:['MATH 1423']},
{c:'CHEN 2391',n:'Organic Chemistry',h:3,p:['CHEM 1422']},
{c:'GEEN 2211',n:'Engineering Computing',h:2,p:['MATH 1423']},
{c:'ASSE 2111',n:'Learning Outcome Assessment I',h:1,p:[]},
{c:'CHEN 2311',n:'Principles of Chemical Engineering',h:3,p:['PHYS 1421','MATH 1422']}]},

{id:'S2',hrs:18,courses:[
{c:'MEEN 2311',n:'Materials Engineering',h:3,p:['CHEM 1421']},
{c:'GEEN 2313',n:'Thermodynamics I',h:3,p:['MATH 1324','CHEM 1421']},
{c:'MATH 2332',n:'Ordinary Differential Equations',h:3,p:['MATH 1324']},
{c:'PHYS 1422',n:'Physics for Engineers II',h:4,p:['PHYS 1421','MATH 1422']},
{c:'ALIS 1212',n:'The Social System in Islam',h:2,p:[]},
{c:'COMM 2312',n:'Technical and Professional Communications',h:3,p:['COMM 2311']}]},

{id:'J1',hrs:16,courses:[
{c:'GEEN 3314',n:'Electric Circuits and Electronics',h:3,p:['PHYS 1422']},
{c:'GEEN 3311',n:'Intro to Fluid Mechanics',h:3,p:['GEEN 2313']},
{c:'ALIS 2211',n:'Linguistic Communication Skills',h:2,p:[]},
{c:'CHEN 3313',n:'Biology',h:3,p:['CHEN 2391']},
{c:'CHEN 3315',n:'Physical Chemistry',h:3,p:['CHEM 1422']},
{c:'ASSE 3211',n:'Learning Outcome Assessment II',h:2,p:['ASSE 2111']}]},

{id:'J2',hrs:17,courses:[
{c:'CHEN 3494',n:'Separation Process',h:4,p:['GEEN 3311','CHEN 2311','CHEN 3315']},
{c:'CHEN E1',n:'Social Science Elective',h:3,p:[],el:1},
{c:'CVEN 4344',n:'Engineering Probability & Statistics',h:3,p:['MATH 2332']},
{c:'MEEN 3333',n:'Heat Transfer',h:3,p:['GEEN 3311']},
{c:'CHEN 3322',n:'Chemical Engineering Thermodynamics II',h:3,p:['CHEN 3315','GEEN 3311']},
{c:'MEEN 3111',n:'Thermofluids & Energy Lab',h:1,p:['GEEN 3311']}]},

{id:'SU',hrs:3,courses:[
{c:'CHEN 3301',n:'Internship',h:3,p:[]}]},

{id:'R1',hrs:17,courses:[
{c:'CHEN 4492',n:'Process Control',h:4,p:['CHEN 3494','MEEN 3333']},
{c:'CHEN 4493',n:'Reaction Engineering',h:4,p:['CHEN 3494','CHEN 3322']},
{c:'CHEN 4320',n:'Process Simulation',h:3,p:['CHEN 3494','MEEN 3333']},
{c:'CHEN 4396',n:'Chemical Eng. Senior Design I',h:3,p:['CHEN 3301','CHEN 3494']},
{c:'CHEN E2',n:'Chem Technical Elective I',h:3,p:[],el:1}]},

{id:'R2',hrs:15,courses:[
{c:'ALIS 2212',n:'The Biography of Prophet Mohammad',h:2,p:[]},
{c:'CHEN 4422',n:'Plant Design',h:4,p:['CHEN 4320']},
{c:'CHEN 4397',n:'Chemical Eng. Senior Design II',h:3,p:['CHEN 4396']},
{c:'GEEN 4311',n:'Engineering Economy',h:3,p:[]},
{c:'CHEN E3',n:'Chem Technical Elective II',h:3,p:[],el:1}]}
]},

/* ═══ خطة الكيميكال الجديدة — «Chemical Engineering Study Plan» (Revised: Spring 2026) ═══
   منقولة من PDF الخطة (Aug 2026) مادة مادة. مواد التحضيري واللغة (PRPM 0022 · PREE 0061 ·
   IELTS/APTIS) ما تنكتب متطلبات — التحضيري له مستوياته ومواد البوابة (PREP_GATE_*).
   ملاحظتان على PDF:
   • CHEN 4493 متطلبه فيه مكتوب «CHEN 3394» وما فيه مادة بهالرقم في الخطة — المقصود
     CHEN 3494 (Separation Process)، مثل الخطة القديمة.
   • CHEN 3111 متطلبه GEEN 3311 وCHEN 3333، والثانية بنفس ترمه (مصاحب) — الخطة ما تعرف
     المصاحب، فنكتفي بـGEEN 3311 مثل MEEN 3111 في الميكانيكال. */
CHEN:{name:'Chemical Engineering',ar:'الهندسة الكيميائية',total:139,
tech:{
'CHEN 4312':['CHEN 3494','CHEN 3333'],
'CHEN 4315':['CHEN 3494','CHEN 3333'],
'CHEN 4332':['CHEN 3494','CHEN 3333'],
'CHEN 4344':['CHEN 2312','CHEN 3333'],
'CHEN 4351':['CHEN 3494','CHEN 3333'],
'CHEN 4352':['CHEN 3494','CHEN 3333'],
'CHEN 4355':['CHEN 3494','CHEN 3333'],
'CHEN 4360':['CHEN 3494','CHEN 3333']},
sems:[
{id:'F1',label:'Freshman — الترم الأول',hrs:18,courses:[
{c:'COMM 1321',n:'Oral Communication',h:3,p:[]},
{c:'UNIV 1211',n:'Professional Development & Competencies',h:2,p:[]},
{c:'MATH 1422',n:'Calculus I',h:4,p:[]},
{c:'CHEM 1421',n:'Chemistry for Engineers I',h:4,p:[]},
{c:'PHYS 1421',n:'Physics for Engineers I',h:4,p:[]},
{c:'PHED 1111',n:'Active Living Lifestyle',h:1,p:[]}]},

{id:'F2',label:'Freshman — الترم الثاني',hrs:18,courses:[
{c:'ISLM 1221',n:'Islamic Culture, Values & Society',h:2,p:[]},
{c:'COMM 1322',n:'Written Communication',h:3,p:['COMM 1321']},
{c:'GEEN 1211',n:'Intro to Engineering',h:2,p:[]},
{c:'UNIV 1212',n:'Critical Thinking & Problem Solving',h:2,p:['UNIV 1211']},
{c:'MATH 1423',n:'Calculus II',h:4,p:['MATH 1422']},
{c:'CHEM 1422',n:'Chemistry for Engineers II',h:4,p:['CHEM 1421']},
{c:'PHED 1112',n:'Healthy Behaviors & Management',h:1,p:['PHED 1111']}]},

{id:'S1',label:'Sophomore — الترم الأول',hrs:17,courses:[
{c:'COMM 2321',n:'Technical & Professional Comm.',h:3,p:['COMM 1322']},
{c:'UNIV 1213',n:'Leadership & Teamwork',h:2,p:['UNIV 1212']},
{c:'MATH 1324',n:'Calculus III',h:3,p:['MATH 1423']},
{c:'CHEN 2391',n:'Organic Chemistry',h:3,p:['CHEM 1421']},
{c:'GEEN 2211',n:'Engineering Computing',h:2,p:['MATH 1423','GEEN 1211']},
{c:'ASSE 2111',n:'Learning Outcome Assessment I',h:1,p:[],min:30},
{c:'CHEN 2311',n:'Principles of Chemical Engineering',h:3,p:['MATH 1422','PHYS 1421']}]},

{id:'S2',label:'Sophomore — الترم الثاني',hrs:18,courses:[
{c:'CHEN 2312',n:'Materials Engineering',h:3,p:['CHEM 1421']},
{c:'GEEN 2313',n:'Thermodynamics I',h:3,p:['MATH 1423','CHEM 1421']},
{c:'MATH 2332',n:'Differential Equations',h:3,p:['MATH 1324']},
{c:'PHYS 1422',n:'Physics for Engineers II',h:4,p:['PHYS 1421','MATH 1422']},
{c:'COMM 2322',n:'Writing & Research',h:3,p:['COMM 2321']},
{c:'UNIV 1221',n:'Generative AI Prompt Eng. Basics',h:2,p:['UNIV 1211']}]},

{id:'J1',label:'Junior — الترم الأول',hrs:16,courses:[
{c:'ASSE 3211',n:'Learning Outcome Assessment II',h:2,p:['ASSE 2111'],min:60},
{c:'GEEN 3311',n:'Intro to Fluid Mechanics',h:3,p:['GEEN 2313']},
{c:'GEEN 3314',n:'Electric Circuits & Electronics',h:3,p:['PHYS 1422'],min:60},
{c:'UNIV 2221',n:'Future Skills',h:2,p:['UNIV 1221']},
{c:'CHEN 3313',n:'Biology',h:3,p:['CHEN 2391']},
{c:'CHEN 3315',n:'Physical Chemistry',h:3,p:['CHEM 1422']}]},

{id:'J2',label:'Junior — الترم الثاني',hrs:17,courses:[
{c:'CHEN 3494',n:'Separation Process',h:4,p:['GEEN 3311','CHEN 3315','CHEN 2311']},
{c:'CHEN 3333',n:'Heat Transfer',h:3,p:['GEEN 3311']},
{c:'CHEN 3343',n:'Probability & Statistics',h:3,p:['MATH 1324']},
{c:'CHEN 3322',n:'Chemical Engineering Thermodynamics II',h:3,p:['CHEN 3315','GEEN 3311']},
{c:'CHEN 3111',n:'Thermofluids & Energy Lab',h:1,p:['GEEN 3311']},
{c:'CHEN E1',n:'Social Science Elective',h:3,p:[],el:1}]},

{id:'SU',label:'Summer — التدريب',hrs:3,courses:[
{c:'CHEN 3301',n:'Internship',h:3,p:[],min:90}]},

{id:'R1',label:'Senior — الترم الأول',hrs:17,courses:[
{c:'CHEN 4493',n:'Reaction Engineering',h:4,p:['CHEN 3494','CHEN 3322']},
{c:'CHEN 4492',n:'Process Control',h:4,p:['CHEN 3494','CHEN 3333']},
{c:'CHEN 4320',n:'Process Simulation',h:3,p:['CHEN 3494','CHEN 3333']},
{c:'CHEN 4396',n:'Chemical Eng. Senior Design I',h:3,p:['CHEN 3494','CHEN 3322']},
{c:'CHEN E2',n:'Chem Technical Elective I',h:3,p:[],el:1}]},

{id:'R2',label:'Senior — الترم الثاني',hrs:15,courses:[
{c:'UNIV 2222',n:'Systems Thinking for Future Innovations',h:2,p:['UNIV 2221']},
{c:'CHEN 4422',n:'Plant Design',h:4,p:['CHEN 4320']},
{c:'CHEN 4397',n:'Chemical Eng. Senior Design II',h:3,p:['CHEN 4396']},
{c:'GEEN 4311',n:'Engineering Economy',h:3,p:['CHEN 4396']},
{c:'CHEN E3',n:'Chem Technical Elective II',h:3,p:[],el:1}]}
]},

EEEN:{name:'Electrical Engineering',ar:'الهندسة الكهربائية',total:139,tech:{},sems:[
{id:'F1',hrs:17,courses:[
{c:'ALIS 1211',n:'Introduction to Islamic Culture',h:2,p:[]},
{c:'COMM 1311',n:'Written Communication',h:3,p:[]},
{c:'UNIV 1211',n:'Prof. Development and Competencies',h:2,p:[]},
{c:'MATH 1422',n:'Calculus I',h:4,p:[]},
{c:'PHYS 1421',n:'Physics for Engineers I',h:4,p:[]},
{c:'GEEN 1211',n:'Intro to Engineering',h:2,p:[]}]},

{id:'F2',hrs:17,courses:[
{c:'EEEN E1',n:'Social Science Elective',h:3,p:[],el:1},
{c:'PHED 1111',n:'Active Living Lifestyle',h:1,p:[]},
{c:'COMM 1312',n:'Writing and Research',h:3,p:['COMM 1311']},
{c:'UNIV 1212',n:'Critical Thinking and Problem Solving',h:2,p:[]},
{c:'MATH 1423',n:'Calculus II',h:4,p:['MATH 1422']},
{c:'PHYS 1422',n:'Physics for Engineers II',h:4,p:['PHYS 1421','MATH 1422']}]},

{id:'S1',hrs:17,courses:[
{c:'ASSE 2111',n:'Learning Outcome Assessment I',h:1,p:[]},
{c:'COMM 2311',n:'Oral Communication',h:3,p:['COMM 1312']},
{c:'EEEN 2411',n:'Circuits I',h:4,p:['MATH 1423','PHYS 1422']},
{c:'MATH 1324',n:'Calculus III',h:3,p:['MATH 1423']},
{c:'CHEM 1421',n:'Chemistry for Engineers I',h:4,p:[]},
{c:'GEEN 2211',n:'Engineering Computing',h:2,p:['MATH 1423']}]},

{id:'S2',hrs:16,courses:[
{c:'ALIS 1212',n:'The Social System in Islam',h:2,p:[]},
{c:'COMM 2312',n:'Technical and Professional Communications',h:3,p:['COMM 2311']},
{c:'UNIV 1213',n:'Leadership and Teamwork',h:2,p:[]},
{c:'GEEN 2310',n:'Applied Linear Algebra for Engineers',h:3,p:[]},
{c:'MATH 2332',n:'Ordinary Differential Equations',h:3,p:['MATH 1324']},
{c:'EEEN 2312',n:'Circuits II',h:3,p:['EEEN 2411']}]},

{id:'J1',hrs:17,courses:[
{c:'ASSE 3211',n:'Learning Outcome Assessment II',h:2,p:['ASSE 2111']},
{c:'EEEN 3392',n:'Advanced Applied Mathematics',h:3,p:['GEEN 2310','MATH 2332']},
{c:'EEEN 3361',n:'Electromagnetic Fields & Waves',h:3,p:['EEEN 2411']},
{c:'EEEN 3421',n:'Electronics I',h:4,p:['EEEN 2411']},
{c:'EEEN 3331',n:'Digital Systems',h:3,p:['EEEN 2411']},
{c:'ALIS 2211',n:'Linguistic Communication Skills',h:2,p:[]}]},

{id:'J2',hrs:18,courses:[
{c:'EEEN 3422',n:'Electronics II',h:4,p:['EEEN 3421']},
{c:'EEEN 3432',n:'Microcontroller Systems',h:4,p:['EEEN 3331','GEEN 2211']},
{c:'EEEN 3341',n:'Signals and Systems',h:3,p:['EEEN 2312','EEEN 3392']},
{c:'EEEN 3461',n:'Electric Machinery',h:4,p:['EEEN 3361']},
{c:'EEEN 3391',n:'Probability & Random Signal Analysis',h:3,p:['EEEN 2312','EEEN 3392']}]},

{id:'SU',hrs:3,courses:[
{c:'EEEN 3301',n:'Internship',h:3,p:[]}]},

{id:'R1',hrs:17,courses:[
{c:'EEEN 4440',n:'Communication Systems',h:4,p:['EEEN 3391','EEEN 3341']},
{c:'EEEN 4393',n:'Electrical Eng. Senior Design I',h:3,p:['EEEN 3301','EEEN 3432']},
{c:'EEEN 4423',n:'Sensors & Instrumentation',h:4,p:['EEEN 3422']},
{c:'EEEN E2',n:'EE Technical Elective I',h:3,p:[],el:1},
{c:'GEEN 4311',n:'Engineering Economy',h:3,p:[]}]},

{id:'R2',hrs:17,courses:[
{c:'EEEN 4394',n:'Electrical Eng. Senior Design II',h:3,p:['GEEN 4311','EEEN 4393']},
{c:'EEEN 4451',n:'Automatic Control Systems',h:4,p:['EEEN 3341','EEEN 3331']},
{c:'EEEN E3',n:'EE Technical Elective II',h:3,p:[],el:1},
{c:'EEEN 4424',n:'Power Electronics',h:4,p:['EEEN 3422']},
{c:'PHED 1112',n:'Healthy Behaviors and Management',h:1,p:[]},
{c:'ALIS 2212',n:'The Biography of Prophet Mohammad',h:2,p:[]}]}
]},

ARCH:{name:'Architecture',ar:'العمارة',total:163,tech:{},sems:[
{id:'F1',hrs:15,courses:[
{c:'COMM 1311',n:'Written Communication',h:3,p:[]},
{c:'UNIV 1211',n:'Prof. Development and Competencies',h:2,p:[]},
{c:'MATH 1422',n:'Calculus I',h:4,p:[]},
{c:'COAD 1311',n:'Design Studio I — Fundamentals',h:3,p:[]},
{c:'COAD 1312',n:'Hand Drawing and Rendering Techniques',h:3,p:[]}]},

{id:'F2',hrs:16,courses:[
{c:'ARCH E1',n:'Social Science Elective I',h:3,p:[],el:1},
{c:'ALIS 1211',n:'Introduction to Islamic Culture',h:2,p:[]},
{c:'COMM 1312',n:'Writing and Research',h:3,p:['COMM 1311']},
{c:'UNIV 1212',n:'Critical Thinking and Problem Solving',h:2,p:['UNIV 1211']},
{c:'COAD 1313',n:'Design Studio II — Fundamentals',h:3,p:['COAD 1311','COAD 1312']},
{c:'COAD 1314',n:'Construction Documents and Detail Drawings',h:3,p:['COAD 1311']}]},

{id:'S1',hrs:17,courses:[
{c:'MATH 1423',n:'Calculus II',h:4,p:['MATH 1422']},
{c:'ASSE 2111',n:'Learning Outcome Assessment I',h:1,p:[]},
{c:'COAD 2333',n:'Environmental Psychology for Design',h:3,p:['COAD 1313']},
{c:'ARCH 2341',n:'Principles of Design with Climate',h:3,p:[]},
{c:'ARCH 2421',n:'Design Studio III — Architectural Design',h:4,p:['COAD 1313']},
{c:'COAD 2251',n:'Digital Design I: 2D',h:2,p:['COAD 1314']}]},

{id:'S2',hrs:18,courses:[
{c:'UNIV 1213',n:'Leadership and Teamwork',h:2,p:['UNIV 1212']},
{c:'COMM 2311',n:'Oral Communication',h:3,p:['COMM 1312']},
{c:'PHYS 1421',n:'Physics for Engineers I',h:4,p:[]},
{c:'ARCH 2342',n:'Materials and Methods',h:3,p:[]},
{c:'ARCH 2422',n:'Design Studio IV — Integrated',h:4,p:['ARCH 2421']},
{c:'COAD 2252',n:'Digital Design II: 3D',h:2,p:['COAD 2251']}]},

{id:'J1',hrs:16,courses:[
{c:'COMM 2312',n:'Technical and Professional Communications',h:3,p:['COMM 2311']},
{c:'ASSE 3211',n:'Learning Outcome Assessment II',h:2,p:['ASSE 2111']},
{c:'COAD 3341',n:'Built World Design History and Theory I',h:3,p:['COAD 2333']},
{c:'COAD 3353',n:'Digital Design III: BIM',h:3,p:['COAD 2252']},
{c:'ARCH 3523',n:'Design Studio V — Architectural Design',h:5,p:['ARCH 2422']}]},

{id:'J2',hrs:16,courses:[
{c:'ALIS 1212',n:'The Social System in Islam',h:2,p:['ALIS 1211']},
{c:'ARCH 3343',n:'Principles of Structural Systems',h:3,p:['ARCH 2342']},
{c:'COAD 3342',n:'Built World Design History and Theory II',h:3,p:['COAD 3341']},
{c:'COAD 3322',n:'Building Codes and Universal Design',h:3,p:['ARCH 2342']},
{c:'ARCH 3524',n:'Design Studio VI — Integrated',h:5,p:['ARCH 3523']}]},

{id:'R1',hrs:15,courses:[
{c:'PHED 1111',n:'Active Living Lifestyle',h:1,p:[]},
{c:'ARCH 4344',n:'Introduction to Environmental Systems',h:3,p:['ARCH 2341']},
{c:'ARCH 4354',n:'Simulation and Optimization',h:3,p:['MATH 1423','COAD 3353','ARCH 3343']},
{c:'ARCH E2',n:'Professional Elective I',h:3,p:[],el:1},
{c:'ARCH 4525',n:'Design Studio VII — Architectural Design',h:5,p:['ARCH 3524','COAD 3322']}]},

{id:'R2',hrs:17,courses:[
{c:'ARCH 4361',n:'Preparing the Project Brief',h:3,p:['UNIV 1213','COAD 2333']},
{c:'ARCH 4362',n:'Construction Process and Building Economics',h:3,p:['ARCH 3343']},
{c:'ARCH 4345',n:'Architectural Structures',h:3,p:['MATH 1423','ARCH 4354']},
{c:'ARCH 4346',n:'Integrated Environmental Systems',h:3,p:['ARCH 4344']},
{c:'ARCH 4526',n:'Design Studio VIII — Integrated',h:5,p:['ARCH 4525']}]},

{id:'SU',hrs:3,courses:[
{c:'ARCH 4365',n:'Internship',h:3,p:[]}]},

{id:'T1',hrs:15,courses:[
{c:'ALIS 2211',n:'Linguistic Communication Skills',h:2,p:['ALIS 1212']},
{c:'ARCH E3',n:'Social Science Elective II',h:3,p:[],el:1},
{c:'CHEM 1411',n:'Introductory Chemistry',h:4,p:[]},
{c:'ARCH E4',n:'Professional Elective II',h:3,p:[],el:1},
{c:'ARCH 5327',n:'Design Studio IX — Capstone Programming',h:3,p:['ARCH 4365','ARCH 4526']}]},

{id:'T2',hrs:15,courses:[
{c:'ALIS 2212',n:'The Biography of Prophet Mohammad',h:2,p:['ALIS 2211']},
{c:'PHED 1112',n:'Healthy Behaviors and Management',h:1,p:['PHED 1111']},
{c:'ARCH 5363',n:'Professional Practice and Ethics',h:3,p:['ARCH 4526']},
{c:'ARCH E5',n:'Professional Elective III',h:3,p:[],el:1},
{c:'ARCH 5628',n:'Design Studio X — Architectural Capstone',h:6,p:['ARCH 5327']}]}
]},

IDES:{name:'Interior Design',ar:'التصميم الداخلي',total:126,tech:{},sems:[
{id:'F1',hrs:15,courses:[
{c:'COMM 1311',n:'Written Communication',h:3,p:[]},
{c:'UNIV 1211',n:'Prof. Development and Competencies',h:2,p:[]},
{c:'MATH 1311',n:'Finite Math for Business',h:3,p:[]},
{c:'PHED 1111',n:'Active Living Lifestyle',h:1,p:[]},
{c:'COAD 1311',n:'Design Studio I — Fundamentals',h:3,p:[]},
{c:'COAD 1312',n:'Hand Drawing and Rendering Techniques',h:3,p:[]}]},

{id:'F2',hrs:15,courses:[
{c:'IDES E1',n:'Social Science Elective I',h:3,p:[],el:1},
{c:'PHED 1112',n:'Healthy Behaviors and Management',h:1,p:['PHED 1111']},
{c:'COMM 1312',n:'Writing and Research',h:3,p:['COMM 1311']},
{c:'UNIV 1212',n:'Critical Thinking and Problem Solving',h:2,p:['UNIV 1211']},
{c:'COAD 1313',n:'Design Studio II — Fundamentals',h:3,p:['COAD 1311','COAD 1312']},
{c:'COAD 1314',n:'Construction Documents and Detail Drawings',h:3,p:['COAD 1311']}]},

{id:'S1',hrs:16,courses:[
{c:'COMM 2311',n:'Oral Communication',h:3,p:['COMM 1312']},
{c:'UNIV 1213',n:'Leadership and Teamwork',h:2,p:['UNIV 1212']},
{c:'MATH 1312',n:'Calculus for Business',h:3,p:['MATH 1311']},
{c:'IDES 2332',n:'Materials for Interior Design',h:3,p:['COAD 1313']},
{c:'IDES 2311',n:'Interior Design III — Residential Studio',h:3,p:['COAD 1313','COAD 1314']},
{c:'COAD 2251',n:'Digital Design I: 2D',h:2,p:['COAD 1314']}]},

{id:'S2',hrs:16,courses:[
{c:'ASSE 2111',n:'Learning Outcome Assessment I',h:1,p:[]},
{c:'COMM 2312',n:'Technical and Professional Communications',h:3,p:['COMM 2311']},
{c:'IDES E2',n:'Natural & Physical Science Elective I',h:4,p:[],el:1},
{c:'COAD 2333',n:'Environmental Psychology for Design',h:3,p:['COAD 1313']},
{c:'IDES 2312',n:'Interior Design IV — Commercial Studio',h:3,p:['IDES 2311']},
{c:'COAD 2252',n:'Digital Design II: 3D',h:2,p:['COAD 2251']}]},

{id:'J1',hrs:17,courses:[
{c:'ALIS 1211',n:'Introduction to Islamic Culture',h:2,p:[]},
{c:'ASSE 3211',n:'Learning Outcome Assessment II',h:2,p:['ASSE 2111']},
{c:'IDES 3411',n:'Interior Design V — Office Design Studio',h:4,p:['IDES 2312','COAD 2252']},
{c:'COAD 3341',n:'Built World Design History and Theory I',h:3,p:['COAD 2333']},
{c:'IDES 3321',n:'Interior Building System',h:3,p:['IDES 2332']},
{c:'IDES 3331',n:'Interior Lighting',h:3,p:['COAD 1314','IDES 2332','MATH 1312']}]},

{id:'J2',hrs:15,courses:[
{c:'ALIS 1212',n:'The Social System in Islam',h:2,p:['ALIS 1211']},
{c:'IDES 3412',n:'Interior Design VI — Hospitality Studio',h:4,p:['IDES 3411']},
{c:'COAD 3342',n:'Built World Design History and Theory II',h:3,p:['COAD 3341']},
{c:'COAD 3322',n:'Building Codes and Universal Design',h:3,p:['IDES 3321']},
{c:'COAD 3353',n:'Digital Design III: BIM',h:3,p:['COAD 2252']}]},

{id:'SU',hrs:3,courses:[
{c:'IDES 3338',n:'Internship',h:3,p:[]}]},

{id:'R1',hrs:14,courses:[
{c:'ALIS 2211',n:'Linguistic Communication Skills',h:2,p:['ALIS 1212']},
{c:'IDES E3',n:'Natural & Physical Science Elective II',h:4,p:[],el:1},
{c:'IDES 4112',n:'Capstone Project Research / Pre-Design',h:1,p:['IDES 3338','IDES 3412']},
{c:'IDES 4337',n:'Sustainable Design',h:3,p:['IDES 3321']},
{c:'IDES 4425',n:'Interior Design VII — Healthcare Studio',h:4,p:['IDES 3412']}]},

{id:'R2',hrs:15,courses:[
{c:'ALIS 2212',n:'The Biography of Prophet Mohammad',h:2,p:['ALIS 2211']},
{c:'IDES E4',n:'Social Science Elective II',h:3,p:[],el:1},
{c:'IDES 4413',n:'Interior Design Capstone Project Studio',h:4,p:['IDES 4112','IDES 4425']},
{c:'IDES 4343',n:'Professional Practices',h:3,p:['IDES 4112']},
{c:'IDES E5',n:'Technical Elective',h:3,p:[],el:1}]}
]},

GDES:{name:'Graphic Design',ar:'التصميم الجرافيكي',total:125,tech:{},sems:[
{id:'F1',hrs:16,courses:[
{c:'COMM 1311',n:'Written Communication',h:3,p:[]},
{c:'PHED 1111',n:'Active Living Lifestyle',h:1,p:[]},
{c:'MATH 1311',n:'Finite Math for Business',h:3,p:[]},
{c:'GDES 1311',n:'Drawing',h:3,p:[]},
{c:'GDES 1321',n:'2D Design',h:3,p:[]},
{c:'GDES 1331',n:'Art Appreciation',h:3,p:[]}]},

{id:'F2',hrs:15,courses:[
{c:'COMM 1312',n:'Writing and Research',h:3,p:['COMM 1311']},
{c:'PHED 1112',n:'Healthy Behaviors and Management',h:1,p:['PHED 1111']},
{c:'UNIV 1211',n:'Prof. Development and Competencies',h:2,p:[]},
{c:'GDES 1312',n:'Digital Imaging',h:3,p:['GDES 1311']},
{c:'GDES 1322',n:'3D Design',h:3,p:['GDES 1321']},
{c:'GDES 1332',n:'Art History',h:3,p:['GDES 1331']}]},

{id:'S1',hrs:15,courses:[
{c:'COMM 2311',n:'Oral Communication',h:3,p:['COMM 1312']},
{c:'UNIV 1212',n:'Critical Thinking and Problem Solving',h:2,p:['UNIV 1211']},
{c:'ASSE 2111',n:'Learning Outcome Assessment I',h:1,p:[]},
{c:'GDES 2311',n:'Typography I',h:3,p:['GDES 1321']},
{c:'GDES 2321',n:'Illustration',h:3,p:['GDES 1322']},
{c:'GDES 2331',n:'History of Visual Communication',h:3,p:['GDES 1332']}]},

{id:'S2',hrs:17,courses:[
{c:'ALIS 1211',n:'Introduction to Islamic Culture',h:2,p:[]},
{c:'COMM 2312',n:'Technical and Professional Communications',h:3,p:['COMM 2311']},
{c:'MATH 1313',n:'Statistical Methods',h:3,p:['MATH 1311']},
{c:'GDES 2312',n:'Arabic Typography',h:3,p:['GDES 2311']},
{c:'GDES 2322',n:'Digital Photography',h:3,p:['GDES 1312']},
{c:'GDES 2332',n:'Design Thinking',h:3,p:['GDES 2331','UNIV 1212']}]},

{id:'J1',hrs:16,courses:[
{c:'ALIS 1212',n:'The Social System in Islam',h:2,p:['ALIS 1211']},
{c:'GDES 3311',n:'Typography II',h:3,p:['GDES 2311']},
{c:'GDES 3321',n:'Brand Identity',h:3,p:['GDES 2311','GDES 2321']},
{c:'GDES 3331',n:'Interaction I',h:3,p:['GDES 2312','GDES 2322','GDES 2332']},
{c:'ASSE 3211',n:'Learning Outcome Assessment II',h:2,p:['ASSE 2111']},
{c:'GDES E1',n:'Social Science Elective I',h:3,p:[],el:1}]},

{id:'J2',hrs:15,courses:[
{c:'ALIS 2211',n:'Linguistic Communication Skills',h:2,p:['ALIS 1212']},
{c:'GDES 3312',n:'Information Design',h:3,p:['GDES 3311','GDES 3321','GDES 3331']},
{c:'GDES 3322',n:'Motion Design',h:3,p:['GDES 3311','GDES 3321','GDES 3331']},
{c:'GDES 3332',n:'Interaction II',h:3,p:['GDES 3331']},
{c:'GDES E2',n:'Natural & Physical Science Elective I',h:4,p:[],el:1}]},

{id:'SU',hrs:3,courses:[
{c:'GDES 3338',n:'Internship',h:3,p:[]}]},

{id:'R1',hrs:14,courses:[
{c:'GDES E3',n:'Social Science Elective II',h:3,p:[],el:1},
{c:'ALIS 2212',n:'The Biography of Prophet Mohammad',h:2,p:['ALIS 2211']},
{c:'UNIV 1213',n:'Leadership and Teamwork',h:2,p:['UNIV 1212']},
{c:'GDES 4112',n:'Capstone Project Research',h:1,p:['GDES 3331','GDES 3332']},
{c:'GDES 4321',n:'Advanced Graphic Design',h:3,p:['GDES 3312','GDES 3322','GDES 3332']},
{c:'GDES E4',n:'Technical Elective I',h:3,p:[],el:1}]},

{id:'R2',hrs:14,courses:[
{c:'GDES E5',n:'Natural & Physical Science Elective II',h:4,p:[],el:1},
{c:'GDES 4322',n:'Portfolio Development',h:3,p:['GDES 4321']},
{c:'GDES 4413',n:'Graphic Design Capstone Project',h:4,p:['GDES 4321','GDES 4112']},
{c:'GDES E6',n:'Technical Elective II',h:3,p:[],el:1}]}
]},

ACCT:{name:'Accounting',ar:'المحاسبة',total:128,tech:{},sems:[
{id:'F1',hrs:15,courses:[
{c:'ALIS 1211',n:'Introduction to Islamic Culture',h:2,p:[]},
{c:'COMM 1311',n:'Written Communication',h:3,p:[]},
{c:'UNIV 1211',n:'Prof. Development and Competencies',h:2,p:[]},
{c:'UNIV 1213',n:'Leadership and Teamwork',h:2,p:[]},
{c:'MATH 1311',n:'Finite Math for Business',h:3,p:[]},
{c:'ACCT E1',n:'Social Science Elective',h:3,p:[],el:1}]},

{id:'F2',hrs:15,courses:[
{c:'ALIS 1212',n:'The Social System in Islam',h:2,p:[]},
{c:'COMM 1312',n:'Writing and Research',h:3,p:['COMM 1311']},
{c:'UNIV 1212',n:'Critical Thinking and Problem Solving',h:2,p:[]},
{c:'PHED 1111',n:'Active Living Lifestyle',h:1,p:[]},
{c:'MATH 1312',n:'Calculus for Business',h:3,p:['MATH 1311']},
{c:'ACCT E2',n:'Natural Science Elective',h:4,p:[],el:1}]},

{id:'S1',hrs:16,courses:[
{c:'ALIS 2211',n:'Linguistic Communication Skills',h:2,p:[]},
{c:'ACCT 2311',n:'Fundamentals of Financial Accounting',h:3,p:[]},
{c:'ASSE 2111',n:'Learning Outcome Assessment I',h:1,p:[]},
{c:'COMM 2311',n:'Oral Communication',h:3,p:['COMM 1312']},
{c:'ECON 1311',n:'Introduction to Macroeconomics',h:3,p:[]},
{c:'MISY 2311',n:'Introduction to Management Information Systems',h:3,p:[]},
{c:'PHED 1112',n:'Healthy Behaviors and Management',h:1,p:[]}]},

{id:'S2',hrs:17,courses:[
{c:'ALIS 2212',n:'The Biography of Prophet Mohammad',h:2,p:[]},
{c:'ACCT 2321',n:'Managerial Accounting',h:3,p:['ACCT 2311']},
{c:'BUSI 2311',n:'Principles of Management',h:3,p:[]},
{c:'COMM 2312',n:'Technical and Professional Communications',h:3,p:['COMM 2311']},
{c:'ECON 1312',n:'Introduction to Microeconomics',h:3,p:[]},
{c:'MATH 1313',n:'Statistical Methods',h:3,p:[]}]},

{id:'J1',hrs:14,courses:[
{c:'ASSE 3211',n:'Learning Outcome Assessment II',h:2,p:['ASSE 2111']},
{c:'BUSI 3311',n:'Legal Environment of Business',h:3,p:[]},
{c:'BUSI 3321',n:'Operations Management',h:3,p:['MATH 1313']},
{c:'ACCT 3311',n:'Intermediate Accounting I',h:3,p:['ACCT 2321']},
{c:'FINA 3311',n:'Financial Management Principles',h:3,p:['ACCT 2321']}]},

{id:'J2',hrs:15,courses:[
{c:'BUSI 3312',n:'Organizational Behavior',h:3,p:['BUSI 2311']},
{c:'BUSI 3313',n:'Marketing Principles',h:3,p:[]},
{c:'ACCT 3312',n:'Introduction to Accounting Information Systems',h:3,p:['ACCT 2321']},
{c:'ACCT 3321',n:'Intermediate Accounting II',h:3,p:['ACCT 3311']},
{c:'ACCT E3',n:'Finance or MIS Elective',h:3,p:[],el:1}]},

{id:'SU',hrs:3,courses:[
{c:'BUSI 4351',n:'Internship',h:3,p:[]}]},

{id:'R1',hrs:18,courses:[
{c:'ACCT 4311',n:'Auditing & Assurance Services',h:3,p:['ACCT 3321']},
{c:'BUSI 4361',n:'Entrepreneurship',h:3,p:['BUSI 3313']},
{c:'ACCT E4',n:'Accounting Elective I',h:3,p:[],el:1},
{c:'ACCT E5',n:'Business Elective I',h:3,p:[],el:1},
{c:'ACCT E6',n:'Business Elective II',h:3,p:[],el:1},
{c:'ACCT E7',n:'Finance or MIS Elective II',h:3,p:[],el:1}]},

{id:'R2',hrs:15,courses:[
{c:'ASSE 4311',n:'Learning Outcome Assessment III — ACCT',h:3,p:['ASSE 3211']},
{c:'ACCT 4321',n:'Accounting Management Planning',h:3,p:['ACCT 3311']},
{c:'BUSI 4362',n:'Strategic Management',h:3,p:[]},
{c:'ACCT E8',n:'Accounting Elective II',h:3,p:[],el:1},
{c:'ACCT E9',n:'Finance or MIS Elective III',h:3,p:[],el:1}]}
]},

BUSI:{name:'Business Administration',ar:'إدارة الأعمال',total:125,tech:{},sems:[
{id:'F1',hrs:15,courses:[
{c:'ALIS 1211',n:'Introduction to Islamic Culture',h:2,p:[]},
{c:'COMM 1311',n:'Written Communication',h:3,p:[]},
{c:'UNIV 1211',n:'Prof. Development and Competencies',h:2,p:[]},
{c:'UNIV 1213',n:'Leadership and Teamwork',h:2,p:[]},
{c:'MATH 1311',n:'Finite Math for Business',h:3,p:[]},
{c:'BUSI E1',n:'Social Science Elective',h:3,p:[],el:1}]},

{id:'F2',hrs:15,courses:[
{c:'ALIS 1212',n:'The Social System in Islam',h:2,p:[]},
{c:'COMM 1312',n:'Writing and Research',h:3,p:['COMM 1311']},
{c:'UNIV 1212',n:'Critical Thinking and Problem Solving',h:2,p:[]},
{c:'PHED 1111',n:'Active Living Lifestyle',h:1,p:[]},
{c:'MATH 1312',n:'Calculus for Business',h:3,p:['MATH 1311']},
{c:'BUSI E2',n:'Natural Science Elective',h:4,p:[],el:1}]},

{id:'S1',hrs:16,courses:[
{c:'ALIS 2211',n:'Linguistic Communication Skills',h:2,p:[]},
{c:'ACCT 2311',n:'Fundamentals of Financial Accounting',h:3,p:[]},
{c:'ASSE 2111',n:'Learning Outcome Assessment I',h:1,p:[]},
{c:'COMM 2311',n:'Oral Communication',h:3,p:['COMM 1312']},
{c:'ECON 1311',n:'Introduction to Macroeconomics',h:3,p:[]},
{c:'MISY 2311',n:'Introduction to Management Information Systems',h:3,p:[]},
{c:'PHED 1112',n:'Healthy Behaviors and Management',h:1,p:[]}]},

{id:'S2',hrs:17,courses:[
{c:'ALIS 2212',n:'The Biography of Prophet Mohammad',h:2,p:[]},
{c:'ACCT 2321',n:'Managerial Accounting',h:3,p:['ACCT 2311']},
{c:'BUSI 2311',n:'Principles of Management',h:3,p:[]},
{c:'COMM 2312',n:'Technical and Professional Communications',h:3,p:['COMM 2311']},
{c:'ECON 1312',n:'Introduction to Microeconomics',h:3,p:[]},
{c:'MATH 1313',n:'Statistical Methods',h:3,p:[]}]},

{id:'J1',hrs:14,courses:[
{c:'ASSE 3211',n:'Learning Outcome Assessment II',h:2,p:['ASSE 2111']},
{c:'BUSI 3311',n:'Legal Environment of Business',h:3,p:[]},
{c:'BUSI 3312',n:'Organizational Behavior',h:3,p:['BUSI 2311']},
{c:'FINA 3311',n:'Financial Management Principles',h:3,p:['ACCT 2321']},
{c:'BUSI E3',n:'Business Elective I',h:3,p:[],el:1}]},

{id:'J2',hrs:15,courses:[
{c:'BUSI 3313',n:'Marketing Principles',h:3,p:[]},
{c:'BUSI 3321',n:'Operations Management',h:3,p:['MATH 1313']},
{c:'BUSI 3323',n:'Introduction to HRM',h:3,p:['BUSI 2311']},
{c:'BUSI 3331',n:'Business Negotiations',h:3,p:[]},
{c:'BUSI E4',n:'Business Elective II',h:3,p:[],el:1}]},

{id:'SU',hrs:3,courses:[
{c:'BUSI 4351',n:'Internship',h:3,p:[]}]},

{id:'R1',hrs:15,courses:[
{c:'BUSI 4311',n:'E-Commerce',h:3,p:['BUSI 3313','MISY 2311']},
{c:'BUSI 3322',n:'Supply Chain Management',h:3,p:['BUSI 3321']},
{c:'BUSI 4361',n:'Entrepreneurship',h:3,p:['BUSI 3313']},
{c:'BUSI 4321',n:'International Business',h:3,p:['BUSI 2311']},
{c:'BUSI E5',n:'Business Elective III',h:3,p:[],el:1}]},

{id:'R2',hrs:15,courses:[
{c:'ASSE 4311',n:'Learning Outcome Assessment III — BUSI',h:3,p:['ASSE 3211']},
{c:'BUSI 4362',n:'Strategic Management',h:3,p:[]},
{c:'BUSI E6',n:'Accounting Elective',h:3,p:[],el:1},
{c:'BUSI E7',n:'Finance Elective',h:3,p:[],el:1},
{c:'BUSI E8',n:'MIS Elective',h:3,p:[],el:1}]}
]},

FINA:{name:'Finance',ar:'التمويل',total:125,tech:{},sems:[
{id:'F1',hrs:15,courses:[
{c:'ALIS 1211',n:'Introduction to Islamic Culture',h:2,p:[]},
{c:'COMM 1311',n:'Written Communication',h:3,p:[]},
{c:'UNIV 1211',n:'Prof. Development and Competencies',h:2,p:[]},
{c:'UNIV 1213',n:'Leadership and Teamwork',h:2,p:[]},
{c:'MATH 1311',n:'Finite Math for Business',h:3,p:[]},
{c:'FINA E1',n:'Social Science Elective',h:3,p:[],el:1}]},

{id:'F2',hrs:15,courses:[
{c:'ALIS 1212',n:'The Social System in Islam',h:2,p:[]},
{c:'COMM 1312',n:'Writing and Research',h:3,p:['COMM 1311']},
{c:'UNIV 1212',n:'Critical Thinking and Problem Solving',h:2,p:[]},
{c:'PHED 1111',n:'Active Living Lifestyle',h:1,p:[]},
{c:'MATH 1312',n:'Calculus for Business',h:3,p:['MATH 1311']},
{c:'FINA E2',n:'Natural Science Elective',h:4,p:[],el:1}]},

{id:'S1',hrs:16,courses:[
{c:'ALIS 2211',n:'Linguistic Communication Skills',h:2,p:[]},
{c:'ACCT 2311',n:'Fundamentals of Financial Accounting',h:3,p:[]},
{c:'ASSE 2111',n:'Learning Outcome Assessment I',h:1,p:[]},
{c:'COMM 2311',n:'Oral Communication',h:3,p:['COMM 1312']},
{c:'ECON 1311',n:'Introduction to Macroeconomics',h:3,p:[]},
{c:'MISY 2311',n:'Introduction to Management Information Systems',h:3,p:[]},
{c:'PHED 1112',n:'Healthy Behaviors and Management',h:1,p:[]}]},

{id:'S2',hrs:17,courses:[
{c:'ALIS 2212',n:'The Biography of Prophet Mohammad',h:2,p:[]},
{c:'ACCT 2321',n:'Managerial Accounting',h:3,p:['ACCT 2311']},
{c:'BUSI 2311',n:'Principles of Management',h:3,p:[]},
{c:'COMM 2312',n:'Technical and Professional Communications',h:3,p:['COMM 2311']},
{c:'ECON 1312',n:'Introduction to Microeconomics',h:3,p:[]},
{c:'MATH 1313',n:'Statistical Methods',h:3,p:[]}]},

{id:'J1',hrs:14,courses:[
{c:'ASSE 3211',n:'Learning Outcome Assessment II',h:2,p:['ASSE 2111']},
{c:'BUSI 3311',n:'Legal Environment of Business',h:3,p:[]},
{c:'BUSI 3312',n:'Organizational Behavior',h:3,p:['BUSI 2311']},
{c:'FINA 3311',n:'Financial Management Principles',h:3,p:['ACCT 2321']},
{c:'FINA E3',n:'MIS Elective',h:3,p:[],el:1}]},

{id:'J2',hrs:15,courses:[
{c:'FINA 3312',n:'Financial Institutions',h:3,p:['FINA 3311']},
{c:'FINA 3313',n:'Money and Banking',h:3,p:['FINA 3311']},
{c:'BUSI 3313',n:'Marketing Principles',h:3,p:[]},
{c:'BUSI 3321',n:'Operations Management',h:3,p:['MATH 1313']},
{c:'ACCT 3311',n:'Intermediate Accounting I',h:3,p:['ACCT 2321']}]},

{id:'SU',hrs:3,courses:[
{c:'BUSI 4351',n:'Internship',h:3,p:[]}]},

{id:'R1',hrs:15,courses:[
{c:'FINA 3314',n:'Financial Statement Analysis',h:3,p:['ACCT 2321']},
{c:'FINA 4313',n:'Investments',h:3,p:['MATH 1313','FINA 3311']},
{c:'FINA 4314',n:'International Finance',h:3,p:['FINA 3311']},
{c:'BUSI 4361',n:'Entrepreneurship',h:3,p:['BUSI 3313']},
{c:'FINA E4',n:'Business Elective',h:3,p:[],el:1}]},

{id:'R2',hrs:15,courses:[
{c:'ASSE 4311',n:'Learning Outcome Assessment III — FINA',h:3,p:['ASSE 3211']},
{c:'FINA 4315',n:'Security Analysis & Portfolio Management',h:3,p:['FINA 4313']},
{c:'BUSI 4362',n:'Strategic Management',h:3,p:[]},
{c:'FINA E5',n:'Finance Elective',h:3,p:[],el:1},
{c:'FINA E6',n:'Accounting or Finance Elective',h:3,p:[],el:1}]}
]},

/* ═══ الخطة القديمة لنظم المعلومات الإدارية (قبل خطة خريف 2025/2026) ═══
   خطة MISY قبل التحديث حرفاً بحرف — طلابها يختارونها من «خطتي»، وهي الافتراضية (PLAN_OLD_DEFAULT).
   الفرق عن الجديدة ثمان مواد مقابل ثمان، و٣٨ مشتركة:
     BUSI 3313 ←→ MKDM 3313 (Marketing Principles) · MISY 3322 ←→ MISY 4322 (Systems Analysis and Design)
     BUSI 3321 (Operations Management) ←→ BUSI 3322 (Operations & Supply Chain Management)
     MISY 3312 · MISY 4331 · MISY 4333 · MISY 4341 · خانة أعمال ثانية (E5)
       ←→ MISY 3313 · MISY 4334 · MISY 4335 · MISY 4340 · BUSI 4343 */
MISY_OLD:{name:'Management Information Systems',ar:'نظم المعلومات الإدارية',total:125,tech:{},sems:[
{id:'F1',hrs:15,courses:[
{c:'ALIS 1211',n:'Introduction to Islamic Culture',h:2,p:[]},
{c:'COMM 1311',n:'Written Communication',h:3,p:[]},
{c:'UNIV 1211',n:'Prof. Development and Competencies',h:2,p:[]},
{c:'UNIV 1213',n:'Leadership and Teamwork',h:2,p:[]},
{c:'MATH 1311',n:'Finite Math for Business',h:3,p:[]},
{c:'MISY E1',n:'Social Science Elective',h:3,p:[],el:1}]},

{id:'F2',hrs:15,courses:[
{c:'ALIS 1212',n:'The Social System in Islam',h:2,p:[]},
{c:'COMM 1312',n:'Writing and Research',h:3,p:['COMM 1311']},
{c:'UNIV 1212',n:'Critical Thinking and Problem Solving',h:2,p:[]},
{c:'PHED 1111',n:'Active Living Lifestyle',h:1,p:[]},
{c:'MATH 1312',n:'Calculus for Business',h:3,p:['MATH 1311']},
{c:'MISY E2',n:'Natural Science Elective',h:4,p:[],el:1}]},

{id:'S1',hrs:16,courses:[
{c:'ALIS 2211',n:'Linguistic Communication Skills',h:2,p:[]},
{c:'ACCT 2311',n:'Fundamentals of Financial Accounting',h:3,p:[]},
{c:'ASSE 2111',n:'Learning Outcome Assessment I',h:1,p:[]},
{c:'COMM 2311',n:'Oral Communication',h:3,p:['COMM 1312']},
{c:'ECON 1311',n:'Introduction to Macroeconomics',h:3,p:[]},
{c:'MISY 2311',n:'Introduction to Management Information Systems',h:3,p:[]},
{c:'PHED 1112',n:'Healthy Behaviors and Management',h:1,p:[]}]},

{id:'S2',hrs:17,courses:[
{c:'ALIS 2212',n:'The Biography of Prophet Mohammad',h:2,p:[]},
{c:'BUSI 2311',n:'Principles of Management',h:3,p:[]},
{c:'COMM 2312',n:'Technical and Professional Communications',h:3,p:['COMM 2311']},
{c:'MISY 2312',n:'Introduction to Programming for MIS',h:3,p:['MISY 2311']},
{c:'ECON 1312',n:'Introduction to Microeconomics',h:3,p:[]},
{c:'MATH 1313',n:'Statistical Methods',h:3,p:[]}]},

{id:'J1',hrs:14,courses:[
{c:'ASSE 3211',n:'Learning Outcome Assessment II',h:2,p:['ASSE 2111']},
{c:'MISY 2313',n:'Intermediate Programming for MIS',h:3,p:['MISY 2312']},
{c:'MISY 3312',n:'Introduction to Telecommunications',h:3,p:['MISY 2311']},
{c:'BUSI 3311',n:'Legal Environment of Business',h:3,p:[]},
{c:'BUSI 3312',n:'Organizational Behavior',h:3,p:['BUSI 2311']}]},

{id:'J2',hrs:15,courses:[
{c:'BUSI 3313',n:'Marketing Principles',h:3,p:[]},
{c:'BUSI 3321',n:'Operations Management',h:3,p:['MATH 1313']},
{c:'MISY 3311',n:'Database Management',h:3,p:['MISY 2311']},
{c:'MISY 3322',n:'Systems Analysis and Design',h:3,p:['MISY 2313']},
{c:'ACCT 2321',n:'Managerial Accounting',h:3,p:['ACCT 2311']}]},

{id:'SU',hrs:3,courses:[
{c:'BUSI 4351',n:'Internship',h:3,p:[]}]},

{id:'R1',hrs:15,courses:[
{c:'MISY 4331',n:'Building Electronic Commerce',h:3,p:['MISY 2313','MISY 3311']},
{c:'MISY 4333',n:'Introduction to Information Assurance',h:3,p:['MISY 3312']},
{c:'MISY 4341',n:'Object Oriented Analysis & Design',h:3,p:['MISY 3311','MISY 3322']},
{c:'MISY E3',n:'MIS Elective',h:3,p:[],el:1},
{c:'MISY E4',n:'Business Elective I',h:3,p:[],el:1}]},

{id:'R2',hrs:15,courses:[
{c:'ASSE 4311',n:'Learning Outcome Assessment III — MISY',h:3,p:['ASSE 3211']},
{c:'FINA 3311',n:'Financial Management Principles',h:3,p:['ACCT 2321']},
{c:'BUSI 4361',n:'Entrepreneurship',h:3,p:['BUSI 3313']},
{c:'BUSI 4362',n:'Strategic Management',h:3,p:[]},
{c:'MISY E5',n:'Business Elective II',h:3,p:[],el:1}]}
]},

/* ═══ خطة نظم المعلومات الإدارية الجديدة — «B.S. in Management Information Systems (MIS)
   Applied to intake Fall 2025/2026» (Rev. 23rd Oct 2025) ═══
   منقولة من PDF الخطة (رفعه محمد ٣ ديسمبر ٢٠٢٦) مادة مادة بأسمائها. مواد التحضيري واللغة (PRPM 0012 ·
   PRPC/PRPW/PREE 0061 or its equivalent) ما تنكتب متطلبات — التحضيري له مستوياته ومواد البوابة (PREP_GATE_*).
   و«Standing» مستوى (min): سنة ثانية ٣٠ · ثالثة ٦٠ · رابعة ٩٠، والتدريب «Minimum of 90 earned credit hours».
   خانات الاختياري بنفس رموز القديمة ونفس معناها (العلامة تنتقل مع التبديل صح): E1 اجتماعية · E2 علوم طبيعية ·
   E3 نظم معلومات · E4 أعمال. قوائمها في PDF، وما فيها «اختياري تقني» (tech) مثل باقي خطط الأعمال.
   ملاحظة: الخطة لسا فيها ALIS بسلسلتها، والجامعة أعلنت آخر طرح لها (LAST_OFFER) — تنعلّم مثل باقي خطط ALIS. */
MISY:{name:'Management Information Systems',ar:'نظم المعلومات الإدارية',total:125,tech:{},sems:[
{id:'F1',label:'Freshman — الترم الأول',hrs:16,courses:[
{c:'ALIS 1211',n:'Introduction to Islamic Culture',h:2,p:[]},
{c:'COMM 1311',n:'Written Communications',h:3,p:[]},
{c:'UNIV 1211',n:'Professional Development',h:2,p:[]},
{c:'ECON 1312',n:'Introduction to Microeconomics',h:3,p:[]},
{c:'MATH 1311',n:'Finite Math for Business',h:3,p:[]},
{c:'MISY E1',n:'Social Science Elective',h:3,p:[],el:1}]},

{id:'F2',label:'Freshman — الترم الثاني',hrs:15,courses:[
{c:'ALIS 1212',n:'The Social System in Islam',h:2,p:['ALIS 1211']},
{c:'COMM 1312',n:'Writing & Research',h:3,p:['COMM 1311']},
{c:'UNIV 1212',n:'Critical Thinking',h:2,p:['UNIV 1211']},
{c:'PHED 1111',n:'Active Living Lifestyle',h:1,p:[]},
{c:'MATH 1312',n:'Calculus for Business',h:3,p:['MATH 1311']},
{c:'MISY E2',n:'Natural Science Elective',h:4,p:[],el:1}]},

{id:'S1',label:'Sophomore — الترم الأول',hrs:15,courses:[
{c:'ALIS 2211',n:'Linguistic Communication Skills',h:2,p:['ALIS 1212']},
{c:'ACCT 2311',n:'Fundamentals of Financial Accounting',h:3,p:[]},
{c:'ASSE 2111',n:'Learning Outcome Assessment I',h:1,p:[],min:30},
{c:'COMM 2311',n:'Oral Communications',h:3,p:['COMM 1312']},
{c:'UNIV 1213',n:'Leadership & Teamwork',h:2,p:['UNIV 1212']},
{c:'MISY 2311',n:'Introduction to Management Information Systems',h:3,p:[]},
{c:'PHED 1112',n:'Healthy Behaviors and Management',h:1,p:['PHED 1111']}]},

{id:'S2',label:'Sophomore — الترم الثاني',hrs:17,courses:[
{c:'ALIS 2212',n:'The Biography of Prophet Mohammad',h:2,p:['ALIS 2211']},
{c:'BUSI 2311',n:'Principles of Management',h:3,p:['COMM 1311','UNIV 1212']},
{c:'COMM 2312',n:'Technical Communications',h:3,p:['COMM 2311']},
{c:'MISY 2312',n:'Introduction to Programming',h:3,p:['MISY 2311']},
{c:'ECON 1311',n:'Introduction to Macroeconomics',h:3,p:[]},
{c:'MATH 1313',n:'Statistical Methods',h:3,p:[]}]},

{id:'J1',label:'Junior — الترم الأول',hrs:14,courses:[
{c:'ASSE 3211',n:'Learning Outcome Assessment II',h:2,p:['ASSE 2111'],min:60},
{c:'MISY 2313',n:'Programming for Business Analytics',h:3,p:['MISY 2312']},
{c:'MISY 3311',n:'Database Management',h:3,p:['MISY 2311']},
{c:'BUSI 3311',n:'Legal Environment of Business',h:3,p:['ECON 1311']},
{c:'ACCT 2321',n:'Managerial Accounting',h:3,p:['ACCT 2311']}]},

{id:'J2',label:'Junior — الترم الثاني',hrs:15,courses:[
{c:'MKDM 3313',n:'Marketing Principles',h:3,p:['BUSI 2311']},
{c:'FINA 3311',n:'Financial Management Principles',h:3,p:['ACCT 2321']},
{c:'MISY 3313',n:'Business Analytics',h:3,p:['BUSI 2311','MISY 2311','MATH 1313']},
{c:'BUSI 3322',n:'Operations & Supply Chain Management',h:3,p:['MATH 1313','BUSI 2311']},
{c:'BUSI 3312',n:'Organizational Behavior',h:3,p:['BUSI 2311']}]},

{id:'SU',label:'Summer — التدريب',hrs:3,courses:[
{c:'BUSI 4351',n:'Internship',h:3,p:[],min:90}]},

{id:'R1',label:'Senior — الترم الأول',hrs:15,courses:[
{c:'MISY 4322',n:'Systems Analysis and Design',h:3,p:['MISY 2313']},
{c:'MISY 4334',n:'Managerial Analytics',h:3,p:['MISY 3313']},
{c:'MISY 4335',n:'Machine Learning for Business',h:3,p:['MISY 2313']},
{c:'BUSI 4361',n:'Entrepreneurship & Innovation',h:3,p:['MKDM 3313','BUSI 3322','FINA 3311']},
{c:'MISY E4',n:'Business Elective',h:3,p:[],el:1}]},

{id:'R2',label:'Senior — الترم الثاني',hrs:15,courses:[
{c:'ASSE 4311',n:'Learning Outcome Assessment III',h:3,p:['ASSE 3211'],min:90},
{c:'MISY 4340',n:'Big Data and Mining',h:3,p:['MISY 4335']},
{c:'BUSI 4343',n:'Project Management',h:3,p:['BUSI 3322']},
{c:'BUSI 4362',n:'Strategy and Competitiveness',h:3,p:['MKDM 3313','FINA 3311','BUSI 3322']},
{c:'MISY E3',n:'MIS Elective',h:3,p:[],el:1}]}
]},

HRMT:{name:'Human Resource Management',ar:'إدارة الموارد البشرية',total:128,tech:{},sems:[
{id:'F1',hrs:15,courses:[
{c:'ALIS 1211',n:'Introduction to Islamic Culture',h:2,p:[]},
{c:'COMM 1311',n:'Written Communication',h:3,p:[]},
{c:'UNIV 1211',n:'Prof. Development and Competencies',h:2,p:[]},
{c:'UNIV 1213',n:'Leadership and Teamwork',h:2,p:[]},
{c:'MATH 1311',n:'Finite Math for Business',h:3,p:[]},
{c:'HRMT E1',n:'Social Science Elective',h:3,p:[],el:1}]},

{id:'F2',hrs:15,courses:[
{c:'ALIS 1212',n:'The Social System in Islam',h:2,p:[]},
{c:'COMM 1312',n:'Writing and Research',h:3,p:['COMM 1311']},
{c:'UNIV 1212',n:'Critical Thinking and Problem Solving',h:2,p:[]},
{c:'PHED 1111',n:'Active Living Lifestyle',h:1,p:[]},
{c:'MATH 1312',n:'Calculus for Business',h:3,p:['MATH 1311']},
{c:'HRMT E2',n:'Natural Science Elective',h:4,p:[],el:1}]},

{id:'S1',hrs:16,courses:[
{c:'ALIS 2211',n:'Linguistic Communication Skills',h:2,p:[]},
{c:'ACCT 2311',n:'Fundamentals of Financial Accounting',h:3,p:[]},
{c:'ASSE 2111',n:'Learning Outcome Assessment I',h:1,p:[]},
{c:'COMM 2311',n:'Oral Communication',h:3,p:['COMM 1312']},
{c:'ECON 1311',n:'Introduction to Macroeconomics',h:3,p:[]},
{c:'MISY 2311',n:'Introduction to Management Information Systems',h:3,p:[]},
{c:'PHED 1112',n:'Healthy Behaviors and Management',h:1,p:[]}]},

{id:'S2',hrs:17,courses:[
{c:'ALIS 2212',n:'The Biography of Prophet Mohammad',h:2,p:[]},
{c:'ACCT 2321',n:'Managerial Accounting',h:3,p:['ACCT 2311']},
{c:'BUSI 2311',n:'Principles of Management',h:3,p:[]},
{c:'COMM 2312',n:'Technical and Professional Communications',h:3,p:['COMM 2311']},
{c:'ECON 1312',n:'Introduction to Microeconomics',h:3,p:[]},
{c:'MATH 1313',n:'Statistical Methods',h:3,p:[]}]},

{id:'J1',hrs:17,courses:[
{c:'ASSE 3211',n:'Learning Outcome Assessment II',h:2,p:['ASSE 2111']},
{c:'HRMT 3321',n:'Human Resource Management',h:3,p:['BUSI 2311']},
{c:'FINA 3311',n:'Financial Management Principles',h:3,p:['ACCT 2321']},
{c:'BUSI 3311',n:'Legal Environment of Business',h:3,p:[]},
{c:'BUSI 3312',n:'Organizational Behavior',h:3,p:['BUSI 2311']},
{c:'BUSI 3313',n:'Marketing Principles',h:3,p:[]}]},

{id:'J2',hrs:15,courses:[
{c:'BUSI 3321',n:'Operations Management',h:3,p:['MATH 1313']},
{c:'HRMT 3331',n:'Staffing',h:3,p:['HRMT 3321']},
{c:'HRMT 3332',n:'Training and Development',h:3,p:['HRMT 3321']},
{c:'HRMT 3335',n:'Strategic Human Resource Planning',h:3,p:['HRMT 3321']},
{c:'HRMT E3',n:'Business or HRMT Elective',h:3,p:[],el:1}]},

{id:'SU',hrs:3,courses:[
{c:'BUSI 4351',n:'Internship',h:3,p:[]}]},

{id:'R1',hrs:15,courses:[
{c:'HRMT 4333',n:'Compensation and Benefits',h:3,p:['HRMT 3321']},
{c:'HRMT 4334',n:'Employee Relations',h:3,p:['HRMT 3321','BUSI 3311']},
{c:'HRMT 4336',n:'Performance Management',h:3,p:['HRMT 3321']},
{c:'HRMT 4337',n:'Research Methods in HRM',h:3,p:['HRMT 3321']},
{c:'HRMT E4',n:'HRM Elective I',h:3,p:[],el:1}]},

{id:'R2',hrs:15,courses:[
{c:'ASSE 4311',n:'Learning Outcome Assessment III — HRMT',h:3,p:['ASSE 3211']},
{c:'BUSI 4361',n:'Entrepreneurship',h:3,p:['BUSI 3313']},
{c:'BUSI 4362',n:'Strategic Management',h:3,p:[]},
{c:'HRMT E5',n:'HRM Elective II',h:3,p:[],el:1},
{c:'HRMT E6',n:'HRM Elective III',h:3,p:[],el:1}]}
]},

MKDM:{name:'Marketing & Digital Media',ar:'التسويق والإعلام الرقمي',total:128,tech:{},sems:[
{id:'F1',hrs:15,courses:[
{c:'ALIS 1211',n:'Introduction to Islamic Culture',h:2,p:[]},
{c:'COMM 1311',n:'Written Communication',h:3,p:[]},
{c:'MATH 1311',n:'Finite Math for Business',h:3,p:[]},
{c:'UNIV 1211',n:'Prof. Development and Competencies',h:2,p:[]},
{c:'UNIV 1213',n:'Leadership and Teamwork',h:2,p:[]},
{c:'MKDM E1',n:'Social Science Elective',h:3,p:[],el:1}]},

{id:'F2',hrs:15,courses:[
{c:'ALIS 1212',n:'The Social System in Islam',h:2,p:[]},
{c:'COMM 1312',n:'Writing and Research',h:3,p:['COMM 1311']},
{c:'MATH 1312',n:'Calculus for Business',h:3,p:['MATH 1311']},
{c:'PHED 1111',n:'Active Living Lifestyle',h:1,p:[]},
{c:'UNIV 1212',n:'Critical Thinking and Problem Solving',h:2,p:[]},
{c:'MKDM E2',n:'Natural Science Elective',h:4,p:[],el:1}]},

{id:'S1',hrs:16,courses:[
{c:'ALIS 2211',n:'Linguistic Communication Skills',h:2,p:[]},
{c:'ACCT 2311',n:'Fundamentals of Financial Accounting',h:3,p:[]},
{c:'ASSE 2111',n:'Learning Outcome Assessment I',h:1,p:[]},
{c:'COMM 2311',n:'Oral Communication',h:3,p:['COMM 1312']},
{c:'ECON 1311',n:'Introduction to Macroeconomics',h:3,p:[]},
{c:'MISY 2311',n:'Introduction to Management Information Systems',h:3,p:[]},
{c:'PHED 1112',n:'Healthy Behaviors and Management',h:1,p:[]}]},

{id:'S2',hrs:17,courses:[
{c:'ACCT 2321',n:'Managerial Accounting',h:3,p:['ACCT 2311']},
{c:'ALIS 2212',n:'The Biography of Prophet Mohammad',h:2,p:[]},
{c:'BUSI 2311',n:'Principles of Management',h:3,p:[]},
{c:'COMM 2312',n:'Technical and Professional Communications',h:3,p:['COMM 2311']},
{c:'ECON 1312',n:'Introduction to Microeconomics',h:3,p:[]},
{c:'MATH 1313',n:'Statistical Methods',h:3,p:[]}]},

{id:'J1',hrs:17,courses:[
{c:'ASSE 3211',n:'Learning Outcome Assessment II',h:2,p:['ASSE 2111']},
{c:'BUSI 3311',n:'Legal Environment of Business',h:3,p:[]},
{c:'BUSI 3312',n:'Organizational Behavior',h:3,p:['BUSI 2311']},
{c:'BUSI 3313',n:'Marketing Principles',h:3,p:[]},
{c:'BUSI 3321',n:'Operations Management',h:3,p:['MATH 1312','MATH 1313']},
{c:'FINA 3311',n:'Financial Management Principles',h:3,p:['ACCT 2321','ECON 1311','ECON 1312']}]},

{id:'J2',hrs:15,courses:[
{c:'MKDM 3324',n:'Consumer Behavior',h:3,p:['BUSI 3313']},
{c:'MKDM 3334',n:'Digital and Social Media',h:3,p:['BUSI 3313']},
{c:'MKDM 3344',n:'Brand Management',h:3,p:['BUSI 3313']},
{c:'MKDM 3354',n:'Market Research',h:3,p:['MATH 1313','BUSI 3313']},
{c:'MKDM E3',n:'Business Elective I',h:3,p:[],el:1}]},

{id:'SU',hrs:3,courses:[
{c:'BUSI 4351',n:'Internship',h:3,p:[]}]},

{id:'R1',hrs:15,courses:[
{c:'BUSI 4361',n:'Entrepreneurship',h:3,p:['ACCT 2321','BUSI 3312','BUSI 3313']},
{c:'MKDM 3364',n:'Public Relations',h:3,p:['BUSI 3313']},
{c:'MKDM 4314',n:'Advertising Management',h:3,p:['BUSI 3313']},
{c:'MKDM 4335',n:'Media Strategy & Metrics',h:3,p:['MKDM 3334','MKDM 3354']},
{c:'MKDM E4',n:'Business Elective II',h:3,p:[],el:1}]},

{id:'R2',hrs:15,courses:[
{c:'ASSE 4311',n:'Learning Outcome Assessment III — MKTG',h:3,p:['ASSE 3211']},
{c:'BUSI 4362',n:'Strategic Management',h:3,p:[]},
{c:'MKDM 4342',n:'Advertising Design',h:3,p:['MKDM 3334','MKDM 4314']},
{c:'MKDM 4390',n:'The IMC Campaign',h:3,p:['MKDM 4335']},
{c:'MKDM E5',n:'Business Elective III',h:3,p:[],el:1}]}
]},

LAWB:{name:'Law',ar:'القانون',total:138,tech:{},sems:[
{id:'F1',hrs:16,courses:[
{c:'ALIS 1211',n:'Introduction to Islamic Culture',h:2,p:[]},
{c:'COMM 1311',n:'Written Communication',h:3,p:[]},
{c:'ITLB 2211',n:'Intro to Computer Concepts and Applications',h:2,p:[]},
{c:'UNIV 1211',n:'Prof. Development and Competencies',h:2,p:[]},
{c:'LAWB 1321',n:'Intro to Law (Arabic)',h:3,p:[]},
{c:'LAWB E1',n:'Social Science Elective',h:3,p:[],el:1},
{c:'PHED 1111',n:'Active Living Lifestyle',h:1,p:[]}]},

{id:'F2',hrs:17,courses:[
{c:'ALIS 1212',n:'The Social System in Islam',h:2,p:['ALIS 1211']},
{c:'COMM 1312',n:'Writing and Research',h:3,p:['COMM 1311']},
{c:'UNIV 1212',n:'Critical Thinking and Problem Solving',h:2,p:['UNIV 1211']},
{c:'MATH 1313',n:'Statistical Methods',h:3,p:[]},
{c:'LAWB 1311',n:'Usul Al-Fiqh',h:3,p:[]},
{c:'LAWB 1322',n:'Sources of Obligation',h:3,p:['LAWB 1321']},
{c:'PHED 1112',n:'Healthy Behaviors and Management',h:1,p:['PHED 1111']}]},

{id:'S1',hrs:16,courses:[
{c:'ALIS 2211',n:'Linguistic Communication Skills',h:2,p:['ALIS 1212']},
{c:'UNIV 1213',n:'Leadership and Teamwork',h:2,p:['UNIV 1212']},
{c:'LAWB 2323',n:'Provisions of Obligation',h:3,p:['LAWB 1322']},
{c:'LAWC 2311',n:'Global Legal Systems',h:3,p:['LAWB 1321']},
{c:'LAWB 2361',n:'Legal Writing and Research',h:3,p:['LAWB 1321']},
{c:'COMM 2311',n:'Oral Communication',h:3,p:['COMM 1312']}]},

{id:'S2',hrs:17,courses:[
{c:'ALIS 2212',n:'The Biography of Prophet Mohammad',h:2,p:['ALIS 2211']},
{c:'ASSE 2111',n:'Learning Outcome Assessment I',h:1,p:[]},
{c:'COMM 2312',n:'Technical and Professional Communications',h:3,p:['COMM 2311']},
{c:'LAWB 2331',n:'Constitutional Law',h:3,p:['LAWB 1321']},
{c:'LAWB 2351',n:'Commercial Law',h:3,p:['LAWB 1321']},
{c:'LAWB 2341',n:'General Criminal Law',h:3,p:['LAWB 1321']},
{c:'LAWB 2224',n:'Civil Contracts',h:2,p:['LAWB 2323']}]},

{id:'J1',hrs:17,courses:[
{c:'LAWB 3325',n:'Labor Law and Social Security',h:3,p:['LAWB 2224']},
{c:'LAWB 3352',n:'Company Law and Bankruptcy',h:3,p:['LAWB 2351']},
{c:'LAWB 3342',n:'Private Criminal Law',h:3,p:['LAWB 2341']},
{c:'LAWB 3212',n:'Family Law',h:2,p:['LAWB 1311']},
{c:'INTL 3321',n:'Public International Law',h:3,p:['LAWC 2311']},
{c:'LAWB 3326',n:'Property & Real Securities',h:3,p:['LAWB 2224']}]},

{id:'J2',hrs:17,courses:[
{c:'ASSE 3211',n:'Learning Outcome Assessment II',h:2,p:['ASSE 2111']},
{c:'INTL 3322',n:'International Economic Law',h:3,p:['INTL 3321']},
{c:'LAWB 3362',n:'Civil Procedure Law',h:3,p:['LAWB 2224']},
{c:'LAWB 3332',n:'Administrative Law',h:3,p:['LAWB 2331']},
{c:'LAWB 3363',n:'Criminal Procedure Law',h:3,p:['LAWB 3342']},
{c:'LAWB 3315',n:'Law of Zakat and Taxation',h:3,p:['LAWB 1311']}]},

{id:'SU',hrs:3,courses:[
{c:'LAWB 4365',n:'Internship',h:3,p:[]}]},

{id:'R1',hrs:17,courses:[
{c:'LAWB 4362',n:'Civil Enforcement Law',h:3,p:['LAWB 3362']},
{c:'LAWB 4316',n:'Wills and Inheritance',h:3,p:['LAWB 3212']},
{c:'LAWB 4353',n:'Commercial Papers and Banking',h:3,p:['LAWB 3352']},
{c:'LAWB 4333',n:'Administrative Judiciary',h:3,p:['LAWB 3332']},
{c:'LAWC 4211',n:'Legal Ethics',h:2,p:[]},
{c:'LAWB 4364',n:'Internal Legal Practice',h:3,p:['LAWB 3362','LAWB 3363']}]},

{id:'R2',hrs:18,courses:[
{c:'ASSE 4311',n:'Learning Assessment III (Capstone)',h:3,p:['ASSE 3211','LAWB 2361']},
{c:'INTL 4341',n:'Alternative Dispute Resolution',h:3,p:[]},
{c:'INTL 4351',n:'Intellectual Property Law',h:3,p:[]},
{c:'LAWB 4371',n:'Private International Law',h:3,p:['LAWB 3362']},
{c:'LAWB E2',n:'Law Elective (English) I',h:2,p:[],el:1},
{c:'LAWB E3',n:'Law Elective (English) II',h:2,p:[],el:1},
{c:'LAWB E4',n:'Law Elective (Arabic)',h:2,p:[],el:1}]}
]}

};

/* ═══ نسخة الخطة: تخصص → مفتاح خطته القديمة ═══
   PLAN_VER (اختيار الطالب) يبقى في الصفحة — هذا بيانات، وذاك حالة. */
const PLAN_ALT={MEEN:'MEEN_OLD',CHEN:'CHEN_OLD',MISY:'MISY_OLD'};              /* تخصص → مفتاح خطته القديمة */
/* تخصصات افتراضها الخطة القديمة، والجديدة يختارها طالبها من «خطتي».
   الكيميكال — قرار محمد (٢١ أكتوبر ٢٠٢٦): «نخليه عالقديمة افتراضي عشان ما ياثر على احد».
   ونظم المعلومات بنفس القاعدة (خطة خريف 2025/2026 — ٣ ديسمبر ٢٠٢٦): الخطة الجديدة اختيارية لطالبها.
   (الميكانيكال افتراضه الجديدة كما كان.) */
const PLAN_OLD_DEFAULT=['CHEN','MISY'];

/* ═══════════ تواريخ التسجيل حسب المستوى ═══════════
   التسجيل المبكر للترم الثاني ٢٠٢٦–٢٠٢٧ — إيميل القبول والتسجيل «Online Early Registration for Spring Semester
   2026/2027» (٣٠ نوفمبر ٢٠٢٦، صوّره محمد): أونلاين من بانر وحده. كان هنا جدول الخريف (أغسطس).
   **ترم جديد = بياناته هنا كاملة** (term · الصفوف · الحذف والإضافة · التحضيري · الملاحظات): الصفحة والمساعد ما
   يكتبون شي عن ترم بعينه — كانت الصفحة تقول «ما فيه تسجيل مبكر هذا الترم» و«التحضيري 23–27 أغسطس» من عندها.
   الصفوف بترتيب أيامها (الفريشمان أول في الربيع، والسينيور أول في الخريف) — والمستوى من min لا من الترتيب.
   prep: التحضيري مو في جدول المستويات هالمرة — جدولهم في بانر. (إعلان يحطّهم مع صف: prep:1 على الصف.)
   والإيميل يقول متى يبدأ كل مستوى وما يقول متى يقفل التسجيل المبكر. test-early-reg. */
const REG_CAL={
  /* الجدول ينتهي بآخر يوم فيه (سينيور 10 ديسمبر) — بعدها التسجيل مفتوح للكل، والمواعيد في «مواعيد تهمك» */
  hideAfter:'2026-12-10',
  /* لأي ترم هالأيام — المساعد ما يقولها عن ترم ثاني */
  term:'202720',
  termAr:'التسجيل المبكر — الترم الثاني 2026–2027', termEn:'Early registration — Spring 2026–2027',
  rows:[
    {k:'eve', d:'2026-12-06', ar:'مسائي (دوام جزئي) · دراسات عليا',
     en:'Evening (part-time) · Graduate', hAr:'كل المستويات', hEn:'All levels'},
    {k:'fr',  d:'2026-12-07', min:0,  ar:'فريشمان', en:'Freshman',
     hAr:'0 – 29 ساعة', hEn:'0 – 29 credits'},
    {k:'so',  d:'2026-12-08', min:30, ar:'سوفومور', en:'Sophomore',
     hAr:'30 – 59 ساعة', hEn:'30 – 59 credits'},
    {k:'jr',  d:'2026-12-09', min:60, ar:'جونيور', en:'Junior',
     hAr:'60 – 89 ساعة', hEn:'60 – 89 credits'},
    {k:'sr',  d:'2026-12-10', min:90, ar:'سينيور', en:'Senior',
     hAr:'90 ساعة فأكثر', hEn:'90 credits and above'}
  ],
  /* من التقويم (ACAD_CAL): التسجيل المتأخر والحذف والإضافة */
  addDrop:{s:'2027-01-17',e:'2027-01-21'},
  prep:{d:'2027-01-14', ar:'التحضيري: جدولك يطلع في بانر من 14 يناير 2027.',
        en:'Prep students: your class schedule shows in Banner from 14 Jan 2027.'},
  notes:[
    {ar:'التسجيل المبكر أونلاين من بانر بس — ما فيه تسجيل من الكاونتر.',
     en:'Early registration is online through Banner only — no front-desk registration.'},
    {ar:'ساعاتك المسجّلة هالترم تنحسب مكتسبة في تحديد مستواك.',
     en:'Your current registered hours count as earned when setting your level.'},
    {ar:'طلبات override وoverload ما تنفع في التسجيل المبكر — تكون في فترة تأكيد التسجيل.',
     en:'Override and overload requests are not available in early registration — they go in the registration confirmation period.'},
    {ar:'إعادة مادة: من e-forms في بانر وقت التسجيل المبكر.',
     en:'Course repeat: through Banner e-forms during early registration.'},
    {ar:'معدلك التراكمي تحت 2.0؟ تحتاج ALT PIN من مرشدك.',
     en:'CGPA below 2.0? You need an ALT PIN from your advisor.'},
    {ar:'اللي ما يسجّل مبكر ممكن ما يلقى المواد المطلوبة في فترة تأكيد التسجيل.',
     en:'If you do not register early, you may not get required courses in the confirmation period.'}
  ]
};

/* ================= GUIDE ================= */
const GUIDE={
ar:{title:'كيف تستخدم جدولك',lead:'مقسّم على أقسام — افتح اللي يهمك',
newLbl:'جديد',
sections:[
{ic:'🚀',name:'ابدأ من هنا',open:1,items:[
 {t:'اختر تخصصك',d:'من <b>⚙️ الإعدادات</b> اختر تخصصك — <b>20 تخصص</b>، كل كليات الجامعة. الخطة والساعات والمتطلبات تتغيّر معك تلقائياً.'},
 {t:'علّم اللي خلصته',d:'في <b>📋 خطتي</b> اضغط المربّع جنب كل مادة درستها. المواد اللي متطلبها ناقص تظهر <b>مقفلة</b>، وتنفتح أول ما تعلّم متطلبها.'},
 {t:'ابحث وابنِ جدولك',d:'في <b>🔍 البحث</b> اختر الترم واضغط ابحث. الفلتر يقبل <b>كود المادة</b> أو <b>CRN</b> أو <b>اسم المادة</b> أو <b>اسم الدكتور</b>. اضغط المادة تنفتح شعبها، و<b>+ أضف</b> على الشعبة اللي تبيها.'},
 {t:'لو موقع جدول الجامعة متعطّل',isNew:1,d:'البحث يعرض آخر نسخة عندنا، وبلاها النتائج من <b>بانر</b> (نظام التسجيل) ويقولك فوقها. تقدر <b>🔕 راقب</b> الشعب، و<b>+ أضف</b> ترجع لما يرجع الموقع — اضغط <b>🔍 ابحث</b> من جديد.'},
 {t:'جدولك من بانر بضغطة',isNew:1,d:'مسجّل موادك في بانر؟ في <b>📅 جدولي</b> اضغط <b>📥 استورد جدولك من بانر</b> وارفع ملف PDF أو صورة لجدولك، أو الصق أرقام CRN — تشوف كل شعبة قبل ما تنضاف.'},
 {t:'خطتك من Degree Works',isNew:1,d:'في <b>📋 خطتي</b> اضغط <b>📥 استورد درجاتك من Degree Works</b> وارفع ملفه من بانر — الخطوات مكتوبة لك هناك. نعلّم المواد اللي خلصتها ودرجاتها، والاختياري يعبّي خانته في خطتك (اللي ما سمّاها الكشف نقترحها وتختارها أنت)، وتراجعها قبل الحفظ.'},
 {t:'ثبّته على جوالك',d:'ما يحتاج تحمّل تطبيق من المتجر: من المتصفح اضغط زر <b>المشاركة</b> واختر <b>Add to Home Screen</b> ثم <b>Add</b> — يفتح بضغطة وحدة مثل التطبيق. في أندرويد: <b>⋮</b> ثم <b>تثبيت التطبيق</b>. وبالصور في <a href="/guide">دليل الصور</a>.'}]},

{ic:'✨',name:'Jadwalik AI',isNew:1,items:[
 {t:'اسأل بدل ما تدوّر',isNew:1,d:'اضغط <b>؟</b> فوق جنب ⚙️ أو الشريط أعلى صفحة <b>اليوم</b>، أو اكتب <b dir="ltr">/ai</b> في بوت تيليغرام — واسأله بكلامك: «وش عندي بكرة؟» · «متى أتخرج؟» · «ابن لي جدول بدون خميس» · «فيه قاعة فاضية الحين؟».'},
 {t:'يجهّز وأنت تأكّد',isNew:1,d:'يقدر يجهّز لك غياب أو موعد أو تذكير أو شعبة لجدولك أو مراقبة — وما ينحفظ شي إلا لما تضغط <b>تأكيد</b>.'},
 {t:'أرسل له ملفاً أو صورة',isNew:1,d:'في لوح Jadwalik AI اضغط <b>📎</b> وأرفق جدولك من بانر أو كشف Degree Works أو ملف خطة أو أي صورة — يقرأه ويقترح: يضيف الشعب لجدولك، أو يحفظ درجاتك في <b>📋 خطتي</b>، أو يرسل الخطة لفريقنا. وما ينضاف شي إلا بتأكيدك. وفي بوت تيليغرام أرسلها في المحادثة صورة أو PDF واضغط <b>✨ اقرأها</b>.'},
 {t:'وش يعرف عنك',isNew:1,d:'الأسئلة العامة (الشعب، الدكاترة، القاعات، التقويم، النهائيات) متاحة للكل. والأسئلة عن جدولك وغيابك وخطتك تحتاج <b>اشتراك الترم</b> بعد الفترة المجانية، وبياناتك عنده هي اللي أدخلتها أنت في الموقع. وإجاباته <b>إرشادية</b> — المرجع الرسمي الجامعة.'}]},

{ic:'☀️',name:'يومك',isNew:1,items:[
 {t:'وين أنت من يومك',isNew:1,d:'تبويب <b>اليوم</b> يرتّب محاضراتك بالترتيب: الجارية تتلوّن أخضر ومعها شريط يمشي، و<b>خط «الآن»</b> يتحرك بينها مع الساعة، واللي خلص يبهت لحاله.'},
 {t:'فراغاتك مكتوبة',isNew:1,d:'بين كل محاضرتين يطلع سطر مثل «فراغ 1 ساعة و10 د» — تعرف متى تذاكر ومتى ترجع البيت بدون ما تحسب.'},
 {t:'اضغط المادة يفتح ملفها',d:'أي محاضرة تضغطها ينفتح لوح فيه وقتها وقاعتها ودكتورها، وتحته كل شي يخص المادة.'},
 {t:'الغياب',isNew:1,d:'سجّل غيابك بتاريخه، ويحسب لك النسبة تلقائياً — الحد <b>15%</b> من محاضرات الترم. العدّاد يقول لك <b>2 من 4</b> قبل ما توصل الحرمان.<br><b>ملاحظة:</b> الحساب إرشادي، والمرجع الرسمي سجل الجامعة.'},
 {t:'مواعيد المادة',isNew:1,d:'كويز · واجب · مشروع · ميدتيرم · نهائي. تكتبه مرة ويطلع في يومه ويذكّرك قبله. وتقدر تعدّله أو تأجّله.'},
 {t:'صور وملفات المادة',isNew:1,d:'صوّر السبورة أو ارفع الملخص — ينحفظ على المادة نفسها وتلقاه وقت المذاكرة، بدل ما يضيع بين ألف صورة في ألبومك. الصور تُضغط تلقائياً، والحد 10 ميغا للملف.'},
 {t:'شارك مع شعبتك',isNew:1,d:'أي موعد أو ملف تقدر تشاركه بضغطة <b>📢</b> فيوصل لزملائك في <b>نفس الشعبة</b> وبدون اسمك.<br>🔒 وكل شي ترفعه <b>خاص فيك</b> ما لم تختر تشاركه.'},
 {t:'أسبوعك كامل',isNew:1,d:'بدّل لـ<b>الأسبوع</b> تشوف الخمسة أيام: عدد محاضرات كل يوم ووقت أول وآخر وحدة، ومواعيدك في يومها، وتواريخ الحذف والانسحاب. وتقدر تتنقل بين أسابيع الترم.'},
 {t:'قاعة فاضية',isNew:1,d:'في <b>اليوم</b> اضغط <b>🚪 قاعة فاضية</b>: القاعات الفاضية الحين ولين متى، والأقرب لمحاضرتك الجاية أول. وبين محاضرتين يطلع لك نفس الزر للفراغ اللي أنت فيه.'}]},

{ic:'📅',name:'جدولك',items:[
 {t:'ثلاثة جداول تجرّب فيها',d:'<b>جدول 1 · 2 · 3</b> — جرّب توزيعات مختلفة قبل ما تقرر، وبدّل بينها بضغطة.'},
 {t:'التعارض ينبّهك',d:'لو أضفت شعبة تتعارض مع مادة عندك، الموقع يقول لك قبل ما تسجّل — لا بعدها.'},
 {t:'الشبكة واضغط أي مادة',isNew:1,d:'حوّل لـ<b>شبكة</b> تشوف أسبوعك كجدول ملوّن، كل مادة بلونها، بثلاثة أحجام. اضغط أي مادة تطلع لك بطاقتها من تحت: الاسم والقاعة والدكتور كاملة، ومواعيدها وغيابك فيها.'},
 {t:'اطبع جدولك',d:'<b>🖨️ اطبع</b> يطلع ورقة واحدة منظّمة — شبكة أسبوعية ملوّنة تبيّن فراغاتك، ومعها اختباراتك النهائية. ومن التطبيق المثبّت على الآيفون (الطباعة ما تفتح فيه) يطلع جدولك صورة: <b>📤 شارك أو اطبع</b> واختر «طباعة» من القائمة، أو احفظها.'},
 {t:'اختباراتك النهائية',d:'اضغط <b>اعرض</b> تحت «اختباراتك النهائية» — موعد وقاعة كل اختبار، وتنبيه لو صار اختبارين بنفس الوقت.'},
 {t:'انشر اختباراتك لقروبك',isNew:1,d:'تحت «اختباراتك النهائية» اضغط <b>📤 شارك جدول اختباراتك</b>: صورة مرتبة فيها أيام اختباراتك وأوقاتها وقاعاتها — بدون اسمك. شاركها لقروبك أو احفظها أو اطبعها، أو انسخها نص.'},
 {t:'مواعيد تهمك',d:'أقرب المواعيد بعدّاد أيام: التسجيل، بداية الدراسة، <b>آخر يوم انسحاب</b>، <b>أقساط الرسوم</b> (وغرامة التأخير)، والاختبارات. القريبة تتلوّن تنبيهاً، ومرّر القائمة تشوف اللي فاتت والجاية كلها.'}]},

{ic:'📋',name:'خطتك ومعدلك',items:[
 {t:'مقترح الترم الجاي',d:'فوق الخطة يطلع لك مقترح جاهز بناءً على اللي خلصته.'},
 {t:'«لا تؤجلها»',d:'المواد المعلّمة كذا تفتح لك مواد بعدها — تأجيلها يأخّر تخرّجك.'},
 {t:'احسب معدلك',d:'حط درجة أي مادة خلصتها والمعدل يتحدّث فوراً بنظام الجامعة (‎A+‎ = 4.00). وتقدر تسأل: كم لازم أجيب هذا الترم عشان أوصل معدل معيّن.'},
 {t:'اضغط مادة تشوف شعبها',d:'من الخطة أو المقترح — اضغط أي مادة ينقلك للبحث ويوريك شعبها وأوقاتها ودكاترتها في <b>ترم التسجيل القادم</b>.'},
 {t:'شفت غلط في الخطة؟',isNew:1,d:'في <b>📋 خطتي</b> اضغط <b>بلّغ</b> تحت المقترح: اختر المادة، ووش الغلط فيها (ترمها · متطلبها · ساعاتها …)، والصح لو تعرفه. يوصلنا مع اللي عندنا عنها، ونراجعه بملف الجامعة ونصلح الخطة.'},
 {t:'عندك ملف الخطة الأحدث؟',isNew:1,d:'في <b>📋 خطتي</b> اضغط <b>بلّغ</b> ثم <b>📄 عندك ملف الخطة الأحدث؟ ارفعه</b> وارفع ملف خطة تخصصك (PDF أو صورة واضحة). Jadwalik AI يقارنه بخطتنا، ويوصّل الملف والفروقات فريقنا للمراجعة — ونحدّث الخطة منه. يحتاج تسجيل دخول.'}]},

{ic:'🔔',name:'تنبيهاتك',items:[
 {t:'راقب المواد المسكّرة',d:'أي مادة <code>CLOSE</code> جنبها <b>🔕</b> — اضغطه يصير <b>🔔</b>. السيرفر يفحص كل 5 دقائق (وكل دقيقتين أيام التسجيل) <b>حتى والموقع مسكّر</b>، فما تحتاج تفتح الصفحة.'},
 {t:'«مراقبتك» فوق البحث',isNew:1,d:'وقت التسجيل تطلع فوق <b>🔍 البحث</b> بطاقة <b>مراقبتك</b>: كم مادة <b>تراقبها</b>، وكم منها <b>مفتوحة الحين</b>، ومتى <b>الفحص الجاي</b> — وتوقف أي مراقبة منها.'},
 {t:'اربط تيليغرام',d:'من <b>⚙️ الإعدادات</b> اضغط «ربط» → يفتح البوت → Start. أول ما تنفتح مادتك يوصلك إشعار فيه الـCRN والوقت والقاعة.'},
 {t:'لو تغيّر جدولك',isNew:1,d:'غيّرت الجامعة دكتور أو قاعة أو وقت مادة عندك؟ يوصلك إشعار، ويظهر تنبيه على المادة في جدولك يبيّن لك <b>وش كان ووش صار</b>.'},
 {t:'لو تغيّر موعد اختبارك',isNew:1,d:'غيّرت الجامعة موعد اختبار نهائي أو قاعته لمادة في جدولك؟ يوصلك على تيليغرام <b>وش كان ووش صار</b>، وتنبيه لو صار بنفس وقت اختبار ثاني عندك.'},
 {t:'تحكّم بالتنبيهات',isNew:1,d:'من <b>⚙️ الإعدادات</b> اختر أي إشعار تبيه وأيهم لا — كل نوع بمفتاح مستقل.'}]},

{ic:'👨‍🏫',name:'الدكاترة ورأيك',items:[
 {t:'قيّم دكاترتك',d:'في <b>👨‍🏫 دكاترة</b> شوف تقييمات الطلاب قبل ما تسجّل، وقيّم أنت <b>بشكل مجهول</b> — ما أحد يشوف اسمك. وفي صفحة كل دكتور زر «شوف مواده هذا الترم».'},
 {t:'حفظ سحابي',d:'خطتك وجدولك ومعدلك محفوظة في حسابك — افتح من أي جهاز وتلقى كل شي زي ما تركته.'},
 {t:'قول لنا رأيك',d:'في <b>⚙️ الإعدادات</b> خانة «رأيك يهمنا» — اكتب أي اقتراح أو مشكلة. توصلنا فوراً، وإذا حطيت وسيلة تواصل نرد عليك.'}]}],
tip:'<b>🎁 كل الميزات مفتوحة مجاناً</b> — جدولك في فترة تجريبية، سجّل دخول واستمتع بكل شي بدون أي رسوم.'},

en:{title:'How to use Jadwalik',lead:'Split into sections — open what matters to you',
newLbl:'New',
sections:[
{ic:'🚀',name:'Start here',open:1,items:[
 {t:'Pick your major',d:'In <b>⚙️ Settings</b> choose your major — <b>20 programs</b>, every college. Your plan, credits and prerequisites switch automatically.'},
 {t:'Mark what you finished',d:'In <b>📋 My Plan</b> tick the box next to each course you passed. Courses missing a prerequisite show as <b>locked</b> and open the moment you tick it.'},
 {t:'Search and build',d:'In <b>🔍 Search</b> pick the term and hit search. The filter accepts a <b>course code</b>, <b>CRN</b>, <b>course title</b> or <b>instructor name</b>. Tap a course to open its sections, then <b>+ Add</b> on the one you want.'},
 {t:'If the university schedule site is down',isNew:1,d:'Search shows the latest copy we have; without one, results come from <b>Banner</b> (the registration system) and a note says so. You can <b>🔕 Watch</b> sections, and <b>+ Add</b> returns when the site is back — tap <b>🔍 Search</b> again.'},
 {t:'Your schedule from Banner',isNew:1,d:'Already registered in Banner? In <b>📅 Schedule</b> tap <b>📥 Import from Banner</b> and upload a PDF or a photo of your schedule, or paste the CRNs — you see every section before it is added.'},
 {t:'Your plan from Degree Works',isNew:1,d:'In <b>📋 My Plan</b> tap <b>📥 Import grades from Degree Works</b> and upload its file from Banner — the steps are listed there. We tick the courses you finished with their grades, electives fill their slots in your plan (ones the audit doesn’t name are suggested for you to pick), and you review them before saving.'},
 {t:'Install it on your phone',d:'No app store download needed: in your browser tap <b>Share</b>, choose <b>Add to Home Screen</b>, then <b>Add</b> — it opens in one tap like an app. On Android: <b>⋮</b> then <b>Install app</b>. Step by step with pictures in the <a href="/guide">photo guide</a>.'}]},

{ic:'✨',name:'Jadwalik AI',isNew:1,items:[
 {t:'Ask instead of searching',isNew:1,d:'Tap <b>?</b> at the top next to ⚙️ or the bar at the top of <b>Today</b>, or type <b>/ai</b> in the Telegram bot — and ask in your own words: “What do I have tomorrow?” · “When do I graduate?” · “Build me a schedule with no Thursday” · “Any free room now?”.'},
 {t:'It prepares, you confirm',isNew:1,d:'It can prepare an absence, a deadline, a reminder, a section for your schedule or a watch — nothing is saved until you tap <b>Confirm</b>.'},
 {t:'Send it a file or photo',isNew:1,d:'In the Jadwalik AI sheet tap <b>📎</b> and attach your Banner schedule, Degree Works audit, a plan file or any photo — it reads it and suggests: adding the sections to your schedule, saving your grades to <b>📋 My Plan</b>, or sending the plan to our team. Nothing is saved until you confirm. In the Telegram bot, send it in the chat as a photo or PDF and tap <b>✨ اقرأها</b>.'},
 {t:'What it knows about you',isNew:1,d:'General questions (sections, instructors, rooms, the calendar, finals) are open to everyone. Questions about your schedule, absences and plan need the <b>term subscription</b> after the free period, and what it knows about you is what you entered on the site. Its answers are <b>guidance</b> — the university is the official reference.'}]},

{ic:'☀️',name:'Your day',isNew:1,items:[
 {t:'Where you are in your day',isNew:1,d:'The <b>Today</b> tab lays out your lectures in order: the running one turns green with a bar that moves, a <b>“now” line</b> travels between them with the clock, and finished ones fade on their own.'},
 {t:'Your gaps, spelled out',isNew:1,d:'Between lectures you get a line like “1h 10m break” — so you know when to study and when to head home, without doing the maths.'},
 {t:'Tap a course for its file',d:'Tap any lecture and a sheet opens with its time, room and instructor, and everything about that course underneath.'},
 {t:'Absences',isNew:1,d:'Log an absence with its date and the rate is calculated for you — the limit is <b>15%</b> of the term\'s lectures. The counter tells you <b>2 of 4</b> before you hit exclusion.<br><b>Note:</b> this is indicative; the official record is the university\'s.'},
 {t:'Course deadlines',isNew:1,d:'Quiz · homework · project · midterm · final. Enter it once and it appears on its day and reminds you beforehand. You can edit it or snooze it.'},
 {t:'Photos and files',isNew:1,d:'Snap the board or upload the summary — it is saved on the course itself and waiting when you revise, instead of getting lost among a thousand photos. Images are compressed automatically; the limit is 10 MB per file.'},
 {t:'Share with your section',isNew:1,d:'Any deadline or file can be shared with one <b>📢</b> tap — it reaches classmates in <b>your own section</b>, without your name.<br>🔒 Everything you upload is <b>private to you</b> unless you choose to share it.'},
 {t:'Your whole week',isNew:1,d:'Switch to <b>Week</b> for all five days: how many lectures each day and its first and last time, your deadlines on their day, and add/drop and withdrawal dates. You can move between the term\'s weeks.'},
 {t:'A free room',isNew:1,d:'In <b>Today</b> tap <b>🚪 Free room</b>: rooms free right now and until when, nearest to your next lecture first. Between two lectures the same button appears for the gap you are in.'}]},

{ic:'📅',name:'Your schedule',items:[
 {t:'Three schedules to try',d:'<b>Schedule 1 · 2 · 3</b> — try different arrangements before you commit, and switch with one tap.'},
 {t:'Clashes warn you',d:'If a section you add clashes with a course you already have, you are told before you register — not after.'},
 {t:'Grid view, and tap any course',isNew:1,d:'Switch to <b>Grid</b> to see your week as a color-coded timetable, each course in its own color, in three sizes. Tap any course and its card slides up: full name, room and instructor, plus its dates and your absences.'},
 {t:'Print your schedule',d:'<b>🖨️ Print</b> gives you one clean page — a colour-coded weekly grid showing your gaps, with your final exams underneath. In the iPhone home-screen app (where printing can’t open) you get your schedule as an image: <b>📤 Share or print</b>, then choose Print — or save it.'},
 {t:'Your final exams',d:'Tap <b>Show</b> under “Your final exams” — the date and room for every exam, and a warning if two collide.'},
 {t:'Share your exams with your group',isNew:1,d:'Under “Your final exams” tap <b>📤 Share your exam schedule</b>: a clean image with your exam days, times and rooms — without your name. Share it to your group, save it, print it, or copy it as text.'},
 {t:'Dates that matter',d:'Upcoming dates with a countdown: registration, first day of class, <b>the withdrawal deadline</b>, <b>tuition installments</b> (and the late fee), and finals. Near dates turn amber; scroll the list to see all past and upcoming dates.'}]},

{ic:'📋',name:'Your plan and GPA',items:[
 {t:'Next term suggestion',d:'A ready plan appears above your degree plan, based on what you have finished.'},
 {t:'“Do not delay”',d:'Courses marked this way unlock later ones — delaying them delays your graduation.'},
 {t:'Calculate your GPA',d:'Enter a grade for any finished course and your GPA updates instantly on the PMU scale (A+ = 4.00). You can also ask what you need this term to reach a target.'},
 {t:'Tap a course for its sections',d:'From the plan or the suggestion — tap any course and it jumps to Search showing its sections, times and instructors for the <b>upcoming registration term</b>.'},
 {t:'Spotted a mistake in the plan?',isNew:1,d:'In <b>📋 My Plan</b> tap <b>Report</b> under the suggestion: pick the course, what is wrong with it (its term · prerequisite · hours …) and the right one if you know it. It reaches us with what we have for it, and we check it against the university file and fix the plan.'},
 {t:'Have the latest plan file?',isNew:1,d:'In <b>📋 My Plan</b> tap <b>Report</b> then <b>📄 Have the latest plan file? Upload it</b> and upload your major’s plan (PDF or a clear photo). Jadwalik AI compares it with our plan and sends the file and the differences to our team for review — and we update the plan from it. Needs sign-in.'}]},

{ic:'🔔',name:'Your alerts',items:[
 {t:'Monitor closed sections',d:'Any <code>CLOSE</code> course has a <b>🔕</b> — tap it to make it <b>🔔</b>. The server checks every 5 minutes (every 2 minutes on registration days) <b>even with the site closed</b>, so you never keep the page open.'},
 {t:'“Your watches” above Search',isNew:1,d:'During registration a <b>Your watches</b> card sits above <b>🔍 Search</b>: how many you are <b>Watching</b>, how many are <b>Open now</b>, and the <b>Next check</b> — and you can stop any watch from there.'},
 {t:'Link Telegram',d:'In <b>⚙️ Settings</b> tap “Link” → the bot opens → Start. When your course opens you get an alert with the CRN, time and room.'},
 {t:'If your schedule changes',isNew:1,d:'Did the university change an instructor, room or time on one of your courses? You get an alert, and a notice appears on that course showing <b>what it was and what it became</b>.'},
 {t:'If an exam moves',isNew:1,d:'Did the university move a final exam, or change its room, for a course in your schedule? You get a Telegram message showing <b>what it was and what it became</b>, and a warning if it now clashes with another exam of yours.'},
 {t:'Control your alerts',isNew:1,d:'In <b>⚙️ Settings</b> choose which notifications you want and which you do not — each type has its own switch.'}]},

{ic:'👨‍🏫',name:'Faculty and feedback',items:[
 {t:'Rate your instructors',d:'In <b>👨‍🏫 Faculty</b> read student ratings before you register, and rate <b>anonymously</b> — nobody sees your name. Each instructor page has a “See their courses this term” button.'},
 {t:'Cloud sync',d:'Your plan, schedule and GPA live in your account — open from any device and find everything as you left it.'},
 {t:'Tell us what you think',d:'In <b>⚙️ Settings</b> the “Your feedback matters” box takes any idea or problem. It reaches us instantly, and if you leave contact details we reply.'}]}],
tip:'<b>🎁 Everything is free right now</b> — Jadwalik is in open beta. Sign in and enjoy every feature at no cost.'}
};


/* ═══════════ منطق الخطة — دوال صافية ═══════════
   منقولة حرفياً من pmu-schedule.html. الصفحة والمساعد يحسبان بنفسها،
   فما يختلف جوابان على نفس السؤال.

   **صافية بالمعنى الصارم:** ولا DOM، ولا localStorage، ولا متغيّر
   عام من الصفحة، ولا ترجمة. كل مدخل يجي صريحاً في `ctx`. الصفحة
   تبني ctx من حالتها وتمرّره.

   ctx = { major, planVer, prep, completed, grades }
     major     كود التخصص            'COSC'
     planVer   نسخة الخطة            'new' | 'old'
     prep      الطالب في التحضيري؟   true | false
     completed أكواد المواد المنجزة  ['MATH 1422', …]
     grades    التقدير لكل كود       { 'MATH 1422': 'A' }

   ما يعرض نصاً للطالب يبقى في الصفحة: prepLevelLock ترجع **معرّف**
   الترم لا اسمه المترجم، والصفحة تترجمه. */

/* ═══ التحضيري ═══
   الأكواد من الخطط الرسمية الموقّعة ومن صفحة البرنامج في موقع الجامعة.
   مواده بلا ساعات معتمدة ولا تدخل المعدل، والاجتياز فيه من C فأعلى. */

/* مادة رياضيات التحضيري حسب التخصص */
const PREP_MATH={
  MEEN:'PRPM 0022',EEEN:'PRPM 0022',CVEN:'PRPM 0022',CHEN:'PRPM 0022',
  COEN:'PRPM 0022',COSC:'PRPM 0022',SOEN:'PRPM 0022',AINT:'PRPM 0022',
  ARCH:'PRPM 0022',
  CSEC:'PRPM 0012',ITAP:'PRPM 0012',IDES:'PRPM 0012',GDES:'PRPM 0012',
  BUSI:'PRPM 0012',ACCT:'PRPM 0012',FINA:'PRPM 0012',MISY:'PRPM 0012',
  HRMT:'PRPM 0012',MKDM:'PRPM 0012',LAWB:'PRPM 0012'
};
const PREP_MATH_NAME={'PRPM 0022':'Pre-Calculus','PRPM 0012':'Intermediate Algebra'};

/* اجتياز المستوى المتقدم = شرط مواد اللغة والمقدمات في السنة الأولى */
const PREP_EXIT='PREE 0061';

/* مواد الخطة اللي تشترط اجتياز التحضيري — تُفحص فقط لو الطالب مفعّل الخانة */
const PREP_GATE_LANG=['COMM 1311','UNIV 1211','ALIS 1211','PHED 1111'];
const PREP_GATE_MATH=['MATH 1422','PHYS 1421','CHEM 1421','GEEN 1211',
                      'MATH 1311','MATH 1313','ACCT 2311'];

/* تقديرات الرسوب — المادة تُعاد وما تفتح اللي بعدها.
   جامعة الأمير محمد بن فهد: الحد الأدنى للنجاح في متطلب سابق هو C. */
const FAIL_GRADES=['D','F','WF'];
/* التحضيري: الاجتياز من C فأعلى — D+ و D رسوب فيه */
const FAIL_GRADES_C=['D+','D','F','WF'];
/* الانسحاب: الطالب ما اجتاز المادة، فهي باقية عليه كمتطلب
   ولا تفتح المواد اللاحقة، ولا تُحسب ضمن ساعاته المكتسبة. */
const WITHDRAW_GRADES=['W','WP'];

const GRADE_POINTS={'A+':4.00,'A':3.75,'B+':3.50,'B':3.00,
'C+':2.50,'C':2.00,'D+':1.50,'D':1.00,'F':0.00,'WF':0.00};
/* تقديرات لا تدخل في حساب المعدل */
const GRADE_SKIP=['I','IP','AU','EX','TR','W','WP','N','P','AW'];

/* التطبيق العملي للسينيور فقط. نشترط الساعات لأن بيانات المتطلبات
   السابقة ناقصة في بعض التخصصات، فبدونها يظهر لطالب جديد ما بدأ. */
const INTERN_MIN_CREDITS=90;

/* ═══ اختيار الخطة ═══ */
function hasAltPlan(code){ return !!(PLAN_ALT[code]&&PLANS[PLAN_ALT[code]]) }
function planKey(code,planVer){
  return (planVer==='old'&&hasAltPlan(code))?PLAN_ALT[code]:code;
}
function planOf(code,planVer){ return PLANS[planKey(code,planVer)]||PLANS[code] }

/* ═══ النسخة الافتراضية واختيار الطالب ═══
   القيمة المحفوظة (profiles.plan_ver · pmu_plan_ver) نوعان:
   • 'new' / 'old' بلا ختم — القديمة. الصفحة كانت تكتب 'new' لكل طالب ما اختار
     (pushProfile مع التخصص)، فـ'new' هنا ما تعني «اختار الجديدة». تُحترم كما كانت
     لتخصص افتراضه الجديدة (الميكانيكال)، وتُتجاهل لتخصص افتراضه القديمة.
   • 'CHEN:new' / 'CHEN:old' مختومة بالتخصص — اختيار فعلي من البطاقة لتخصص افتراضه
     القديمة. تُحترم لتخصصها وحده.
   وأي شي غيرها ← الافتراضي. */
function planVerDefault(major){
  return (PLAN_OLD_DEFAULT.includes(major)&&hasAltPlan(major))?'old':'new';
}
function planVerParse(s){
  const m=/^(?:([A-Z]{4}):)?(new|old)$/.exec(typeof s==='string'?s:'');
  return m?{major:m[1]||null,ver:m[2]}:null;
}
function planVerOf(major,stored){
  const d=planVerDefault(major), p=planVerParse(stored);
  if(!p)return d;
  if(p.major)return p.major===major?p.ver:d;
  return d==='new'?p.ver:d;
}
/* اختيار الطالب ← القيمة اللي تنحفظ: مختومة لتخصص افتراضه القديمة، وإلا كما كانت */
function planVerStore(major,ver){
  const v=ver==='old'?'old':'new';
  return PLAN_OLD_DEFAULT.includes(major)?major+':'+v:v;
}

/* ═══ من وين بدأ التحضيري — تذكرة #81 (٦ نوفمبر ٢٠٢٦) ═══
   صفحة البرنامج في موقع الجامعة («Sequence of Courses»): الجدول تحت هو المسار «المثالي» لمن يبدأ من
   التأسيسي (أربعة ترمات)، ومن يبدأ من المبتدئ ثلاثة ومن المتوسط اثنين — المستويات اللي تحت مستواه
   ما تخصّه. و**من يبدأ من المتقدم**: «need only take study skills II, but they will have to complete the
   second semester of the mathematics requirement in their first semester in Core» — ترمه في التحضيري
   فيه Introductory Algebra (أول ترمين الرياضيات) وبلا Study Skills I، ورياضيات تخصصه الثانية
   (Pre-Calculus أو Intermediate Algebra) في **أول ترم بتخصصه**. قالتها تذكرة #81 (كيميكال)، وكان الموقع
   يعرض المسار المثالي للكل، فيقفل على اللي بدأ من المتقدم مستواه لين يعلّم مستويات ما دخلها. الافتراضي PP1 = ما كان. */
const PREP_LEVELS=['PP1','PP2','PP3','PP4'];
const PREP_MATH_1='PRPM 0011';                    /* Introductory Algebra — أول ترمين الرياضيات */
function prepFromOf(v){ return PREP_LEVELS.includes(v)?v:'PP1' }
/* رياضيات التحضيري الثانية لمن بدأ من المتقدم — في أول ترم بتخصصه، بعد Introductory Algebra */
function prepCoreMath(major){
  const mc=PREP_MATH[major]||'PRPM 0012';
  return {c:mc,n:(PREP_MATH_NAME[mc]||'')+' — رياضيات التحضيري',h:0,p:[PREP_MATH_1],prep:true};
}

/* مستويات التحضيري — مادة الرياضيات تتغيّر حسب التخصص، والمستويات من اللي بدأ منه (from) */
function prepSems(major,from){
  const f=prepFromOf(from);
  if(f==='PP4')return [
  {id:'PP4',label:'التحضيري — المستوى المتقدم',hrs:0,prep:true,courses:[
    {c:'PRPC 0061',n:'Advanced Communication Skills',h:0,p:[],adm:true,prep:true},
    {c:'PRPW 0061',n:'Advanced Writing Skills',h:0,p:[],adm:true,prep:true},
    {c:'PRPA 0061',n:'Advanced Enhanced Learning',h:0,p:[],adm:true,prep:true},
    {c:'PRPL 0012',n:'Theories & Applications of Learning II',h:0,p:[],prep:true},
    {c:PREP_MATH_1,n:'Introductory Algebra',h:0,p:[],prep:true},
    {c:PREP_EXIT,n:'Core Entry Exam — اختبار الخروج',h:0,p:[],adm:true,prep:true}]}];
  return prepSemsAll(major).slice(PREP_LEVELS.indexOf(f));
}
function prepSemsAll(major){
  const mc=PREP_MATH[major]||'PRPM 0012';
  const mn=PREP_MATH_NAME[mc]||'';
  return [
  {id:'PP1',label:'التحضيري — المستوى التأسيسي',hrs:0,prep:true,courses:[
    {c:'PRPC 0002',n:'Pre-Beginner Communication Skills',h:0,p:[],adm:true,prep:true},
    {c:'PRPW 0002',n:'Pre-Beginner Writing Skills',h:0,p:[],adm:true,prep:true},
    {c:'PRPE 0002',n:'Pre-Beginner Enhanced Learning',h:0,p:[],adm:true,prep:true}]},

  {id:'PP2',label:'التحضيري — المستوى المبتدئ',hrs:0,prep:true,courses:[
    {c:'PRPC 0021',n:'Beginner Communication Skills',h:0,p:[],adm:true,prep:true},
    {c:'PRPW 0021',n:'Beginner Writing Skills',h:0,p:[],adm:true,prep:true},
    {c:'PRPE 0021',n:'Beginner Enhanced Learning',h:0,p:[],adm:true,prep:true}]},

  {id:'PP3',label:'التحضيري — المستوى المتوسط',hrs:0,prep:true,courses:[
    {c:'PRPC 0041',n:'Intermediate Communication Skills',h:0,p:[],adm:true,prep:true},
    {c:'PRPW 0041',n:'Intermediate Writing Skills',h:0,p:[],adm:true,prep:true},
    {c:'PRPI 0041',n:'Intermediate Enhanced Learning',h:0,p:[],adm:true,prep:true},
    {c:'PRPL 0011',n:'Theories & Applications of Learning I',h:0,p:[],prep:true},
    {c:'PRPM 0011',n:'Introductory Algebra',h:0,p:[],prep:true}]},

  {id:'PP4',label:'التحضيري — المستوى المتقدم',hrs:0,prep:true,courses:[
    {c:'PRPC 0061',n:'Advanced Communication Skills',h:0,p:[],adm:true,prep:true},
    {c:'PRPW 0061',n:'Advanced Writing Skills',h:0,p:[],adm:true,prep:true},
    {c:'PRPA 0061',n:'Advanced Enhanced Learning',h:0,p:[],adm:true,prep:true},
    {c:'PRPL 0012',n:'Theories & Applications of Learning II',h:0,p:[],prep:true},
    {c:mc,n:mn+' — مادة تخصصك',h:0,p:[],prep:true},
    {c:PREP_EXIT,n:'Core Entry Exam — اختبار الخروج',h:0,p:[],adm:true,prep:true}]}
  ];
}

/* فصول الخطة كما تبنيها الصفحة: التحضيري أولاً لمن فعّله — من المستوى اللي بدأ منه.
   ومن بدأ من المتقدم: رياضيات التحضيري الثانية أول مادة في أول ترم بتخصصه (نسخة من الترم —
   بيانات الخطة مشتركة وما تنلمس) */
function semesters(major,planVer,prep,from){
  const p=planOf(major,planVer);
  if(!p)return [];
  if(!prep)return p.sems;
  const f=prepFromOf(from);
  let sems=p.sems;
  if(f==='PP4'&&sems.length)
    sems=[Object.assign({},sems[0],{courses:[prepCoreMath(major)].concat(sems[0].courses)})].concat(sems.slice(1));
  return prepSems(major,f).concat(sems);
}

/* ═══ السياق ═══
   يُبنى مرة ويُمرَّر. يحسب الفصول والاختياريات مسبقاً فما نكررها. */
function ctxOf(o){
  o=o||{};
  const major=o.major, planVer=o.planVer==='old'?'old':'new';
  const prep=!!o.prep, prepFrom=prepFromOf(o.prepFrom);
  const p=planOf(major,planVer)||{};
  return {
    major, planVer, prep, prepFrom,
    completed: Array.isArray(o.completed)?o.completed:[],
    grades: (o.grades&&typeof o.grades==='object')?o.grades:{},
    /* sems و tech يقبلان تمريراً صريحاً: الصفحة تبنيهما في applyMajor
       وتمرّر ما عندها بالضبط، فما نعيد حسابهما ونخاطر باختلاف. */
    sems: Array.isArray(o.sems)?o.sems:semesters(major,planVer,prep,prepFrom),
    tech: (o.tech&&typeof o.tech==='object')?o.tech:(p.tech||{}),
    total: o.total!==undefined?o.total:p.total,
    /* ترم التخطيط: الصفحة تمرّر ترم التسجيل الجاي (planTermCode)، والمساعد
       nextRegTerm — الترم الحالي بعد ما ينقفل تسجيله ما يُخطَّط له. */
    term: o.term || '202710',
    /* المقترح يتخطّى ما لا يُطرح هالترم (suggestNext) — المحاكاة ومقترح «خطتي» */
    offeredOnly: !!o.offeredOnly,
    /* الأصل يقرأ PLANS[MAJOR] لا planOf — أي النسخة الجديدة دائماً.
       نطابقه حرفياً: تغييره يغيّر حد الرسوب على خطة قديمة. */
    minPassC: !!(PLANS[major]&&PLANS[major].minPassC),
  };
}

/* ═══ مساعدات الخطة ═══ */
function allPlanCourses(ctx){return ctx.sems.flatMap(s=>s.courses.map(c=>({...c,sem:s.id})))}
function findPlanCourse(ctx,code){return allPlanCourses(ctx).find(c=>c.c===code)}

function failGrades(ctx){ return ctx.minPassC?FAIL_GRADES_C:FAIL_GRADES }
function isFailed(ctx,code){ return failGrades(ctx).includes(ctx.grades[code]) }
function isWithdrawn(ctx,code){ return WITHDRAW_GRADES.includes(ctx.grades[code]) }

/* "خلّصها" للعرض والتقدّم — يشمل حتى اللي رسب فيها بـ D */
function isDone(ctx,code){ return ctx.completed.includes(code) }

/* "نجح فيها" لفتح المواد اللاحقة — يستثني الرسوب والانسحاب */
function isPassed(ctx,code){
  return ctx.completed.includes(code) && !isFailed(ctx,code) && !isWithdrawn(ctx,code);
}

/* الساعات المنجزة من الخطة: تستثني الراسب والمنسحب مثل نظام الجامعة،
   لأنها تُستخدم في شريط التقدّم وفي متطلبات المستوى (مثل: يلزم 60 ساعة) */
function doneCredits(ctx){
  let t=0;
  allPlanCourses(ctx).forEach(c=>{
    if(isDone(ctx,c.c) && !isFailed(ctx,c.c) && !isWithdrawn(ctx,c.c)) t+=c.h;
  });
  return t;
}
function level(cr){return cr>=90?'Senior':cr>=60?'Junior':cr>=30?'Sophomore':'Freshman'}

/* متطلبات التحضيري تُفحص فقط لمن فعّل الخانة —
   الطالب المقبول مباشرة ما مرّ بالتحضيري فما نقفل عليه شي. */
function prepGate(ctx,code){
  if(!ctx.prep)return [];
  if(PREP_GATE_LANG.includes(code))return [PREP_EXIT];
  if(PREP_GATE_MATH.includes(code))return [PREP_MATH[ctx.major]||'PRPM 0012'];
  return [];
}

/* التحضيري متسلسل: ما يفتح لك مستوى إلا بعد ما تخلّص اللي قبله.
   ترجع **معرّف** الترم واسمه الخام — الترجمة على الصفحة لا هنا. */
function prepLevelLock(ctx,code){
  if(!ctx.prep)return null;
  const i=ctx.sems.findIndex(sem=>sem.prep&&sem.courses.some(c=>c.c===code));
  if(i<=0)return null;
  for(let k=0;k<i;k++){
    const sem=ctx.sems[k];
    if(!sem.prep)continue;
    if(!sem.courses.every(c=>isPassed(ctx,c.c)))
      return {id:sem.id,label:sem.label};
  }
  return null;
}

/* فحص المتطلبات السابقة.
   `missing` أكواد مواد فقط. قفل مستوى التحضيري يرجع في `lock` منفصلاً
   لأنه نص يُعرض للطالب — الصفحة تترجمه وتضيفه لآخر القائمة. */
function prereqCheck(ctx,code){
  const pc=findPlanCourse(ctx,code);
  let reqs=null;
  if(pc) reqs={p:pc.p||[],min:pc.min||0};
  else if(ctx.tech[code]) reqs={p:ctx.tech[code],min:0};
  if(!reqs) return {known:false,ok:true,missing:[],lock:null};
  const missing=reqs.p.concat(prepGate(ctx,code)).filter(r=>!isPassed(ctx,r));
  const lock=prepLevelLock(ctx,code);
  const cr=doneCredits(ctx);
  const needCr=reqs.min&&cr<reqs.min?reqs.min:0;
  return {known:true,ok:missing.length===0&&!lock&&!needCr,
          missing,lock,needCr,haveCr:cr};
}

/* عدد ساعات أي مادة: من الخطة، وإلا من الرقم الثاني في كود المادة (نظام PMU) */
function creditsOf(ctx,code){
  const pc=findPlanCourse(ctx,code);
  if(pc)return pc.h;
  const m=(code||'').match(/(\d{4})/);
  if(m){const d=parseInt(m[1][1]);if(d>=1&&d<=6)return d}
  return 3;
}

/* كم مادة تنفتح لو خلصت هذي المادة */
function unlocksCount(ctx,code){
  /* المادة المكتملة ما تنعد — لو خلصتها فالمتطلب ما عاد يفتح شي */
  return allPlanCourses(ctx).filter(c=>!isDone(ctx,c.c)&&(c.p||[]).includes(code)).length;
}

/* أي المواد تنفتح فعلاً — للمساعد، يشرح لا يعدّ فقط */
function unlockedBy(ctx,code){
  return allPlanCourses(ctx).filter(c=>!isDone(ctx,c.c)&&(c.p||[]).includes(code));
}

/* التطبيق العملي (Internship / Co-op) ينزل لحاله — ممنوع معه مواد.
   **بالكلمة كاملة لا ببادئتها**: كانت «INTERN» و«PRACTIC» و«TRAINING»
   بادئات، فمسكت «International Business» و«Internal Legal Practice»
   و«Machine Shop Practice and Safety» (MEEN 3101) و«Training and
   Development» — ١٠ مواد عادية في ٧ تخصصات صارت «تدريباً» ما يُقترح إلا
   لحاله وبعد ٩٠ ساعة، فتنزل آخر الخطة وتأخّر التخرج. التدريب الحقيقي في
   كل الخطط اسمه «Internship» في ترم SU. */
function isInternship(c){
  const code=((c&&c.c)||'').toUpperCase(), name=((c&&c.n)||'').toUpperCase();
  return /\b(INTERNSHIP|CO-?OP|COOPERATIVE (EDUCATION|TRAINING)|(FIELD|PRACTICAL|SUMMER) TRAINING)\b/.test(name) ||
         /^(INTR|COOP|TRAI)/.test(code) ||
         /\b(4399|4499|4999)\b/.test(code);
}

/* أول مستوى تحضيري ما خلّصه الطالب — التحضيري متسلسل، مستوى بعد مستوى */
function currentPrepSem(ctx){
  if(!ctx.prep)return null;
  return ctx.sems.find(sem=>sem.prep && !sem.courses.every(c=>isPassed(ctx,c.c))) || null;
}

/* المواد اللي لازم تنعاد: أخذها وما نجح — رسوب أو انسحاب.
   جديدة (ما كانت دالة مستقلة في الصفحة)، مبنية على isDone/isPassed
   نفسها اللي يستعملها المقترح، فما تغيّر أي نتيجة قائمة. */
function retakeList(ctx){
  return allPlanCourses(ctx)
    .filter(c=>isDone(ctx,c.c)&&!isPassed(ctx,c.c))
    .map(c=>({...c,why:isFailed(ctx,c.c)?'failed':'withdrawn',grade:ctx.grades[c.c]||null}));
}

/* ═══ المعدل ═══ */
/* ═══ توقّع التخرج ═══
   نحاكي الترمات القادمة بتكرار suggestNext نفسها — لا خوارزمية ثانية
   تنحرف عنها مع الوقت. كل ترم: نأخذ مقترحه، نعدّه منجزاً، ونكمّل.

   القرارات:
   ١) **المسجّل الآن يُحسب منجزاً** للترم الأول: درجته ما طلعت لكنه
      بيخلّصه، وبدونه نقترح عليه مواد هو قاعد ياخذها (نفس علّة
      next_term_suggestion).
   ٢) **الصيف يُتخطّى للمواد** افتراضياً: الجامعة ما تطرح مواد التخصص
      فيه عملياً، فعدّه ترماً يعطي تاريخاً متفائلاً كذباً.
   ٣) **إلا التدريب — مكانه الصيف**: الخطة نفسها تحطّه في ترم SU بين
      الجونيور والسينيور، فأول صيف يكون فيه مؤهلاً ينحط فيه لحاله. كان
      الصيف يُتخطّى والتدريب معه، فينزل آخر الخطة في ترم عادي لحاله
      ويتأخر التخرج ترماً كاملاً — لقاها محمد في محادثة طالب: «تتخرج
      ربيع 2028» والصحيح خريف 2027.
   ٤) **جدول الطرح يُحترم** (offeredOnly): مادة ما تُطرح في ترم ما تنحط
      فيه — مثل مقترح «خطتي».
   ٥) **خانات الاختياري تنحط في الترمات**: الأخير أولاً (مكانها في الخطة
      ترمات السينيور، والاختيار التقني له متطلبات)، وإن ما كفى المكان
      ترم جديد. كانت تُذكر لحالها فيطلع آخر ترم «6 ساعات» وهو فعلياً
      15، وتاريخ تخرّج ما يحسب حسابها.
   ٦) **ما بقى من المواد إلا التدريب**: ياخذ هالترم لو الاختياريات
      الباقية تدخل ترمات قبله، وإلا هالترم لها والتدريب بعده.
   ٧) **سقف الساعات** (maxHours) لمن يبي ترمات أخف: نقصّ مقترح كل ترم
      بترتيب أولويته نفسه. بلاه ٢٠ — سقف suggestNext. والصيفي لمن طلبه
      (summer) سقفه summerMaxHours، وافتراضه ٩ — **افتراض يُقال للطالب**
      لا قاعدة جامعة نعرفها: ٢٠ ساعة في صيف تعطي تاريخاً متفائلاً كذباً.
   ٨) **تقدير لا وعد**: الطرح الفعلي والمقاعد وقرار المرشد تغيّرها. */
const GRAD_MAXT=30;                       /* حماية من حلقة لا تنتهي */
const GRAD_SUMMER_HOURS=9;                /* افتراض الصيفي — يُقال للطالب */

/* مقترح ترم بسقف أقل: بترتيب الأولوية نفسه، ومادة وحدة على الأقل */
function capPicks(list,cap){
  const out=[];let h=0;
  list.forEach(c=>{const n=Number(c.h)||0;if(h+n<=cap){out.push(c);h+=n}});
  if(!out.length&&list.length)out.push(list[0]);
  return out;
}

function gradPlan(ctx,opts){
  const o=opts||{};
  const cap=Math.min(20,Math.max(6,Math.round(Number(o.maxHours))||20));
  const sCap=Math.min(cap,Math.max(3,Math.round(Number(o.summerMaxHours))||GRAD_SUMMER_HOURS));
  const isSummer=t=>String(t).slice(4)==='30';
  const capOf=t=>isSummer(t)?sCap:cap;
  const taking=Array.isArray(o.taking)?o.taking.filter(Boolean):[];
  const all=allPlanCourses(ctx);
  const inPlan=new Set(all.map(c=>c.c));
  const H=c=>Number(c.h)||0;
  let completed=ctx.completed.slice();
  /* الدرجات تتغيّر مع المحاكاة: المادة المعادة تصير ناجحة. بلا هذا
     تبقى «تحتاج إعادة» للأبد، فيقترحها كل ترم وما يتقدّم الحساب —
     وكل طالب راسب في مادة ينهار توقّعه. */
  let grades=Object.assign({},ctx.grades);
  /* والمسجّل الآن كذلك: من يعيد مادة هذا الترم بيخلّصها، فلا نقترحها
     عليه مرة ثانية. وساعاته «ساعات هالترم» — بلاها ما يطلع المجموع. */
  let hoursTaking=0;
  taking.forEach(c=>{
    const pc=all.find(x=>x.c===c);
    if(pc&&!isPassed(ctx,c))hoursTaking+=H(pc);
    if(!completed.includes(c))completed.push(c);
    delete grades[c];
  });
  /* مادة اختيار يدرسها الحين تملأ خانة: اختيار تقني (من tech — مو في
     الخطة)، أو مادة قال الطالب إنها اختياري تخصصه (electivesNow) */
  const electivesTaking=[];
  const elNow=new Set((Array.isArray(o.electivesNow)?o.electivesNow:[]).filter(Boolean));
  taking.filter(c=>!inPlan.has(c)&&((ctx.tech&&ctx.tech[c])||elNow.has(c))).forEach(c=>{
    const slot=all.find(x=>x.el&&!completed.includes(x.c));
    if(!slot)return;
    completed.push(slot.c); hoursTaking+=H(slot);
    electivesTaking.push({code:c,slot:slot.c});
  });
  let pendingEl=all.filter(c=>c.el&&!completed.includes(c.c));
  const electivesLeft=pendingEl.map(c=>({code:c.c,name:c.n,credits:c.h}));
  const terms=[]; let stuck=false;
  /* مواد انتهى طرحها وهي باقية عليه (suggestNext ترجّعها gone): ما تنحط بعد آخر ترم لها — تُذكر
     (phasedOut) ولا توقف الحساب كأنها متطلب مقفول */
  const goneSeen=new Set();
  const elItem=c=>({code:c.c,name:c.n,credits:c.h,retake:false,elective:true});
  /* خانات الاختياري في ترمات قائمة، الأخير أولاً، بلا تجاوز السقف.
     whole: كلها أو ولا وحدة — للسؤال «تدخل كلها قبل التدريب؟» */
  const placeEls=whole=>{
    /* ترم التدريب لحاله، وترم التحضيري ما تنزل معه مواد تخصص */
    const room=terms.map(t=>(t.kind==='internship'||t.prepLevel)?0:capOf(t.term)-t.hours);
    const put=[];
    for(const e of pendingEl){
      let k=-1;
      for(let j=terms.length-1;j>=0;j--) if(room[j]>=H(e)){k=j;break}
      if(k<0){ if(whole)return false; continue }
      room[k]-=H(e); put.push([k,e]);
    }
    put.forEach(([k,e])=>{ terms[k].courses.push(elItem(e)); terms[k].hours+=H(e) });
    const done=put.map(([,e])=>e.c);
    pendingEl=pendingEl.filter(e=>!done.includes(e.c));
    return true;
  };
  /* ترم للاختياريات وحدها، بسقفه */
  const elTerm=term=>{
    const t={term,kind:'electives',hours:0,courses:[]};
    pendingEl.forEach(e=>{ if(t.hours+H(e)<=capOf(term)){ t.courses.push(elItem(e)); t.hours+=H(e) } });
    if(!t.courses.length&&pendingEl.length){ t.courses.push(elItem(pendingEl[0])); t.hours+=H(pendingEl[0]) }
    const done=t.courses.map(c=>c.code);
    pendingEl=pendingEl.filter(e=>!done.includes(e.c));
    done.forEach(c=>{ if(!completed.includes(c))completed.push(c) });
    return t;
  };
  let term=o.from||ctx.term;
  for(let i=0;i<GRAD_MAXT*3&&terms.length<GRAD_MAXT;i++){
    const summer=isSummer(term);
    const now=ctxOf(Object.assign({},ctx,{completed,grades,term,offeredOnly:true}));
    const s=suggestNext(now);
    (s.gone||[]).forEach(c=>goneSeen.add(c));
    let picked=[], kind='courses';
    if(summer&&s.intern){ picked=[s.intern]; kind='internship' }
    else if(summer&&!o.summer){ term=nextTermCode(term); continue }
    else if(s.internOnly){
      if(pendingEl.length&&!placeEls(true)){
        terms.push(elTerm(term)); term=nextTermCode(term); continue;
      }
      picked=[s.intern||s.crit[0]]; kind='internship';
    } else {
      picked=s.crit.concat(s.opt);
      if(capOf(term)<20)picked=capPicks(picked,capOf(term));
      /* مستوى تحضيري: مواده اللي تنزّلها الإدارة تُدرس في نفس الترم —
         بلاها يقف الحساب عند أول مستوى (suggestNext ما ترجّعها) */
      if(s.prepSem){
        const sem=now.sems.find(x=>x.id===s.prepSem.id);
        (sem?sem.courses:[]).forEach(c=>{
          if(c.adm&&!isPassed(now,c.c))picked.push(Object.assign({},c,{admin:true}));
        });
      }
    }
    if(!picked.length){
      /* اللي باقي ما يُطرح هالترم: ترم بلا مواد خطة، ونكمل للي بعده */
      if(s.notOffered&&s.notOffered.length){
        terms.push({term,kind:'courses',hours:0,courses:[],notOffered:s.notOffered.slice()});
        term=nextTermCode(term); continue;
      }
      break;
    }
    const crit=new Set(s.crit.map(c=>c.c));
    const t={term,kind,hours:picked.reduce((n,c)=>n+H(c),0),
      courses:picked.map(c=>{
        const x={code:c.c,name:c.n,credits:c.h,retake:!!c.retake,
          critical:crit.has(c.c),unlocks:c.unlocks||0,lastChance:!!c.lastChance};
        if(kind==='internship')x.internship=true;
        if(c.admin)x.admin=true;
        return x;
      })};
    if(s.notOffered&&s.notOffered.length)t.notOffered=s.notOffered.slice();
    if(s.prepSem)t.prepLevel=s.prepSem.id;
    terms.push(t);
    let moved=false;
    picked.forEach(c=>{
      if(!completed.includes(c.c)){ completed.push(c.c); moved=true }
      if(grades[c.c]!==undefined){ delete grades[c.c]; moved=true }
    });
    /* ما تقدّمنا: متطلب مقفل أو مقترح يتكرر — نوقف ونقولها */
    if(!moved){ terms.pop(); stuck=true; break }
    term=nextTermCode(term);
  }
  /* الاختياريات اللي بقت: في ترمات قائمة فيها مكان، والباقي ترمات جديدة */
  if(pendingEl.length)placeEls(false);
  while(pendingEl.length&&terms.length<GRAD_MAXT){
    let nt=terms.length?nextTermCode(terms[terms.length-1].term):(o.from||ctx.term);
    while(!o.summer&&isSummer(nt))nt=nextTermCode(nt);
    terms.push(elTerm(nt));
  }
  /* ترم ما طُرح فيه شي من الباقي وما دخله اختياري — يُذكر لحاله لا كترم */
  const gaps=terms.filter(t=>!t.courses.length)
    .map(t=>({term:t.term,notOffered:t.notOffered||[]}));
  const list=terms.filter(t=>t.courses.length);
  const left=all.filter(c=>!c.el&&!completed.includes(c.c));
  const remaining=left.map(c=>c.c);
  const phasedOut=remaining.filter(c=>goneSeen.has(c)).map(c=>({code:c,last:lastOffer(c)}));
  /* ما انحطّت وما وصلنا السقف = متطلب ما ينفتح من الخطة — إلا اللي انتهى طرحها */
  const truncated=remaining.length>0&&terms.length>=GRAD_MAXT;
  if(remaining.some(c=>!goneSeen.has(c))&&!truncated)stuck=true;
  const hoursPlanned=list.reduce((n,t)=>n+t.hours,0);
  const hoursUnplaced=left.concat(pendingEl).reduce((n,c)=>n+H(c),0);
  return {
    terms:list, count:list.length,
    lastTerm:list.length?list[list.length-1].term:null,
    taking, stuck, truncated,
    done:!remaining.length&&!pendingEl.length&&!stuck,
    remaining, phasedOut, electivesLeft, electivesTaking, gaps,
    internTerm:(list.find(t=>t.kind==='internship')||{}).term||null,
    maxHours:cap, summerMaxHours:o.summer?sCap:null,
    /* هالترم (مواد جدوله) + الترمات الجاية = كل اللي باقي عليه */
    hoursTaking, hoursPlanned,
    hoursLeft:hoursTaking+hoursPlanned+hoursUnplaced,
    note:'تقدير من خطتك — الطرح الفعلي والمقاعد وقرار مرشدك تغيّره',
  };
}

function calcGPA(ctx){
  let pts=0,hrs=0,n=0;
  Object.keys(ctx.grades).forEach(code=>{
    const g=ctx.grades[code];
    if(!g||GRADE_SKIP.includes(g)||!(g in GRADE_POINTS))return;
    if(!isDone(ctx,code))return;
    /* درجات مواد مو في خطتك الحالية ما تُحسب — أكواد المواد تختلف
       بين التخصصات، فلو غيّرت تخصصك تبقى درجة قديمة تؤثر على معدلك
       وأنت ما تشوفها ولا تقدر تعدّلها. */
    if(!findPlanCourse(ctx,code) && !ctx.tech[code])return;
    const h=creditsOf(ctx,code);
    pts+=GRADE_POINTS[g]*h;hrs+=h;n++;
  });
  return {gpa:hrs?pts/hrs:null,hrs,n,pts};
}

/* المعدل المتوقّع — الطالب يحط تقديراً افتراضياً لمادة ما خلصها */
function calcProjected(ctx,whatIf){
  const w=(whatIf&&typeof whatIf==='object')?whatIf:{};
  const base=calcGPA(ctx);
  let pts=base.pts||0, hrs=base.hrs||0, n=0;
  Object.keys(w).forEach(code=>{
    const g=w[code];
    if(!g||!(g in GRADE_POINTS))return;
    if(isDone(ctx,code))return;              /* خلصها فعلاً — نتجاهل الافتراض */
    const h=creditsOf(ctx,code);
    pts+=GRADE_POINTS[g]*h; hrs+=h; n++;
  });
  return {gpa:hrs?pts/hrs:null,hrs,n};
}


/* ═══════════ جدول الطرح المعلن — الميكانيكال ═══════════
   الجامعة نشرت «semester-aligned offering plan» يحدد المواد التي
   **لن تُطرح** في كل ترم حتى 2028/2029. المهم فيه ليس المنع بل
   العكس: مادة لا تُطرح في الربيع تعني أن الخريف فرصتها الوحيدة،
   وتفويتها يؤخّر الطالب سنة كاملة لا ترماً.

   ملاحظة على الوثيقة: كُتب «MEEN 2313 Materials Engineering»
   و«MEEN 2313 Solid Mechanics» بنفس الرقم — خطأ مطبعي واضح،
   والصحيح 2311 للمواد و2313 للصلبة. صُحّح هنا.

   **تحديث القسم (إيميل كلية الهندسة، ٣٠ نوفمبر ٢٠٢٦ — رفعه محمد: «the table has been updated»):**
   + Thermodynamics II (MEEN 3322) ما تُطرح ربيع 2026/2027 · + Principles of HVAC (MEEN 4311)
   والاختياري التقني ٢ (ELEC 2 — «MEEN Elective 2») ما يُطرحان خريف 2028/2029. والإيميل ما يذكر
   Thermo II في ربيع 2027/2028 (باقي مواد ترمها في الخطة فيه) — نقلناه كما هو وبلّغنا محمد، ما نضيفها
   من عندنا. وكتب «MEEN 2313» للمادتين ثانية — التصحيح فوق باقٍ. test-meen-offer.

   الترميز: آخر رقمين من كود الترم — 10 خريف · 20 ربيع · 30 صيف. */
/* تخصصات لها جدول طرح: الميكانيكال (الوثيقة تحت) والكيميكال (OFFER_ONLY) */
const OFFER_MAJORS=['MEEN','MEEN_OLD','CHEN','CHEN_OLD'];

/* ترم → المواد التي لا تُطرح فيه */
const NOT_OFFERED={
  '202620':['MEEN 2312'],
  '202710':['MEEN 2311','MEEN 2313'],
  '202720':['MEEN 2312','MEEN 3394','MEEN 3311','MEEN 3322','MEEN 3391','MEEN 3101'],
  '202810':['MEEN 2311','MEEN 2313','MEEN 3432','MEEN 3333','MEEN 3395','MEEN 3111'],
  '202820':['MEEN 2312','MEEN 3394','MEEN 3311','MEEN 3391','MEEN 3101',
            'MEEN 4393','MEEN 4392','MEEN 4322','ELEC 1'],
  '202910':['MEEN 2311','MEEN 2313','MEEN 3432','MEEN 3333','MEEN 3395','MEEN 3111',
            'ELEC 2','MEEN 4311']
};

/* ═══ جدول الطرح — الكيميكال: مادة CHEN تُطرح في ترمها من الخطة وحده ═══
   طالب كيميكال لمحمد (٢١ أكتوبر ٢٠٢٦): «المواد اللي تحت مسمى CHEN تنزل بالترم حقها —
   أورقانك كمستري بالخطة موجودة بالترم الأول، ما تقدر تنزلها إلا بالترم الأول».
   فمادة CHEN مرة في السنة: الترم الأول من سنتها في الخطة = الخريف، والثاني = الربيع،
   وولا شي منها في الصيف. والخطتان (القديمة والجديدة) تتفقان على ترم كل مادة مشتركة.
   **ما يدخل هنا:** التدريب CHEN 3301 (مكانه الصيف وله قاعدته في gradPlan) · الاختياريات
   التقنية (ما لها ترم في الخطة — ما نخترع) · ومواد غير CHEN (ما قالها الطالب؛ ومواد MEEN
   في الخطة القديمة يغطّيها جدول الميكانيكال فوق — نفس المادة).
   مادة ← الترم الوحيد اللي تُطرح فيه: '10' خريف · '20' ربيع. وبلا سنة: القاعدة كل سنة. */
const OFFER_ONLY={
  'CHEN 2311':'10','CHEN 2391':'10','CHEN 3313':'10','CHEN 3315':'10',
  'CHEN 4320':'10','CHEN 4396':'10','CHEN 4492':'10','CHEN 4493':'10',
  'CHEN 2312':'20','CHEN 3111':'20','CHEN 3322':'20','CHEN 3333':'20',
  'CHEN 3343':'20','CHEN 3494':'20','CHEN 4397':'20','CHEN 4422':'20'
};
const offerOnly=c=>Object.prototype.hasOwnProperty.call(OFFER_ONLY,c);

/* ═══ مواد تنتهي من الخطة القديمة — إعلان التسجيل (٩ نوفمبر ٢٠٢٦) ═══
   «Phase-Out of ALIS Courses Under the Old Degree Plan» (Registrar Office — صوّره محمد): مواد ALIS
   «will no longer be offered after the specified semesters». مادة ← **آخر ترم تُطرح فيه**، وبعده ما
   تُطرح أبداً. **لكل التخصصات** لا OFFER_MAJORS وحدها: المادة في خطته = خطته قديمة (الخطتان الجديدتان
   للميكانيكال والكيميكال فيهما ISLM 1221 بدلها، وواحد وعشرون خطة عندنا فيها ALIS — منها نظم المعلومات بنسختيها:
   خطة خريف 2025/2026 لسا فيها ALIS). قبل آخر ترم ما نعرف
   عنها غير إنها تُطرح (مثل أي مادة برّا جدول الطرح)، وآخر ترم = «آخر فرصة» بلا رجعة، وبعده «انتهى
   طرحها — راجع مرشدك» (الإعلان نفسه يقولها) — **ما نخترع بديلاً ولا نشيلها من الخطة**. */
const LAST_OFFER={
  'ALIS 1211':'202720','ALIS 1212':'202720',      /* ربيع 2026/2027 */
  'ALIS 2211':'202810','ALIS 2212':'202810'       /* خريف 2027/2028 */
};
const lastOffer=c=>Object.prototype.hasOwnProperty.call(LAST_OFFER,c)?LAST_OFFER[c]:null;
/* انتهى طرحها في هالترم؟ (ترم بعد آخر ترم لها) */
function phasedOutIn(code,c){ const l=lastOffer(c); return !!l&&!!code&&Number(code)>Number(l) }

/* الترم الذي يليه مباشرة — للسؤال: هل تُطرح المرة القادمة؟ */
function nextTermCode(code){
  const y=String(code).slice(0,4), k=String(code).slice(4);
  if(k==='10')return y+'20';                    /* خريف ← ربيع نفس السنة */
  if(k==='20')return y+'30';                    /* ربيع ← صيف */
  return (parseInt(y,10)+1)+'10';               /* صيف ← خريف السنة الجاية */
}
/* معروف لهالترم؟ ترم في الوثيقة، أو مادة لها ترم وحيد (تُعرف في أي ترم) */
function offerKnown(code,c){
  return Object.prototype.hasOwnProperty.call(NOT_OFFERED,String(code))||(c!==undefined&&(offerOnly(c)||!!lastOffer(c)));
}
function notOfferedIn(code,c){
  if(phasedOutIn(code,c))return true;                             /* انتهى طرحها — ولا ترجع */
  if(offerOnly(c))return OFFER_ONLY[c]!==String(code).slice(4);   /* غير ترمها — والصيف منه */
  return (NOT_OFFERED[String(code)]||[]).includes(c);
}

/* متى تُطرح المادة مرة أخرى؟
   نتخطى الصيف في العدّ: الجامعة ما تطرح مواد التخصص فيه عملياً،
   وما ذُكر في الوثيقة أصلاً — فعدّه «ترماً متاحاً» يعطي الطالب
   انطباعاً كاذباً بأن الفرصة قريبة. */
function skipAhead(ctx,courseCode){
  if(!OFFER_MAJORS.includes(ctx.major))return 0;
  let code=nextTermCode(ctx.term), n=0;
  while(n<6){
    if(String(code).slice(4)==='30'){ code=nextTermCode(code); continue; }  /* نتجاوز الصيف */
    if(!offerKnown(code,courseCode) || !notOfferedIn(code,courseCode))break;
    n++; code=nextTermCode(code);
  }
  return n;
}

/* أول ترم قادم تُطرح فيه المادة */
function nextOffered(ctx,courseCode){
  let code=nextTermCode(ctx.term);
  for(let i=0;i<8;i++){
    if(String(code).slice(4)!=='30' &&
       (!offerKnown(code,courseCode) || !notOfferedIn(code,courseCode))) return code;
    code=nextTermCode(code);
  }
  return null;
}

/* تحذير جاهز للعرض، أو فراغ. يرجع أكواد ترمات لا نصاً — الصياغة
   والترجمة في الصفحة. */
function offerWarn(ctx,courseCode){
  const last=lastOffer(courseCode);
  if(!last&&!OFFER_MAJORS.includes(ctx.major))return null;
  /* المادة المنتهية ما يهمّ متى تُطرح — والخطة مليانة منتهيات،
     فالتحذير عليها ضجيج يغطّي التحذير الذي يهم فعلاً. */
  if(isPassed(ctx,courseCode))return null;
  const now=ctx.term;
  /* مادة تنتهي من الخطة القديمة: 'ends' قبل آخر ترم (معلومة) · 'last' بـend في آخر ترم (آخر فرصة
     بلا رجعة — next فاضي) · 'gone' بعده. last آخر ترم لها، والصياغة في الصفحة */
  if(last){
    if(!now)return null;
    if(Number(now)>Number(last))return {kind:'gone',last,next:null};
    if(String(now)===String(last))return {kind:'last',n:0,next:null,end:true,last};
    return {kind:'ends',last};
  }
  if(notOfferedIn(now,courseCode)){
    return {kind:'none',next:nextOffered(ctx,courseCode)};
  }
  const n=skipAhead(ctx,courseCode);
  return n?{kind:'last',n,next:nextOffered(ctx,courseCode)}:null;
}

/* مواد جدوله الحالي منجزة — للتخطيط لترم بعد الترم اللي يدرسها فيه (مقترح «خطتي»
   وباني الجداول). نفس قاعدة gradPlan: المسجّل الآن يُحسب منجزاً وتُحذف درجته (من
   يعيد مادة هالترم بيخلّصها). بلاها مقترح الربيع في أكتوبر يرجّع مواد الخريف
   اللي يدرسها الحين، وما يفتح اللي بعدها. */
function withTaking(ctx,taking){
  const t=(Array.isArray(taking)?taking:[]).filter(Boolean);
  if(!t.length)return ctx;
  const completed=ctx.completed.slice(), grades=Object.assign({},ctx.grades);
  t.forEach(c=>{ if(!completed.includes(c))completed.push(c); delete grades[c] });
  return Object.assign({},ctx,{completed,grades});
}

/* ═══ المقترح للترم الجاي ═══
   يرجع بيانات لا نصاً: prepSem معرّف الترم واسمه الخام، والصفحة
   تترجمه. أي تغيير في الترتيب هنا يغيّر ما يراه كل طالب.

   `ctx.offeredOnly` (المحاكاة gradPlan، ومقترح «خطتي» — قرار محمد ٢٢ أكتوبر
   ٢٠٢٦): مادة جدول الطرح يقول ما تُطرح هالترم ما تنحط فيه، فمكانها مادة
   تُطرح، وتُذكر في `notOffered`. وبلاه (الافتراضي) ما يتخطّى شي. */
function suggestNext(ctx){
  const cands=[]; let intern=null; const notOffered=[], gone=[];
  /* طالب التحضيري يشوف مستواه الحالي فقط.
     وفي المستوى المتقدم يقدر ينزل معه مواد من تخصصه. */
  /* ما يبدأ مقترح مواد التخصص إلا بعد ما يخلّص التحضيري كامل — يمنع الخربطة */
  const pSem=currentPrepSem(ctx);
  ctx.sems.forEach((sem,si)=>sem.courses.forEach(c=>{
    /* المادة اللي رسب فيها لازم يعيدها — تبقى في المقترح */
    if(isPassed(ctx,c.c)||c.el)return;   /* الراسب والمنسحب يبقيان في المقترح */
    if(c.adm)return;                 /* مواد تنزّلها الإدارة — الطالب ما يسجّلها بنفسه */
    if(c.prep && sem.prep && (!pSem || sem.id!==pSem.id))return;   /* مستوى التحضيري الحالي فقط */
    /* مواد التخصص تنتظر إنهاء التحضيري — ورياضيات التحضيري الثانية لمن بدأ من المتقدم معها (في
       أول ترم بتخصصه: prepCoreMath)، وتنزل أساسية مثل مواد التحضيري */
    if((!c.prep || !sem.prep) && pSem)return;
    /* انتهى طرحها (الخطة القديمة): مو «ترجع ترم كذا» — ما ترجع أبداً، فلحالها (gone) وقبل فحص
       المتطلب: المقفلة كذلك ما عاد يلحق عليها */
    if(ctx.offeredOnly&&phasedOutIn(ctx.term,c.c)){ gone.push(c.c); return; }
    if(!prereqCheck(ctx,c.c).ok)return;
    if(ctx.offeredOnly&&OFFER_MAJORS.includes(ctx.major)&&notOfferedIn(ctx.term,c.c)){
      notOffered.push(c.c); return;
    }
    const item={...c,order:si,unlocks:unlocksCount(ctx,c.c),retake:isFailed(ctx,c.c)};
    if(isInternship(c)){
      /* ما نعرضه إلا لو وصل ساعات السينيور فعلاً */
      if(!intern && doneCredits(ctx)>=INTERN_MIN_CREDITS)intern=item;
      return;   /* وفي كل الأحوال ما ينزل ضمن المواد العادية */
    }
    cands.push(item);
  }));

  /* مستوى تحضيري كل مواده تنزّلها الإدارة — نوضّح بدل ما نترك فراغاً */
  const admOnly = !!pSem && !cands.length &&
    pSem.courses.every(c=>c.adm||isPassed(ctx,c.c));

  /* التطبيق العملي ينزل لحاله — ممنوع معه أي مادة */
  if(intern && !cands.length)
    return {crit:[intern],opt:[],hours:intern.h,internOnly:true,intern,notOffered,gone};

  /* «آخر فرصة» تسبق «يفتح مواد»: تأخير مادة يفتح غيرها يكلّف ترماً،
     وتأخير مادة لا تُطرح الترم الجاي يكلّف سنة. الأثقل أولاً. */
  const lastChance=c=>{const w=offerWarn(ctx,c.c);return (w&&w.kind==='last')?1:0};
  cands.forEach(c=>{c.lastChance=lastChance(c)});
  cands.sort((a,b)=>(b.prep?1:0)-(a.prep?1:0)||(b.retake?1:0)-(a.retake?1:0)
    ||(b.lastChance-a.lastChance)||(b.unlocks-a.unlocks)||(a.order-b.order));
  const crit=[],opt=[];let hrs=0;
  /* مواد التحضيري أساسية دائماً وما يحدّها سقف الساعات */
  cands.filter(c=>c.prep).forEach(c=>{crit.push(c);hrs+=c.h});
  cands.filter(c=>!c.prep&&(c.retake||c.lastChance||c.unlocks>0)).forEach(c=>{if(hrs+c.h<=20){crit.push(c);hrs+=c.h}});
  /* الاختيارية = الباقي. «آخر فرصة» بلا مواد تفتحها كانت تنزل في الاثنتين:
     تتكرر في القائمة وتنحسب ساعاتها مرتين (MEEN 3111 في ربيع 2027). */
  cands.filter(c=>!c.prep&&!c.retake&&!c.lastChance&&c.unlocks===0).forEach(c=>{if(hrs+c.h<=20){opt.push(c);hrs+=c.h}});
  return {crit,opt,hours:hrs,internAvailable:!!intern,admOnly,
          prepSem:pSem?{id:pSem.id,label:pSem.label}:null,
          intern:intern||null,notOffered,gone};
}

/* ═══ الاختياريات من Degree Works — الدفعة ب من طلب محمد (١ ديسمبر ٢٠٢٦: «… ويضيف النواقص مثل الالكتفز») ═══
   خانة الاختياري في الخطة (el) ما لها رمز مادة — «Social Science Elective» مثلاً — والكشف يقول وش أخذ فيها: المادة
   تحت متطلبها (req — اسمه كما انطبع). electiveFill توزّع مواد الكشف اللي مو في الخطة على خاناتها، وما تكتب شي:
   - named: اسم متطلبها في الكشف يطابق نوع الخانة · tech: اختياري تقني من خطتنا (tech) ⇒ الصفحة تختارها.
   - guess: بلا تسمية — من بادئة رمزها (PSYC ⇒ اجتماعية · رمز التخصص 3000 وفوق ⇒ اختياري التخصص) ⇒ بلا اختيار.
     قرار محمد (١ ديسمبر): «اللي يسمّيها Degree Works تنحط مختارة، والتخمين لا».
   - الكشف فيه كل اللي خلصه، فالتوزيع على خانات النوع كلها بترتيب الخطة — المعلّمة كذلك، ونفس الدرجة أول: إعادة
     الاستيراد (ولو من جهاز ثاني بلا ذاكرة) تطلع «موجودة» لا خانة ثانية بنفس المادة. والمحفوظ من استيراد قبل
     (pinned: خانة ← مادة) قبلها، والاسم المطابق حرفياً («ME Technical Elective 2») لخانته.
   - الناجحة وحدها (الراسبة والمنسحبة ما تعبّي خانة)، وبلا التحضيري. ومادة في النسخة الثانية من خطته ما نخمّنها
     (غالباً نسخته غلط — الصفحة تقولها).
   يرجّع لكل صف: null · {slot, kind} · أو {slot:null, kind, over} لما خانات نوعها (أولها over) كلها راحت لغيرها. */
const EL_ALIAS=[
  [/\bmechanical(?: engineering)?\b|\bmeen\b/g,'me'],
  [/\bchemical(?: engineering)?\b|\bchen\b/g,'chem'],
  [/\belectrical(?: engineering)?\b|\beeen\b/g,'ee'],
  [/\bcivil(?: engineering)?\b|\bcven\b/g,'cve'],
  [/\bcomputer engineering\b|\bcoen\b|\bcpe\b/g,'cpe'],
  [/\bcomputer science\b|\bcosc\b/g,'cs'],
  [/\bsoftware(?: engineering)?\b|\bsoen\b/g,'se'],
  [/\bcyber ?security\b|\bcsec\b/g,'csec'],
  [/\bartificial intelligence\b|\baint\b/g,'ai'],
  [/\b(?:management )?information systems?\b|\bmisy\b/g,'mis'],
  [/\binformation technology\b|\bitap\b/g,'it'],
  [/\bhuman resources?(?: management)?\b|\bhrmt?\b/g,'hrm'],
  [/\baccounting\b|\bacct\b/g,'accounting'],
  [/\bfinanc(?:e|ial)\b|\bfina\b/g,'finance'],
  [/\bbusiness\b|\bbusi\b/g,'business'],
  [/\bsciences\b/g,'science'],
  [/\bbehaviou?ral\b/g,'social'],
];
const EL_STOP=new Set(['elective','electives','course','courses','credit','credits','hour','hours','hrs','cr','ch','sch',
  'req','requirement','requirements','block','area','group','list','the','of','in','and','or','for','any','a','an',
  'one','two','three','four','choose','select','from','with','to','engineering','level','upper','lower','division',
  'other','i','ii','iii','iv','v','vi']);
/* كلمات الاسم بلا الزوائد · «CE» حاسب في الحاسب والبرمجيات، ومدني في المدني */
function elToks(s,major){
  let t=' '+String(s||'').toLowerCase().replace(/&/g,' and ')+' ';
  EL_ALIAS.forEach(([re,to])=>{ t=t.replace(re,' '+to+' ') });
  const ce=(major==='COEN'||major==='SOEN')?'cpe':major==='CVEN'?'cve':'ce';
  const out=new Set();
  t.split(/[^a-z0-9]+/).forEach(w=>{
    w=w.replace(/\d+/g,'');
    if(!w||/^x+$/.test(w)||EL_STOP.has(w))return;
    out.add(w==='ce'?ce:w);
  });
  return out;
}
/* نوع الخانة من اسم متطلب الكشف: كلماتها كلها فيه (الأطول يغلب)، وإلا أكثر كلمات مشتركة — والتعادل «ما ندري» */
function elMatch(L,groups){
  if(!L||!L.size)return null;
  const full=[],part=[];
  groups.forEach(g=>{
    let hit=0; g.toks.forEach(w=>{ if(L.has(w))hit++ });
    if(hit)(hit===g.toks.size?full:part).push({g,n:hit});
  });
  for(const a of [full,part]){
    if(!a.length)continue;
    const m=Math.max(...a.map(x=>x.n)), top=a.filter(x=>x.n===m);
    return top.length===1?top[0].g:null;
  }
  return null;
}
/* التخمين من بادئة الرمز — قائمة قصيرة متحفّظة: الغلط هنا خانة معبّاة بمادة ما تنحسب لها */
const EL_SOCIAL=['PSYC','SOCI','ECON','HIST','POLS','ANTH','GEOG'];
const EL_NATURAL=['BIOL','CHEM','PHYS','GEOL','ENVS'];
const EL_PFX={me:['MEEN'],chem:['CHEN'],ee:['EEEN'],cve:['CVEN'],cpe:['COEN'],cs:['COSC'],se:['SOEN'],csec:['CSEC'],
  ai:['AINT'],it:['ITAP'],mis:['MISY'],hrm:['HRMT'],accounting:['ACCT'],finance:['FINA'],business:['BUSI','MKDM'],
  social:EL_SOCIAL,natural:EL_NATURAL};
function elGuess(code,groups,major){
  const pfx=code.split(' ')[0], lvl=+((/ (\d)\d{3}$/.exec(code)||[])[1]||0);
  return groups.filter(g=>{
    const ps=new Set();
    g.toks.forEach(w=>(EL_PFX[w]||[]).forEach(p=>ps.add(p)));
    if(!ps.size&&(g.toks.has('technical')||g.toks.has('professional'))&&major)ps.add(major);
    if(!ps.has(pfx))return false;
    /* العلوم من أي مستوى، واختياري التخصص 3000 وفوق */
    return g.toks.has('social')||g.toks.has('natural')||lvl>=3;
  });
}
/* «ME Technical Elective 2» = «ME Technical Elective II» */
const elSame=s=>String(s||'').toLowerCase().replace(/\b(iv|iii|ii|i)\b/g,m=>({i:1,ii:2,iii:3,iv:4})[m]).replace(/[^a-z0-9]/g,'');
function electiveFill(ctx,rows,pinned){
  const all=allPlanCourses(ctx), list=Array.isArray(rows)?rows:[];
  const res=list.map(()=>null);
  const groups=[];
  all.filter(c=>c.el).forEach(s=>{
    const toks=elToks(s.n,ctx.major), key=[...toks].sort().join(' ');
    let g=groups.find(x=>x.key===key);
    if(!g){ g={key,toks,slots:[]}; groups.push(g) }
    g.slots.push(s.c);
  });
  if(!groups.length)return res;
  const inPlan=new Set(all.map(c=>c.c)), nameOf=new Map(all.map(c=>[c.c,c.n]));
  let alt=new Set();
  if(hasAltPlan(ctx.major)){
    const o=planOf(ctx.major,ctx.planVer==='old'?'new':'old');
    alt=new Set(((o&&o.sems)||[]).flatMap(s=>s.courses.map(c=>c.c)));
  }
  const bad=failGrades(ctx).concat(WITHDRAW_GRADES,['I']);
  const cands=[];
  list.forEach((r,i)=>{
    const code=String((r&&r.code)||''), grade=String((r&&r.grade)||''), req=String((r&&r.req)||'');
    if(!code||inPlan.has(code)||!grade||bad.includes(grade)||/^PR[A-Z]{2} 0\d{3}$/.test(code))return;
    const named=elMatch(elToks(req,ctx.major),groups);
    let kind='', gs=[];
    if(named){ kind='named'; gs=[named] }
    else if(ctx.tech&&ctx.tech[code]){ const g=groups.find(x=>x.toks.has('technical')); if(g){ kind='tech'; gs=[g] } }
    else if(!alt.has(code)){ gs=elGuess(code,groups,ctx.major); if(gs.length)kind='guess' }
    if(kind)cands.push({i,code,grade,req,kind,gs});
  });
  const used=new Set(), done=s=>ctx.completed.includes(s);
  const put=(x,s)=>{ res[x.i]={slot:s,kind:x.kind}; used.add(s); return true };
  /* ١) المحفوظ من استيراد قبل (نفس الجهاز) */
  const pin=(pinned&&typeof pinned==='object')?pinned:{};
  Object.keys(pin).forEach(s=>{
    const x=cands.find(y=>!res[y.i]&&y.code===pin[s]);
    if(x&&!used.has(s)&&x.gs.some(g=>g.slots.includes(s)))put(x,s);
  });
  const rank={named:0,tech:1,guess:2};
  const sorted=cands.slice().sort((a,b)=>rank[a.kind]-rank[b.kind]||a.i-b.i);
  /* ٢) خانة معلّمة بنفس الدرجة — الكشف يعيد نفسه */
  sorted.forEach(x=>{
    if(res[x.i])return;
    for(const g of x.gs){
      const s=g.slots.find(s=>!used.has(s)&&done(s)&&ctx.grades[s]===x.grade);
      if(s)return put(x,s);
    }
  });
  /* ٣) الباقي: الاسم المطابق حرفياً ثم ترتيب الخطة — والتخمين للفاضية بس: المعلّمة بيده ما يغيّر درجتها تخمين */
  sorted.forEach(x=>{
    if(res[x.i])return;
    for(const g of x.gs){
      const free=g.slots.filter(s=>!used.has(s));
      const same=x.req&&free.find(s=>elSame(nameOf.get(s))===elSame(x.req));
      const s=same||(x.kind==='guess'?free.find(s=>!done(s)):free[0]);
      if(s)return put(x,s);
    }
    if(x.kind!=='guess')res[x.i]={slot:null,kind:x.kind,over:x.gs[0].slots[0]};
  });
  return res;
}

/* ═══ مراجعة الدرجات قبل الحفظ — للصفحة (giReview) والبوت (الدفعة ج) نفس الحسبة ═══
   لكل مادة من الكشف: من خطته (جديدة · نفس درجتها «موجودة» · درجة غيرها) · تعبّي خانة اختياري (electiveFill) · اختياري
   تقني زيادة على خاناته (برمزه — يدخل المعدل) · أو برّا خطته. pick = تنضاف لو ضغط «أضف» — والتخمين بلا اختيار.
   النصوص للطالب من الصفحة والبوت: هنا معرّفات وأرقام بس. */
function gradesReview(ctx,rows,pinned){
  const list=Array.isArray(rows)?rows:[];
  const fill=electiveFill(ctx,list,pinned);
  return list.map((x,k)=>{
    const code=String((x&&x.code)||''), grade=String((x&&x.grade)||'');
    const pc=findPlanCourse(ctx,code), f=!pc&&fill[k];
    if(f&&f.slot){
      const done=ctx.completed.includes(f.slot), had=ctx.grades[f.slot]||'', same=done&&had===grade;
      return {code,grade,name:'',inPlan:true,tech:false,slot:f.slot,slotName:(findPlanCourse(ctx,f.slot)||{}).n||f.slot,
        el:f.kind,done,had,same,pick:f.kind!=='guess'&&!same,over:''};
    }
    /* الاختياري التقني بالرمز (tech) يدخل المعدل مثل «خطتي» (calcGPA) — هنا لما خاناته كلها راحت لغيره */
    const tech=!pc&&!!(ctx.tech&&ctx.tech[code]);
    const inPlan=!!(pc||tech), done=ctx.completed.includes(code), had=ctx.grades[code]||'', same=done&&had===grade;
    const over=f&&f.over?((findPlanCourse(ctx,f.over)||{}).n||f.over):'';
    return {code,grade,name:pc?pc.n:'',inPlan,tech,slot:'',slotName:'',el:'',done,had,same,pick:inPlan&&!same,over};
  });
}
/* «أضف»: المختارة من gradesReview على المنجز والدرجات — نسخة جديدة، ما تلمس الأصل.
   الخانة تاخذ درجة مادتها، والتقني المحفوظ برمزه من استيراد قبل ينتقل لخانته (وإلا انحسب في المعدل مرتين) */
function gradesApply(completed,grades,picks){
  const c=(Array.isArray(completed)?completed:[]).slice(), g=Object.assign({},grades||{});
  (Array.isArray(picks)?picks:[]).forEach(x=>{
    if(!x||!x.code)return;
    if(x.slot){
      if(!c.includes(x.slot))c.push(x.slot);
      g[x.slot]=x.grade;
      const k=c.indexOf(x.code);
      if(k>-1){ c.splice(k,1); delete g[x.code] }
      return;
    }
    if(!c.includes(x.code))c.push(x.code);
    g[x.code]=x.grade;
  });
  return {completed:c,grades:g};
}

/* ═══ «الخطة الجديدة» من ملف اعتمده محمد — الدفعة د (قرار محمد، ٢ ديسمبر ٢٠٢٦: «نسخة جديدة اختيارية») ═══
   ملف خطة رفعه طالب واعتمده محمد (✅ على تيليغرام) يصير «الخطة الجديدة» للتخصص **بلا نشر كود**: الحالية تصير «القديمة»
   وتبقى الافتراضية (مثل الكيميكال)، والطالب اللي على الجديدة يختارها من بطاقة النسخة، ومحمد يخليها الافتراضية أو يشيلها
   من اللوحة. السيرفر يحفظ القائمة في app_state ويلحقها بـ/plans.js، وpublishApply نفسها تطبّقها في الصفحة والسيرفر.
   - تخصص له نسختان في الكود (الميكانيكال والكيميكال ونظم المعلومات) ما ينطبق عليه: النسخة الثالثة ما لها مكان في بطاقة النسخة.
   - كل نداء يرجّع اللي قبله أول ثم يطبّق القائمة كاملة — فالشيل وتبديل الافتراضي بنفس الدالة.
   - الشكل يُفحص قبل ما يلمس PLANS (publishOk): خطة ناقصة تكسر «خطتي» لطلاب التخصص كلهم. وخانات الاختياري برموز
     «N» (ACCT N1 …) غير رموز القديمة (ACCT E1): نفس الرمز بمعنى ثاني ينقل علامته للنسخة الثانية غلط. */
const PUB_IDS=['F1','F2','S1','S2','J1','J2','R1','R2','T1','T2','SU'];
const PUBLISHED={};           /* تخصص → خطته الأصلية (اللي في الكود) — للرجوع */
/* اسم المادة في الخطة المنشورة نص من ملف رفعه طالب وقرأه النموذج — و«خطتي» ترسم الأسماء HTML (خطط الكود مضمونة):
   حروف أسماء خططنا وحدها (السيرفر ينظّف بها، وpublishOk ترفض غيرها — فما يوصل الصفحة وسم ولا رمز) */
const PUB_NAME_BAD=/[^A-Za-z0-9 &:\/.,()'+—-]+/g;
function pubName(s){ return String(s==null?'':s).replace(PUB_NAME_BAD,' ').replace(/\s+/g,' ').trim().slice(0,90) }
function publishOk(plan,major){
  if(!/^[A-Z]{4}$/.test(String(major)))return false;
  if(!plan||typeof plan!=='object'||!Array.isArray(plan.sems)||!plan.sems.length)return false;
  if(!(Number(plan.total)>0)||typeof plan.name!=='string'||typeof plan.ar!=='string')return false;
  const ids=new Set(), codes=new Set(), elRe=new RegExp('^'+major+' N\\d{1,2}$');
  for(const s of plan.sems){
    if(!s||!PUB_IDS.includes(s.id)||ids.has(s.id)||(s.label!==undefined&&typeof s.label!=='string')||!Array.isArray(s.courses)||!s.courses.length)return false;
    ids.add(s.id);
    for(const c of s.courses){
      if(!c||typeof c.c!=='string'||typeof c.n!=='string'||!c.n||pubName(c.n)!==c.n||!Number.isInteger(c.h)||c.h<0||c.h>12||!Array.isArray(c.p))return false;
      if(!(c.el?elRe.test(c.c):/^[A-Z]{2,5} \d{4}$/.test(c.c))||codes.has(c.c))return false;
      codes.add(c.c);
    }
  }
  /* متطلب لمادة ما لها وجود في الخطة يقفلها للأبد (test-plans) */
  return plan.sems.every(s=>s.courses.every(c=>c.p.every(p=>typeof p==='string'&&codes.has(p)&&p!==c.c)));
}
function publishApply(list){
  Object.keys(PUBLISHED).forEach(m=>{
    PLANS[m]=PUBLISHED[m]; delete PLANS[m+'_OLD']; delete PLAN_ALT[m];
    const i=PLAN_OLD_DEFAULT.indexOf(m); if(i>-1)PLAN_OLD_DEFAULT.splice(i,1);
    delete PUBLISHED[m];
  });
  const done=[];
  (Array.isArray(list)?list:[]).forEach(e=>{
    const m=e&&String(e.major||'');
    if(!/^[A-Z]{4}$/.test(m)||!PLANS[m]||PLAN_ALT[m]||PUBLISHED[m]||!publishOk(e.plan,m))return;
    PUBLISHED[m]=PLANS[m];
    PLANS[m+'_OLD']=PLANS[m]; PLANS[m]=e.plan; PLAN_ALT[m]=m+'_OLD';
    if(e.def!=='new')PLAN_OLD_DEFAULT.push(m);
    done.push(m);
  });
  return done;
}

const LOGIC = {
  PREP_MATH, PREP_MATH_NAME, PREP_EXIT, PREP_GATE_LANG, PREP_GATE_MATH,
  PREP_LEVELS, PREP_MATH_1,
  FAIL_GRADES, FAIL_GRADES_C, WITHDRAW_GRADES, GRADE_POINTS, GRADE_SKIP,
  INTERN_MIN_CREDITS,
  hasAltPlan, planKey, planOf, prepSems, prepFromOf, prepCoreMath, semesters, ctxOf, gradPlan,
  planVerDefault, planVerParse, planVerOf, planVerStore,
  allPlanCourses, findPlanCourse, failGrades, isFailed, isWithdrawn,
  isDone, isPassed, doneCredits, level, prepGate, prepLevelLock,
  prereqCheck, creditsOf, unlocksCount, unlockedBy, isInternship,
  currentPrepSem, retakeList, calcGPA, calcProjected,
  OFFER_MAJORS, NOT_OFFERED, OFFER_ONLY, LAST_OFFER, lastOffer, phasedOutIn,
  nextTermCode, offerKnown, notOfferedIn,
  skipAhead, nextOffered, offerWarn, withTaking, suggestNext,
  electiveFill, gradesReview, gradesApply,
  publishOk, publishApply, pubName,
};

const DATA = Object.assign({ PLANS, PLAN_ALT, REG_CAL, GUIDE }, LOGIC);

/* Node يأخذها بـrequire، والمتصفح يعرّفها على window.
   البيانات تبقى على window كما كانت (كود الصفحة يناديها بلا بادئة)،
   والمنطق تحت اسم واحد PlanLogic حتى ما نزحم النطاق العام. */
if (typeof module === 'object' && module && module.exports) module.exports = DATA;
else {
  root.PLANS = PLANS; root.PLAN_ALT = PLAN_ALT; root.REG_CAL = REG_CAL; root.GUIDE = GUIDE;
  root.PlanLogic = LOGIC;
}

})(typeof globalThis !== 'undefined' ? globalThis : this);
