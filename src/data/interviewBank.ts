import { InterviewQuestion, InterviewTrackId } from '../types';

export const INTERVIEW_TRACKS: {
  id: InterviewTrackId;
  label: string;
  shortLabel: string;
  summary: string;
  keyNumbers: string[];
}[] = [
  {
    id: 'sales',
    label: 'Sales & Client Solutions',
    shortLabel: 'Sales',
    summary: 'Pitch ROI clearly, run C-level discovery, win big enterprise deals, and grow accounts.',
    keyNumbers: ['50+ clients at Merkle', '$600K+ pipeline at Searce', '100% retention & 2x ROI at Netcore'],
  },
  {
    id: 'technical',
    label: 'Technical / Data & AI',
    shortLabel: 'Tech & AI',
    summary: 'Explain CDP, Cloud, ML, and GenAI in simple business English backed by your real projects.',
    keyNumbers: ['Google GenAI Leader 2026', 'Vertex AI + Dialogflow PoC', '95% accuracy Churn ML'],
  },
  {
    id: 'leadership',
    label: 'Leadership & Management',
    shortLabel: 'Leadership',
    summary: 'Share your calm, data-backed leadership style, cross-country teamwork, and coaching wins.',
    keyNumbers: ['Hogan 100% Ambition · 97% Inquisitive', 'Six Seconds EQ Strength', '17+ yrs across 5 ASEAN + India'],
  },
];

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  /* =========================================================================
     TRACK 1: SALES & CLIENT SOLUTIONS (5 QUESTIONS)
  ========================================================================= */
  {
    id: 'sales-intro',
    track: 'sales',
    trackLabel: 'Sales & Client Solutions',
    shortTitle: '90-Second Career Pitch',
    question: 'Tell me about yourself and why you fit a Data & AI Sales Director role.',
    whyTheyAsk: 'They want a clear 90-second story connecting your sales results, Data & AI skills, and client value.',
    targetDurationSec: 90,
    framework: 'BLUF',
    cues: [
      { label: 'Bottom Line (Who You Are)', guidance: 'State your 17+ years, MBA, and focus on Data & AI client solutions.', durationSec: 20 },
      { label: '3 Proof Wins', guidance: 'Share Merkle, Searce ($600K pipeline), and Netcore (100% retention, 2x ROI).', durationSec: 45 },
      { label: 'Why Here Now', guidance: 'Say how you turn complex tech into simple ROI for their clients.', durationSec: 25 },
    ],
    proofPoints: [
      '17+ years in CRM, MarTech, CDP, Cloud, and AI across Vietnam, India, and ASEAN.',
      'Currently Enterprise Sales Director at Dentsu - Merkle, advising 50+ clients.',
      'Built $600K+ pipeline & $120K+ new revenue at Searce; 100% retention & 2x ROI at Netcore.',
      'Hands-on in Python, SQL, BigQuery, Vertex AI; Google GenAI Leader certified (2026).',
    ],
    modelParts: [
      {
        step: '1. Bottom Line',
        text: 'I am a Data and AI client solutions leader with an MBA and over 17 years of experience across Vietnam, India, and ASEAN. My core strength is simple: I turn messy customer data and AI tools into clear revenue growth.',
      },
      {
        step: '2. Proof Wins',
        text: 'Today at Dentsu Merkle, I advise over 50 enterprise clients on CDP, Salesforce, and Google AI. Before that, at Searce, I built over 600 thousand dollars in pipeline and closed 120 thousand dollars in new revenue across five new Vietnam clients. Earlier at Netcore, I kept 100 percent account retention and helped clients double their marketing ROI.',
      },
      {
        step: '3. Bridge to Role',
        text: 'Because I also build hands-on with Python, BigQuery, and Vertex AI, I speak both business and tech. I am excited to bring this mix to grow enterprise accounts and deliver real client value on your team.',
      },
    ],
    wordSwaps: [
      { weak: 'I did many things in sales and tech', strong: 'I bridge enterprise sales and hands-on Data & AI', tip: 'Sounds focused and senior.' },
      { weak: 'I helped clients get better results', strong: 'I helped clients double their marketing ROI', tip: 'Always attach a real number.' },
      { weak: 'I know a bit of coding', strong: 'I am hands-on in Python, SQL, and Vertex AI', tip: 'Own your real technical skill.' },
    ],
    followUpTip: 'Keep your voice calm and pause 1 full second before saying "$600 thousand" and "100 percent retention" so the numbers land.',
  },
  {
    id: 'sales-big-deal',
    track: 'sales',
    trackLabel: 'Sales & Client Solutions',
    shortTitle: 'Winning a Deal from Scratch',
    question: 'Tell me about a tough market or big sales pipeline you built from zero.',
    whyTheyAsk: 'They want to see how you hunt new business, partner with teams, and close deals when the brand is new.',
    targetDurationSec: 90,
    framework: 'STAR',
    cues: [
      { label: 'Situation', guidance: 'Explain entering Vietnam for Searce with low local brand awareness.', durationSec: 20 },
      { label: 'Action', guidance: 'Partnered with Google Cloud, ran events (80% attendance), led tailored PoCs.', durationSec: 45 },
      { label: 'Result', guidance: '5 new clients, $600K+ pipeline, $120K+ revenue, first Databricks deal.', durationSec: 25 },
    ],
    proofPoints: [
      'Searce (Aug 2023 – Dec 2024): Built $600K+ pipeline & $120K+ new revenue in Vietnam.',
      'Won 5 new logos across Banking, Retail, Startup, and Web3/Gaming.',
      'Closed Searce’s first Databricks services deal in Vietnam.',
      'Co-ran Google Cloud events with 80% attendance and grew accounts by 25%.',
    ],
    modelParts: [
      {
        step: '1. Situation & Goal',
        text: 'When I joined Searce as Lead Cloud Consultant, we needed to win new Data and AI enterprise clients in Vietnam, where our local brand was still growing.',
      },
      {
        step: '2. Clear Actions',
        text: 'First, I worked closely with Google Cloud sales teams to map top accounts in banking, retail, and startups. Second, we ran focused customer events that hit 80 percent target attendance. Third, instead of pitching generic slides, I led fast, practical PoCs—such as a banking voice and chat bot on Vertex AI and Dialogflow.',
      },
      {
        step: '3. Business Result',
        text: 'Within 16 months, I built over 600 thousand dollars in pipeline, won five new Vietnam clients, and brought in over 120 thousand dollars in new revenue—including Searce’s very first Databricks deal in Vietnam.',
      },
    ],
    wordSwaps: [
      { weak: 'It was very hard to sell at first', strong: 'We entered the market with low local awareness', tip: 'Professional, calm framing.' },
      { weak: 'We showed them some demos', strong: 'I led fast, practical PoCs tied to their pain points', tip: 'Shows consultative selling.' },
      { weak: 'We got a few new customers', strong: 'We won five new enterprise clients and our first Databricks deal', tip: 'Specific wins build trust.' },
    ],
    followUpTip: 'If they ask "What made the client say yes?", mention that you showed a clear Phase 1 ROI in under 90 days.',
  },
  {
    id: 'sales-roi-objection',
    track: 'sales',
    trackLabel: 'Sales & Client Solutions',
    shortTitle: 'Handling Price & ROI Objections',
    question: 'A client says CDP or AI is too expensive and ROI is unclear. How do you handle it?',
    whyTheyAsk: 'Enterprise buyers almost always push back on cost. They test if you cut price or prove value.',
    targetDurationSec: 75,
    framework: 'PREP',
    cues: [
      { label: 'Point', guidance: 'Never fight on price first—bring the talk back to the cost of doing nothing.', durationSec: 15 },
      { label: 'Reason & Steps', guidance: 'Start small with 1–2 high-ROI use cases (churn or repeat purchase).', durationSec: 30 },
      { label: 'Example & Close', guidance: 'Share Fahasa 20x ROI / Netcore 2x ROI and propose a 90-day pilot.', durationSec: 30 },
    ],
    proofPoints: [
      'At Dentsu Merkle, you build ROI business cases for churn, CLV, and next-best-offer.',
      'At Netcore, Fahasa achieved 20x ROI on Smartech; overall 2x marketing ROI & 20% CLTV boost.',
      'Phased roadmap reduces upfront risk and wins CFO buy-in.',
    ],
    modelParts: [
      {
        step: '1. Point (Acknowledge & Reframe)',
        text: 'First, I agree with the client: they should never buy tech without clear ROI. Instead of cutting price right away, I show them the hidden cost of waiting—like wasted ad spend and lost repeat buyers.',
      },
      {
        step: '2. Practical Method',
        text: 'Next, I break the project into phases. We pick just one or two fast-win use cases—such as stopping customer churn or boosting repeat orders—and build a simple ROI model with their own numbers.',
      },
      {
        step: '3. Proof & Next Step',
        text: 'For example, at Netcore, we used targeted personalization to help clients double their marketing ROI and even reach 20x ROI for a major retail brand like Fahasa. Once a CFO sees a small Phase 1 pay for Phase 2, the budget conversation becomes much easier.',
      },
    ],
    wordSwaps: [
      { weak: 'Our product is worth the money', strong: 'Let us compare the project cost to the cost of wasted marketing spend', tip: 'Shifts from cost to ROI.' },
      { weak: 'Maybe we can give a discount', strong: 'Let us start with one high-impact Phase 1 use case', tip: 'Protects deal value.' },
      { weak: 'Other clients liked it', strong: 'Clients doubled marketing ROI and lifted customer lifetime value by 20 percent', tip: 'CFO-ready proof.' },
    ],
    followUpTip: 'Keep your tone warm and curious, never defensive—just like your Six Seconds emotional control strength.',
  },
  {
    id: 'sales-discovery',
    track: 'sales',
    trackLabel: 'Sales & Client Solutions',
    shortTitle: 'Running C-Level Discovery',
    question: 'How do you run a discovery workshop with C-level, marketing, and IT leaders?',
    whyTheyAsk: 'Senior enterprise deals fail when business and IT disagree. They want your clear workshop structure.',
    targetDurationSec: 75,
    framework: 'PREP',
    cues: [
      { label: 'Point', guidance: 'Start with business pain, not product features.', durationSec: 15 },
      { label: '3 Workshop Steps', guidance: '1) Map pain & data gaps, 2) Rank use cases by impact/effort, 3) Agree roadmap.', durationSec: 35 },
      { label: 'Real Proof', guidance: '10+ C-level workshops across 50+ retail, pharma, and electronics clients at Merkle.', durationSec: 25 },
    ],
    proofPoints: [
      'Ran 10+ C-level discovery & design workshops at Dentsu - Merkle.',
      'Advised 50+ enterprises in retail, pharma, and consumer electronics.',
      'Turned business goals into prioritized use-case backlogs and phased roadmaps.',
    ],
    modelParts: [
      {
        step: '1. Core Rule',
        text: 'In a C-level workshop, I never start with a product demo. I start with business problems—like scattered customer data, low repeat purchase, or rising ad costs.',
      },
      {
        step: '2. Simple 3-Step Flow',
        text: 'At Merkle, across more than 10 executive workshops, I follow three simple steps. First, marketing and leadership agree on the top two revenue goals. Second, IT and data leads map where the data lives—like POS, e-commerce, loyalty, and CRM. Third, we rank use cases by business impact and effort so everyone signs off on one clear Phase 1 roadmap.',
      },
      {
        step: '3. Why It Works',
        text: 'When marketing, IT, and leadership build the roadmap together in one room, deals move faster and delivery has far fewer surprises.',
      },
    ],
    wordSwaps: [
      { weak: 'I ask them what they want to buy', strong: 'I diagnose where customer data breaks and where revenue leaks', tip: 'Consultative doctor mindset.' },
      { weak: 'We make a big plan', strong: 'We rank use cases by impact and effort into a phased roadmap', tip: 'Concrete executive language.' },
      { weak: 'Both teams talk to each other', strong: 'Marketing and IT align on one shared Phase 1 goal', tip: 'Crisp and clear.' },
    ],
    followUpTip: 'Count on your fingers as you say "First… Second… Third…"—it makes your answer effortless to follow.',
  },
  {
    id: 'sales-retention',
    track: 'sales',
    trackLabel: 'Sales & Client Solutions',
    shortTitle: 'Retention & Account Expansion',
    question: 'How do you keep clients long-term and grow revenue inside existing accounts?',
    whyTheyAsk: 'SaaS and consulting teams care deeply about net revenue retention, renewals, and upsell.',
    targetDurationSec: 75,
    framework: 'STAR',
    cues: [
      { label: 'Situation', guidance: 'Managed enterprise SaaS accounts at Netcore and key accounts at Searce/Merkle.', durationSec: 15 },
      { label: 'Action', guidance: 'Fast go-live, regular KPI business reviews, and sharing early wins.', durationSec: 35 },
      { label: 'Result', guidance: '100% retention, 35% account growth, 9 go-lives, 3 case studies in 3 months.', durationSec: 25 },
    ],
    proofPoints: [
      'Netcore: 100% account retention, 35% existing account growth, 9 customer go-lives.',
      'Published 3 client success stories in 3 consecutive months (30% DAU growth, 20% CLTV boost).',
      'Searce: 25% account growth via upsell and cross-sell.',
      'Merkle: Client Partner for a leading FMCG brand on Adobe Commerce + Data/CXM.',
    ],
    modelParts: [
      {
        step: '1. Mindset',
        text: 'For me, signing the contract is Day 1, not the finish line. Retention and expansion happen only when clients see clear business numbers after go-live.',
      },
      {
        step: '2. How I Execute',
        text: 'At Netcore, I led nine smooth customer go-lives and ran regular KPI reviews tracking open rates, daily active users, and marketing ROI. Instead of waiting until renewal month, I brought new optimization ideas every quarter and bridged client needs directly to our tech team.',
      },
      {
        step: '3. Measured Impact',
        text: 'That discipline delivered 100 percent account retention, 35 percent growth inside existing accounts, and three published client case studies in three straight months. I later used the same playbook at Searce to drive 25 percent account growth.',
      },
    ],
    wordSwaps: [
      { weak: 'I kept a good relationship with clients', strong: 'I tied every quarterly review to measurable business KPIs', tip: 'Results beat vague friendliness.' },
      { weak: 'They renewed because they were happy', strong: 'We earned 100 percent retention and 35 percent expansion', tip: 'Use exact proof.' },
      { weak: 'I sold them extra products', strong: 'I expanded accounts by solving the next high-value use case', tip: 'Value-led growth.' },
    ],
    followUpTip: 'End clearly on "25 percent account growth" with downward vocal inflection—do not trail off.',
  },

  /* =========================================================================
     TRACK 2: TECHNICAL / DATA & AI (5 QUESTIONS)
  ========================================================================= */
  {
    id: 'tech-cdp-simple',
    track: 'technical',
    trackLabel: 'Technical / Data & AI',
    shortTitle: 'Explain CDP in Simple English',
    question: 'How would you explain a Customer Data Platform (CDP) and Single Customer View to a non-technical CEO?',
    whyTheyAsk: 'This tests if you truly understand CDP architecture AND can explain it without confusing jargon.',
    targetDurationSec: 75,
    framework: 'BLUF',
    cues: [
      { label: 'Simple Definition', guidance: 'One clean profile per customer combining store, web, app, and loyalty.', durationSec: 20 },
      { label: 'How It Works (3 Steps)', guidance: 'Collect data -> Match & clean IDs -> Activate personalized offers.', durationSec: 30 },
      { label: 'Business Payoff', guidance: 'Higher repeat purchase, lower wasted ad spend, better churn prediction.', durationSec: 25 },
    ],
    proofPoints: [
      'Designed CDP Single Customer View at Merkle unifying POS, e-commerce, loyalty, and CRM.',
      'Platforms: Salesforce Data Cloud, Marketing Cloud, Google BigQuery, Vertex AI.',
      'Use cases: Segmentation, churn prediction, CLV, next-best-offer, automation.',
    ],
    modelParts: [
      {
        step: '1. Simple Picture',
        text: 'Today, most companies see one shopper as four different strangers—one in the physical store, one on the website, one in the loyalty app, and one in customer service. A CDP fixes that by putting all those pieces into one clean Single Customer View.',
      },
      {
        step: '2. Three Simple Steps',
        text: 'It works in three steps. First, it pulls data from POS, e-commerce, loyalty, and CRM into platforms like Salesforce Data Cloud or BigQuery. Second, it matches phone numbers, emails, and IDs to remove duplicates. Third, it sends smart customer segments back to marketing and sales tools in real time.',
      },
      {
        step: '3. Business Value',
        text: 'The payoff is immediate: you stop sending random discounts to everyone, spot customers about to leave, and send the right next offer at the right time.',
      },
    ],
    wordSwaps: [
      { weak: 'It ingests omnichannel schemas for deterministic identity resolution', strong: 'It pulls store, web, and loyalty data and matches them into one clean profile', tip: 'Simple English wins CEOs.' },
      { weak: 'It helps marketing do personalization', strong: 'It sends the right next offer and stops wasted discount spend', tip: 'Tied directly to money.' },
      { weak: 'It is a big database', strong: 'It connects clean customer profiles directly to daily marketing and sales action', tip: 'Shows why CDP != basic DB.' },
    ],
    followUpTip: 'If an engineer asks deeper follow-ups, you can mention identity resolution rules, consent/governance, and batch vs. streaming feeds.',
  },
  {
    id: 'tech-hands-on-ml',
    track: 'technical',
    trackLabel: 'Technical / Data & AI',
    shortTitle: 'Your Hands-On AI / ML Project',
    question: 'Walk me through a hands-on AI or Machine Learning project you personally built or delivered.',
    whyTheyAsk: 'They want proof you do not just sell buzzwords—you understand data, models, evaluation, and UAT.',
    targetDurationSec: 90,
    framework: 'STAR',
    cues: [
      { label: 'Problem & Goal', guidance: 'Pick Banking Conversational AI PoC (Searce) OR Churn Prediction (95% acc / 90% recall).', durationSec: 20 },
      { label: 'Tech & Trade-Offs', guidance: 'Explain data prep, model/platform choice, and why recall mattered more than accuracy.', durationSec: 45 },
      { label: 'Outcome', guidance: 'Clear accuracy/recall or successful banking UAT + business action.', durationSec: 25 },
    ],
    proofPoints: [
      'Searce Banking PoC & UAT: Conversational AI built with Google Vertex AI + Dialogflow.',
      'Customer Churn ML Project: 95–96% accuracy and 90% recall so banks catch at-risk users early.',
      'Food Delivery Time Prediction Capstone: Compared Logistic Regression, SVM, Random Forest, Boosting + GridSearchCV.',
      'Stack: Python (Pandas, Scikit-learn, TensorFlow, PyTorch), SQL, BigQuery, Vertex AI.',
    ],
    modelParts: [
      {
        step: '1. Business Problem',
        text: 'I will share two quick examples—one enterprise AI delivery and one hands-on ML model. In banking, keeping a customer is much cheaper than winning a new one, so spotting churn early is critical.',
      },
      {
        step: '2. Hands-On Approach',
        text: 'In my hands-on churn prediction project in Python, I cleaned customer behavior data, handled class imbalance, and tested multiple models. Instead of only chasing accuracy, I focused on recall—because missing a customer who is about to leave costs the bank real revenue. The final model reached 95 percent accuracy and 90 percent recall. Similarly, at Searce, I delivered a real Banking Conversational AI PoC and UAT using Google Vertex AI and Dialogflow.',
      },
      {
        step: '3. Takeaway',
        text: 'Both taught me the same lesson: a great model is useless unless it connects to a clear business action—like a retention call or faster banking support.',
      },
    ],
    wordSwaps: [
      { weak: 'I trained a model and it had good accuracy', strong: 'I focused on 90 percent recall so we would not miss at-risk customers', tip: 'Shows real ML judgment.' },
      { weak: 'We used Google AI tools', strong: 'We delivered a banking PoC and UAT on Vertex AI and Dialogflow', tip: 'Concrete stack + stage.' },
      { weak: 'I ran some Python scripts', strong: 'I cleaned the features, compared models, and tuned parameters with GridSearchCV', tip: 'Clear engineering fluency.' },
    ],
    followUpTip: 'Be ready to explain in one simple sentence why Recall matters for churn: "Missing a leaving customer costs more than sending one extra check-in message."',
  },
  {
    id: 'tech-bridge',
    track: 'technical',
    trackLabel: 'Technical / Data & AI',
    shortTitle: 'Bridging Tech & Executives',
    question: 'How do you bridge technical engineering teams and non-technical business stakeholders?',
    whyTheyAsk: 'This is the #1 job of a Solutions Leader—preventing miscommunication between sales, clients, and engineers.',
    targetDurationSec: 75,
    framework: 'PREP',
    cues: [
      { label: 'Point', guidance: 'Act as a two-way translator: business KPIs for engineers, simple impact for executives.', durationSec: 15 },
      { label: 'How You Do It', guidance: 'Write clear SRS / use-case specs, join architecture reviews, demo early.', durationSec: 35 },
      { label: 'Proof Story', guidance: 'VNDirect demo at PeopleStrong + Vietcombank $0.6M Pentana rollout + Merkle teams.', durationSec: 25 },
    ],
    proofPoints: [
      'Praised at PeopleStrong for owning the VNDirect demo with zero routed technical questions.',
      'Rolled out $0.6M+ Vietcombank Pentana GRC/Audit software writing SRS & risk plans.',
      'Coordinate PMs, developers, and CRM/data leads daily at Dentsu - Merkle.',
    ],
    modelParts: [
      {
        step: '1. Point',
        text: 'I act as a two-way translator so business teams and engineers never talk past each other.',
      },
      {
        step: '2. Method',
        text: 'With executives, I translate architecture—like BigQuery, Databricks, or Salesforce Data Cloud—into three simple things: timeline, risk, and business ROI. With engineers, I translate vague client wishes into clear requirements, data inputs, and acceptance criteria so they do not waste weeks guessing.',
      },
      {
        step: '3. Proof',
        text: 'For example, when I rolled out the 600-thousand-dollar risk and audit platform at Vietcombank, I worked in Agile sprints across consultants, banking leaders, and developers—flagging risks early and keeping requirements clear. Later at PeopleStrong, I even ran complex enterprise demos like VNDirect end-to-end without needing to bounce basic tech questions back to engineering.',
      },
    ],
    wordSwaps: [
      { weak: 'I pass messages between client and IT', strong: 'I turn business goals into clear technical specs and turn tech trade-offs into simple ROI choices', tip: 'Active leadership, not a messenger.' },
      { weak: 'I help them avoid problems', strong: 'I flag delivery risks early and propose clear mitigation plans', tip: 'Matches your Auditime PMO win.' },
      { weak: 'I understand both sides', strong: 'I speak both boardroom KPIs and hands-on data architecture', tip: 'Memorable phrasing.' },
    ],
    followUpTip: 'Mention how you document decisions in writing right after every alignment call.',
  },
  {
    id: 'tech-genai-vs-ml',
    track: 'technical',
    trackLabel: 'Technical / Data & AI',
    shortTitle: 'GenAI vs. Classic ML Choices',
    question: 'A client wants Generative AI for everything. How do you advise when to use GenAI vs. classic ML?',
    whyTheyAsk: 'Smart AI leaders stop clients from wasting money on LLMs when simple analytics or ML works better.',
    targetDurationSec: 75,
    framework: 'PREP',
    cues: [
      { label: 'Point', guidance: 'Pick the simplest tool that solves the problem safely and cheaply.', durationSec: 15 },
      { label: 'Clear Rule', guidance: 'Classic ML for numbers/predictions; GenAI + RAG for text, voice, search, content.', durationSec: 35 },
      { label: 'Governance & Example', guidance: 'Mention clean data, IBM Trustworthy AI / guardrails, and a clear client example.', durationSec: 25 },
    ],
    proofPoints: [
      'Google Cloud Generative AI Leader Certified (2026) & VietAI Advanced NLP Merit (2025).',
      'IBM Building a Trustworthy AI Enterprise Solution certificate.',
      'Hands-on with RAG Agents, Gemini, Vertex AI, and classic Scikit-learn ML models.',
    ],
    modelParts: [
      {
        step: '1. Direct Rule',
        text: 'I always tell clients: do not start with the newest AI tool—start with the problem. Use the simplest, safest model that delivers the ROI.',
      },
      {
        step: '2. Simple Split',
        text: 'I use a clear rule of thumb. If the goal is predicting numbers—like customer churn, delivery time, or lifetime value—classic Machine Learning on clean structured data is faster, cheaper, and easier to explain. If the goal is reading documents, answering customer questions, or creating personalized content, then Generative AI with RAG is the right fit.',
      },
      {
        step: '3. Trust & Safety',
        text: 'And for enterprise clients, I always build in guardrails—like grounding answers in verified company data, privacy checks, and human review—so the AI stays trustworthy.',
      },
    ],
    wordSwaps: [
      { weak: 'GenAI is not good for everything', strong: 'Classic ML wins on structured predictions; GenAI wins on unstructured language tasks', tip: 'Crisp, authoritative contrast.' },
      { weak: 'We need to make sure AI does not lie', strong: 'We ground GenAI with RAG on verified company data and add human guardrails', tip: 'Accurate and simple.' },
      { weak: 'It costs too much to run LLMs', strong: 'Classic ML gives lower cost and clearer explainability for tabular data', tip: 'Executive-grade clarity.' },
    ],
    followUpTip: 'If asked about RAG, explain in 1 line: "RAG lets the AI look up the company’s real documents before answering, so it does not guess."',
  },
  {
    id: 'tech-learning',
    track: 'technical',
    trackLabel: 'Technical / Data & AI',
    shortTitle: 'Staying Hands-On in Tech',
    question: 'Your background spans business and sales—how do you keep your technical Data & AI skills sharp?',
    whyTheyAsk: 'AI changes every 6 months. They want to know if you actually practice or only read headlines.',
    targetDurationSec: 75,
    framework: 'BLUF',
    cues: [
      { label: 'Bottom Line', guidance: 'Follow "Unlearn, Learn, Relearn" through formal study + real building.', durationSec: 15 },
      { label: 'Structured Study', guidance: 'Aegis PGP Data Science, HarvardX Python ML, VietAI NLP Merit 2025, Google GenAI 2026.', durationSec: 30 },
      { label: 'Real Building', guidance: 'Built AI chatbot for Dear Our Community, Renewgo Data Science, TCB x HUST Hackathon.', durationSec: 30 },
    ],
    proofPoints: [
      'Hogan Learning Approach 94% ("Unlearn, Learn, Relearn").',
      '2025–2026: Google Cloud GenAI Leader (2026), Google Advanced Data Analytics (2026), VietAI Advanced NLP Merit (2025).',
      '2025 Hands-on: Dear Our Community AI chatbot, Renewgo EV startup Data Scientist, TCB x HUST Hackathon Finalist.',
      'Vibe-coding tools: Cursor, Claude Code, Gemini.',
    ],
    modelParts: [
      {
        step: '1. Core Habit',
        text: 'My personal rule is "Unlearn, Learn, Relearn." I never rely on slides alone—I combine structured study with real hands-on building every year.',
      },
      {
        step: '2. Structured Proof',
        text: 'After my MBA, I completed a Postgraduate Program in Data Science with IBM in Mumbai, then kept upgrading with HarvardX Machine Learning in Python, VietAI Advanced NLP with Merit in 2025, and Google Cloud Generative AI Leader in 2026.',
      },
      {
        step: '3. Real Projects',
        text: 'More importantly, I apply it. In 2025, I built an AI chatbot for Dear Our Community, worked as a Data Scientist for the electric motorbike startup Renewgo, and reached the final round of the Techcombank and HUST Hackathon. Today I also use modern AI coding tools like Cursor and Claude Code to prototype ideas fast.',
      },
    ],
    wordSwaps: [
      { weak: 'I like learning new technology', strong: 'I follow "Unlearn, Learn, Relearn" by pairing certifications with real prototypes', tip: 'Action beats interest.' },
      { weak: 'I took many online courses', strong: 'I earned VietAI Advanced NLP with Merit and Google GenAI Leader in 2026', tip: 'Highlight top recent proof.' },
      { weak: 'I try to code sometimes', strong: 'I build real prototypes using Python, BigQuery, and AI coding tools', tip: 'Confident and direct.' },
    ],
    followUpTip: 'Smile warmly when you say "Unlearn, Learn, Relearn"—it is your signature phrase remembered by your former CSO.',
  },

  /* =========================================================================
     TRACK 3: LEADERSHIP & MANAGEMENT (5 QUESTIONS)
  ========================================================================= */
  {
    id: 'lead-style',
    track: 'leadership',
    trackLabel: 'Leadership & Management',
    shortTitle: 'Your Leadership Style',
    question: 'How would you describe your leadership and management style?',
    whyTheyAsk: 'They want to know how you lead teams, make decisions, and treat people—not generic textbook words.',
    targetDurationSec: 75,
    framework: 'BLUF',
    cues: [
      { label: 'Core Summary', guidance: 'Clear goals, data-backed decisions, and calm people-first coaching.', durationSec: 20 },
      { label: 'How You Work (DiSC + Hogan)', guidance: 'Structured and decisive (DiSC C-D), high drive and curiosity, calm under stress.', durationSec: 30 },
      { label: 'Team Proof', guidance: 'Managed consultants & sales engineers at PeopleStrong; cross-functional squads at Merkle.', durationSec: 25 },
    ],
    proofPoints: [
      'Hogan HPI: 100% Ambition, 97% Inquisitive, 97% Sociability, 94% Learning, 74% Adjustment.',
      'DiSC C-D (Formalist & Creative): Data-backed structure + decisive ownership.',
      'Six Seconds EQ: High Emotional Control, Intrinsic Motivation, Noble Goals.',
      'Managed consultants & sales engineers at PeopleStrong; ran full P&L in Mumbai (2014–2018).',
    ],
    modelParts: [
      {
        step: '1. Clear Headline',
        text: 'I describe my leadership style as structured, data-backed, and calm. I set clear goals with my team, let people own their work, and stay steady when pressure rises.',
      },
      {
        step: '2. Backed by Self-Awareness',
        text: 'In formal leadership assessments like Hogan and DiSC, my strongest traits are high drive, curiosity, and structured decision-making—paired with strong emotional control. In practice, that means I use facts to set priorities, listen carefully to both business and tech voices, and make clear calls instead of letting projects stall.',
      },
      {
        step: '3. In Action',
        text: 'Whether leading sales engineers across ASEAN at PeopleStrong or coordinating PMs and data leads at Merkle, my goal is the same: remove blockers, coach people to grow, and own the final outcome together.',
      },
    ],
    wordSwaps: [
      { weak: 'I am a friendly but strict manager', strong: 'I combine high standards and clear structure with calm coaching', tip: 'Mature executive phrasing.' },
      { weak: 'I like to use data for decisions', strong: 'I align teams around shared facts and clear priorities', tip: 'Action-focused.' },
      { weak: 'I help my team when they need me', strong: 'I remove blockers early and coach people to own outcomes', tip: 'Shows real leadership.' },
    ],
    followUpTip: 'Mentioning Hogan/DiSC/EQ briefly shows rare executive self-awareness—keep it simple and practical, not academic.',
  },
  {
    id: 'lead-pressure',
    track: 'leadership',
    trackLabel: 'Leadership & Management',
    shortTitle: 'Staying Calm Under Pressure',
    question: 'Tell me about a time you stayed calm during a tough negotiation or difficult business year.',
    whyTheyAsk: 'Senior leaders face missed targets, angry clients, and sudden pivots. They check your emotional steadiness.',
    targetDurationSec: 90,
    framework: 'STAR',
    cues: [
      { label: 'Situation', guidance: 'Tough Vietnam enterprise market year or complex multi-party negotiation.', durationSec: 20 },
      { label: 'Action', guidance: 'Stayed calm (EQ), wore multiple hats (sales, solutioning, PM), kept focus on next win.', durationSec: 45 },
      { label: 'Result', guidance: 'Built ~$200K pipeline, 50+ leads/quarter with Talentnet, earned executive trust.', durationSec: 25 },
    ],
    proofPoints: [
      'Six Seconds EQ #1 Strength: "Control and Choose Own Emotions" (Advance/Expertise).',
      'Don Phan (Google Cloud): Praised your calm confidence in complex negotiations.',
      'Tony Jayakumar (PeopleStrong): Praised owning all outcomes & pivoting across sales, solutioning, and PM in a tough year.',
      'Result: ~$200K commercial pipeline and 50+ qualified leads/quarter with partner Talentnet.',
    ],
    modelParts: [
      {
        step: '1. Situation',
        text: 'During a very tough year expanding PeopleStrong in Vietnam, enterprise budgets froze and our small local team had to compete against big global vendors.',
      },
      {
        step: '2. Calm Action',
        text: 'Instead of panicking or blaming the market, I relied on my core habit: control my emotions first, then focus on what I can change. I stepped up across sales, solution design, and project coordination. I partnered closely with Talentnet, localized our demos for Vietnam buyers, and ran calm, fact-based negotiations with skeptical stakeholders.',
      },
      {
        step: '3. Result',
        text: 'We generated over 50 qualified leads per quarter and built a 200-thousand-dollar commercial pipeline. Even more importantly, senior leaders noted that I owned the outcomes calmly without finger-pointing—a habit I still bring to high-stakes negotiations today.',
      },
    ],
    wordSwaps: [
      { weak: 'I did not get angry or stressed', strong: 'I stayed calm, separated facts from emotion, and focused on next actions', tip: 'Shows intentional EQ.' },
      { weak: 'I had to do extra work', strong: 'I stepped in across sales, solutioning, and delivery to keep momentum moving', tip: 'Highlights ownership.' },
      { weak: 'My boss liked my attitude', strong: 'Partners and leaders trusted me to steady complex negotiations', tip: 'External credibility.' },
    ],
    followUpTip: 'Slow your speaking pace slightly to ~125 WPM on this answer—your voice should physically sound calm while telling a story about calm!',
  },
  {
    id: 'lead-weakness',
    track: 'leadership',
    trackLabel: 'Leadership & Management',
    shortTitle: 'Honest Weakness & Growth',
    question: 'What is one weakness or watch-out in your leadership style, and how do you manage it?',
    whyTheyAsk: 'They test honesty and coachability. Fake weaknesses ("I work too hard") fail immediately.',
    targetDurationSec: 75,
    framework: 'STAR',
    cues: [
      { label: 'Honest Watch-Out', guidance: 'Going too deep into details or being too polite when a direct call is needed (DiSC C-D).', durationSec: 20 },
      { label: 'Concrete Fix', guidance: 'Use 80/20 timeboxes, delegate details, and open hard talks with a direct BLUF point.', durationSec: 35 },
      { label: 'Visible Progress', guidance: 'Faster executive meetings and stronger ownership from team members.', durationSec: 20 },
    ],
    proofPoints: [
      'DiSC Evolution: Moved from C-S (2021) to C-D (2023) — growing stronger in decisive action.',
      'Self-aware watch-outs from Leadership Deck: avoid over-detailing & over-diplomacy under pressure.',
      'CIO Vietnam Coaching Program (2021) & Empathy Leadership Program (2023).',
    ],
    modelParts: [
      {
        step: '1. Honest Watch-Out',
        text: 'Because I have a data and quality-focused profile, my natural watch-out is diving too deep into small details—or being too polite when a fast, direct pushback is needed.',
      },
      {
        step: '2. System I Built to Fix It',
        text: 'After my DiSC and CIO leadership coaching, I put two simple rules in place. First, I use an 80-20 rule: I align on the goal and key risks, then trust specialists to own the small details. Second, in tough talks, I lead with one clear, respectful headline in the first 20 seconds instead of softening the message.',
      },
      {
        step: '3. Growth Proof',
        text: 'That shift helped me move from a cautious style to a more decisive C-D leadership profile—making my executive updates shorter and helping my teams move faster.',
      },
    ],
    wordSwaps: [
      { weak: 'Sometimes I am a perfectionist', strong: 'My watch-out is going too deep into technical details when an 80-20 decision is faster', tip: 'Real, concrete, believable.' },
      { weak: 'I try to be more direct now', strong: 'I lead tough updates with one clear, respectful headline in the first 20 seconds', tip: 'Shows a real habit.' },
      { weak: 'I am working on it', strong: 'I built two clear rules that already shortened my executive updates', tip: 'Shows measurable progress.' },
    ],
    followUpTip: 'Keep your tone relaxed and matter-of-fact—owning a real watch-out with a real system makes you sound like a true Director.',
  },
  {
    id: 'lead-cross-culture',
    track: 'leadership',
    trackLabel: 'Leadership & Management',
    shortTitle: 'Leading Across Cultures',
    question: 'How do you lead and collaborate across different countries and cultures?',
    whyTheyAsk: 'Regional roles fail when leaders assume one communication style fits every country.',
    targetDurationSec: 75,
    framework: 'PREP',
    cues: [
      { label: 'Point', guidance: 'Listen first, adapt communication style, align everyone on one shared KPI.', durationSec: 15 },
      { label: 'Real Experience', guidance: '6+ years living/working in Mumbai (India) + 5 ASEAN markets (VN, SG, ID, TH, PH).', durationSec: 35 },
      { label: 'Concrete Impact', guidance: '50+ ASEAN customers & 25+ PoCs at PeopleStrong; $0.5M+ trade P&L in India.', durationSec: 25 },
    ],
    proofPoints: [
      'Lived and worked in Mumbai, India for 6+ years (MBA, Country Director P&L $0.5M+, 100+ clients).',
      'Delivered solutions for 50+ customers across Vietnam, Indonesia, Philippines, Thailand, and Singapore.',
      'Colleague Sheetal Bhat praised your deep cross-cultural fluency across India, Indonesia, and Vietnam.',
    ],
    modelParts: [
      {
        step: '1. Core Principle',
        text: 'Leading across cultures starts with listening first, respecting local decision habits, and aligning everyone on one clear business goal.',
      },
      {
        step: '2. Real Experience',
        text: 'I spent over six years studying and running a half-million-dollar trade P&L in Mumbai, India, and later led HR tech solutions for over 50 customers across Vietnam, Singapore, Indonesia, Thailand, and the Philippines. I learned quickly that a direct pitch that works in Singapore needs more relationship-building in Vietnam or Indonesia.',
      },
      {
        step: '3. Practical Habit',
        text: 'So when I lead regional teams, I localize our pitch and demos, confirm next steps in writing so nothing is lost in translation, and make sure local partners feel respected and heard.',
      },
    ],
    wordSwaps: [
      { weak: 'I worked with many foreigners', strong: 'I led P&L and client teams across India and five ASEAN markets', tip: 'Senior regional scope.' },
      { weak: 'People in different countries are different', strong: 'I adapt between direct executive pacing and relationship-first trust building', tip: 'Specific cultural intelligence.' },
      { weak: 'We communicated well', strong: 'We localized demos and confirmed shared KPIs in writing', tip: 'Clear execution.' },
    ],
    followUpTip: 'Mentioning your 6+ years in Mumbai plus 5 ASEAN countries is a huge differentiator—own it proudly.',
  },
  {
    id: 'lead-mentoring',
    track: 'leadership',
    trackLabel: 'Leadership & Management',
    shortTitle: 'Coaching & Growing People',
    question: 'How do you onboard, coach, and grow new team members or partners?',
    whyTheyAsk: 'Directors scale through other people, not just personal heroics. They want your repeatable coaching method.',
    targetDurationSec: 75,
    framework: 'STAR',
    cues: [
      { label: 'Situation', guidance: 'Scaling new joiners and local partner teams (Talentnet) at PeopleStrong & Searce.', durationSec: 15 },
      { label: 'Action', guidance: '3-step coaching: Show -> Co-pilot -> Let them lead; built reusable playbooks.', durationSec: 35 },
      { label: 'Result', guidance: '10+ train-the-trainer programs, faster ramp-up, reusable AI/analytics playbooks.', durationSec: 25 },
    ],
    proofPoints: [
      'Delivered 10+ train-the-trainer programs for new joiners and partners at PeopleStrong.',
      'Built engineering playbooks and reusable AI/analytics components at Searce.',
      'Completed CIO Leadership Coaching & 28-Day Empathy Leadership Program.',
    ],
    modelParts: [
      {
        step: '1. Coaching Formula',
        text: 'I coach new team members using a simple three-step path: first I show them, second we co-pilot together, and third they lead while I give crisp feedback.',
      },
      {
        step: '2. Real Execution',
        text: 'At PeopleStrong, we needed new joiners and our Vietnam partner Talentnet to pitch and demo complex SaaS modules fast. I built clear training guides and ran over 10 train-the-trainer sessions. Later at Searce, I also helped build reusable playbooks so the whole team could scale AI and analytics use cases without starting from scratch.',
      },
      {
        step: '3. Result',
        text: 'People ramped up much faster, partners could qualify leads independently, and the team felt supported rather than micromanaged.',
      },
    ],
    wordSwaps: [
      { weak: 'I taught them how to do the job', strong: 'I used a show, co-pilot, and lead coaching path', tip: 'Memorable 3-step framework.' },
      { weak: 'I made some training slides', strong: 'I delivered 10+ train-the-trainer sessions and reusable playbooks', tip: 'Shows scalable impact.' },
      { weak: 'They got better over time', strong: 'Partners qualified leads independently and new joiners ramped up faster', tip: 'Tied to business output.' },
    ],
    followUpTip: 'Keep each sentence short (under 18 words) so your coaching story sounds crisp and structured.',
  },
];
