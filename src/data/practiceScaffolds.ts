export interface VocabUpgrade {
  basic: string;
  articulate: string;
  meaning: string;
  example: string;
}

export interface SentenceSlot {
  stepLabel: string;
  connectorOptions: string[];
  placeholder: string;
  sampleFill: string;
}

export interface DayPracticeScaffold {
  readingTitle: string;
  readingScenario: string;
  problemQuestion: string;
  frameworkStepsSummary: string[];
  sentenceSlots: SentenceSlot[];
  vocabUpgrades: VocabUpgrade[];
}

export const DAY_SCAFFOLDS: Record<number, DayPracticeScaffold> = {
  1: {
    readingTitle: 'Reading Case: The First-Impression Problem',
    readingScenario:
      'In a cross-team kickoff, two colleagues introduce themselves. The first rushes through ten disconnected details with "um" and "basically," leaving listeners unsure what she actually leads. The second takes one calm breath, states her current focus in one crisp sentence, shares one real problem she enjoys solving, and explains what she is sharpening this month.',
    problemQuestion:
      'How do you introduce your work, your curiosity, and your 30-day speaking goal in three grounded sentences without rambling?',
    frameworkStepsSummary: [
      'Anchor who you are and your present focus in 1 clean sentence.',
      'Name 1 real problem or craft question that genuinely interests you.',
      'Close with 1 concrete goal for the next 30 days.',
    ],
    sentenceSlots: [
      {
        stepLabel: '1. Present Focus',
        connectorOptions: [
          'Right now, my main focus is',
          'Currently, I spend most of my energy on',
          'In my current role, I focus on',
        ],
        placeholder: 'e.g., leading product operations while improving how I run executive discussions',
        sampleFill: 'growing in my daily work while building calmer, clearer communication habits',
      },
      {
        stepLabel: '2. Problem That Interests You',
        connectorOptions: [
          'One challenge I find genuinely interesting is',
          'A problem I keep noticing is',
          'Something I am actively exploring is',
        ],
        placeholder: 'e.g., why strong ideas lose impact when delivered too quickly',
        sampleFill: 'how two people can share the exact same idea, yet calm pacing earns instant trust',
      },
      {
        stepLabel: '3. 30-Day Intent',
        connectorOptions: [
          'Over the next thirty days, my priority is to',
          'My concrete goal this month is to',
          'That is why I am training myself to',
        ],
        placeholder: 'e.g., speak with steady cadence and zero filler words in key meetings',
        sampleFill: 'replace rushed habits with unhurried pacing, crisp endings, and structured clarity',
      },
    ],
    vocabUpgrades: [
      {
        basic: 'work on a lot of things',
        articulate: 'prioritize / focus my energy on',
        meaning: 'Signals intentional focus instead of scattered busyness.',
        example: 'Right now, I focus my energy on sharpening how I frame complex decisions.',
      },
      {
        basic: 'very interesting',
        articulate: 'compelling / genuinely fascinating',
        meaning: 'More vivid and specific than "very interesting."',
        example: 'One compelling problem in my work is aligning teams under tight deadlines.',
      },
      {
        basic: 'get better at talking',
        articulate: 'speak with clarity and composure',
        meaning: 'Elevates casual wording into polished professional speech.',
        example: 'My goal this month is to speak with clarity and composure in every review.',
      },
      {
        basic: 'stop saying um',
        articulate: 'eliminate vocal fillers / hold clean pauses',
        meaning: 'Frames pause discipline as a positive skill.',
        example: 'I am training myself to hold clean pauses instead of rushing to fill silence.',
      },
      {
        basic: 'important goal',
        articulate: 'core priority / clear benchmark',
        meaning: 'Sounds decisive and measurable.',
        example: 'Recording a 90-second baseline is my first clear benchmark.',
      },
    ],
  },
  2: {
    readingTitle: 'Reading Case: The Silence Gap Problem',
    readingScenario:
      'When your brain needs half a second to pick the exact noun, an untrained reflex fills the gap with "um," "like," or "so yeah." Listeners rarely notice a one-second silent pause—in fact, they interpret it as calm authority—whereas repeated fillers erode confidence immediately.',
    problemQuestion:
      'Describe one daily habit or tool that solved a real friction for you, holding a silent beat between each part.',
    frameworkStepsSummary: [
      'Name the habit or tool cleanly, then hold 1 full silent beat.',
      'Contrast the old friction against the new result.',
      'Close decisively on who else would benefit—no trailing "so yeah."',
    ],
    sentenceSlots: [
      {
        stepLabel: '1. Name the Tool (Pause 1s after)',
        connectorOptions: [
          'The single habit that reshaped my routine is',
          'One simple system that removed daily friction for me is',
          'The most useful tool I adopted recently is',
        ],
        placeholder: 'e.g., writing only three non-negotiable tasks on paper each morning',
        sampleFill: 'keeping a single index card with only three priorities every morning',
      },
      {
        stepLabel: '2. Before vs. After',
        connectorOptions: [
          'Previously, I struggled with ... Now, instead, I',
          'Before using this, my mornings felt scattered. Now, I',
          'It solved a recurring bottleneck because now I',
        ],
        placeholder: 'e.g., start deep work immediately instead of reacting to twenty messages',
        sampleFill: 'finish my most important task first with a quiet mind instead of chasing twenty tabs',
      },
      {
        stepLabel: '3. Crisp Takeaway',
        connectorOptions: [
          'Anyone dealing with ... would benefit immediately from',
          'If your mornings start in reaction mode, try',
          'The takeaway is simple:',
        ],
        placeholder: 'e.g., choosing three priorities the night before',
        sampleFill: 'writing three lines on paper tonight—it hands you back your best two hours',
      },
    ],
    vocabUpgrades: [
      {
        basic: 'a big problem every day',
        articulate: 'a recurring friction / daily bottleneck',
        meaning: 'Precise workplace vocabulary for everyday workflow drag.',
        example: 'That checklist eliminated a recurring friction in our morning handoff.',
      },
      {
        basic: 'made it much easier',
        articulate: 'streamlined / simplified immediately',
        meaning: 'Active, crisp verb.',
        example: 'A three-item card streamlined how I start every workday.',
      },
      {
        basic: 'busy all day',
        articulate: 'stuck in reaction mode / fragmented attention',
        meaning: 'Diagnoses the exact problem cleanly.',
        example: 'Before this shift, I spent my mornings stuck in reaction mode.',
      },
      {
        basic: 'really helps',
        articulate: 'delivers immediate clarity / pays off quickly',
        meaning: 'Concrete, confident phrasing.',
        example: 'Ten quiet minutes of planning pays off quickly across the whole week.',
      },
      {
        basic: 'so yeah, that is all',
        articulate: '(full silent stop after your final period)',
        meaning: 'Replacing weak trailing phrases with deliberate silence.',
        example: 'Try it for three mornings and notice how much calmer your focus feels.',
      },
    ],
  },
  3: {
    readingTitle: 'Reading Case: The Uptalk Problem',
    readingScenario:
      'During a review, a speaker says, "We should ship on Thursday?" with her voice rising at the end like a question. Even though she knows the answer, the rising pitch makes her recommendation sound hesitant. Landing the pitch slightly downward at the final word turns the exact same sentence into calm leadership.',
    problemQuestion:
      'State three personal standards you hold yourself to—landing every final word with calm downward authority.',
    frameworkStepsSummary: [
      'State Standard 1 cleanly and drop pitch on the final syllable.',
      'State Standard 2 with one concrete reason.',
      'Land Standard 3 decisively on a steady breath.',
    ],
    sentenceSlots: [
      {
        stepLabel: '1. First Standard',
        connectorOptions: ['My first non-negotiable standard is', 'First, I hold myself to', 'Above all, I commit to'],
        placeholder: 'e.g., thorough preparation before any important conversation',
        sampleFill: 'thorough preparation so I enter every meeting knowing the exact outcome I want',
      },
      {
        stepLabel: '2. Second Standard',
        connectorOptions: ['Second, I insist on', 'My second standard is', 'Next, I prioritize'],
        placeholder: 'e.g., reliable follow-through on every deadline I accept',
        sampleFill: 'reliable follow-through—when I promise a deliverable by Thursday, it arrives early',
      },
      {
        stepLabel: '3. Third Standard',
        connectorOptions: ['Finally, I protect', 'My third standard is', 'Lastly, I practice'],
        placeholder: 'e.g., calm curiosity before reacting under pressure',
        sampleFill: 'calm curiosity under pressure, because listening first reveals the sharpest solution',
      },
    ],
    vocabUpgrades: [
      {
        basic: 'rule I always follow',
        articulate: 'non-negotiable standard / core commitment',
        meaning: 'Conveys grounded personal discipline.',
        example: 'Clear preparation is a non-negotiable standard for me.',
      },
      {
        basic: 'do what I say',
        articulate: 'reliable follow-through / keep commitments',
        meaning: 'Executive phrasing for trustworthiness.',
        example: 'Teams build trust rapidly through reliable follow-through.',
      },
      {
        basic: 'stay calm',
        articulate: 'maintain composure / stay grounded under pressure',
        meaning: 'Describes active emotional poise.',
        example: 'Maintaining composure lets me hear the real issue behind a tough question.',
      },
      {
        basic: 'sound more confident',
        articulate: 'project calm authority / land declaratively',
        meaning: 'Specific vocal framing.',
        example: 'Stepping downward on the final word helps you project calm authority.',
      },
    ],
  },
  4: {
    readingTitle: 'Reading Case: Swallowed Word Endings',
    readingScenario:
      'Fast speakers often drop final consonants—"impordant" instead of "important," "projec" instead of "project," "firs" instead of "first." In English, ending consonants carry tense, plurals, and crispness. Slowing slightly to let your tongue and lips complete every word transforms clarity immediately.',
    problemQuestion:
      'Explain a simple everyday recipe or craft process in three crisp steps, landing every final T, D, K, and S cleanly.',
    frameworkStepsSummary: [
      'List the exact starting elements with sharp consonant endings.',
      'Highlight the one precise step most people rush.',
      'Describe the finished result cleanly.',
    ],
    sentenceSlots: [
      {
        stepLabel: '1. Setup & Elements',
        connectorOptions: ['Start with three exact elements:', 'To make this cleanly, you need', 'The foundation requires'],
        placeholder: 'e.g., fresh medium-roast beans, filtered hot water, and a clean paper filter',
        sampleFill: 'fresh roasted beans, filtered water just off the boil, and a rinsed paper filter',
      },
      {
        stepLabel: '2. Critical Step',
        connectorOptions: ['The step most people rush is', 'What makes the real difference is', 'The critical technique is'],
        placeholder: 'e.g., letting the coffee bloom for thirty quiet seconds first',
        sampleFill: 'the thirty-second bloom—coating the grounds evenly so trapped gas escapes cleanly',
      },
      {
        stepLabel: '3. Finished Result',
        connectorOptions: ['That small habit creates', 'The finished result is', 'In return, you get'],
        placeholder: 'e.g., a crisp, balanced cup without bitterness',
        sampleFill: 'a crisp, sweet, balanced cup instead of a rushed bitter brew',
      },
    ],
    vocabUpgrades: [
      {
        basic: 'do it too fast',
        articulate: 'rush the critical step / cut corners',
        meaning: 'Crisp, idiomatic expression.',
        example: 'Most people rush the critical step right at the beginning.',
      },
      {
        basic: 'tastes really good',
        articulate: 'crisp, balanced, and clean',
        meaning: 'Sensory precision with sharp consonants.',
        example: 'Patience produces a crisp, balanced flavor.',
      },
      {
        basic: 'say words clearly',
        articulate: 'articulate cleanly / land ending consonants',
        meaning: 'Exact vocal terminology.',
        example: 'Landing ending consonants keeps technical terms unmistakable.',
      },
      {
        basic: 'small thing',
        articulate: 'subtle detail / decisive touch',
        meaning: 'Replaces vague "thing."',
        example: 'That subtle detail separates an average outcome from a memorable one.',
      },
    ],
  },
  5: {
    readingTitle: 'Reading Case: The 180-WPM Speed Trap',
    readingScenario:
      'When we feel eager or nervous, speaking pace quietly climbs past 175 words per minute. Listeners spend all their energy just decoding syllables and retain almost nothing. Holding a calm 135 WPM rhythm lets your mind stay half a sentence ahead of your voice so you choose sharper words effortlessly.',
    problemQuestion:
      'Explain a useful concept from your work or life to a complete beginner at a steady, unhurried 135 WPM pace.',
    frameworkStepsSummary: [
      'Define the concept in one plain-English sentence.',
      'Walk through how it works step by step.',
      'Connect why it matters in everyday life.',
    ],
    sentenceSlots: [
      {
        stepLabel: '1. Plain Definition',
        connectorOptions: ['In plain English,', 'Put simply,', 'At its core,'],
        placeholder: 'e.g., compound interest means your returns start earning their own returns',
        sampleFill: 'compound growth means small daily gains start multiplying on top of previous gains',
      },
      {
        stepLabel: '2. How It Works',
        connectorOptions: ['Early on, it looks slow; however,', 'Here is how the mechanism unfolds:', 'Step by step,'],
        placeholder: 'e.g., week one feels tiny, yet by month six the momentum accelerates',
        sampleFill: 'progress feels nearly invisible in week one, yet steady repetition accelerates sharply over time',
      },
      {
        stepLabel: '3. Everyday Relevance',
        connectorOptions: ['This matters in daily life because', 'The exact same principle applies to', 'That is why'],
        placeholder: 'e.g., fifteen quiet minutes of practice daily outperforms occasional cramming',
        sampleFill: 'fifteen calm minutes every day reshapes your voice far more than a single weekend workshop',
      },
    ],
    vocabUpgrades: [
      {
        basic: 'in simple words',
        articulate: 'in plain English / put simply',
        meaning: 'Natural executive bridge into an explanation.',
        example: 'Put simply, pacing controls how much your audience remembers.',
      },
      {
        basic: 'hard to see at first',
        articulate: 'subtle early on / nearly invisible at first',
        meaning: 'Refined, visual phrasing.',
        example: 'Daily vocal gains feel subtle early on, then compound unmistakably.',
      },
      {
        basic: 'grows very fast later',
        articulate: 'accelerates sharply / builds durable momentum',
        meaning: 'Dynamic active verbs.',
        example: 'Consistent habits build durable momentum within thirty days.',
      },
      {
        basic: 'too fast',
        articulate: 'rushed / compressed cadence',
        meaning: 'Precise description of speech tempo.',
        example: 'A rushed cadence hides your strongest insights.',
      },
    ],
  },
  6: {
    readingTitle: 'Reading Case: Breaking Monotone Delivery',
    readingScenario:
      'A brilliant insight spoken at one flat volume blends into background noise. Great communicators create vocal contrast: a warm conversational baseline for setup, slightly fuller projection on the turning point, and a softer, intimate drop right on the final lesson so listeners lean in.',
    problemQuestion:
      'Share a meaningful lesson you learned from experience, intentionally shifting your vocal energy across setup, turning point, and takeaway.',
    frameworkStepsSummary: [
      'Setup: Calm, relaxed conversational baseline.',
      'Turning Point: Lift projection ~20% on the moment things shifted.',
      'Takeaway: Drop volume gently to make the lesson stick.',
    ],
    sentenceSlots: [
      {
        stepLabel: '1. Conversational Setup',
        connectorOptions: ['Earlier in my career, I used to assume', 'A few years ago, I believed', 'For a long time, I approached this by'],
        placeholder: 'e.g., working longer hours automatically proved dedication',
        sampleFill: 'working late every night automatically proved commitment and reliability',
      },
      {
        stepLabel: '2. Emphatic Turning Point',
        connectorOptions: ['Then came the turning point:', 'Everything shifted when someone asked me:', 'That assumption broke the day I noticed'],
        placeholder: 'e.g., a mentor asked which two tasks actually moved the needle',
        sampleFill: 'a mentor looked at my twelve-item list and asked which single task actually mattered',
      },
      {
        stepLabel: '3. Quiet Reflection',
        connectorOptions: ['Looking back, the lesson was unmistakable:', 'What stayed with me is simple:', 'Since then, I remind myself that'],
        placeholder: 'e.g., focused direction beats exhausted effort every time',
        sampleFill: 'effort without direction only creates fatigue; focused clarity changes everything',
      },
    ],
    vocabUpgrades: [
      {
        basic: 'the moment things changed',
        articulate: 'the turning point / pivotal moment',
        meaning: 'Signals narrative contrast immediately.',
        example: 'The turning point arrived during a five-minute hallway conversation.',
      },
      {
        basic: 'really makes a difference',
        articulate: 'moves the needle / creates outsized impact',
        meaning: 'Crisp business idiom.',
        example: 'Focus on the two actions that genuinely move the needle.',
      },
      {
        basic: 'very tired',
        articulate: 'drained / creates unnecessary fatigue',
        meaning: 'Clear, composed phrasing.',
        example: 'Chasing low-impact tasks creates unnecessary fatigue.',
      },
      {
        basic: 'I learned that',
        articulate: 'the lasting takeaway is / what stayed with me is',
        meaning: 'Memorable reflective transition.',
        example: 'What stayed with me is how calm preparation beats rushed effort.',
      },
    ],
  },
  7: {
    readingTitle: 'Reading Case: Sustaining Two Clean Minutes',
    readingScenario:
      'Many speakers start strong for twenty seconds, then lose breath support and speed up as the second minute begins. Sustaining clarity across two full minutes relies on anchoring three clear pillars in advance and taking a quiet breath between each section.',
    problemQuestion:
      'Deliver a poised two-minute talk on one practical skill every adult should master—and the single shift that unlocks it.',
    frameworkStepsSummary: [
      'Opening Claim: Name the skill and why it matters.',
      'The Common Trap: Explain why most people stall.',
      'Practical Path & Close: Give one concrete habit and land firmly.',
    ],
    sentenceSlots: [
      {
        stepLabel: '1. Opening Claim',
        connectorOptions: ['One skill every adult benefits from mastering is', 'If I could recommend one high-leverage skill, it is', 'A foundational skill rarely taught well is'],
        placeholder: 'e.g., calm, structured communication under pressure',
        sampleFill: 'clear, unhurried speaking—because it shapes every interview, project, and relationship',
      },
      {
        stepLabel: '2. Why Most People Stall',
        connectorOptions: ['Most learners stall early because', 'The common trap is', 'People struggle with this because'],
        placeholder: 'e.g., they only think about speaking during stressful moments instead of practicing daily',
        sampleFill: 'they wait for high-stakes meetings to try sounding articulate instead of training daily mechanics',
      },
      {
        stepLabel: '3. Practical Shift & Close',
        connectorOptions: ['The practical shift is', 'What actually unlocks mastery is', 'Start with one simple commitment:'],
        placeholder: 'e.g., treating your voice like a physical craft for fifteen minutes a day',
        sampleFill: 'practicing breath, structure, and honest playback for fifteen quiet minutes every day',
      },
    ],
    vocabUpgrades: [
      {
        basic: 'very useful skill',
        articulate: 'high-leverage skill / foundational craft',
        meaning: 'Signals long-term value.',
        example: 'Articulate speaking is a high-leverage skill across every career.',
      },
      {
        basic: 'get stuck',
        articulate: 'stall early / hit a plateau',
        meaning: 'Sharp diagnostic phrasing.',
        example: 'Most learners stall early when they skip daily feedback.',
      },
      {
        basic: 'change that works',
        articulate: 'practical shift / decisive unlock',
        meaning: 'Action-oriented language.',
        example: 'The decisive unlock is listening back to your own voice calmly.',
      },
    ],
  },
  8: {
    readingTitle: 'Reading Case: Solving the Rambling Answer (PREP)',
    readingScenario:
      'When asked an opinion question in a meeting, rambling happens because we think chronologically instead of structurally. The PREP framework solves this instantly: state your Point first, back it with one Reason, prove it with a concrete Example, and restate your Point cleanly.',
    problemQuestion:
      'Using PREP, answer clearly: Is it better to specialize deeply in one skill or build broad cross-disciplinary range?',
    frameworkStepsSummary: [
      'P (Point): State your exact stance in 1 sentence.',
      'R (Reason): Give the core logic behind it.',
      'E (Example): Anchor it with 1 vivid real example.',
      'P (Point): Restate your conclusion cleanly.',
    ],
    sentenceSlots: [
      {
        stepLabel: 'P — Point',
        connectorOptions: ['My view is clear:', 'I strongly favor', 'In practice, the stronger path is'],
        placeholder: 'e.g., building deep mastery in one pillar first before expanding range',
        sampleFill: 'building one deep craft pillar first, then adding broad range around it',
      },
      {
        stepLabel: 'R — Reason',
        connectorOptions: ['The primary reason is that', 'This works because', 'The logic is straightforward:'],
        placeholder: 'e.g., depth gives you real judgment and credibility',
        sampleFill: 'depth teaches you what real excellence looks like, which sharpens your judgment everywhere else',
      },
      {
        stepLabel: 'E — Example',
        connectorOptions: ['For example,', 'Consider a real case:', 'You can see this when'],
        placeholder: 'e.g., a designer who masters typography first, then learns product strategy',
        sampleFill: 'a designer who first masters visual craft, then learns basic engineering—she earns trust and ships twice as fast',
      },
      {
        stepLabel: 'P — Point (Restate)',
        connectorOptions: ['That is why', 'In short,', 'So the winning sequence is'],
        placeholder: 'e.g., depth first, range second creates rare value',
        sampleFill: 'go deep in one core discipline first, then build outward—that combination is durable',
      },
    ],
    vocabUpgrades: [
      {
        basic: 'I think maybe',
        articulate: 'My view is clear / In practice, I favor',
        meaning: 'Removes hesitant hedging at the open.',
        example: 'My view is clear: depth first creates stronger leverage.',
      },
      {
        basic: 'good at many things',
        articulate: 'cross-disciplinary range / versatile perspective',
        meaning: 'Polished professional vocabulary.',
        example: 'Cross-disciplinary range helps leaders connect engineering and design.',
      },
      {
        basic: 'really good at one thing',
        articulate: 'deep craft mastery / core domain depth',
        meaning: 'Precise and authoritative.',
        example: 'Core domain depth earns immediate credibility in technical rooms.',
      },
      {
        basic: 'lasts a long time',
        articulate: 'durable advantage / compounding strength',
        meaning: 'Executive phrasing.',
        example: 'Combining depth with clear communication creates a durable advantage.',
      },
    ],
  },
  9: {
    readingTitle: 'Reading Case: The Chronological Update Problem (BLUF)',
    readingScenario:
      'A manager asks for a project update. One teammate spends 60 seconds describing Tuesday’s bug logs before finally admitting the launch moved to Thursday. Busy stakeholders feel anxious when you hide the headline. Put the Bottom Line Up Front (BLUF) in your first 12 seconds, then supply concise root cause and recovery steps.',
    problemQuestion:
      'Deliver a calm 75-second update on a project slipping by two days—starting with the exact bottom line first.',
    frameworkStepsSummary: [
      'Bottom Line: New date + confidence level in sentence one.',
      'Root Cause: Factual reason in 1–2 crisp lines (no excuses).',
      'Recovery Plan & Ask: Next two actions and exact owner.',
    ],
    sentenceSlots: [
      {
        stepLabel: '1. Bottom Line Up Front',
        connectorOptions: ['The bottom line is that', 'Headline update:', 'To give you the outcome upfront,'],
        placeholder: 'e.g., our release shifts from Tuesday to Thursday noon with high confidence',
        sampleFill: 'our launch moves by two days—from Tuesday to Thursday at noon—with high confidence in stability',
      },
      {
        stepLabel: '2. Factual Root Cause',
        connectorOptions: ['The specific root cause is', 'During verification yesterday, we isolated', 'Here is the factual cause:'],
        placeholder: 'e.g., a payment retry timeout caught during final load testing',
        sampleFill: 'a payment retry edge case caught during load testing before customers ever saw it',
      },
      {
        stepLabel: '3. Recovery Plan & Ask',
        connectorOptions: ['Our recovery plan is already underway:', 'Next steps are locked:', 'The only alignment needed is'],
        placeholder: 'e.g., fix deploys today, QA verifies tomorrow morning; please confirm marketing timing',
        sampleFill: 'the fix ships today, QA verifies tomorrow morning, and I only need confirmation that Thursday noon fits marketing',
      },
    ],
    vocabUpgrades: [
      {
        basic: 'we are late',
        articulate: 'the milestone shifts by two days / revised target date',
        meaning: 'Calm, factual, solution-focused framing.',
        example: 'The launch shifts by two days so we can verify full stability.',
      },
      {
        basic: 'found a bug',
        articulate: 'isolated a root cause / caught an edge case',
        meaning: 'Shows ownership and engineering precision.',
        example: 'We isolated the root cause during pre-release load testing.',
      },
      {
        basic: 'working to fix it',
        articulate: 'recovery plan is underway / patch scheduled for verification',
        meaning: 'Reassures stakeholders with concrete milestones.',
        example: 'Our recovery plan is underway with final verification tomorrow morning.',
      },
      {
        basic: 'let me know what you think',
        articulate: 'the only decision needed is / please confirm alignment on',
        meaning: 'Makes the exact ask effortless to answer.',
        example: 'Please confirm alignment on shifting the announcement to Thursday noon.',
      },
    ],
  },
  10: {
    readingTitle: 'Reading Case: Why Listeners Forget Unstructured Lists',
    readingScenario:
      'In live speech, your audience has no rewind button. When ideas flow together without signposts, listeners remember only the last sentence. Previewing three points upfront ("Three habits protect focus: A, B, and C") and numbering each transition ("First… Second… Finally…") gives listeners clean mental shelves.',
    problemQuestion:
      'Present three habits that protect deep focus—previewing all three upfront and signposting each transition.',
    frameworkStepsSummary: [
      'Preview all 3 points in 1 crisp opening sentence.',
      'Unpack First and Second concisely.',
      'Land Finally with a memorable closing line.',
    ],
    sentenceSlots: [
      {
        stepLabel: '1. Triad Preview',
        connectorOptions: ['Three practical habits protect deep focus:', 'Focus rests on three pillars:', 'There are three drivers here:'],
        placeholder: 'e.g., phone separation, fixed work blocks, and a daily shutdown',
        sampleFill: 'physical separation from your phone, fixed sixty-minute blocks, and a clean daily shutdown',
      },
      {
        stepLabel: '2. First & Second',
        connectorOptions: ['First, ... Second, ...', 'Starting with the first: ... Next, ...'],
        placeholder: 'e.g., First, moving your phone out of sight removes constant micro-checks. Second, one focused hour beats three scattered ones.',
        sampleFill: 'First, keeping your phone in another room eliminates constant micro-checks. Second, one uninterrupted hour outperforms three fragmented ones',
      },
      {
        stepLabel: '3. Finally & Close',
        connectorOptions: ['Finally,', 'Third and most overlooked,', 'Lastly,'],
        placeholder: 'e.g., writing tomorrow’s first step at 5:30 PM lets your mind recharge',
        sampleFill: 'writing tomorrow’s first priority before closing your laptop lets your mind rest cleanly overnight',
      },
    ],
    vocabUpgrades: [
      {
        basic: 'get distracted easily',
        articulate: 'fragmented attention / constant context switching',
        meaning: 'Sharp modern workplace phrasing.',
        example: 'Constant context switching drains far more energy than deep work.',
      },
      {
        basic: 'three things',
        articulate: 'three core pillars / three practical drivers',
        meaning: 'Eliminates generic "things."',
        example: 'Three practical drivers protect focus during a busy week.',
      },
      {
        basic: 'stop working',
        articulate: 'a clean daily shutdown / deliberate close',
        meaning: 'Intentional, structured wording.',
        example: 'A clean daily shutdown helps you return sharper the next morning.',
      },
    ],
  },
};

