'use strict';

/*
 * BriefReady / CODE STORM — Scope Control Room / V10.3 Round 3
 * Deterministic, browser-local product. This build deepens the three committed
 * improvements: client reply resolution, scope version diff, and requirement-
 * linked acceptance / QA checks, with tab-scoped refresh recovery.
 */

const samples = {
  website: "We need a modern website for our consulting business. Visitors should be able to learn about our services, view our work and contact us. It should be mobile friendly and launched quickly. We also want an admin panel to update content.",
  mobile: "Build a mobile app for college students to find campus events and register for them. Students should be able to create profiles and receive notifications. The app should be easy to use and secure. We need it ready before the next semester.",
  ecommerce: "Build an e-commerce website for my clothing business. Customers should browse products, add items to a cart and place orders. We need online payments, order tracking and an admin dashboard to manage products. Make it modern and launch as soon as possible.",
  clinic: "Build a clinic website where patients can view doctors and book appointments. The receptionist needs an admin dashboard to manage appointment slots. Patients should receive booking confirmation. It must be simple and secure. We want to launch in two months."
};

const vagueTerms = [
  ['as soon as possible', 'Timeline'],
  ['user-friendly', 'Usability'], ['easy to use', 'Usability'],
  ['high performance', 'Performance'], ['low cost', 'Budget'],
  ['quickly', 'Timeline'], ['soon', 'Timeline'],
  ['modern', 'Design style'], ['simple', 'Usability'], ['intuitive', 'Usability'],
  ['secure', 'Security'], ['safe', 'Security'], ['scalable', 'Scalability'],
  ['fast', 'Performance'], ['affordable', 'Budget'], ['best', 'Quality'],
  ['beautiful', 'Design style'], ['robust', 'Quality'], ['seamless', 'Experience'],
  ['flexible', 'Scope'], ['efficient', 'Performance']
];

const missingPrompts = [
  {key:'target',label:'Target users and roles',test:/\b(patient|patients|receptionist|doctor|doctors|student|students|customer|customers|visitor|visitors|employee|employees|staff|administrator|admin|consultant|consultants|college students|for users|for people)\b/i,question:'Who are the primary user groups, and what should each group be allowed to do?',priority:'HIGH'},
  {key:'platform',label:'Platform and devices',test:/\b(website|web app|web application|mobile app|mobile application|android|ios|desktop|browser|platform)\b/i,question:'Which platforms and devices must the first release support (web, Android, iOS or desktop)?',priority:'HIGH'},
  {key:'auth',label:'Accounts and permissions',test:/\b(login|log in|sign in|authentication|user account|account creation|roles? and permissions?|permissions? are defined|admin roles?)\b/i,question:'Are user accounts required? Which roles and permissions are needed for patients, receptionists, students, customers or administrators?',priority:'MEDIUM'},
  {key:'content',label:'Content and data ownership',test:/\b(content|data|products?|services|doctors|events|records|catalog|catalogue|inventory)\b[^.!?]{0,70}\b(provided|maintained|managed|owned|approved)\b|\b(provided|maintained|managed|owned|approved)\s+by\b/i,question:'Who will provide, approve and maintain the content, product catalogue, doctor records or event data?',priority:'MEDIUM'},
  {key:'integrations',label:'External integrations and providers',test:/\b(stripe|razorpay|paypal|paytm|twilio|sendgrid|mailgun|google maps|mapbox|firebase|named integration|no third[- ]party integrations|no external integrations)\b/i,question:'Which external providers or services must be integrated (for example, payment gateway, email/SMS or push notifications)?',priority:'MEDIUM'},
  // A relative period is a stated constraint, not an exact calendar deadline.
  {key:'deadline',label:'Exact calendar deadline',test:/\b(?:by|before|on|launch(?:es|ed)? on|due on)\s+(?:\d{1,2}(?:st|nd|rd|th)?\s+)?(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:\s+\d{1,2}(?:st|nd|rd|th)?)?(?:,?\s+20\d{2})?|\b20\d{2}-\d{2}-\d{2}\b|\b(?:by|before|on)\s+\d{1,2}[/-]\d{1,2}[/-]20\d{2}\b/i,question:'What exact calendar date is the target deadline, and are there milestone or review dates?',priority:'HIGH'},
  {key:'budget',label:'Budget or estimate range',test:/\b(?:₹|rs\.?|inr|\$|usd)\s*\d|\b(?:budget|spend limit)\s*(?:of|is|:)?\s*(?:₹|rs\.?|inr|\$|usd)?\s*\d/i,question:'Is there an approved budget or expected estimate range?',priority:'MEDIUM'},
  {key:'acceptance',label:'Acceptance criteria',test:/\b(acceptance criteria|success criteria|must pass|done when|completion criteria|test cases)\b/i,question:'What observable conditions will make the client consider the project complete and acceptable?',priority:'HIGH'}
];

// Specific deliverables use exact phrase matches from the client's wording.
// Avoid generic catalogue/content labels when the request is about another domain.
const deliverablePatterns = [
  {re:/\b(?:e-commerce|online store)\s+website(?:\s+for\s+(?:my|our|the)\s+[\w'-]+(?:\s+business)?)?/i,label:'E-commerce website'},
  {re:/\b(?:clinic\s+)?website(?:\s+for\s+(?:my|our|the)\s+[\w'-]+(?:\s+business)?)?/i,label:'Website / web application'},
  {re:/\b(?:mobile\s+app|mobile\s+application|android\s+app|ios\s+app)\b/i,label:'Mobile application'},
  {re:/\b(?:admin\s+panel|admin\s+dashboard)(?:\s+to\s+(?:manage|update)\s+[^.;,]+)?/i,label:'Administrative dashboard'},
  {re:/\b(?:view|browse)\s+(?:the\s+)?doctors?\b/i,label:'Doctor directory'},
  {re:/\b(?:book|schedule)\s+appointments?\b/i,label:'Appointment booking'},
  {re:/\bmanage\s+appointment\s+slots\b/i,label:'Appointment-slot management'},
  {re:/\bbooking\s+confirmation\b/i,label:'Booking confirmation'},
  {re:/\b(?:find|browse|view)\s+(?:campus\s+)?events?\b/i,label:'Campus event discovery'},
  {re:/\bregister\s+for\s+(?:them|events?|campus\s+events?)\b/i,label:'Event registration'},
  {re:/\bcreate\s+profiles?\b/i,label:'Student / user profiles'},
  {re:/\breceive\s+notifications?\b/i,label:'Notification workflow'},
  {re:/\b(?:learn about|view)\s+(?:our|the)\s+services\b/i,label:'Service information'},
  {re:/\bview\s+(?:our|the)\s+work\b/i,label:'Portfolio / work gallery'},
  {re:/\bcontact\s+us\b|\bcontact\s+form\b|\benquir(?:y|ies)\b/i,label:'Contact / enquiry workflow'},
  {re:/\bmobile[- ]friendly\b/i,label:'Responsive / mobile-friendly layout'},
  {re:/\bbrowse\s+products?\b/i,label:'Product catalogue browsing'},
  {re:/\badd\s+(?:items?\s+)?to\s+(?:a\s+)?cart\b/i,label:'Shopping cart'},
  {re:/\b(?:place|submit)\s+orders?\b/i,label:'Order / checkout workflow'},
  {re:/\bonline\s+payments?\b/i,label:'Online payment workflow'},
  {re:/\border\s+tracking\b/i,label:'Order tracking'},
  {re:/\b(?:update|manage)\s+content\b/i,label:'Content management'}
];
const $ = (id) => document.getElementById(id);
const SESSION_STORAGE_KEY = 'briefready-codestorm-r3-session-v1';
let currentAnalysis = null;
let baselineSnapshot = null;
let latestDiff = null;
let replyProposals = [];
let acceptanceChecks = [];
let toastTimer;

function escapeHtml(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function splitSentences(text){return (text.match(/[^.!?\n]+(?:[.!?]+|$)/g)||[]).map(s=>s.trim()).filter(Boolean);}
function findPhrase(sentence, phrase){
  // Evidence must be the exact matched source span, never an arbitrary context window.
  const i=String(sentence).toLowerCase().indexOf(String(phrase).toLowerCase());
  return i<0?null:String(sentence).slice(i,i+String(phrase).length);
}
function uniqueBy(arr,key){const seen=new Set();return arr.filter(x=>{const v=String(x[key]||'').toLowerCase();if(seen.has(v))return false;seen.add(v);return true;});}
function gapTitle(g){return String(g?.title || g?.label || g?.key || 'Decision to confirm');}
function makeId(prefix='x'){return prefix+'-'+Math.random().toString(36).slice(2,9);}
function normalizeSentence(s){return String(s).toLowerCase().replace(/[^a-z0-9₹$]+/g,' ').trim().replace(/\s+/g,' ');}
function escapeRegExp(s){return String(s).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}
function extractVagueOccurrences(text){
  const candidates=[];
  [...vagueTerms].sort((a,b)=>b[0].length-a[0].length).forEach(([term,category])=>{
    const re=new RegExp('\\b'+escapeRegExp(term)+'\\b','ig'); let m;
    while((m=re.exec(text))!==null){
      const start=m.index,end=start+m[0].length;
      if(candidates.some(x=>start<x.end&&end>x.start))continue; // suppress nested terms such as "soon" inside "as soon as possible"
      candidates.push({term,category,quote:text.slice(start,end),start,end});
    }
  });
  return candidates.sort((a,b)=>a.start-b.start);
}
function inferCategory(s){if(/deadline|launch|within|before|by /i.test(s))return 'Timeline';if(/admin|manage|dashboard|receptionist/i.test(s))return 'Administration';if(/payment|order|cart|purchase|product/i.test(s))return 'Commerce';if(/appointment|booking|schedule|doctor/i.test(s))return 'Booking';if(/notification|email|sms/i.test(s))return 'Communication';if(/mobile|android|ios|website|web app/i.test(s))return 'Platform';if(/event|student|profile/i.test(s))return 'Student experience';if(/service|portfolio|contact/i.test(s))return 'Website content';return 'Requirement';}
function exactFeatureRequirements(text){
  const out=[];
  const add=(title,evidence,category,type='functional',reason='The request explicitly states this capability or constraint.')=>{
    if(!evidence)return;
    if(out.some(r=>r.title===title&&r.evidence.toLowerCase()===evidence.toLowerCase()))return;
    out.push({id:makeId('req'),title,status:'confirmed',category,type,evidence,reason,editable:true});
  };
  // Core product type: remove ambiguous adjectives from the evidence span.
  const baseRules=[
    {re:/\b(?:e-commerce|online store)\s+website(?:\s+for\s+(?:my|our|the)\s+[\w'-]+(?:\s+business)?)?/i,title:'E-commerce website',category:'Platform'},
    {re:/\bclinic\s+website\b/i,title:'Clinic website',category:'Platform'},
    {re:/\bwebsite\s+for\s+(?:my|our|the)\s+[\w'-]+(?:\s+business)?/i,title:'Business website',category:'Platform'},
    {re:/\bwebsite\b/i,title:'Website / web application',category:'Platform'},
    {re:/\b(?:mobile\s+app(?:lication)?|android\s+app|ios\s+app)\b/i,title:'Mobile application',category:'Platform'}
  ];
  for(const p of baseRules){const m=text.match(p.re);if(m){add(p.title,m[0],p.category);break;}}
  const rules=[
    {re:/\bview\s+(?:the\s+)?doctors?\b/i,title:'Doctor directory',category:'Booking'},
    {re:/\b(?:book|schedule)\s+appointments?\b/i,title:'Appointment booking',category:'Booking'},
    {re:/\bbooking\s+confirmation\b/i,title:'Booking confirmation',category:'Communication'},
    {re:/\b(?:find|browse|view)\s+(?:campus\s+)?events?\b/i,title:'Campus event discovery',category:'Student experience'},
    {re:/\bregister\s+for\s+(?:them|events?|campus\s+events?)\b/i,title:'Event registration',category:'Student experience'},
    {re:/\bcreate\s+profiles?\b/i,title:'User profile creation',category:'Accounts'},
    {re:/\breceive\s+notifications?\b/i,title:'Notification delivery',category:'Communication'},
    {re:/\blearn\s+about\s+(?:our|the)\s+services\b/i,title:'Service information',category:'Website content'},
    {re:/\bview\s+(?:our|the)\s+work\b/i,title:'Portfolio / work gallery',category:'Website content'},
    {re:/\bcontact\s+us\b|\bcontact\s+form\b/i,title:'Contact / enquiry workflow',category:'Communication'},
    {re:/\bmobile[- ]friendly\b/i,title:'Mobile-friendly layout',category:'Device experience',reason:'The request explicitly requires a mobile-friendly layout; supported screen sizes and acceptance thresholds remain to be defined.'},
    {re:/\bbrowse\s+products?\b/i,title:'Product catalogue browsing',category:'Commerce'},
    {re:/\badd\s+(?:items?\s+)?to\s+(?:a\s+)?cart\b/i,title:'Shopping cart',category:'Commerce'},
    {re:/\b(?:place|submit)\s+orders?\b/i,title:'Order placement',category:'Commerce'},
    {re:/\bonline\s+payments?\b/i,title:'Online payment workflow',category:'Commerce'},
    {re:/\border\s+tracking\b/i,title:'Order tracking',category:'Commerce'},
  ];
  rules.forEach(p=>{const m=text.match(p.re);if(m)add(p.title,m[0],p.category,'functional',p.reason);});
  const adminMatch=text.match(/\b(?:admin\s+(?:panel|dashboard))(?:\s+to\s+(?:manage|update)\s+[^.;,]+)?/i);
  if(adminMatch){const raw=adminMatch[0];const t=raw.toLowerCase();let title='Administrative dashboard';if(/appointment slots/.test(t))title='Receptionist appointment-slot dashboard';else if(/products?/.test(t))title='Product management dashboard';else if(/content/.test(t))title='Content management panel';add(title,raw,'Administration','functional');}
  // Relative launch windows are real constraints but do not supply an exact calendar date.
  const relativeTime=text.match(/\b(?:launch|ready|deliver|complete|finish)\b[^.!?\n]{0,90}\b(?:in|within|before|by)\s+(?:the\s+)?(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|next)\s+(?:days?|weeks?|months?|semesters?)\b[^.!?\n]*/i);
  if(relativeTime)add('Stated delivery timeframe',relativeTime[0].trim(),'Timeline','constraint','A relative timeframe is explicitly stated; an exact calendar date and milestones are still unresolved.');
  return out;
}
function detectProjectDomain(text){
  const s=String(text).toLowerCase();
  if(/\b(clinic|patient|doctor|appointment|receptionist|medical|hospital)\b/.test(s))return 'clinic';
  if(/\b(e-?commerce|online store|shopping cart|products?|orders?|payment|clothing business)\b/.test(s))return 'commerce';
  if(/\b(campus events?|college students?|students?|semester|event registration)\b/.test(s))return 'campus';
  if(/\b(consulting|portfolio|our services|view our work|visitors|business website)\b/.test(s))return 'consulting';
  return 'general';
}
function questionForMissing(key, source, domain){
  const s=String(source).toLowerCase();
  const templates={
    target:{
      clinic:'Who will use the clinic system (for example, patients, receptionists or clinicians), and what should each group be able to view or change?',
      commerce:'Which user groups need access (for example, customers and store administrators), and what should each group be able to do?',
      campus:'Are students the only users, or do event organisers or college administrators also need access to create and manage events?',
      consulting:'Will the website be public for visitors, and which staff members should be allowed to edit or publish website content?',
      general:'Who are the intended user groups, and what should each group be able to view or change?'
    },
    auth:{
      clinic:'Are separate patient and receptionist accounts required? Which roles may view patient details, create bookings or manage appointment slots?',
      commerce:'Are customer accounts required? Which administrator roles may manage products, stock, orders and customer information?',
      campus:'Are student accounts required? Who is allowed to publish or manage campus events, and what permissions should students have?',
      consulting:'Should visitors use the site without accounts? Which authorised staff roles may edit, approve or publish website content?',
      general:'Are user accounts required? Which roles need access, and what permissions should each role have?'
    },
    content:{
      clinic:'Who will provide, approve and maintain doctor profiles, clinic information and appointment-slot availability?',
      commerce:'Who will provide and maintain product descriptions, images, prices, stock levels and order records?',
      campus:'Who will publish and maintain campus event listings, event details, registration information and student announcements?',
      consulting:'Who will provide and approve the service descriptions, portfolio examples and website copy?',
      general:'Who will provide, approve and maintain the content and records used by the product?'
    },
    integrations:{
      clinic:'Should the clinic connect to an existing appointment calendar or clinic system, and should booking confirmations use SMS, email or another provider?',
      commerce:'Which payment provider should handle online payments? Is a shipping/tracking provider or inventory system also required?',
      campus:'Which service should deliver notifications (push, email or SMS), and must the app connect to a college identity or event-management system?',
      consulting:'Should contact enquiries be delivered by email, stored in the website, or connected to an existing CRM/contact-management system?',
      general:'Which external systems or providers must the product connect to, and what information should be exchanged?'
    },
    deadline:{
      campus:'What date does the next semester begin, and what is the latest acceptable calendar date for the app to be ready?',
      general:'What exact calendar date is the target deadline, and are there milestone or review dates?'
    }
  };
  if(key==='deadline' && domain==='campus' && /next semester/i.test(s))return templates.deadline.campus;
  return templates[key]?.[domain] || templates[key]?.general || (missingPrompts.find(m=>m.key===key)?.question || 'What decision must be confirmed before work begins?');
}
function questionForVague(term,category,domain='general'){
  const shared={
    modern:'What visual references, brand guidelines or design examples define “modern” for this project?',
    quickly:'What is the exact target launch date, and which features are essential for the first release?',
    soon:'What is the exact target launch date?',
    'as soon as possible':'What exact calendar date is the target launch, and are there fixed milestones?',
    'mobile friendly':'Which screen sizes and devices must the mobile-friendly experience support?',
    'easy to use':'Which key user tasks should be easy to complete, and how will usability be evaluated?',
    'user-friendly':'Which user tasks and accessibility expectations define “user-friendly”?',
    simple:'Which first-release workflows must be included, and what can be excluded?',
    intuitive:'Which user journeys should be tested to determine whether the experience is intuitive?',
    secure:'What security requirements apply, such as account roles, data protection, audit logs or compliance?',
    scalable:'What expected user volume, data size or growth target should the system support?',
    'high performance':'What response-time or throughput targets should the system meet?',
    fast:'What measurable performance target is expected?',
    affordable:'What budget range should the solution stay within?',
    'low cost':'What is the approved budget ceiling?',
    best:'Which measurable criteria define the preferred solution?',
    beautiful:'Are there brand guidelines or visual references to follow?',
    robust:'What failure cases and reliability expectations must be handled?',
    seamless:'Which user journey should be uninterrupted, and what counts as a successful outcome?',
    flexible:'Which settings or workflows must users be able to customise?',
    efficient:'Which task should become faster, and what is the current versus desired completion time?'
  };
  const domainQuestions={
    secure:{clinic:'What protections are required for patient information, staff access, appointment records and audit history?',commerce:'What protections are required for customer accounts, payment handling, order records and administrator access?',campus:'What protections are required for student profiles, event registrations and notification preferences?',consulting:'What protections are required for enquiry details, website administration and content publishing?'},
    simple:{clinic:'Which patient and receptionist workflows must be simplest in the first release (doctor search, booking or slot management)?',commerce:'Which shopping workflows must be simplest in the first release (product discovery, cart or checkout)?',campus:'Which student workflows must be simplest in the first release (event discovery, registration or profile management)?'},
    'easy to use':{campus:'Which student tasks should be easy to complete, and how will usability be evaluated?'}
  };
  return domainQuestions[term]?.[domain] || shared[term] || null;
}

// Transparent indicator: share of detected items that are explicitly stated or client-confirmed.
function computeResolvedCoverage(confirmed, clientConfirmed, unclear, missing){
  const resolved=Math.max(0,Number(confirmed)||0)+Math.max(0,Number(clientConfirmed)||0);
  const unresolved=Math.max(0,Number(unclear)||0)+Math.max(0,Number(missing)||0);
  const total=resolved+unresolved;
  return total?Math.round((resolved/total)*100):0;
}

function analyzeRequest(text){
  const source=String(text).trim();
  const vagueMatches=extractVagueOccurrences(source);
  const featureReqs=exactFeatureRequirements(source);
  const domain=detectProjectDomain(source);
  const requirements=[...featureReqs];
  const vagueFound=vagueMatches.map(v=>({term:v.term,category:v.category,quote:v.quote}));
  vagueMatches.forEach(v=>requirements.push({id:makeId('req'),title:`Unspecified ${v.category.toLowerCase()}: “${v.term}”`,status:'unclear',category:v.category,type:'quality',evidence:v.quote,reason:`“${v.term}” is subjective or non-measurable without an agreed criterion.`,editable:true}));
  const actorRules=[
    {re:/\bcollege students\b/i,title:'Named user group: college students'},
    {re:/\bstudents\b/i,title:'Named user group: students'},
    {re:/\bpatients\b/i,title:'Named user group: patients'},
    {re:/\breceptionist\b/i,title:'Named user group: receptionist'},
    {re:/\bcustomers\b/i,title:'Named user group: customers'},
    {re:/\bvisitors\b/i,title:'Named user group: visitors'},
    {re:/\bemployees?\b/i,title:'Named user group: employees'}
  ];
  actorRules.forEach(rule=>{if(rule.title==='Named user group: students'&&/\bcollege students\b/i.test(source))return;const m=source.match(rule.re);if(m&&!requirements.some(r=>r.title===rule.title))requirements.push({id:makeId('req'),title:rule.title,status:'confirmed',category:'User group',type:'context',evidence:m[0],reason:'This user group is explicitly named in the original request; detailed permissions remain to be confirmed.',editable:true});});
  // Preserve explicit requirements not covered by the domain rules, but do not promote
  // a whole mixed sentence to Confirmed when it also contains vague wording.
  const covered=new Set(requirements.filter(r=>r.status==='confirmed').map(r=>normalizeSentence(r.evidence)));
  splitSentences(source).forEach(sentence=>{
    const lower=sentence.toLowerCase();
    const hasVague=vagueMatches.some(v=>v.start>=source.indexOf(sentence)&&v.end<=source.indexOf(sentence)+sentence.length);
    const hasCovered=featureReqs.some(r=>source.toLowerCase().includes(r.evidence.toLowerCase())&&sentence.toLowerCase().includes(r.evidence.toLowerCase()));
    const actionable=/\b(we need|need|should|must|want|require|include|allow|enable|provide|build|create|develop|support|can)\b/i.test(sentence);
    if(actionable&&!hasVague&&!hasCovered){
      requirements.push({id:makeId('req'),title:sentence.length>100?sentence.slice(0,97)+'…':sentence,status:'confirmed',category:inferCategory(sentence),type:/\b(launch|ready|deliver|complete|finish|within|before|deadline)\b/i.test(sentence)?'constraint':'functional',evidence:sentence,reason:'The request explicitly states this requirement. Details may still need clarification.',editable:true});
    }
  });
  const reqs=uniqueBy(requirements,'title');
  const missing=missingPrompts.filter(m=>!m.test.test(source)).map(m=>({...m,title:gapTitle(m),id:makeId('gap'),status:'missing',category:'Decision needed',evidence:'Not stated in the submitted request.',reason:'The request does not specify this decision.',question:questionForMissing(m.key,source,domain),editable:true}));
  const contradictions=detectRequestConflicts(source);
  const deliverables=[];
  deliverablePatterns.forEach(p=>{const m=source.match(p.re);if(m)deliverables.push({id:makeId('del'),text:p.label,done:false,source:m[0]});});
  if(/\b(?:e-commerce|online store)\s+website\b/i.test(source)){for(let i=deliverables.length-1;i>=0;i--){if(deliverables[i].text==='Website / web application')deliverables.splice(i,1);}}
  if(/\badmin\s+(?:panel|dashboard)\s+to\s+update\s+content\b/i.test(source)){for(let i=deliverables.length-1;i>=0;i--){if(['Administrative dashboard','Content management'].includes(deliverables[i].text))deliverables.splice(i,1);}deliverables.push({id:makeId('del'),text:'Content management panel',done:false,source:(source.match(/\badmin\s+(?:panel|dashboard)\s+to\s+update\s+content\b/i)||[])[0]});}
  // Keep a domain-specific dashboard as one deliverable, rather than a generic dashboard plus a duplicate sub-feature.
  if(/\badmin\s+(?:panel|dashboard)\s+to\s+manage\s+appointment\s+slots\b/i.test(source)){
    for(let i=deliverables.length-1;i>=0;i--){if(['Administrative dashboard','Appointment-slot management'].includes(deliverables[i].text))deliverables.splice(i,1);}
    deliverables.push({id:makeId('del'),text:'Receptionist appointment-slot dashboard',done:false,source:(source.match(/\badmin\s+(?:panel|dashboard)\s+to\s+manage\s+appointment\s+slots\b/i)||[])[0]});
  }
  if(/\badmin\s+(?:panel|dashboard)\s+to\s+manage\s+products?\b/i.test(source)){
    for(let i=deliverables.length-1;i>=0;i--){if(deliverables[i].text==='Administrative dashboard')deliverables.splice(i,1);}
    deliverables.push({id:makeId('del'),text:'Product management dashboard',done:false,source:(source.match(/\badmin\s+(?:panel|dashboard)\s+to\s+manage\s+products?\b/i)||[])[0]});
  }
  // If a domain action is explicit but not covered above, add only a tightly relevant item.
  const questions=[];
  const vagueTimeline=vagueMatches.some(v=>v.category==='Timeline');
  missing.filter(m=>!(m.key==='deadline'&&vagueTimeline)).slice(0,7).forEach(m=>questions.push({id:makeId('q'),key:m.key,priority:m.priority,text:m.question,source:gapTitle(m)}));
  vagueFound.forEach(v=>{const q=questionForVague(v.term,v.category,domain);if(q&&!questions.some(x=>normalizeSentence(x.text)===normalizeSentence(q)))questions.push({id:makeId('q'),key:v.category==='Timeline'?'deadline':null,priority:['Timeline','Security','Budget'].includes(v.category)?'HIGH':'MEDIUM',text:q,source:`Vague wording: “${v.term}”`});});
  if(featureReqs.some(r=>r.title==='Mobile-friendly layout')){const q='Which screen sizes and devices must the mobile-friendly experience support?';if(!questions.some(x=>normalizeSentence(x.text)===normalizeSentence(q)))questions.push({id:makeId('q'),priority:'MEDIUM',text:q,source:'Mobile-friendly layout detail'});}
  contradictions.forEach(c=>questions.unshift({id:makeId('q'),priority:'HIGH',text:c.message,source:'Potential contradiction'}));
  const cleanQuestions=uniqueBy(questions,'text').slice(0,10);
  const confirmed=reqs.filter(r=>r.status==='confirmed').length;
  const unclear=reqs.filter(r=>r.status==='unclear').length;
  const readiness=computeResolvedCoverage(confirmed,0,unclear,missing.length);
  return {text:source,requirements:reqs,missing,vagueFound,deliverables:uniqueBy(deliverables,'text'),questions:cleanQuestions,contradictions,readiness,counts:{confirmed,unclear,missing:missing.length},clientDecisions:[],decisionHistory:[]};
}
function detectRequestConflicts(text){
  const s=String(text).toLowerCase(); const out=[];
  if(/\b(web only|website only|browser only)\b/.test(s)&&/\b(native android|native ios|native mobile|android app|ios app)\b/.test(s))out.push({type:'platform',message:'The request specifies web-only delivery and a native mobile application. Confirm whether both platforms are in scope.'});
  if(/\b(no login|without login|no account)\b/.test(s)&&/\b(login required|must log in|sign in required)\b/.test(s))out.push({type:'access',message:'The request contains conflicting account-access instructions. Confirm the intended access model.'});
  if(/\b(no payment|payment not required|without payment)\b/.test(s)&&/\b(online payment|payment gateway|checkout payment|payments required)\b/.test(s))out.push({type:'payment',message:'The request appears to both exclude and require payment functionality. Confirm the intended scope.'});
  if(/\b(no notifications?|notifications? are not required)\b/.test(s)&&/\b(send notifications?|notifications? required|must notify)\b/.test(s))out.push({type:'notifications',message:'The request appears to both exclude and require notifications. Confirm the intended behaviour.'});
  return out;
}

function inferCategory(s){if(/deadline|launch|within|before|by /i.test(s))return 'Timeline';if(/admin|manage|dashboard/i.test(s))return 'Administration';if(/payment|order|cart|purchase/i.test(s))return 'Commerce';if(/appointment|booking|schedule/i.test(s))return 'Booking';if(/notification|email|sms/i.test(s))return 'Communication';if(/mobile|android|ios|website|web app/i.test(s))return 'Platform';return 'Requirement';}
function activeMissing(){
  if(!currentAnalysis)return [];
  const resolved=new Set((currentAnalysis.clientDecisions||[]).filter(d=>d.state==='client-confirmed').map(d=>d.gapKey));
  return currentAnalysis.missing.filter(m=>!resolved.has(m.key));
}

function isRequirementSupersededByClientDecision(a, r){
  const decisions=(a.clientDecisions||[]).filter(d=>d.state==='client-confirmed');
  const titleEvidence=(r.title+' '+r.evidence).toLowerCase();
  return decisions.some(d=>{
    const answer=String(d.answer||'').toLowerCase();
    if(d.gapKey==='integrations' && /\b(?:no|without|exclude(?:d)?|not required|not needed)\s+(?:any\s+)?(?:online\s+)?payments?\b|\b(?:online\s+)?payments?\s+(?:are|is)\s+not\s+(?:required|needed|in scope)\b/.test(answer))
      return /online payment|payment workflow/.test(titleEvidence);
    if(d.gapKey==='platform' && /\b(?:website only|web only|browser only)\b/.test(answer))
      return /native (?:android|ios|mobile) app|mobile application/.test(titleEvidence);
    return false;
  });
}

function isDeliverableSupersededByClientDecision(a, d){
  const decisions=(a.clientDecisions||[]).filter(x=>x.state==='client-confirmed');
  return decisions.some(x=>x.gapKey==='integrations' && /\b(?:no|without|exclude(?:d)?|not required|not needed)\s+(?:any\s+)?(?:online\s+)?payments?\b|\b(?:online\s+)?payments?\s+(?:are|is)\s+not\s+(?:required|needed|in scope)\b/.test(String(x.answer||'').toLowerCase()) && /online payment workflow/i.test(d.text));
}

function reconcileAcceptanceChecks(a, existingChecks=[]){
  const key=c=>`${c.requirementId}::${c.scenarioType||'positive'}`;
  const prior=new Map(existingChecks.map(c=>[key(c),c]));
  return buildAcceptanceChecks(a).map(next=>{
    const old=prior.get(key(next));
    return old?{...next,criterion:old.criterion,approved:old.approved,result:old.result,notes:old.notes}:next;
  });
}

function getOpenAnalysisItems(a){
  const resolvedKeys=new Set((a.clientDecisions||[]).filter(d=>d.state==='client-confirmed').map(d=>d.gapKey));
  return [...(a.missing||[]).filter(m=>!resolvedKeys.has(m.key)),...(a.requirements||[]).filter(r=>r.status==='missing')];
}

// Keep the QA panel and its export aligned: a client-confirmed decision is no longer TBD.
function getUnresolvedQaItems(a){
  const resolvedKeys=new Set((a.clientDecisions||[]).filter(d=>d.state==='client-confirmed').map(d=>d.gapKey));
  const unresolvedRequirements=(a.requirements||[]).filter(r=>r.status!=='confirmed');
  const unresolvedDecisions=(a.missing||[]).filter(m=>!resolvedKeys.has(m.key));
  return [...unresolvedRequirements,...unresolvedDecisions];
}

// A comparison is promotable only while the textarea still contains the exact revision
// that was compared. Whitespace is trimmed consistently with the compare action.
function isScopeDiffCurrent(diff, revisedText){
  return Boolean(diff && String(diff.revisedText||'').trim()===String(revisedText||'').trim());
}

function buildBrief(a){
  const confirmed=a.requirements.filter(r=>r.status==='confirmed');
  const superseded=confirmed.filter(r=>isRequirementSupersededByClientDecision(a,r));
  const effectiveConfirmed=confirmed.filter(r=>!isRequirementSupersededByClientDecision(a,r));
  const functional=effectiveConfirmed.filter(r=>r.type!=='context'&&r.type!=='constraint');
  const contextAndConstraints=effectiveConfirmed.filter(r=>r.type==='context'||r.type==='constraint');
  const unclear=a.requirements.filter(r=>r.status==='unclear');
  const decisions=(a.clientDecisions||[]).filter(d=>d.state==='client-confirmed');
  const supersededDeliverables=a.deliverables.filter(d=>isDeliverableSupersededByClientDecision(a,d));
  const effectiveDeliverables=a.deliverables.filter(d=>!isDeliverableSupersededByClientDecision(a,d));
  const open=getOpenAnalysisItems(a);
  const openQuestions=a.questions.filter(q=>!decisions.some(d=>d.gapKey===q.key));
  const evidenceLines=(items,empty)=>items.length
    ? items.map((r,i)=>`${i+1}. ${r.title}\n   Evidence: “${r.evidence}”`)
    : [empty];
  const lines=[
    'PROJECT BRIEF — DRAFT FOR HUMAN REVIEW','',
    `Original client request:\n“${a.text.trim()}”`,'',
    '1. CONFIRMED FUNCTIONAL REQUIREMENTS',
    ...evidenceLines(functional,'No functional requirements have been confirmed by the current analysis. Review the source request manually.'),'',
    '2. CONFIRMED CONTEXT & CONSTRAINTS',
    ...evidenceLines(contextAndConstraints,'No additional user groups or relative project constraints were explicitly identified.'),'',
    '3. UNCLEAR WORDING',
    ...(unclear.length?unclear.map((r,i)=>`${i+1}. ${r.title}\n   Source: “${r.evidence}”\n   Review: ${r.reason}`):['No obvious vague wording was detected. This does not guarantee the request is complete.']),'',
    '4. MISSING DECISIONS',
    ...(open.length?open.map((m,i)=>`${i+1}. ${gapTitle(m)}: TO BE CONFIRMED`):['No open decision remains in the current reply ledger. Validate all answers with the client.']),'',
    '5. CLIENT-REPORTED DECISIONS',
    ...(decisions.length?decisions.map((d,i)=>{const affected=superseded.filter(r=>d.gapKey==='integrations'&&/online payment|payment workflow/i.test(r.title));return `${i+1}. ${d.gapTitle}\n   Client reply: “${d.answer}”\n   Recorded as client-confirmed by the reviewer.${affected.length?`\n   Supersedes original scope item(s): ${affected.map(r=>r.title).join(', ')}.`:''}${d.resolutionNote?`\n   Conflict review note: “${d.resolutionNote}”`:''}`;}):['No client reply has been confirmed in this session.']),'',
    '6. DELIVERABLES CHECKLIST',
    ...(effectiveDeliverables.length?effectiveDeliverables.map((d,i)=>`${i+1}. [${d.done?'x':' '}] ${d.text}`):['No active deliverables remain in the current client-confirmed scope. Clarify with the client.']),'',
    '7. ORIGINAL SCOPE ITEMS SUPERSEDED BY CLIENT DECISIONS',
    ...(supersededDeliverables.length?supersededDeliverables.map(d=>`- ${d.text}: excluded from the current release by a client-confirmed reply; original request evidence is retained above.`):['No original deliverables have been superseded by a recorded client reply.']),'',
    '8. QUESTIONS FOR THE CLIENT',
    ...(openQuestions.length?openQuestions.map((q,i)=>`${i+1}. [${q.priority}] ${q.text}`):['No remaining generated questions. Conduct a manual review.']),'',
    '9. SCOPE CONTROL',
    'This is a draft, not an approved scope. Original request evidence and client-reported answers are kept distinct. User groups and stated constraints are context, not functional requirements. Items marked unclear or missing must not be treated as agreed requirements. Confirm all deliverables, constraints, dates and acceptance criteria with the client before estimating or development.','',
    '10. DECISION AUDIT HISTORY',
    ...((a.decisionHistory||[]).length?(a.decisionHistory||[]).map((h,i)=>`${i+1}. ${h.action||'confirmed'} · ${h.gapTitle}\n   Previous: ${h.previousAnswer||'No previous confirmed answer'}\n   Current: ${h.answer}\n   Full pasted reply: ${h.sourceReply||h.answer}\n   Review note: ${h.resolutionNote||'None'}\n   Recorded: ${h.confirmedAt}`):['No decision changes recorded.']),'',
    'Generated by BriefReady — Scope Control Room.'
  ];
  return lines.join('\n');
}

function renderResults(a){
  const open=getOpenAnalysisItems(a);
  $('confirmedCount').textContent=a.counts.confirmed;
  $('unclearCount').textContent=a.counts.unclear;
  const missingTotal=open.length;
  $('missingCount').textContent=missingTotal;
  const clientConfirmedCount=(a.clientDecisions||[]).filter(d=>d.state==='client-confirmed').length;
  const readiness=computeResolvedCoverage(a.counts.confirmed,clientConfirmedCount,a.counts.unclear,missingTotal);
  $('readinessValue').textContent=readiness+'%'; $('sideReadiness').textContent=readiness+'%';
  const identified=a.counts.confirmed+clientConfirmedCount+a.counts.unclear+missingTotal;
  $('readinessMessage').textContent=`${a.counts.confirmed+clientConfirmedCount} of ${identified} identified items are explicitly stated or client-confirmed. ${a.counts.unclear} unclear and ${missingTotal} open decisions remain. This is a coverage indicator, not an approval or estimate score.`;
  const reqs=[...a.requirements.filter(r=>r.status!=='missing'),...open];
  $('requirementList').innerHTML=reqs.map(r=>{const superseded=r.status==='confirmed'&&isRequirementSupersededByClientDecision(a,r);const shown=superseded?'superseded':r.status;return `<article class="requirement-card ${shown}"><div class="req-top"><span class="req-name">${escapeHtml(r.status==='missing'?gapTitle(r):r.title)}</span><span class="status-pill ${shown}">${superseded?'SUPERSEDED BY CLIENT REPLY':r.status==='confirmed'?'CONFIRMED':r.status==='unclear'?'UNCLEAR':'MISSING'}</span></div><p class="req-evidence">${r.status==='missing'?escapeHtml(r.evidence):`Source: <q>${escapeHtml(r.evidence)}</q>`}</p><div class="req-bottom"><span class="req-category">${escapeHtml(r.category)}</span>${r.category==='Decision needed'||superseded?'':`<select aria-label="Change status for ${escapeHtml(r.title)}" data-status-id="${r.id}"><option value="confirmed" ${r.status==='confirmed'?'selected':''}>Confirmed</option><option value="unclear" ${r.status==='unclear'?'selected':''}>Unclear</option><option value="missing" ${r.status==='missing'?'selected':''}>Needs decision</option></select>`}</div></article>`;}).join('')||'<p class="empty-state">No scope items were detected. Please review the request manually.</p>';
  const activeDeliverables=a.deliverables.filter(d=>!isDeliverableSupersededByClientDecision(a,d));const supersededDeliverables=a.deliverables.filter(d=>isDeliverableSupersededByClientDecision(a,d));
  $('deliverableList').innerHTML=(activeDeliverables.map(d=>`<label class="check-row ${d.done?'done':''}"><input type="checkbox" data-deliverable-id="${d.id}" ${d.done?'checked':''}/><span>${escapeHtml(d.text)}</span></label>`).join('')||'<p class="empty-state">No active deliverables remain. Clarify the current release scope with the client.</p>')+(supersededDeliverables.length?`<p class="mapping-note">Excluded by client-confirmed decision: ${supersededDeliverables.map(d=>escapeHtml(d.text)).join(', ')}.</p>`:'');
  $('deliverableCount').textContent=activeDeliverables.length;
  const resolvedKeys=new Set((a.clientDecisions||[]).filter(d=>d.state==='client-confirmed').map(d=>d.gapKey));
  const openQs=a.questions.filter(q=>!q.key||!resolvedKeys.has(q.key));
  $('questionList').innerHTML=openQs.map(q=>`<div class="question-item"><b>${escapeHtml(q.priority)} PRIORITY · ${escapeHtml(q.source)}</b><p>${escapeHtml(q.text)}</p></div>`).join('')||'<p class="empty-state">No automatic questions remain. Review the scope with the client.</p>';
  $('questionCount').textContent=openQs.length;
  $('briefOutput').value=buildBrief(a);
  $('resultsSection').classList.remove('hidden');
  renderReplyGapOptions(); renderReplyProposals(); renderVersionState(); renderAcceptanceState();
}

// Lightweight input-quality guards for human-entered client replies and revisions.
// These do not attempt to understand meaning; they block obvious opaque/gibberish input
// so a reviewer cannot accidentally turn a random token into an approved scope decision.
function looksLikeOpaqueOrGibberish(text){
  const raw=String(text||'').trim();
  if(!raw)return true;
  const compact=raw.replace(/\s+/g,'');
  // Random identifiers with multiple embedded digits are not natural-language replies.
  if(/^[a-z0-9]{10,}$/i.test(compact)&&/[a-z]/i.test(compact)&&(compact.match(/\d/g)||[]).length>=2)return true;
  if(/qwerty|asdfgh|zxcvbn|qazwsx|poiuyt/i.test(raw))return true;
  // Repeated keyboard-like fragments (e.g. asdasdasd / abcabcabc).
  if(/^([a-z]{2,4})\1{2,}$/i.test(compact))return true;
  const words=raw.match(/[a-z]+(?:['-][a-z]+)*/ig)||[];
  const suspiciousLong=words.filter(w=>w.length>=10&&!/[aeiou]/i.test(w)||w.length>=12&&((w.match(/[aeiou]/ig)||[]).length/w.length)<0.29);
  return suspiciousLong.length>0;
}
function containsRevisionNoise(raw){
  const tokens=raw.match(/[a-z0-9]+/ig)||[];
  // Mixed alphabetic/numeric strings embedded in a word are usually pasted IDs or random input.
  // Common technology labels such as HTML5 remain valid because the digit is terminal.
  if(tokens.some(token=>/[a-z]{3,}\d+[a-z]{2,}/i.test(token)))return true;
  const words=(raw.toLowerCase().match(/[a-z]+(?:['-][a-z]+)*/g)||[]);
  const lowSignal=new Set(['ok','okay','yes','no','yeah','nah','fine','hmm']);
  const fillerCount=words.filter(w=>lowSignal.has(w)).length;
  if(fillerCount>=4 && fillerCount/Math.max(words.length,1)>=0.28)return true;
  // Catch repeated short filler sequences such as "ok no ok no" even when surrounded by words.
  if(/\b(?:ok|okay|yes|no)(?:\W+)(?:ok|okay|yes|no)(?:\W+)(?:ok|okay|yes|no)(?:\W+)(?:ok|okay|yes|no)\b/i.test(raw))return true;
  return false;
}
function validateReplySegment(text){
  const raw=String(text||'').trim();
  if(raw.length<2)return {ok:false,reason:"This reply is too short to review. Paste the client's actual answer or clarification."};
  if(looksLikeOpaqueOrGibberish(raw)||containsRevisionNoise(raw))return {ok:false,reason:"This reply does not look like readable client wording. Replace it with the client's actual answer before mapping or confirming a decision."};
  const words=raw.match(/[a-z]+(?:['-][a-z]+)*/ig)||[];
  if(!words.length)return {ok:false,reason:'This reply needs readable client wording; numbers or symbols alone cannot resolve a decision.'};
  return {ok:true};
}
function validateReplyTopic(gapKey,text){
  const raw=String(text||'').toLowerCase();
  const topicPatterns={
    target:/\b(patient|patients|receptionist|doctor|doctors|student|students|customer|customers|visitor|visitors|employee|employees|staff|administrator|admin|consultant|consultants|users?|people|public|roles?)\b/,
    platform:/\b(website|web|browser|mobile|android|ios|desktop|tablet|app|application|responsive|platform|device|devices|native)\b/,
    auth:/\b(login|log in|sign in|sign-in|authentication|accounts?|permissions?|roles?|access|no login|without accounts?)\b/,
    content:/\b(content|data|records?|profiles?|products?|services|doctors|events|images|copy|ownership|owner|provide|provided|maintain|maintained|approve|approved|publish|published|upload|manage)\b/,
    integrations:/\b(api|integration|integrations|provider|providers|payment|payments|email|sms|notification|notifications|push|crm|razorpay|stripe|paypal|paytm|twilio|sendgrid|firebase|third.party|external|no integrations?|no payments?)\b/,
    deadline:/\b(deadline|launch|deliver|delivery|ready|date|by|before|within|days?|weeks?|months?|semester|jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?|20\d{2})\b/,
    budget:/\b(budget|cost|price|spend|estimate|amount|inr|usd|rs\.?|rupees?)\b|[₹$]\s?\d/,
    acceptance:/\b(acceptance|success|criteria|complete|completion|done|pass|passed|test|tests|verified|verification)\b/
  };
  const pattern=topicPatterns[gapKey];
  if(!pattern)return {ok:false,reason:'Choose a supported project decision before mapping this reply.'};
  if(!pattern.test(raw)){
    const label=missingPrompts.find(m=>m.key===gapKey)?.label||'selected decision';
    return {ok:false,reason:`This reply does not appear to answer “${label}”. Choose a related client statement or leave it unmapped.`};
  }
  return {ok:true};
}
function validateScopeRevision(text){
  const raw=String(text||'').trim();
  if(raw.length<12)return {ok:false,reason:'The revision is too short. Paste the updated project scope, not a single token or isolated label.'};
  if(looksLikeOpaqueOrGibberish(raw)||containsRevisionNoise(raw))return {ok:false,reason:"The revision contains unreadable or low-information text. No comparison was performed; paste the client's actual revised project scope."};
  const words=raw.match(/[a-z]+(?:['-][a-z]+)*/ig)||[];
  const unique=new Set(words.map(w=>w.toLowerCase()));
  const stop=new Set(['the','a','an','and','or','but','to','of','in','on','for','with','from','by','as','is','are','was','were','be','been','will','would','should','could','can','we','our','it','this','that','these','those','they','their','you','your','i','me','my','no','not','only','also','then','than','there','here']);
  const contentWords=words.map(w=>w.toLowerCase()).filter(w=>!stop.has(w));
  const contentUnique=new Set(contentWords);
  if(words.length<3||unique.size<3||contentUnique.size<3||words.join('').length<12)return {ok:false,reason:'The revision is too short or lacks enough project-specific detail. Paste the updated project scope with its main features, users or constraints so the comparison is meaningful.'};
  return {ok:true};
}

function splitReplySegments(text){
  // Keep ordinary visual wrapping together, but honour explicit bullets and semicolon-separated
  // answers. Then split compound replies at commas only when a new decision statement begins.
  const lines=String(text).replace(/\r/g,'').split('\n');
  const blocks=[]; let current='';
  lines.forEach(line=>{
    const cleaned=line.trim(); if(!cleaned)return;
    const bullet=/^(?:[-*•]|\d+[.)])\s+/.test(cleaned);
    const value=cleaned.replace(/^(?:[-*•]|\d+[.)])\s+/,'');
    if(bullet){if(current)blocks.push(current);current=value;}
    else current=current?`${current} ${value}`:value;
  });
  if(current)blocks.push(current);
  const startsDecision=/^(?:(?:also|additionally|in addition|for the first release|the first release|users?|customers?|patients?|students?|visitors?|staff|employees?|login|accounts?|authentication|our budget|the budget|budget|launch|deadline|delivery date|payments?|online payments?|sms|email|notifications?|content|the content|the target audience|primary users?|target users?|the platform|platform|no login|no account|without login|without accounts?)\b)/i;
  const output=[];
  blocks.forEach(block=>{
    const sentences=(block.match(/[^.!?;]+(?:[.!?;]+|$)/g)||[]).map(x=>x.trim()).filter(Boolean);
    sentences.forEach(sentence=>{
      const parts=sentence.split(/,\s+(?=(?:also|additionally|in addition|for the first release|the first release|users?|customers?|patients?|students?|visitors?|staff|employees?|login|accounts?|authentication|our budget|the budget|budget|launch|deadline|delivery date|payments?|online payments?|sms|email|notifications?|content|the content|the target audience|primary users?|target users?|the platform|platform|no login|no account|without login|without accounts?)\b)/i).map(x=>x.trim()).filter(Boolean);
      parts.forEach(part=>{if(part.length>=5)output.push(part.replace(/^[-*•]\s*/,''));});
    });
  });
  return output;
}

function matchGapForAnswer(answer){
  // Conservative auto-mapping: a topic mention is not necessarily an answer to a decision.
  // Require decision-like wording or a concrete value/provider before proposing a mapping.
  const s=String(answer).toLowerCase().replace(/\s+/g,' ').trim();
  const patterns={
    target:/\b(?:primary users? (?:are|will be)|target users? (?:are|will be)|target audience (?:is|includes)|main users? (?:are|will be)|the audience is|users? will be|only (?:patients|students|customers|visitors|staff|employees)|intended for (?:patients|students|customers|visitors|staff|employees))\b/,
    platform:/\b(?:web(?:site)?[- ]only|browser[- ]only|responsive website|native (?:android|ios|mobile) app|android app|ios app|mobile app|mobile application|desktop app|the first release will be (?:web|mobile|android|ios)|platform (?:is|will be)|no (?:native )?(?:android|ios|mobile) app|without (?:a )?(?:native )?(?:android|ios|mobile) app)\b/,
    auth:/\b(?:accounts? (?:are|will be|required|not required|are not needed)|login (?:is |is not )?(?:required|needed)|sign[- ]in (?:is )?(?:required|not required)|no login (?:is )?(?:required|needed)|no accounts? (?:are )?(?:required|needed)|without (?:user )?accounts?|authentication|roles? and permissions?|permissions? (?:are|will be)|only .{0,40} can access)\b/,
    content:/\b(?:who will (?:provide|maintain|own|approve)|content owner|data owner|products? will be managed by|records? will be maintained by|content will be provided by|the client will provide content|we will provide content|admin(?:istrator)? will manage content)\b/,
    integrations:/\b(?:payments? (?:are|is) (?:not )?(?:required|needed)|no (?:online )?payments?|without (?:online )?payments?|payment gateway|payment provider|sms (?:is |are )?(?:required|not required|preferred)|email (?:is |are )?(?:required|not required|preferred)|push notifications? (?:are |is )?(?:required|not required)|no external integrations?|third[- ]party provider|no integrations? (?:are )?(?:required|needed)|without external integrations?)\b|\b(?:razorpay|stripe|paypal|paytm|twilio|sendgrid|mailgun|firebase)\b/,
    deadline:/\b(?:deadline (?:is|will be)|launch date (?:is|will be)|ready by|launch by|deliver by|delivery date (?:is|will be)|launch in \d+ (?:days?|weeks?|months?)|within \d+ (?:days?|weeks?|months?)|before the next semester|on \d{1,2}[/-]\d{1,2}[/-]20\d{2}|\d{1,2}(?:st|nd|rd|th)? (?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)|20\d{2}-\d{2}-\d{2})\b/,
    budget:/\b(?:budget (?:is|will be)|approved budget|maximum spend|estimate is|cost limit|₹\s?[\d,]+|rs\.?\s?[\d,]+|inr\s?[\d,]+|\$\s?[\d,]+|usd\s?[\d,]+)\b/,
    acceptance:/\b(?:acceptance criteria|success criteria|complete when|done when|must pass|will be accepted when|completion criteria)\b/
  };
  const matches=Object.entries(patterns).filter(([,re])=>re.test(s)).map(([k])=>k);
  return matches.length===1?matches[0]:matches.length>1?matches:null;
}

function detectReplyConflicts(gapKey, answer, originalText, priorDecisions=[]){
  const a=String(answer).toLowerCase(), o=String(originalText).toLowerCase(); const issues=[];
  if(gapKey==='platform'){
    if((/\b(web only|website only|browser only)\b/.test(o)&&/\b(android|ios|native mobile|mobile app)\b/.test(a))||(/\b(android app|ios app|native mobile)\b/.test(o)&&/\b(web only|website only|browser only)\b/.test(a)))issues.push('The client reply changes or conflicts with the platform boundary in the original request.');
  }
  if(gapKey==='auth'){
    if((/\b(no login|without login|no account)\b/.test(o)&&/\b(login required|must log in|account required|sign in required)\b/.test(a))||(/\b(login required|must log in|account required|sign in required)\b/.test(o)&&/\b(no login|without login|no account)\b/.test(a)))issues.push('The reply conflicts with the original account-access instruction.');
  }
  if(gapKey==='integrations'){
    const excludesPayment=/\b(?:no|without|exclude(?:d)?|not required|not needed)\s+(?:any\s+)?(?:online\s+)?payments?\b|\b(?:online\s+)?payments?\s+(?:are|is)\s+not\s+(?:required|needed|in scope)\b/.test(a);
    const includesPayment=/\b(?:online\s+)?payments?\b|\bpayment gateway\b/.test(o) && !/\b(?:no|without|not required|not needed)\s+(?:online\s+)?payments?\b/.test(o);
    const originalExcludesPayment=/\b(?:no|without|exclude(?:d)?|not required|not needed)\s+(?:any\s+)?(?:online\s+)?payments?\b|\b(?:online\s+)?payments?\s+(?:are|is)\s+not\s+(?:required|needed|in scope)\b/.test(o);
    const answerIncludesPayment=/\b(?:online\s+)?payments?\b|\bpayment gateway\b/.test(a) && !excludesPayment;
    if((includesPayment&&excludesPayment)||(originalExcludesPayment&&answerIncludesPayment))issues.push('The reply conflicts with the payment scope stated in the original request.');
  }
  if(gapKey==='deadline'&&/\b(launch|deadline|deliver|delivery|by|before)\b/.test(o)&&/\b(launch|deadline|deliver|delivery|by|before)\b/.test(a))issues.push('The reply may revise a timeline already stated in the original request. Compare the exact dates before confirming.');
  priorDecisions.filter(d=>d.gapKey===gapKey&&d.state==='client-confirmed').forEach(d=>{if(normalizeSentence(d.answer)!==normalizeSentence(answer))issues.push('A previously confirmed client answer exists for this decision. Review the conflicting answer before replacing it.');});
  return issues;
}

function mapClientReply(reply, selectedGap='auto'){
  const chunks=splitReplySegments(reply);
  const proposals=[];
  const batchId=makeId('reply-batch');
  const sourceReply=String(reply);
  chunks.forEach(chunk=>{
    const quality=validateReplySegment(chunk);
    if(!quality.ok){
      proposals.push({id:makeId('reply'),gapKey:null,gapTitle:'Reply needs correction',answer:chunk,state:'unmapped',conflicts:[],createdAt:new Date().toISOString(),batchId,sourceReply,mappingNote:quality.reason});
      return;
    }
    let gapKey=selectedGap!=='auto'?selectedGap:matchGapForAnswer(chunk);
    if(Array.isArray(gapKey))gapKey=gapKey.length===1?gapKey[0]:null;
    const gap=gapKey&&missingPrompts.find(m=>m.key===gapKey);
    if(gap && selectedGap!=='auto'){
      const topic=validateReplyTopic(gapKey,chunk);
      if(!topic.ok){proposals.push({id:makeId('reply'),gapKey:null,gapTitle:'Needs relevant mapping',answer:chunk,state:'unmapped',conflicts:[],createdAt:new Date().toISOString(),batchId,sourceReply,mappingNote:topic.reason});return;}
    }
    if(!gap){
      proposals.push({id:makeId('reply'),gapKey:null,gapTitle:'Needs manual mapping',answer:chunk,state:'unmapped',conflicts:[],createdAt:new Date().toISOString(),batchId,sourceReply,mappingNote:'This statement does not clearly answer an open project decision. Choose a decision manually only if the client intended it as an answer.'});
      return;
    }
    const conflicts=detectReplyConflicts(gapKey,chunk,currentAnalysis.text,currentAnalysis.clientDecisions||[]);
    const open=activeMissing().some(m=>m.key===gapKey);
    proposals.push({id:makeId('reply'),gapKey,gapTitle:open?gap.label:`Update current scope: ${gap.label}`,answer:chunk,state:'proposed',conflicts,conflictReviewed:false,mappingMode:selectedGap==='auto'?'automatic':'manual',createdAt:new Date().toISOString(),batchId,sourceReply});
  });
  return proposals;
}

function recordClientDecision(a, proposal, confirmedAt=new Date().toISOString()){
  if(!a||!proposal||!proposal.gapKey)return {ok:false,reason:'A mapped decision is required.'};
  const answerQuality=validateReplySegment(proposal.answer);
  if(!answerQuality.ok)return {ok:false,reason:answerQuality.reason};
  const topicQuality=validateReplyTopic(proposal.gapKey,proposal.answer);
  if(!topicQuality.ok)return {ok:false,reason:topicQuality.reason};
  if(proposal.state==='client-confirmed')return {ok:false,duplicate:true,reason:'This proposal is already confirmed.'};
  if((proposal.conflicts||[]).length&&(!proposal.conflictReviewed||String(proposal.resolutionNote||'').trim().length<8))return {ok:false,blocked:true,reason:'A conflict requires a human review note of at least eight characters.'};
  const gap=missingPrompts.find(m=>m.key===proposal.gapKey);if(!gap)return {ok:false,reason:'The selected decision type is not supported.'};
  a.clientDecisions=a.clientDecisions||[];a.decisionHistory=a.decisionHistory||[];
  const index=a.clientDecisions.findIndex(d=>d.gapKey===proposal.gapKey);
  const previous=index>=0?a.clientDecisions[index]:null;
  if(previous&&normalizeSentence(previous.answer)===normalizeSentence(proposal.answer))return {ok:false,duplicate:true,reason:'The same answer is already confirmed.'};
  const record={id:makeId('decision'),gapKey:proposal.gapKey,gapTitle:gap.label,answer:proposal.answer,state:'client-confirmed',source:'Pasted client reply',sourceReply:proposal.sourceReply||proposal.answer,batchId:proposal.batchId||null,confirmedAt,resolutionNote:proposal.resolutionNote||'',previousDecisionId:previous?.id||null};
  a.decisionHistory.push({id:record.id,gapKey:record.gapKey,gapTitle:record.gapTitle,action:previous?'updated':'confirmed',previousAnswer:previous?.answer||'',answer:record.answer,resolutionNote:record.resolutionNote,source:record.source,sourceReply:record.sourceReply,batchId:record.batchId,confirmedAt:record.confirmedAt});
  if(index>=0)a.clientDecisions[index]=record;else a.clientDecisions.push(record);
  proposal.state='client-confirmed';
  return {ok:true,record,previous};
}

function renderReplyGapOptions(){
  const sel=$('replyGapSelect'); if(!sel)return;
  const current=sel.value||'auto';
  const openKeys=new Set(activeMissing().map(m=>m.key));
  const options=['<option value="auto">Auto-map from reply wording</option>',...missingPrompts.map(m=>`<option value="${m.key}">${openKeys.has(m.key)?'Open decision: ':'Update current scope: '}${escapeHtml(m.label)}</option>`)].join('');
  sel.innerHTML=options;
  if([...sel.options].some(o=>o.value===current))sel.value=current;
}
function renderReplyProposals(){
  const root=$('replyResultList'); if(!root)return;
  const cards=replyProposals.map((p,i)=>{
    const replyValid=validateReplySegment(p.answer).ok;
    const blocked=!replyValid||p.state==='unmapped'||(p.conflicts.length&&(!p.conflictReviewed||String(p.resolutionNote||'').trim().length<8));
    const statusClass=p.state==='client-confirmed'?'confirmed':p.state==='unmapped'?'missing':p.conflicts.length?'unclear':'missing';
    const statusText=p.state==='client-confirmed'?(p.conflicts.length?'CONFIRMED · CONFLICT REVIEWED':'CLIENT-CONFIRMED'):!replyValid?'INVALID INPUT · REPLACE':p.state==='unmapped'?'NEEDS MAPPING':p.conflicts.length?(p.conflictReviewed?'CLARIFICATION NEEDED':'CONFLICT REVIEW'):'DRAFT PROPOSAL';
    const manualOptions=missingPrompts.map(m=>`<option value="${m.key}" ${p.gapKey===m.key?'selected':''}>${escapeHtml(m.label)}</option>`).join('');
    const manualControls=p.state!=='client-confirmed'&&replyValid?`<div class="manual-map-row"><label class="field-label" for="replyManual-${i}">${p.gapKey?'CHANGE MAPPING':'CHOOSE THE DECISION THIS ANSWERS'}</label><select id="replyManual-${i}" data-reply-manual="${i}"><option value="">Choose a decision…</option>${manualOptions}</select><button class="secondary-button" data-reply-map="${i}">Apply mapping</button></div>`:'';
    return `<article class="decision-card ${p.conflicts.length?'has-conflict':''}"><div class="decision-card-head"><span class="micro-label">REPLY ${String(i+1).padStart(2,'0')} · ${escapeHtml(p.gapTitle)}</span><span class="status-pill ${statusClass}">${statusText}</span></div><blockquote>${escapeHtml(p.answer)}</blockquote>${p.mappingNote?`<p class="mapping-note">${escapeHtml(p.mappingNote)}</p>`:''}${p.conflicts.map(c=>`<p class="conflict-note">⚠ ${escapeHtml(c)}</p>`).join('')}${p.resolutionNote?`<p class="mapping-note"><b>Human conflict-review note:</b> ${escapeHtml(p.resolutionNote)}</p>`:''}${manualControls}${p.conflicts.length&&p.conflictReviewed&&p.state!=='client-confirmed'?`<label class="field-label" for="replyResolution-${i}">CLIENT CLARIFICATION / REVIEW NOTE (REQUIRED)</label><textarea id="replyResolution-${i}" class="module-textarea" rows="2" data-reply-resolution="${i}" placeholder="Record the client's explicit clarification. Do not enter an assumption.">${escapeHtml(p.resolutionNote||'')}</textarea>`:''}<div class="module-actions">${p.state==='client-confirmed'?'<span class="success-note">Client reply recorded. Original request evidence remains unchanged; review note retained.</span>':`${p.conflicts.length&&!p.conflictReviewed?`<button class="secondary-button" data-reply-review="${i}">Record client clarification</button>`:''}<button class="primary-button small-primary" data-reply-confirm="${i}" ${blocked||!p.gapKey?'disabled':''}>Confirm client answer</button><button class="secondary-button" data-reply-reject="${i}">Reject</button>`}</div></article>`;
  }).join('');
  const history=currentAnalysis?.decisionHistory||[];
  const historyHtml=history.length?`<section class="decision-history"><div class="qa-card-head"><b>DECISION AUDIT TRAIL</b><span class="mini-tag">${history.length} RECORD(S)</span></div>${history.slice().reverse().map((h,i)=>`<article class="history-row"><b>${escapeHtml(h.gapTitle)} · ${escapeHtml(h.action||'confirmed')}</b><p>${h.previousAnswer?`Previous: “${escapeHtml(h.previousAnswer)}”<br/>`:''}Current: “${escapeHtml(h.answer)}”</p>${h.resolutionNote?`<small>Review note: ${escapeHtml(h.resolutionNote)}</small>`:''}<small>${escapeHtml(new Date(h.confirmedAt).toLocaleString())}</small></article>`).join('')}</section>`:'';
  root.innerHTML=(cards||'<p class="empty-state">No client reply mapped yet. Paste a client response and map it to an open decision.</p>')+historyHtml;
}

function renderVersionState(){
  const base=$('baselineStatus'); if(!base)return;
  base.textContent=baselineSnapshot?`Baseline saved · ${new Date(baselineSnapshot.savedAt).toLocaleString()}`:'No baseline saved yet.';
  $('revisionInput').placeholder='Paste the revised full request or updated scope here. The system will compare it against the saved baseline.';
  if(latestDiff)renderDiff(latestDiff);
}
function createSnapshot(text){return {text:String(text),savedAt:new Date().toISOString(),fingerprint:normalizeSentence(text)};}
function inferLinkedGapKeys(text){
  const t=String(text).toLowerCase(), keys=[];
  if(/website|web app|browser|mobile|android|ios|desktop|platform/.test(t))keys.push('platform');
  if(/login|account|profile|admin|role|permission/.test(t))keys.push('auth');
  if(/payment|gateway|email|sms|notification|maps|calendar|api|whatsapp|integration/.test(t))keys.push('integrations');
  if(/deadline|launch|date|week|month|deliver|before|by /.test(t))keys.push('deadline');
  if(/budget|cost|price|estimate|₹|inr|usd/.test(t))keys.push('budget');
  if(/content|product|catalog|inventory|record|data|image|doctor|event/.test(t))keys.push('content');
  if(/acceptance|test|success|complete|completion|criteria|security|performance/.test(t))keys.push('acceptance');
  return [...new Set(keys)];
}
function findImpactedDeliverables(text){
  return deliverablePatterns.filter(p=>p.re.test(text)).map(p=>p.label);
}
function inferImpacts(text){
  const t=String(text).toLowerCase(), out=[];
  const rules=[['Platform & devices',/website|web app|browser|mobile|android|ios|desktop|platform/],['Access & roles',/login|account|profile|admin|role|permission/],['Payments & commerce',/payment|price|cart|checkout|order|purchase/],['Communication',/notification|email|sms|message|whatsapp/],['Timeline',/deadline|launch|date|week|month|deliver|before|by /],['Content & data',/content|product|catalog|inventory|record|data|image/],['Quality & acceptance',/acceptance|test|success|performance|security|accessible/]];
  rules.forEach(([label,re])=>{if(re.test(t))out.push(label);});
  return out.length?out:['General project scope'];
}

function canonicalDiffToken(word){
  const w=String(word).toLowerCase();
  const aliases={web:'website',webpage:'website',webapp:'website',portal:'website',administrator:'admin',administrative:'admin',admins:'admin',sign:'login',signin:'login',authentication:'login',authenticate:'login',reservation:'booking',reservations:'booking',schedule:'booking',scheduling:'booking',appointment:'booking',appointments:'booking',checkout:'payment',payments:'payment',gateway:'payment',notification:'message',notifications:'message',alert:'message',alerts:'message',sms:'message',email:'message',deadline:'launch',delivery:'launch',deliver:'launch',go:'launch',live:'launch',release:'launch',colour:'color',catalogue:'catalog',catalogues:'catalog',customers:'customer',users:'user',students:'student',patients:'patient'};
  if(aliases[w])return aliases[w];
  if(w.endsWith('ies')&&w.length>4)return w.slice(0,-3)+'y';
  if(w.endsWith('ing')&&w.length>6)return w.slice(0,-3);
  if(w.endsWith('ed')&&w.length>5)return w.slice(0,-2);
  if(w.endsWith('s')&&w.length>4)return w.slice(0,-1);
  return w;
}
function diffTokens(text){
  // Negation and inclusion words are scope-critical: never drop them as stop words.
  const stop=new Set(['the','and','for','with','from','that','this','these','those','into','onto','where','when','while','must','should','will','can','could','would','may','might','are','is','was','were','be','been','being','a','an','of','to','in','on','by','as','at','we','our','they','their','it','its','who','what','how','do','does','did','also','need','needs','make','made','build','built','create','created','provide','provided']);
  const negation=new Set(['no','not','without','exclude','excluded','optional','required']);
  return new Set(normalizeSentence(text).split(' ').filter(w=>(w.length>2||negation.has(w))&&(!stop.has(w)||negation.has(w))).map(canonicalDiffToken));
}
function diffTokenWeight(token){
  const distinctive=new Set(['appointment','booking','payment','dashboard','admin','catalog','cart','order','tracking','launch','website','mobile','android','ios','login','message','notification','profile','registration','event','doctor','patient','student','budget','deadline']);
  return distinctive.has(token)?1.8:1;
}
function diffSimilarity(a,b){
  const A=diffTokens(a),B=diffTokens(b); if(!A.size||!B.size)return 0;
  let commonWeight=0,totalWeight=0,weightA=0,weightB=0;
  A.forEach(x=>{weightA+=diffTokenWeight(x);}); B.forEach(x=>{weightB+=diffTokenWeight(x);});
  const union=new Set([...A,...B]); union.forEach(x=>{const w=diffTokenWeight(x);totalWeight+=w;if(A.has(x)&&B.has(x))commonWeight+=w;});
  const weightedJ=totalWeight?commonWeight/totalWeight:0;
  const weightedContainment=Math.min(weightA,weightB)?commonWeight/Math.min(weightA,weightB):0;
  return 0.55*weightedJ+0.45*weightedContainment;
}
function findResegmentedEquivalent(oldItem,newItems,usedNew){
  const oldTokens=diffTokens(oldItem.text); if(oldTokens.size<4)return null;
  const candidates=newItems.filter(n=>!usedNew.has(n.i)).map(n=>({item:n,tokens:diffTokens(n.text)}))
    .filter(x=>[...x.tokens].some(t=>oldTokens.has(t)) && [...x.tokens].every(t=>oldTokens.has(t)))
    .sort((a,b)=>{
      const ca=[...a.tokens].filter(t=>oldTokens.has(t)).length;
      const cb=[...b.tokens].filter(t=>oldTokens.has(t)).length;
      return cb-ca;
    });
  const selected=[],covered=new Set();
  for(const candidate of candidates){
    const contribution=[...candidate.tokens].filter(t=>oldTokens.has(t)&&!covered.has(t));
    if(!contribution.length)continue;
    selected.push(candidate.item); contribution.forEach(t=>covered.add(t));
    if(covered.size===oldTokens.size)break;
  }
  // Treat a split/reflow as unchanged only if the new fragments preserve every
  // substantive old token and add no new scope concept. Extra concepts remain diffs.
  if(selected.length>=2&&covered.size===oldTokens.size)return selected;
  return null;
}
function compareScopeVersions(baseText, revisedText){
  const revisionQuality=validateScopeRevision(revisedText);
  if(!revisionQuality.ok){
    return {blocked:true,reason:revisionQuality.reason,baseDomain:detectProjectDomain(baseText),revisedDomain:'unvalidated',added:0,removed:0,modified:0,changes:[],baseText,revisedText,validationBlocked:true};
  }
  const baseDomain=detectProjectDomain(baseText), revisedDomain=detectProjectDomain(revisedText);
  if(baseDomain!=='general'&&revisedDomain!=='general'&&baseDomain!==revisedDomain){
    return {blocked:true,reason:`These requests appear to describe different project domains (${baseDomain} → ${revisedDomain}). Start a new brief for the new project instead of treating it as a scope revision.`,baseDomain,revisedDomain,added:0,removed:0,modified:0,changes:[],baseText,revisedText};
  }
  const oldS=splitSentences(baseText), newS=splitSentences(revisedText);
  const oldRemain=oldS.map((text,i)=>({text,i,key:normalizeSentence(text)}));
  const newRemain=newS.map((text,i)=>({text,i,key:normalizeSentence(text)}));
  const oldUsed=new Set(), newUsed=new Set(); const modified=[];
  // 1. Exact sentence matches.
  oldRemain.forEach(o=>{const exact=newRemain.find(n=>!newUsed.has(n.i)&&n.key===o.key);if(exact){oldUsed.add(o.i);newUsed.add(exact.i);}});
  // 2. Handle one old sentence being reformatted into multiple new sentences.
  // This prevents a line-break or sentence split from appearing as scope churn.
  oldRemain.filter(o=>!oldUsed.has(o.i)).forEach(o=>{
    const group=findResegmentedEquivalent(o,newRemain,newUsed);
    if(group){oldUsed.add(o.i);group.forEach(n=>newUsed.add(n.i));}
  });
  // 3. Match reworded but related clauses. Compare normalized content words with
  // containment weighting so concise paraphrases are paired as modifications.
  const candidates=[];
  oldRemain.filter(o=>!oldUsed.has(o.i)).forEach(o=>newRemain.filter(n=>!newUsed.has(n.i)).forEach(n=>{
    const score=diffSimilarity(o.text,n.text); if(score>=0.43)candidates.push({o,n,score});
  }));
  candidates.sort((a,b)=>b.score-a.score);
  candidates.forEach(c=>{if(!oldUsed.has(c.o.i)&&!newUsed.has(c.n.i)){oldUsed.add(c.o.i);newUsed.add(c.n.i);modified.push({type:'modified',before:c.o.text,after:c.n.text,similarity:c.score,matchMethod:'weighted lexical + controlled synonym matching',matchReason:'Paired because the statements share normalized scope concepts; inspect the exact wording before accepting the suggested relationship.',impacts:[...new Set([...inferImpacts(c.o.text),...inferImpacts(c.n.text)])]});}});
  const changes=[];
  modified.forEach(c=>changes.push(c));
  oldRemain.filter(o=>!oldUsed.has(o.i)).forEach(o=>changes.push({type:'removed',before:o.text,after:null,impacts:inferImpacts(o.text)}));
  newRemain.filter(n=>!newUsed.has(n.i)).forEach(n=>changes.push({type:'added',before:null,after:n.text,impacts:inferImpacts(n.text)}));
  changes.forEach(c=>{const text=[c.before,c.after].filter(Boolean).join(' ');c.impactedDeliverables=findImpactedDeliverables(text);c.linkedDecisionKeys=inferLinkedGapKeys(text);});
  return {added:changes.filter(c=>c.type==='added').length,removed:changes.filter(c=>c.type==='removed').length,modified:changes.filter(c=>c.type==='modified').length,changes,baseText,revisedText,generatedAt:new Date().toISOString(),matchingMethod:'Exact sentences, resegmentation, weighted lexical overlap and controlled synonym normalization'};
}

function renderDiff(diff){
  const root=$('changeList'); if(!root)return;
  if(diff.blocked){$('changeSummary').innerHTML='';const heading=diff.validationBlocked?'Comparison stopped — revised scope needs clearer text.':'Comparison stopped — different project detected.';root.innerHTML=`<div class="conflict-note diff-domain-warning"><b>${heading}</b><p>${escapeHtml(diff.reason)}</p><small>Baseline is preserved. No additions, removals or modifications have been recorded.</small></div>`;return;}
  $('changeSummary').innerHTML=`<div class="diff-stat"><b>${diff.added}</b><span>ADDED</span></div><div class="diff-stat"><b>${diff.removed}</b><span>REMOVED</span></div><div class="diff-stat"><b>${diff.modified}</b><span>MODIFIED</span></div>`;
  root.innerHTML=diff.changes.length?diff.changes.map(c=>`<article class="change-card ${c.type}"><div class="change-head"><span class="status-pill ${c.type==='added'?'confirmed':c.type==='removed'?'missing':'unclear'}">${c.type.toUpperCase()}</span><span class="change-impact">${c.impacts.map(escapeHtml).join(' · ')}</span></div>${c.impactedDeliverables?.length?`<p class="change-link"><b>Potential deliverables:</b> ${c.impactedDeliverables.map(escapeHtml).join(' · ')}</p>`:''}${c.linkedDecisionKeys?.length?`<p class="change-link"><b>Related decisions:</b> ${c.linkedDecisionKeys.map(k=>escapeHtml(missingPrompts.find(m=>m.key===k)?.label||k)).join(' · ')}</p>`:''}${c.before?`<p class="change-before"><b>Before</b> ${escapeHtml(c.before)}</p>`:''}${c.after?`<p class="change-after"><b>After</b> ${escapeHtml(c.after)}</p>`:''}${c.matchReason?`<p class="change-link"><b>Match explanation:</b> ${escapeHtml(c.matchReason)} (${Math.round((c.similarity||0)*100)}% lexical similarity)</p>`:''}<small>Matching is deterministic and explainable, not a semantic language model. Impact areas are rule-based suggestions; review before changing an agreed scope.</small></article>`).join(''):'<p class="success-note">No textual scope changes detected between these versions.</p>';
}

function buildQaNegativeScenario(requirement, text){
  if(/doctor directory|view doctors/.test(text)) return 'Negative test: load an empty doctor directory or a doctor record missing a field that the client has agreed is required. The interface should show a clear empty or incomplete-data state, identify what is unavailable, and must not invent or mislabel doctor information.';
  if(/appointment booking|book appointments/.test(text)) return 'Negative test: attempt to book without a required agreed field or select a slot that is no longer available. The booking must be rejected with a clear explanation, and no duplicate or invalid appointment should be created.';
  if(/booking confirmation/.test(text)) return 'Negative test: simulate a rejected booking or unavailable confirmation channel. The interface must not report a successful booking confirmation when the booking outcome is unsuccessful or unknown; show the agreed retry or fallback behaviour.';
  if(/receptionist appointment-slot dashboard|appointment-slot management/.test(text)) return 'Negative test: attempt to save an invalid slot range or perform a slot-management action without the agreed receptionist permission. Reject the action, explain the issue and preserve the previously saved availability.';
  if(/campus event discovery/.test(text)) return 'Negative test: open the event list when the source contains no available events or an event record is incomplete. Show a clear empty or unavailable state and do not display invented event details.';
  if(/event registration/.test(text)) return 'Negative test: attempt registration for an event that is full, closed or missing a required agreed registration field. Explain why registration cannot proceed and do not create a duplicate or invalid registration.';
  if(/user profile creation/.test(text)) return 'Negative test: submit a profile with a missing or invalid field that the client has marked required. Reject it with a field-specific explanation and do not create a partial or duplicate profile.';
  if(/notification delivery/.test(text)) return 'Negative test: use an invalid destination or simulate a delivery failure. Do not show a notification as delivered when the provider reports failure; preserve a clear failed or retry-needed state.';
  if(/contact|enquiry/.test(text)) return 'Negative test: submit the enquiry form with a missing or invalid required contact field. Prevent submission, identify the field that needs correction and do not create an incomplete enquiry record.';
  if(/portfolio|work gallery/.test(text)) return 'Negative test: open a portfolio item with missing or unavailable media. Show a clear fallback without breaking the gallery or inventing project details.';
  if(/service information/.test(text)) return 'Negative test: request a service page whose approved content is missing or unavailable. Show a clear empty or unavailable state instead of publishing placeholder claims as approved facts.';
  if(/mobile-friendly layout/.test(text)) return 'Negative test: open the page at a viewport narrower than the agreed minimum or with content that cannot fit. The interface must remain usable, avoid horizontal page overflow and keep important controls reachable.';
  if(/product catalogue browsing/.test(text)) return 'Negative test: open a product record with missing required information or an unavailable product. Do not show fabricated price or stock details; clearly identify the unavailable item.';
  if(/shopping cart/.test(text)) return 'Negative test: attempt to add an unavailable product or an invalid quantity to the cart. Reject the invalid change and keep the cart totals and item count consistent.';
  if(/order placement/.test(text)) return 'Negative test: attempt checkout with a missing required field or an order that cannot be accepted. Prevent order creation, explain the blocking issue and do not issue a false order reference.';
  if(/online payment/.test(text)) return 'Negative test: use the payment provider test environment to simulate a declined or cancelled payment. Do not record the order as paid and do not trigger a successful-payment state.';
  if(/order tracking/.test(text)) return 'Negative test: enter an unknown or malformed order reference. Do not expose another customer\'s order; show a neutral not-found or invalid-reference message.';
  if(/product management dashboard/.test(text)) return 'Negative test: attempt to save a product with a missing agreed required field or without the required administrator permission. Reject the change and preserve the last valid product record.';
  if(/content management panel/.test(text)) return 'Negative test: attempt to publish an empty or invalid content update, or perform it without the agreed editor permission. Explain the validation problem and preserve the last approved page content.';
  if(/administrative dashboard/.test(text)) return 'Negative test: attempt a management action with invalid data or without the role authorised by the client. Reject the action and leave existing records unchanged.';
  if(/clinic website/.test(text)) return 'Negative test: open an unavailable clinic page or load the site when doctor/booking content is unavailable. Show a clear fallback state and do not present unavailable services as working.';
  if(/business website/.test(text)) return 'Negative test: open a requested services, portfolio or contact destination whose approved content or destination is missing. Show a clear unavailable state and do not imply that an enquiry was delivered.';
  if(/e-commerce website/.test(text)) return 'Negative test: attempt to use the storefront when a required requested section is unavailable or a checkout action is invalid. Do not create an order or report a payment as successful when the operation has failed.';
  if(/mobile application/.test(text)) return 'Negative test: open the app with no available events or attempt to enter a registration with invalid required data. Show a clear recoverable state and do not create an invalid registration.';
  return `Negative test for ${requirement}: provide one invalid, missing or unavailable value that is relevant to this capability and included in the agreed scope. The product should explain the problem, reject the invalid action and preserve the last valid state.`;
}

function buildQaEdgeScenario(requirement, text){
  if(/doctor directory|view doctors/.test(text)) return 'Edge case: test the directory with zero doctors, exactly one doctor and a larger agreed list. Include a long doctor name and a missing optional field; layout and navigation should remain stable without duplicate entries.';
  if(/appointment booking|book appointments/.test(text)) return 'Edge case: attempt to book the final available slot and submit the same booking action twice in quick succession. The final slot must not be double-booked and repeated submission must not create duplicate appointments.';
  if(/booking confirmation/.test(text)) return 'Edge case: delay the confirmation response and repeat the confirmation-triggering action. The user should receive one consistent outcome, without duplicate confirmation messages or a false success state.';
  if(/receptionist appointment-slot dashboard|appointment-slot management/.test(text)) return 'Edge case: test a day with no available slots, a slot at the agreed opening/closing boundary and two overlapping slot attempts. The dashboard should preserve valid availability and prevent duplicate or conflicting slots.';
  if(/campus event discovery/.test(text)) return 'Edge case: test zero events, one event and a long list of events. Verify the empty state, long event titles and repeated navigation without duplicated or clipped cards.';
  if(/event registration/.test(text)) return 'Edge case: test registration at the last available capacity and repeat the same registration action. The system should not exceed the agreed capacity or create duplicate registrations.';
  if(/user profile creation/.test(text)) return 'Edge case: test the shortest and longest agreed valid profile values, optional fields left empty and a repeated create action. Preserve one consistent profile without duplicated records.';
  if(/notification delivery/.test(text)) return 'Edge case: test a delayed delivery response, repeated trigger and a destination at the agreed length/format boundary. Status should remain consistent and must not count one notification twice.';
  if(/contact|enquiry/.test(text)) return 'Edge case: test the shortest and longest agreed valid message, optional fields omitted and a repeated submit action. Avoid duplicate enquiries and keep the confirmation state clear.';
  if(/portfolio|work gallery/.test(text)) return 'Edge case: test an empty gallery, a single item and a long list with differently sized images. The layout should stay stable and avoid duplicate items.';
  if(/service information/.test(text)) return 'Edge case: test an empty services list, one service and a long service description. Preserve readable text, navigation and a useful empty state.';
  if(/mobile-friendly layout/.test(text)) return 'Edge case: test at the smallest and largest agreed viewport widths, rotate between orientations and increase text zoom. Keep content readable and controls reachable without horizontal page overflow.';
  if(/product catalogue browsing/.test(text)) return 'Edge case: test an empty catalogue, one product, a large catalogue, a very long product title and a product with optional details missing. Keep the browsing layout stable.';
  if(/shopping cart/.test(text)) return 'Edge case: add the same product repeatedly, remove the final item and test the agreed quantity boundary. Item count and totals should remain correct without duplicate line items unless the scope requires them.';
  if(/order placement/.test(text)) return 'Edge case: submit the final valid order, repeat the submit action and test the agreed boundary for order items. Only one order should be created for one confirmed submission.';
  if(/online payment/.test(text)) return 'Edge case: simulate a delayed provider response, repeated callback and user cancellation in the test environment. Keep payment and order states consistent and never use a live charge.';
  if(/order tracking/.test(text)) return 'Edge case: test a newly created order before its first status update, an order with a long history and repeated refreshes. Show the latest available status without duplicate entries.';
  if(/product management dashboard/.test(text)) return 'Edge case: test an empty product list, a product with the longest agreed field values and two rapid saves of the same update. Do not create duplicate product records.';
  if(/content management panel/.test(text)) return 'Edge case: save an empty optional section, a long content block and repeat the same save action. Preserve the last approved content and avoid duplicate publication.';
  if(/administrative dashboard/.test(text)) return 'Edge case: test an empty management list, the smallest and largest agreed valid record and a repeated save. Keep the displayed state and stored record consistent.';
  if(/clinic website/.test(text)) return 'Edge case: test the site with no doctor records, one doctor record, a long doctor name and a narrow mobile viewport. The patient entry points should remain visible and the empty state should be understandable.';
  if(/business website/.test(text)) return 'Edge case: test one service, an empty portfolio and a long list of work items at a narrow viewport. Navigation and contact entry points should remain usable.';
  if(/e-commerce website/.test(text)) return 'Edge case: test an empty cart, one-item checkout, a large cart and repeated checkout submission in the test environment. Keep item counts and order state consistent; never use a live charge.';
  if(/mobile application/.test(text)) return 'Edge case: test zero events, one event, a long event list and repeated registration action on the smallest supported device. Avoid duplicate registrations and clipped controls.';
  return `Edge-case test for ${requirement}: exercise the empty state, the smallest and largest agreed valid input, and the same action twice. The product should remain responsive and preserve a consistent result. Define numeric boundaries with the client where they are not stated.`;
}

function buildAcceptanceChecks(a){
  const baseChecks=a.requirements.filter(r=>r.status==='confirmed'&&r.type!=='constraint'&&r.type!=='quality'&&r.type!=='context'&&!isRequirementSupersededByClientDecision(a,r)).map(r=>{
    const t=(r.title+' '+r.evidence).toLowerCase(); let criterion;
    if(/doctor directory|view doctors/.test(t))criterion='Given the clinic website is available, verify that a patient can open the doctor directory and view the doctor information included in the approved content. The required doctor fields remain to be agreed.';
    else if(/appointment booking|book appointments/.test(t))criterion='Verify that a patient can select an available appointment slot and submit a booking. Slot rules, cancellation behaviour and double-booking expectations must be agreed separately.';
    else if(/appointment-slot management|admin.*appointment slots/.test(t))criterion='Verify that the receptionist/admin can create or update appointment-slot availability and that the updated availability is reflected in the booking flow. Exact permissions remain to be confirmed.';
    else if(/booking confirmation/.test(t))criterion='Verify that a successful appointment booking produces the confirmation behaviour agreed with the client. Delivery channel and message content remain to be confirmed.';
    else if(/campus event discovery/.test(t))criterion='Verify that a student can find and view the campus events made available in the approved event data. Search/filter behaviour is not assumed unless separately agreed.';
    else if(/event registration/.test(t))criterion='Verify that a student can submit a registration for an available event and receive a recorded registration outcome. Capacity and cancellation rules remain to be confirmed.';
    else if(/user profile creation/.test(t))criterion='Verify that a student/user can create and view a profile using the fields and account rules approved by the client. Authentication and privacy details remain to be confirmed.';
    else if(/notification delivery/.test(t))criterion='Verify that the stated notification is triggered for the agreed event and reaches the agreed destination. Channel, timing and provider remain to be confirmed.';
    else if(/service information/.test(t))criterion='Verify that visitors can open the consulting-services content supplied and approved for publication.';
    else if(/portfolio|work gallery/.test(t))criterion='Verify that visitors can view the work/portfolio items supplied and approved for publication.';
    else if(/contact|enquiry/.test(t))criterion='Verify that a visitor can submit the agreed contact/enquiry details and that the submission reaches the destination approved by the client.';
    else if(/mobile-friendly layout/.test(t))criterion='Verify the website layout at the screen sizes and devices explicitly agreed with the client. The supported breakpoint list and pass criteria must be confirmed before marking this check Passed.';
    else if(/product catalogue browsing/.test(t))criterion='Verify that a customer can browse the clothing products and view the product information supplied by the business.';
    else if(/shopping cart/.test(t))criterion='Verify that a customer can add a selected product to the cart, see the selected item and quantity, and update or remove it if those controls are in the approved scope.';
    else if(/order placement/.test(t))criterion='Verify that a customer can submit an order from the approved checkout flow and receive an order reference or outcome. Required checkout fields remain to be confirmed.';
    else if(/online payment/.test(t))criterion='Verify the payment flow using the payment provider and success/failure behaviours selected by the client. Do not use a live charge during testing.';
    else if(/order tracking/.test(t))criterion='Verify that a customer can retrieve the status of an order using the tracking method approved by the client.';
    else if(/receptionist appointment-slot dashboard/.test(t))criterion='Verify that the receptionist can open the appointment administration area, create or update available appointment slots, and see the updated availability reflected in the patient booking flow. Exact role permissions remain to be confirmed.';
    else if(/product management dashboard/.test(t))criterion='Verify that the authorised administrator can add a product, update its details and confirm the saved product appears in the customer catalogue. Permission details and required product fields remain to be agreed.';
    else if(/content management panel/.test(t))criterion='Verify that an administrator can update a page or service-content item, save the change and see the approved content reflected on the public-facing website.';
    else if(/administrative dashboard/.test(t)&&/appointment/.test(t))criterion='Verify that the receptionist/admin can view and manage appointment slots as explicitly requested.';
    else if(/administrative dashboard/.test(t)&&/product/.test(t))criterion='Verify that an authorised administrator can add, update and view product records as stated in the request. Permission details remain to be agreed.';
    else if(/administrative dashboard/.test(t)&&/content/.test(t))criterion='Verify that an administrator can update website content and that the saved content is reflected in the public-facing page.';
    else if(/administrative dashboard/.test(t))criterion='Verify that the administrative dashboard exposes the management capability explicitly stated in the linked source requirement. The detailed actions and permissions must be agreed before this check is finalised.';
    else if(/e-commerce website/.test(t)){const paymentInScope=!((a.clientDecisions||[]).some(d=>d.state==='client-confirmed'&&d.gapKey==='integrations'&&/\b(?:no|without|exclude(?:d)?|not required|not needed)\s+(?:any\s+)?(?:online\s+)?payments?\b|\b(?:online\s+)?payments?\s+(?:are|is)\s+not\s+(?:required|needed|in scope)\b/.test(String(d.answer||'').toLowerCase())));criterion=`Verify that the clothing storefront opens on the agreed browser/device targets and provides access to the explicitly requested catalogue, cart, order${paymentInScope?', payment':''} and tracking workflows. Confirm supported devices.${paymentInScope?' Use the agreed payment test environment; never use a live charge.':' Online payments are excluded from this first-release QA scope by the client-reported decision.'}`;}
    else if(/clinic website/.test(t))criterion='Verify that a patient can open the clinic website and reach the doctor directory and appointment-booking entry points. Approved content, browser/device support and completion criteria remain to be agreed.';
    else if(/business website/.test(t))criterion='Verify that a visitor can open the consulting business website and reach the services, portfolio and contact entry points explicitly requested. Content approval and enquiry destination remain to be confirmed.';
    else if(/mobile application/.test(t))criterion='Verify that the mobile app launches on the agreed mobile platform and exposes the requested campus-event discovery and registration entry points. Supported operating systems and device coverage remain to be confirmed.';
    else if(/website|web application/.test(t))criterion='Verify that the website opens on the agreed platform and exposes the first-release workflows explicitly stated in the source request. Browser/device coverage and completion criteria remain to be confirmed.';
    else criterion=`Verify the explicitly stated capability: ${r.title}. Define the observable input, expected outcome and test data with the client before marking this check Passed.`;
    return {requirementId:r.id,requirement:r.title,evidence:r.evidence,criterion,requirementType:r.type||'functional'};
  });
  return baseChecks.flatMap(base=>[
    { ...base,id:makeId('qa'),scenarioType:'positive',scenarioLabel:'Positive path',scenarioPurpose:`Main user completes the requested ${base.requirement.toLowerCase()} behaviour using valid, agreed information.`,criterion:base.criterion,approved:false,result:'Not tested',notes:'' },
    { ...base,id:makeId('qa'),scenarioType:'negative',scenarioLabel:'Negative path',scenarioPurpose:`Check how ${base.requirement.toLowerCase()} responds to invalid, missing or unavailable data without creating an incorrect result.`,criterion:buildQaNegativeScenario(base.requirement,(base.requirement+' '+base.evidence).toLowerCase()),approved:false,result:'Not tested',notes:'' },
    { ...base,id:makeId('qa'),scenarioType:'edge',scenarioLabel:'Edge case',scenarioPurpose:`Check empty, boundary and repeated-action behaviour relevant to ${base.requirement.toLowerCase()}.`,criterion:buildQaEdgeScenario(base.requirement,(base.requirement+' '+base.evidence).toLowerCase()),approved:false,result:'Not tested',notes:'' }
  ]);
}
function calculateQaCoverage(a, checks){
  const eligible=(a?.requirements||[]).filter(r=>r.status==='confirmed'&&r.type!=='constraint'&&r.type!=='quality'&&r.type!=='context'&&!isRequirementSupersededByClientDecision(a,r));
  const covered=new Set((checks||[]).map(c=>c.requirementId));
  const scenarioTypes=['positive','negative','edge'];
  const complete=eligible.filter(r=>scenarioTypes.every(type=>(checks||[]).some(c=>c.requirementId===r.id&&c.scenarioType===type))).length;
  const executed=(checks||[]).filter(c=>c.result==='Passed'||c.result==='Failed').length;
  const passed=(checks||[]).filter(c=>c.result==='Passed').length;
  const failed=(checks||[]).filter(c=>c.result==='Failed').length;
  return {eligible:eligible.length,covered:eligible.filter(r=>covered.has(r.id)).length,complete,expected:eligible.length*3,checks:(checks||[]).length,executed,passed,failed,notTested:(checks||[]).filter(c=>c.result==='Not tested').length,coverage:eligible.length?Math.round(complete/eligible.length*100):0,passRate:executed?Math.round(passed/executed*100):0};
}
function renderAcceptanceState(){
  const root=$('acceptanceList'); if(!root)return;
  const unresolved=currentAnalysis?getUnresolvedQaItems(currentAnalysis):[];
  const metrics=calculateQaCoverage(currentAnalysis,acceptanceChecks);
  const summary=$('qaSummary');
  if(summary){
    summary.innerHTML=`<div class="qa-metric-grid"><div class="qa-metric"><b>${metrics.coverage}%</b><span>REQUIREMENT COVERAGE</span></div><div class="qa-metric"><b>${metrics.complete}/${metrics.eligible}</b><span>FULL 3-SCENARIO SETS</span></div><div class="qa-metric"><b>${metrics.passed}</b><span>PASSED</span></div><div class="qa-metric"><b>${metrics.failed}</b><span>FAILED</span></div><div class="qa-metric"><b>${metrics.notTested}</b><span>NOT TESTED</span></div><div class="qa-metric"><b>${metrics.passRate}%</b><span>PASS RATE OF EXECUTED</span></div></div><div class="qa-coverage-track"><span style="width:${metrics.coverage}%"></span></div><p class="mapping-note">Coverage means each confirmed functional requirement has positive, negative and edge-case suggestions. Test execution status is tracked separately; generated checks are not proof that the product passed them.</p>`;
  }
  const checkHtml=acceptanceChecks.map((c,i)=>`<article class="qa-card"><div class="qa-card-head"><span class="qa-id">QA-${String(i+1).padStart(2,'0')} · ${escapeHtml(c.scenarioLabel||'Positive path')}</span><span class="status-pill ${c.approved?'confirmed':'unclear'}">${c.approved?'REVIEWED':'SUGGESTED'}</span></div><label class="micro-label">LINKED REQUIREMENT</label><b>${escapeHtml(c.requirement)}</b><label class="micro-label">SOURCE EVIDENCE</label><blockquote>${escapeHtml(c.evidence)}</blockquote><p class="mapping-note">${escapeHtml(c.scenarioPurpose||'Review this scenario against the confirmed requirement.')}</p><label class="micro-label" for="qaCriterion-${c.id}">TEST SCENARIO · EDITABLE</label><textarea id="qaCriterion-${c.id}" data-qa-criterion="${c.id}" rows="3">${escapeHtml(c.criterion)}</textarea><div class="qa-control-row"><select data-qa-result="${c.id}" aria-label="Test result for ${escapeHtml(c.requirement)} ${escapeHtml(c.scenarioLabel||'')}"><option ${c.result==='Not tested'?'selected':''}>Not tested</option><option ${c.result==='Passed'?'selected':''}>Passed</option><option ${c.result==='Failed'?'selected':''}>Failed</option></select><button class="secondary-button" data-qa-approve="${c.id}">${c.approved?'Reviewed ✓':'Mark reviewed'}</button></div><input class="qa-notes" data-qa-notes="${c.id}" value="${escapeHtml(c.notes)}" placeholder="Optional test notes" aria-label="Test notes"/></article>`).join('');
  const tbdHtml=unresolved.length?`<div class="tbd-block"><b>REMAINING — TO BE DEFINED</b><p>These items are not used to generate acceptance commitments because they are not confirmed.</p>${unresolved.map(r=>`<div class="tbd-row"><span>${escapeHtml(r.title)}</span><span>TBD</span></div>`).join('')}</div>`:'';
  root.innerHTML=(checkHtml||'<p class="empty-state">No confirmed functional requirements are available. Review the evidence register and confirm only what the client explicitly stated.</p>')+tbdHtml;
  $('qaCount').textContent=acceptanceChecks.length;
}
function buildQAPackText(a, checks){
  const m=calculateQaCoverage(a,checks||[]);
  const lines=['BRIEFREADY — REQUIREMENT-LINKED QA PACK','',`Generated: ${new Date().toLocaleString()}`,`Project request: ${a?.text||''}`,'',`Requirement coverage: ${m.covered}/${m.eligible} requirements represented; ${m.coverage}% have complete positive/negative/edge scenario sets.`,`Execution: ${m.executed} executed; ${m.passed} passed; ${m.failed} failed; ${m.notTested} not tested.`,`Pass rate of executed checks: ${m.passRate}%`,'','GENERATED CHECKS',...(checks?.length?checks.flatMap((c,i)=>[`${i+1}. [${(c.scenarioLabel||'Positive path').toUpperCase()}] ${c.requirement}`,`   Source: “${c.evidence}”`,`   Scenario: ${c.criterion}`,`   Human reviewed: ${c.approved?'Yes':'No'}`,`   Test result: ${c.result||'Not tested'}`,`   Notes: ${c.notes||'None'}`,'']):['No checks generated.']), 'UNRESOLVED / TBD',...(a?getUnresolvedQaItems(a).map(r=>`- ${gapTitle(r)}: TBD`):['No analysis loaded.']), '', 'Important: Coverage measures scenario suggestion completeness, not product quality. A generated check is not considered passed until someone executes and records the result. Checks are not client-approved acceptance criteria until reviewed and agreed.'];
  return lines.join('\n');
}
function exportQAPack(){
  downloadText('BriefReady_Requirement_Linked_QA_Pack.txt',buildQAPackText(currentAnalysis,acceptanceChecks));
}

function downloadText(filename,text){const blob=new Blob([text],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function runAnalysis(){const text=$('requestInput').value.trim();const err=$('errorMessage');if(text.length<25){err.style.display='block';err.textContent='Please enter a more detailed request (at least 25 characters) so the analysis has enough context.';return;}if(text.length>12000){err.style.display='block';err.textContent='The request exceeds the 12,000-character limit.';return;}const previousText=currentAnalysis?.text||'';err.style.display='none';currentAnalysis=analyzeRequest(text);replyProposals=[];acceptanceChecks=[];latestDiff=null;if(!baselineSnapshot||previousText!==text)baselineSnapshot=createSnapshot(text);$('revisionInput').value='';$('replyText').value='';renderResults(currentAnalysis);persistSessionState();}
function updateStatus(id,status){if(!currentAnalysis)return;const r=currentAnalysis.requirements.find(x=>x.id===id);if(!r)return;r.status=status;currentAnalysis.counts.confirmed=currentAnalysis.requirements.filter(x=>x.status==='confirmed').length;currentAnalysis.counts.unclear=currentAnalysis.requirements.filter(x=>x.status==='unclear').length;currentAnalysis.counts.missing=currentAnalysis.missing.length+currentAnalysis.requirements.filter(x=>x.status==='missing').length;if(acceptanceChecks.length)acceptanceChecks=reconcileAcceptanceChecks(currentAnalysis,acceptanceChecks);renderResults(currentAnalysis);persistSessionState();}
function showToast(message){const t=$('toast');t.textContent=message;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2400);}

// Core request-to-brief workflow
$('analyzeBtn').addEventListener('click',runAnalysis);
$('reanalyzeBtn').addEventListener('click',runAnalysis);
$('requestInput').addEventListener('input',()=>{$('charCount').textContent=$('requestInput').value.length.toLocaleString()+' / 12,000 characters';});
$('clearBtn').addEventListener('click',()=>{$('requestInput').value='';$('charCount').textContent='0 / 12,000 characters';$('errorMessage').style.display='none';$('requestInput').focus();});
document.querySelectorAll('.sample-chip').forEach(btn=>btn.addEventListener('click',()=>{$('requestInput').value=samples[btn.dataset.sample];$('charCount').textContent=$('requestInput').value.length+' / 12,000 characters';$('requestInput').focus();showToast('Sample request loaded. Select Analyse when ready.');}));
$('examplesBtn').addEventListener('click',()=>{document.querySelector('.samples').scrollIntoView({behavior:'smooth',block:'center'});showToast('Choose one of the sample requests.');});
$('newAnalysisBtn').addEventListener('click',()=>{window.scrollTo({top:0,behavior:'smooth'});$('requestInput').focus();});
$('copyBriefBtn').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('briefOutput').value);$('copyStatus').textContent='Brief copied to clipboard.';showToast('Project brief copied.');}catch(e){$('briefOutput').select();document.execCommand('copy');$('copyStatus').textContent='Brief selected/copied. If needed, use Ctrl+C.';}});
$('downloadBriefBtn').addEventListener('click',()=>{downloadText('BriefReady_Project_Brief.txt',$('briefOutput').value);showToast('Text brief exported.');});
$('copyQuestionsBtn').addEventListener('click',async()=>{if(!currentAnalysis){showToast('Analyse a request first.');return;}const resolved=new Set((currentAnalysis.clientDecisions||[]).filter(d=>d.state==='client-confirmed').map(d=>d.gapKey));const qs=currentAnalysis.questions.filter(q=>!q.key||!resolved.has(q.key)).map((q,i)=>`${i+1}. [${q.priority}] ${q.text}`).join('\n');try{await navigator.clipboard.writeText(qs);showToast('Open client questions copied.');}catch(e){showToast('Select the question text and copy it manually.');}});

// Round 1 Improvement 1 — Client Reply Loop & Conflict Resolver
$('mapReplyBtn').addEventListener('click',()=>{
  if(!currentAnalysis){showToast('Analyse a project request first.');return;}
  const reply=$('replyText').value.trim(); if(reply.length<2){showToast("Paste the client's actual reply before mapping.");return;}
  const replyQuality=validateReplySegment(reply);
  if(!replyQuality.ok){showToast(replyQuality.reason);return;}
  const selected=$('replyGapSelect').value||'auto';
  const mapped=mapClientReply(reply,selected);
  const seen=new Set(replyProposals.filter(p=>p.state!=='rejected').map(p=>`${p.gapKey||'unmapped'}::${normalizeSentence(p.answer)}`));
  const unique=mapped.filter(p=>{const key=`${p.gapKey||'unmapped'}::${normalizeSentence(p.answer)}`;if(seen.has(key))return false;seen.add(key);return true;});
  if(!unique.length){showToast('These reply statements are already in the review list; duplicates were not added.');return;}
  replyProposals=[...replyProposals,...unique];renderReplyProposals();showToast(`${unique.length} new reply segment(s) reviewed. Confirm each mapping manually.`);
});
$('replyResultList').addEventListener('input',e=>{
  const field=e.target.closest('[data-reply-resolution]');if(!field)return;
  const idx=Number(field.dataset.replyResolution),p=replyProposals[idx];if(!p)return;
  p.resolutionNote=field.value;
  const confirmButton=field.closest('.decision-card')?.querySelector('[data-reply-confirm]');
  if(confirmButton)confirmButton.disabled=field.value.trim().length<8||!p.gapKey;
});
$('replyResultList').addEventListener('click',e=>{
  const review=e.target.closest('[data-reply-review]'); const confirm=e.target.closest('[data-reply-confirm]'); const reject=e.target.closest('[data-reply-reject]'); const map=e.target.closest('[data-reply-map]');
  if(map){const idx=Number(map.dataset.replyMap),p=replyProposals[idx],select=$(`replyManual-${idx}`),key=select?.value;if(!p||!key){showToast('Choose the decision this reply statement answers.');return;}const quality=validateReplySegment(p.answer);if(!quality.ok){showToast(quality.reason);return;}const topic=validateReplyTopic(key,p.answer);if(!topic.ok){showToast(topic.reason);return;}const gap=missingPrompts.find(m=>m.key===key);if(!gap)return;p.gapKey=key;p.gapTitle=gap.label;p.mappingMode='manual';p.state='proposed';p.mappingNote='Manually mapped by the reviewer. Confirm the client intended this answer for the selected decision.';p.conflicts=detectReplyConflicts(key,p.answer,currentAnalysis.text,currentAnalysis.clientDecisions||[]);p.conflictReviewed=false;p.resolutionNote='';renderReplyProposals();persistSessionState();showToast('Manual mapping applied. Review any conflict before confirming.');return;}
  if(review){const p=replyProposals[Number(review.dataset.replyReview)];if(p){p.conflictReviewed=true;p.resolutionNote='';renderReplyProposals();showToast('Enter the client clarification before confirming this conflict.');}}
  if(confirm){const p=replyProposals[Number(confirm.dataset.replyConfirm)];const outcome=recordClientDecision(currentAnalysis,p);if(!outcome.ok){showToast(outcome.reason);return;}if(acceptanceChecks.length)acceptanceChecks=reconcileAcceptanceChecks(currentAnalysis,acceptanceChecks);renderResults(currentAnalysis);renderReplyProposals();persistSessionState();showToast(outcome.previous?'Client decision updated. Previous value retained in the audit trail.':'Client-reported decision recorded with source history.');}
  if(reject){const idx=Number(reject.dataset.replyReject),p=replyProposals[idx];if(p&&currentAnalysis){currentAnalysis.decisionHistory=currentAnalysis.decisionHistory||[];currentAnalysis.decisionHistory.push({id:makeId('decision-event'),gapKey:p.gapKey||null,gapTitle:p.gapTitle||'Unmapped client reply',action:'rejected',previousAnswer:'',answer:p.answer,resolutionNote:'Proposal rejected by reviewer; no scope change was applied.',sourceReply:p.sourceReply||p.answer,confirmedAt:new Date().toISOString()});}replyProposals.splice(idx,1);renderReplyProposals();persistSessionState();showToast('Proposal rejected; no scope change was applied. The review action was retained.');}
});
$('clearReplyBtn').addEventListener('click',()=>{$('replyText').value='';replyProposals=[];renderReplyProposals();showToast('Reply review cleared. Confirmed decisions remain in the brief.');});

// Round 1 Improvement 2 — Scope Version Diff & Change Impact
$('saveBaselineBtn').addEventListener('click',()=>{if(!currentAnalysis){showToast('Analyse a project request first.');return;}baselineSnapshot=createSnapshot(currentAnalysis.text);latestDiff=null;$('changeList').innerHTML='<p class="empty-state">Baseline saved. Paste a revised scope to compare changes.</p>';$('changeSummary').innerHTML='';renderVersionState();persistSessionState();showToast('Current request saved as the comparison baseline.');});
$('compareVersionsBtn').addEventListener('click',()=>{if(!baselineSnapshot){showToast('Save a baseline first.');return;}const revised=$('revisionInput').value.trim();const quality=validateScopeRevision(revised);if(!quality.ok){latestDiff=null;renderDiff({blocked:true,reason:quality.reason,added:0,removed:0,modified:0,changes:[]});persistSessionState();showToast(quality.reason);return;}latestDiff=compareScopeVersions(baselineSnapshot.text,revised);renderDiff(latestDiff);persistSessionState();showToast(latestDiff.blocked?`Comparison blocked: ${latestDiff.reason}`:'Scope comparison complete. Review impacts before accepting changes.');});
$('revisionInput').addEventListener('input',()=>{if(latestDiff&&!isScopeDiffCurrent(latestDiff,$('revisionInput').value))invalidateScopeDiff('Revision text changed after the last comparison. Compare again before promoting it.');});
function invalidateScopeDiff(message){latestDiff=null;$('changeSummary').innerHTML='';$('changeList').innerHTML=`<p class="empty-state">${escapeHtml(message)}</p>`;}
$('promoteRevisionBtn').addEventListener('click',()=>{const revised=$('revisionInput').value.trim();if(!latestDiff){showToast('Compare the current revision first.');return;}if(!isScopeDiffCurrent(latestDiff,revised)){invalidateScopeDiff('Revision text changed after the last comparison. Compare again before promoting it.');showToast('The revision changed after comparison. Compare it again before promotion.');return;}if(latestDiff.blocked){showToast('Cannot promote a different project as a scope revision. Start a new brief instead.');return;}if(!revised)return;baselineSnapshot=createSnapshot(revised);currentAnalysis=analyzeRequest(revised);replyProposals=[];acceptanceChecks=[];latestDiff=null;$('requestInput').value=revised;$('charCount').textContent=revised.length+' / 12,000 characters';$('revisionInput').value='';renderResults(currentAnalysis);persistSessionState();showToast('Revised scope is now the active working baseline.');});

// Round 1 Improvement 3 — Acceptance Criteria & QA Pack
$('generateQaBtn').addEventListener('click',()=>{if(!currentAnalysis){showToast('Analyse a project request first.');return;}acceptanceChecks=acceptanceChecks.length?reconcileAcceptanceChecks(currentAnalysis,acceptanceChecks):buildAcceptanceChecks(currentAnalysis);renderAcceptanceState();persistSessionState();showToast(`${acceptanceChecks.length} requirement-linked scenario(s) ready. Existing reviewer edits and results were preserved.`);});
$('acceptanceList').addEventListener('input',e=>{const id=e.target.dataset.qaCriterion||e.target.dataset.qaNotes;if(!id)return;const c=acceptanceChecks.find(x=>x.id===id);if(!c)return;if(e.target.dataset.qaCriterion)c.criterion=e.target.value;if(e.target.dataset.qaNotes)c.notes=e.target.value;});
$('acceptanceList').addEventListener('change',e=>{const id=e.target.dataset.qaResult;if(id){const c=acceptanceChecks.find(x=>x.id===id);if(c)c.result=e.target.value;renderAcceptanceState();persistSessionState();}});
$('acceptanceList').addEventListener('click',e=>{const btn=e.target.closest('[data-qa-approve]');if(!btn)return;const c=acceptanceChecks.find(x=>x.id===btn.dataset.qaApprove);if(c){c.approved=!c.approved;renderAcceptanceState();persistSessionState();showToast(c.approved?'Acceptance check marked reviewed.':'Review flag removed.');}});
$('exportQaBtn').addEventListener('click',()=>{if(!currentAnalysis){showToast('Analyse a project request first.');return;}exportQAPack();showToast('Acceptance and QA pack exported.');});

// Sidebar navigation to the three added workbenches
const scrollLinks={replyNav:'replyModule',changeNav:'changeModule',qaNav:'qaModule'};
Object.entries(scrollLinks).forEach(([buttonId,targetId])=>$(buttonId)?.addEventListener('click',()=>{if(!currentAnalysis){showToast('Analyse a request to unlock the scope workbenches.');$('inputPanel').scrollIntoView({behavior:'smooth'});return;}$(targetId).scrollIntoView({behavior:'smooth',block:'start'});}));

document.addEventListener('change',e=>{
  if(e.target.matches('[data-status-id]'))updateStatus(e.target.dataset.statusId,e.target.value);
  if(e.target.matches('[data-deliverable-id]')){const d=currentAnalysis?.deliverables.find(x=>x.id===e.target.dataset.deliverableId);if(d){d.done=e.target.checked;e.target.closest('.check-row').classList.toggle('done',d.done);$('briefOutput').value=buildBrief(currentAnalysis);}}
});
$('addDeliverableBtn').addEventListener('click',()=>{if(!currentAnalysis)return;const value=prompt('Enter a deliverable to add to the checklist:');if(value&&value.trim()){currentAnalysis.deliverables.push({id:makeId('del'),text:value.trim(),done:false,source:'Manually added by reviewer'});renderResults(currentAnalysis);persistSessionState();showToast('Deliverable added.');}});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='enter'&&document.activeElement===$('requestInput'))runAnalysis();if(e.key.toLowerCase()==='n'&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)){e.preventDefault();$('requestInput').focus();}});


// Tab-scoped recovery: normal refreshes restore the active draft and review state.
// The data remains in sessionStorage for this tab only and is not sent to a server.
function persistSessionState(){
  try{
    if(!window.sessionStorage)return;
    const payload={version:1,savedAt:new Date().toISOString(),requestDraft:$('requestInput')?.value||'',replyDraft:$('replyText')?.value||'',revisionDraft:$('revisionInput')?.value||'',briefDraft:$('briefOutput')?.value||'',currentAnalysis,baselineSnapshot,latestDiff,replyProposals,acceptanceChecks};
    window.sessionStorage.setItem(SESSION_STORAGE_KEY,JSON.stringify(payload));
  }catch(error){console.warn('BriefReady session recovery is unavailable in this browser session.',error);}
}
function restoreSessionState(){
  try{
    const raw=window.sessionStorage?.getItem(SESSION_STORAGE_KEY); if(!raw)return false;
    const saved=JSON.parse(raw); if(!saved||saved.version!==1)return false;
    let restoreWarning='';
    let removedInvalidActiveDecision=false;
    currentAnalysis=saved.currentAnalysis||null;
    if(currentAnalysis){
      currentAnalysis.clientDecisions=currentAnalysis.clientDecisions||[];currentAnalysis.decisionHistory=currentAnalysis.decisionHistory||[];currentAnalysis.deliverables=currentAnalysis.deliverables||[];currentAnalysis.requirements=currentAnalysis.requirements||[];
      const invalidDecisions=currentAnalysis.clientDecisions.filter(d=>!validateReplySegment(d.answer).ok);
      if(invalidDecisions.length){
        removedInvalidActiveDecision=true;
        currentAnalysis.clientDecisions=currentAnalysis.clientDecisions.filter(d=>validateReplySegment(d.answer).ok);
        invalidDecisions.forEach(d=>currentAnalysis.decisionHistory.push({id:makeId('decision-event'),gapKey:d.gapKey||null,gapTitle:d.gapTitle||'Prior client reply',action:'invalid-prior-answer-quarantined',previousAnswer:d.answer||'',answer:'',resolutionNote:'A prior session contained unreadable reply text. It was removed from active scope during V10.1 input validation; review and re-enter the actual client answer.',sourceReply:d.sourceReply||d.answer||'',confirmedAt:new Date().toISOString()}));
        restoreWarning='An unreadable answer from an earlier session was removed from active scope. Re-enter the actual client wording.';
      }
    }
    baselineSnapshot=saved.baselineSnapshot||null;latestDiff=saved.latestDiff||null;
    replyProposals=Array.isArray(saved.replyProposals)?saved.replyProposals:[];acceptanceChecks=Array.isArray(saved.acceptanceChecks)?saved.acceptanceChecks:[];
    const priorProposalCount=replyProposals.length;
    replyProposals=replyProposals.filter(p=>validateReplySegment(p.answer).ok);
    if(replyProposals.length!==priorProposalCount)restoreWarning='An unreadable draft reply from an earlier session was removed. Paste the actual client wording to continue.';
    if(baselineSnapshot&&!validateScopeRevision(baselineSnapshot.text).ok){baselineSnapshot=null;latestDiff=null;restoreWarning='An invalid saved scope baseline was cleared. Analyse a complete project request and save a new baseline.';}
    if(latestDiff&&!validateScopeRevision(latestDiff.revisedText||'').ok){latestDiff=null;restoreWarning='An obsolete or invalid saved comparison was cleared. Your original baseline remains unchanged.';}
    $('requestInput').value=saved.requestDraft||currentAnalysis?.text||'';
    $('charCount').textContent=$('requestInput').value.length.toLocaleString()+' / 12,000 characters';
    const replyDraft=saved.replyDraft||''; $('replyText').value=replyDraft&&validateReplySegment(replyDraft).ok?replyDraft:'';
    const revisionDraft=saved.revisionDraft||''; $('revisionInput').value=revisionDraft&&validateScopeRevision(revisionDraft).ok?revisionDraft:'';
    if(currentAnalysis){renderResults(currentAnalysis);if(saved.briefDraft)$('briefOutput').value=removedInvalidActiveDecision?buildBrief(currentAnalysis):saved.briefDraft;renderReplyProposals();renderVersionState();if(latestDiff)renderDiff(latestDiff);renderAcceptanceState();}
    if(restoreWarning)showToast(restoreWarning);
    return Boolean(currentAnalysis||saved.requestDraft);
  }catch(error){console.warn('Saved BriefReady session could not be restored.',error);return false;}
}

// Expose deterministic helpers for the local test harness. No server or external API is used.
window.BriefReadyTest = {analyzeRequest,buildBrief,detectRequestConflicts,matchGapForAnswer,splitReplySegments,validateReplySegment,validateScopeRevision,mapClientReply,recordClientDecision,detectReplyConflicts,compareScopeVersions,diffSimilarity,diffTokens,buildAcceptanceChecks,calculateQaCoverage,buildQAPackText,getUnresolvedQaItems,isScopeDiffCurrent,reconcileAcceptanceChecks};

// Persist after user edits/actions and recover after a browser refresh in the same tab.
document.addEventListener('input',persistSessionState);
document.addEventListener('change',persistSessionState);
document.addEventListener('click',()=>{persistSessionState();});
window.addEventListener('beforeunload',persistSessionState);
if(restoreSessionState())showToast('Your previous tab session was restored.');