// Generate rich, framework-aligned scaffolds for Days 11-30 so every single day in the 30-day curriculum has complete Reading, Builder, and Vocab support!
import { CURRICULUM_DAYS } from './curriculum';
import { DAY_SAMPLES } from './sampleSentences';

const PHASE_VOCAB_BANK: Record<number, VocabUpgrade[]> = {
  2: [
    {
      basic: 'I just wanted to say',
      articulate: 'My recommendation is / Here is the core takeaway',
      meaning: 'Cuts apologetic filler and opens with clarity.',
      example: 'My recommendation is to test this change for two weeks.',
    },
    {
      basic: 'this is a big issue',
      articulate: 'this creates compounding friction / an avoidable bottleneck',
      meaning: 'Articulates concrete business or personal stakes.',
      example: 'Unclear ownership creates an avoidable bottleneck every sprint.',
    },
    {
      basic: 'we should maybe do',
      articulate: 'the clearest next step is / I propose we pilot',
      meaning: 'Replaces weak hedging with decisive ownership.',
      example: 'I propose we pilot this checklist starting Monday morning.',
    },
    {
      basic: 'kind of unclear',
      articulate: 'missing an explicit owner / ambiguous in scope',
      meaning: 'Names the exact gap instead of hedging.',
      example: 'The rollout timeline is currently ambiguous in scope.',
    },
  ],
  3: [
    {
      basic: 'really good improvement',
      articulate: 'measurable gain / tangible shift',
      meaning: 'Concrete, credible language.',
      example: 'Trimming the deck produced a measurable gain in decision speed.',
    },
    {
      basic: 'most people think it is easy',
      articulate: 'conventional wisdom assumes X; in reality, Y',
      meaning: 'Crisp analytical contrast hook.',
      example: 'Conventional wisdom assumes volume persuades; in reality, precision does.',
    },
    {
      basic: 'it is like something else',
      articulate: 'think of it as / in everyday terms, it mirrors',
      meaning: 'Clean bridge into a clarifying analogy.',
      example: 'Think of technical debt as cooking all week without washing a single pan.',
    },
    {
      basic: 'hard choice',
      articulate: 'the core trade-off / competing priorities',
      meaning: 'Frames nuance decisively without sounding indecisive.',
      example: 'The core trade-off here is launch speed versus initial polish.',
    },
  ],
  4: [
    {
      basic: 'yes, but you are wrong',
      articulate: 'I share your goal of X; where I see a risk is Y',
      meaning: 'Steelmans the other person before countering tactfully.',
      example: 'I share your goal of launching on time; where I see a risk is skipping validation.',
    },
    {
      basic: 'um, let me think',
      articulate: 'Let me look at this through two clear lenses',
      meaning: 'Buys thinking time transparently without fillers.',
      example: 'Let me look at this through two clear lenses: timing and customer impact.',
    },
    {
      basic: 'sorry about that question',
      articulate: 'That is a fair concern. What changed this time is',
      meaning: 'Acknowledges tough questions calmly and bridges to proof.',
      example: 'That is a fair concern. What changed this time is our automated pre-launch check.',
    },
    {
      basic: 'to wrap up everything',
      articulate: 'To synthesize where we landed: decided, open, and next steps',
      meaning: 'Commands immediate executive alignment at meeting close.',
      example: 'To synthesize where we landed: we locked the pilot scope and assigned two owners.',
    },
  ],
};

export function getDayScaffold(dayNum: number): DayPracticeScaffold {
  if (DAY_SCAFFOLDS[dayNum]) {
    return DAY_SCAFFOLDS[dayNum];
  }

  const day = CURRICULUM_DAYS.find((d) => d.day === dayNum) ?? CURRICULUM_DAYS[0];
  const sample = DAY_SAMPLES[dayNum];
  const vocabPack = PHASE_VOCAB_BANK[day.phase] ?? PHASE_VOCAB_BANK[2];

  const sentenceSlots: SentenceSlot[] = day.frameworkCues.map((cue, idx) => {
    const sampleLine = sample?.modelSentences[idx]?.text ?? '';
    const leadPhrase = sample?.leadPhrases[idx];
    const defaultConnectors =
      idx === 0
        ? [leadPhrase || 'To open clearly,', 'The core point here is', 'Start by noticing that']
        : idx === day.frameworkCues.length - 1
        ? [leadPhrase || 'In closing,', 'The concrete takeaway is', 'Moving forward,']
        : [leadPhrase || 'Building on that,', 'Specifically,', 'The key shift here is'];

    return {
      stepLabel: `${idx + 1}. ${cue.label}`,
      connectorOptions: Array.from(new Set(defaultConnectors)),
      placeholder: cue.guidance,
      sampleFill: sampleLine
        ? sampleLine.replace(/^[A-Z][^,.:]*[,.:]\s*/, '').slice(0, 120)
        : cue.guidance,
    };
  });

  return {
    readingTitle: `Reading Case: Mastering ${day.focusSkill}`,
    readingScenario: `${day.principle} Read the practice passage aloud first: "${day.drillPassage}"`,
    problemQuestion: day.prompt,
    frameworkStepsSummary: day.frameworkCues.map(
      (c, i) => `${i + 1}. ${c.label}: ${c.guidance}`
    ),
    sentenceSlots,
    vocabUpgrades: vocabPack,
  };
}
