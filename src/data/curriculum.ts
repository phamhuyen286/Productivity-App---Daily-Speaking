import { ImpromptuPrompt, PhaseId, TrainingDay } from '../types';

export interface PhaseInfo {
  id: PhaseId;
  title: string;
  daysRange: string;
  summary: string;
}

export const PHASES: PhaseInfo[] = [
  {
    id: 1,
    title: 'Vocal Mechanics & Pause Discipline',
    daysRange: 'Days 1–7',
    summary: 'Build breath control, eliminate filler reflexes, calibrate steady cadence, and land crisp consonants.',
  },
  {
    id: 2,
    title: 'Structural Clarity & Mental Frameworks',
    daysRange: 'Days 8–14',
    summary: 'Organize ideas on the fly using executive frameworks so listeners grasp your point in the first sentence.',
  },
  {
    id: 3,
    title: 'Precision Language & Persuasive Framing',
    daysRange: 'Days 15–22',
    summary: 'Replace vague hedging with concrete nouns, active verbs, crisp analogies, and tight micro-stories.',
  },
  {
    id: 4,
    title: 'High-Stakes Presence & Spontaneous Mastery',
    daysRange: 'Days 23–30',
    summary: 'Hold composure under rapid questioning, disagree tactfully, synthesize meetings, and deliver your capstone.',
  },
];

export const RUBRIC_CRITERIA: {
  key: 'clarity' | 'pacing' | 'fillerDiscipline' | 'structure' | 'authority';
  label: string;
  lowLabel: string;
  midLabel: string;
  highLabel: string;
}[] = [
  {
    key: 'clarity',
    label: 'Vocal Clarity & Diction',
    lowLabel: '1 · Mumbled endings',
    midLabel: '3 · Generally crisp',
    highLabel: '5 · Every consonant lands',
  },
  {
    key: 'pacing',
    label: 'Pacing & Pause Control',
    lowLabel: '1 · Rushed, no breath',
    midLabel: '3 · Steady with minor rushes',
    highLabel: '5 · Measured cadence & clean pauses',
  },
  {
    key: 'fillerDiscipline',
    label: 'Filler-Free Discipline',
    lowLabel: '1 · Frequent um / like',
    midLabel: '3 · Occasional slip',
    highLabel: '5 · Silent beats instead of fillers',
  },
  {
    key: 'structure',
    label: 'Structural Coherence',
    lowLabel: '1 · Wandering stream',
    midLabel: '3 · Clear point, loose close',
    highLabel: '5 · Crisp opening, signposted body, clean close',
  },
  {
    key: 'authority',
    label: 'Vocal Authority & Inflection',
    lowLabel: '1 · Flat or rising uptalk',
    midLabel: '3 · Controlled tone',
    highLabel: '5 · Resonant, downward sentence landings',
  },
];

export const CURRICULUM_DAYS: TrainingDay[] = [
  {
    day: 1,
    phase: 1,
    phaseName: 'Vocal Mechanics & Pause Discipline',
    title: 'Baseline Recording & Filler Audit',
    focusSkill: 'Self-Awareness & Baseline Metrics',
    targetDurationSec: 90,
    targetWpmMin: 125,
    targetWpmMax: 155,
    principle:
      'You cannot refine what you have never measured. Today is about capturing an unfiltered 90-second baseline of your natural speaking speed, filler habits, and sentence endings so you can compare it directly against Day 30.',
    warmUpTitle: 'Diaphragmatic Reset',
    warmUpSteps: [
      'Sit or stand tall with shoulders dropped away from your ears.',
      'Inhale quietly through your nose for 4 seconds, expanding your lower ribs.',
      'Exhale steadily on a soft "sssss" sound for 8 seconds. Repeat 4 times.',
    ],
    prompt:
      'Introduce yourself as if meeting a thoughtful peer for the first time: explain what you currently work on, one problem you find genuinely interesting, and why you decided to train your communication over the next 30 days.',
    frameworkName: 'Natural 3-Part Baseline',
    frameworkCues: [
      { label: 'Present Focus', guidance: 'Who you are and what occupies your main energy right now.', durationSec: 30 },
      { label: 'Current Curiosity', guidance: 'One craft, idea, or problem you have been thinking about.', durationSec: 30 },
      { label: '30-Day Intent', guidance: 'What sharper speaking will unlock for you personally.', durationSec: 30 },
    ],
    drillPassage:
      'Clear speech begins with an unhurried breath. When you rush to fill every quiet second, your ideas collide before the listener can absorb them. Give each sentence a clean beginning, a deliberate middle, and a grounded ending.',
    successCriteria: [
      'Record the full 90 seconds without restarting mid-take.',
      'Listen back to the entire recording once with zero self-judgment.',
      'Download this Day 1 audio file to compare against Day 30.',
    ],
  },
  {
    day: 2,
    phase: 1,
    phaseName: 'Vocal Mechanics & Pause Discipline',
    title: 'The Silent Beat',
    focusSkill: 'Replacing Fillers with Silence',
    targetDurationSec: 75,
    targetWpmMin: 120,
    targetWpmMax: 145,
    principle:
      'Filler words ("um", "uh", "like", "so") are merely vocalized hesitation—your mouth running while your brain searches for the next noun. Close your lips for one full second whenever your mind searches. To listeners, a 1-second silence reads as poise, never awkwardness.',
    warmUpTitle: 'Stop-and-Close Reflex',
    warmUpSteps: [
      'Say a sentence aloud, then deliberately press your lips together for two full seconds.',
      'Notice the urge to hum or say "uh" during the gap—let it pass in total silence.',
      'Repeat across 5 short spontaneous sentences about objects in your room.',
    ],
    prompt:
      'Describe the last tool, book, or system that noticeably improved your daily routine. Every time you feel an "um" or "so" rising, hold complete silence for one full beat before continuing.',
    frameworkName: 'Clean Transition Beats',
    frameworkCues: [
      { label: 'Name the Tool', guidance: 'State what it is in one crisp sentence. Pause 1.5 seconds.', durationSec: 20 },
      { label: 'Before & After', guidance: 'Explain the friction it solved with concrete detail. Pause.', durationSec: 35 },
      { label: 'Takeaway', guidance: 'State who else would benefit from it and stop cleanly.', durationSec: 20 },
    ],
    drillPassage:
      'Silence is not an absence of authority; it is the frame around your best ideas. Pause before an important verb. Pause after a decisive claim. Let the room catch up to your thought before you move forward.',
    successCriteria: [
      'Hold at least four deliberate 1.5-second silent pauses during your take.',
      'Keep detected filler words at 2 or fewer across the entire take.',
      'Finish your final sentence cleanly without trailing off into "so yeah".',
    ],
  },
  {
    day: 3,
    phase: 1,
    phaseName: 'Vocal Mechanics & Pause Discipline',
    title: 'Breath Anchoring & Downward Inflection',
    focusSkill: 'Declarative Sentence Landings',
    targetDurationSec: 75,
    targetWpmMin: 125,
    targetWpmMax: 145,
    principle:
      'Rising pitch at the end of statements ("uptalk") makes even strong insights sound tentative. Anchor your breath low and let your vocal pitch step slightly downward on the final syllable of every declarative sentence.',
    warmUpTitle: 'Downward Pitch Ladder',
    warmUpSteps: [
      'Speak the sentence "The deadline is Thursday" three times, deliberately stepping down on "-day".',
      'Place a hand lightly on your sternum to feel steady chest resonance.',
      'Say five factual statements about your week with firm downward endings.',
    ],
    prompt:
      'Explain three non-negotiable standards you hold yourself to in your work or personal craft. Deliver each standard as a calm, declarative statement with a grounded downward landing.',
    frameworkName: 'Three Grounded Standards',
    frameworkCues: [
      { label: 'Standard One', guidance: 'State the standard clearly and land the pitch downward.', durationSec: 25 },
      { label: 'Standard Two', guidance: 'Name the second standard and give one crisp reason.', durationSec: 25 },
      { label: 'Standard Three', guidance: 'Deliver the final standard and close decisively.', durationSec: 25 },
    ],
    drillPassage:
      'Decisive speakers finish their sentences on solid ground. We will ship the release on Friday morning. The analysis confirms our core hypothesis. Quality comes from finishing the last ten percent with care.',
    successCriteria: [
      'End every declarative sentence with a steady or downward pitch contour.',
      'Avoid running three clauses together on a single fading breath.',
      'Breathe cleanly between each of the three standards.',
    ],
  },
  {
    day: 4,
    phase: 1,
    phaseName: 'Vocal Mechanics & Pause Discipline',
    title: 'Crisp Consonant Articulation',
    focusSkill: 'Enunciation & Ending Consonants',
    targetDurationSec: 60,
    targetWpmMin: 120,
    targetWpmMax: 140,
    principle:
      'Articulate speech is built on crisp consonants—especially final T, D, K, P, and S sounds that often vanish in fast speech ("impordant" vs "important"). Over-articulating in practice trains effortless precision in real conversation.',
    warmUpTitle: 'Articulator Activation',
    warmUpSteps: [
      'Repeat rapidly with sharp tongue tip release: "ta-da-ka-ga" (8 cycles).',
      'Read aloud slowly while exaggerating lip and tongue contact: "Crisp crusts crackle cleanly across cold concrete."',
      'Relax your jaw completely with a wide yawn-sigh before speaking.',
    ],
    prompt:
      'Walk someone through how to make a great cup of coffee, tea, or your favorite simple meal—focusing intensely on landing every ending consonant cleanly without sounding robotic.',
    frameworkName: 'Precision Sequence',
    frameworkCues: [
      { label: 'Ingredients & Setup', guidance: 'Name the exact elements with sharp consonant endings.', durationSec: 20 },
      { label: 'Critical Step', guidance: 'Explain the one technique step most people rush.', durationSec: 25 },
      { label: 'Result', guidance: 'Describe the finished taste or texture clearly.', durationSec: 15 },
    ],
    drillPassage:
      'Specific technical metrics protect strategic projects from predictable bottlenecks. Distinct diction depends on deliberate tongue placement, disciplined breath support, and crisp final consonants at the edge of every word.',
    successCriteria: [
      'Run the teleprompter drill passage first at 125 WPM before your prompt take.',
      'Articulate final T, D, and K sounds clearly without swallowing word endings.',
      'Maintain natural conversational warmth while keeping diction sharp.',
    ],
  },
  {
    day: 5,
    phase: 1,
    phaseName: 'Vocal Mechanics & Pause Discipline',
    title: 'Pacing Calibration at 135 WPM',
    focusSkill: 'Tempo Control & Rhythm',
    targetDurationSec: 90,
    targetWpmMin: 125,
    targetWpmMax: 145,
    principle:
      'Most nervous speakers accelerate past 175 WPM, compressing syllables and exhausting listeners. The articulate sweet spot for complex ideas sits between 130 and 145 WPM—fast enough to carry energy, slow enough for precision.',
    warmUpTitle: 'Metronome Cadence Lock',
    warmUpSteps: [
      'Switch the studio to Pacing Teleprompter mode and set Target WPM to 135.',
      'Read the drill passage aloud matching the moving cursor word-for-word.',
      'Notice how much calmer and more deliberate 135 WPM feels than your default rush.',
    ],
    prompt:
      'Explain a topic from your field or hobby to a curious friend who has zero background in it. Hold your speed steadily inside the 125–145 WPM target window.',
    frameworkName: 'Measured Explanation',
    frameworkCues: [
      { label: 'Core Definition', guidance: 'Define the topic in plain English at an unhurried pace.', durationSec: 25 },
      { label: 'How It Works', guidance: 'Walk through the mechanism step by step.', durationSec: 40 },
      { label: 'Why It Matters', guidance: 'Connect it to everyday life and conclude calmly.', durationSec: 25 },
    ],
    drillPassage:
      'Speed is rarely a sign of intelligence; control is. When you hold a steady rhythm near one hundred thirty-five words per minute, your mind stays half a sentence ahead of your voice, choosing exact words instead of grabbing the nearest cliché.',
    successCriteria: [
      'Finish your take with an average speaking pace between 125 and 145 WPM.',
      'Avoid accelerating during the final 15 seconds as the timer nears zero.',
      'Use at least one intentional slowdown on your single most important phrase.',
    ],
  },
  {
    day: 6,
    phase: 1,
    phaseName: 'Vocal Mechanics & Pause Discipline',
    title: 'Vocal Resonance & Volume Modulation',
    focusSkill: 'Dynamic Range & Energy Control',
    targetDurationSec: 90,
    targetWpmMin: 125,
    targetWpmMax: 145,
    principle:
      'Monotone delivery puts listeners to sleep even when the words are brilliant. Use your live studio volume meter to practice shifting cleanly between conversational baseline, emphatic projection on key points, and quiet intimacy for contrast.',
    warmUpTitle: 'Three-Zone Projection',
    warmUpSteps: [
      'Hum gently at a comfortable middle pitch until you feel vibration behind your lips and nose.',
      'Speak "Listen closely to this next part" at soft volume, then "This is the turning point" with firm, fuller projection.',
      'Watch the live energy bar stay out of the whisper floor without clipping.',
    ],
    prompt:
      'Share an insight or lesson you learned the hard way. Deliver the setup at a relaxed conversational volume, project clearly on the turning point, and soften slightly when sharing the final lesson.',
    frameworkName: 'Dynamic Contrast Arc',
    frameworkCues: [
      { label: 'Conversational Setup', guidance: 'Baseline vocal energy—calm and grounded.', durationSec: 30 },
      { label: 'Emphatic Turning Point', guidance: 'Step up projection by 20% and widen pitch range.', durationSec: 35 },
      { label: 'Quiet Reflection', guidance: 'Lower volume slightly to draw the listener in.', durationSec: 25 },
    ],
    drillPassage:
      'Attention follows contrast. A voice that stays at one flat level blends into background noise. Lift your energy when introducing a bold claim, then drop your volume half a notch when you want every listener to lean forward.',
    successCriteria: [
      'Create a noticeable, intentional volume shift between setup and turning point.',
      'Keep your baseline speaking level consistently inside the Optimal meter zone.',
      'Avoid straining your throat—project from breath support instead.',
    ],
  },
  {
    day: 7,
    phase: 1,
    phaseName: 'Vocal Mechanics & Pause Discipline',
    title: 'Phase 1 Checkpoint: 2-Minute Clarity Talk',
    focusSkill: 'Integrating Breath, Pauses, Diction & Pace',
    targetDurationSec: 120,
    targetWpmMin: 125,
    targetWpmMax: 145,
    principle:
      'Today combines every mechanical habit from Week 1: diaphragmatic grounding, silent beats instead of fillers, crisp consonants, 135 WPM pacing, and downward sentence landings across a sustained two-minute delivery.',
    warmUpTitle: 'Full Week 1 Tune-Up',
    warmUpSteps: [
      '3 slow 4-second inhale / 8-second exhale cycles.',
      '4 rounds of "ta-da-ka-ga" crisp articulation.',
      'Read the drill passage once at 135 WPM with clean pauses at every period.',
    ],
    prompt:
      'Deliver a two-minute talk on a skill you believe every adult should learn—and why most people struggle to master it. Keep your voice grounded, unhurried, and free of filler words.',
    frameworkName: 'Two-Minute Clarity Arc',
    frameworkCues: [
      { label: 'Opening Claim', guidance: 'Name the skill and why it matters in 20 seconds.', durationSec: 25 },
      { label: 'The Common Trap', guidance: 'Explain why most learners stall early.', durationSec: 40 },
      { label: 'Practical Path', guidance: 'Describe the single shift that unlocks mastery.', durationSec: 35 },
      { label: 'Grounded Close', guidance: 'Summarize in one declarative sentence with downward inflection.', durationSec: 20 },
    ],
    drillPassage:
      'Mastery of mechanics frees your mind for meaning. When breath, pace, and diction run on clean habits, you stop worrying about how you sound and focus completely on making the listener understand.',
    successCriteria: [
      'Sustain vocal composure across the full 120 seconds.',
      'Keep filler count at 3 or fewer across two full minutes.',
      'Compare your WPM and clarity directly with your Day 1 baseline log.',
    ],
  },
  {
    day: 8,
    phase: 2,
    phaseName: 'Structural Clarity & Mental Frameworks',
    title: 'PREP Framework Mastery',
    focusSkill: 'Point · Reason · Example · Point',
    targetDurationSec: 90,
    targetWpmMin: 125,
    targetWpmMax: 150,
    principle:
      'Rambling happens when you search for your point while speaking. PREP locks your answer into four crisp moves: state your Point immediately, give one clear Reason, anchor it with a concrete Example, and restate your Point.',
    warmUpTitle: '10-Second Point Drill',
    warmUpSteps: [
      'Answer out loud in one sentence: "What is the best time of day to do deep work?"',
      'Notice how starting with the conclusion removes throat-clearing preambles.',
      'Pause 1.5 seconds immediately after stating your Point.',
    ],
    prompt:
      'Answer this question using strict PREP structure: "Is it better to specialize deeply in one skill or build broad cross-disciplinary range?"',
    frameworkName: 'PREP',
    frameworkCues: [
      { label: 'P — Point', guidance: 'State your exact stance in the first 15 seconds. Zero preamble.', durationSec: 15 },
      { label: 'R — Reason', guidance: 'Give the primary logic behind your position.', durationSec: 25 },
      { label: 'E — Example', guidance: 'Anchor it with one real-world person, team, or personal moment.', durationSec: 35 },
      { label: 'P — Point', guidance: 'Land your conclusion crisply and stop.', durationSec: 15 },
    ],
    drillPassage:
      'First, state your conclusion plainly. Second, back it with one compelling reason. Third, prove it with a concrete example listeners can picture. Finally, return to your main point so the takeaway sticks.',
    successCriteria: [
      'Deliver your clear Point within the first 15 seconds.',
      'Include a specific, concrete example rather than abstract generalizations.',
      'Close cleanly on the restated Point without trailing off.',
    ],
  },
  {
    day: 9,
    phase: 2,
    phaseName: 'Structural Clarity & Mental Frameworks',
    title: 'Bottom Line Up Front (BLUF)',
    focusSkill: 'Executive Summaries & Inverted Pyramid',
    targetDurationSec: 75,
    targetWpmMin: 130,
    targetWpmMax: 150,
    principle:
      'Most people narrate chronologically ("First I checked X, then Y happened…"), forcing busy listeners to wait for the headline. Invert the pyramid: deliver the decision, recommendation, or outcome in your very first sentence, then supply supporting context.',
    warmUpTitle: 'Headline-First Flip',
    warmUpSteps: [
      'Think of a recent update from your week and cut the backstory entirely.',
      'Say the outcome aloud in 12 words or fewer.',
      'Pause cleanly before adding "Here are the two details behind that."',
    ],
    prompt:
      'Imagine giving a 75-second status update on a project that is slightly behind schedule—but has a clear recovery plan. Open with the exact bottom line in your first 12 seconds.',
    frameworkName: 'BLUF',
    frameworkCues: [
      { label: 'Bottom Line', guidance: 'State status + new date + confidence level immediately.', durationSec: 15 },
      { label: 'Root Cause', guidance: 'Give the factual cause in one concise block—no excuses.', durationSec: 25 },
      { label: 'Recovery Plan', guidance: 'Specify the exact next two actions and owners.', durationSec: 25 },
      { label: 'Decision / Ask', guidance: 'State what you need from the listener (or confirm no action needed).', durationSec: 10 },
    ],
    drillPassage:
      'The launch will move from Tuesday to Thursday so we can resolve a payment retry bug. The core build is complete and tested. We have isolated the issue, assigned a fix for today, and scheduled final verification tomorrow afternoon.',
    successCriteria: [
      'Deliver the headline outcome within the first 12 seconds.',
      'Zero chronological backstory before stating the bottom line.',
      'End with a clear ask or unambiguous next milestone.',
    ],
  },
  {
    day: 10,
    phase: 2,
    phaseName: 'Structural Clarity & Mental Frameworks',
    title: 'The Rule of Three & Signposting',
    focusSkill: 'Verbal Architecture & Listener Memory',
    targetDurationSec: 90,
    targetWpmMin: 125,
    targetWpmMax: 145,
    principle:
      'Listeners cannot rewind live speech. Explicit signposting ("There are three drivers here. First… Second… Finally…") creates mental shelves where your audience can effortlessly store each idea.',
    warmUpTitle: 'Signpost Preview Drill',
    warmUpSteps: [
      'Say aloud: "There are three things that make a conversation memorable: curiosity, brevity, and warmth."',
      'Pause one full beat after the preview sentence before starting "First, curiosity…".',
      'Keep each signpost crisp and parallel in grammatical form.',
    ],
    prompt:
      'Explain the three habits or principles that most improve focus in a distracted world. Preview all three upfront, then signpost each one cleanly.',
    frameworkName: 'Preview + Signposted Triad',
    frameworkCues: [
      { label: 'Triad Preview', guidance: 'Name all three items upfront in one clean sentence.', durationSec: 15 },
      { label: 'First Point', guidance: 'Signal "First…" and explain concisely.', durationSec: 22 },
      { label: 'Second Point', guidance: 'Signal "Second…" and give a concrete detail.', durationSec: 22 },
      { label: 'Third & Close', guidance: 'Signal "Finally…" and wrap cleanly.', durationSec: 31 },
    ],
    drillPassage:
      'Clear structure is an act of generosity toward your listener. Tell them how many points are coming, number each transition cleanly, and keep every section tight enough to hold in working memory.',
    successCriteria: [
      'State the upfront roadmap ("There are three…") in the opening 15 seconds.',
      'Clearly voice all three signposts ("First", "Second", "Third / Finally").',
      'Give each of the three points roughly balanced airtime.',
    ],
  },
  {
    day: 11,
    phase: 2,
    phaseName: 'Structural Clarity & Mental Frameworks',
    title: 'What · So What · Now What',
    focusSkill: 'Turning Observation into Action',
    targetDurationSec: 90,
    targetWpmMin: 125,
    targetWpmMax: 148,
    principle:
      'Data without interpretation leaves listeners asking "Why are you telling me this?" Use What (the fact), So What (why it matters), and Now What (the concrete next step) to turn any observation into leadership communication.',
    warmUpTitle: 'Three-Question Snap',
    warmUpSteps: [
      'Look at a recent trend or news item you noticed this week.',
      'Draft one crisp mental phrase for What, one for So What, and one for Now What.',
      'Breathe once before starting so each transition lands cleanly.',
    ],
    prompt:
      'Pick a noticeable shift happening in your industry, neighborhood, or daily life. Present it cleanly using What (the observation), So What (the real implication), and Now What (what someone should do about it).',
    frameworkName: 'What · So What · Now What',
    frameworkCues: [
      { label: 'What (The Fact)', guidance: 'Describe the observable reality objectively.', durationSec: 25 },
      { label: 'So What (Implication)', guidance: 'Explain the consequence or hidden significance.', durationSec: 35 },
      { label: 'Now What (Action)', guidance: 'Recommend one concrete, realistic step.', durationSec: 30 },
    ],
    drillPassage:
      'Facts alone rarely move people to act. First establish what is actually happening. Then connect that reality to what the listener cares about. Finally, point to the single practical step worth taking next.',
    successCriteria: [
      'Separate objective observation clearly from interpretation.',
      'Make the "Now What" recommendation specific and actionable.',
      'Hold steady pauses between each of the three stages.',
    ],
  },
  {
    day: 12,
    phase: 2,
    phaseName: 'Structural Clarity & Mental Frameworks',
    title: 'Problem · Agitate · Solve',
    focusSkill: 'Framing Proposals with Urgency',
    targetDurationSec: 90,
    targetWpmMin: 125,
    targetWpmMax: 145,
    principle:
      'People rarely adopt a solution until they feel the weight of the problem. State the Problem plainly, Agitate by showing the true cost of leaving it unsolved, then present your clean Solution.',
    warmUpTitle: 'Cost-of-Inaction Articulation',
    warmUpSteps: [
      'Practice shifting tone between describing a pain point (measured, serious) and presenting a solution (clear, energetic).',
      'Read the drill passage focusing on rhythmic emphasis on action verbs.',
    ],
    prompt:
      'Propose a small but meaningful improvement to how teams run meetings—or how individuals plan their mornings—using Problem, Agitate, Solve.',
    frameworkName: 'Problem · Agitate · Solve',
    frameworkCues: [
      { label: 'Problem', guidance: 'Name the recurring friction clearly so listeners nod.', durationSec: 25 },
      { label: 'Agitate', guidance: 'Quantify or illustrate the compounding cost of ignoring it.', durationSec: 30 },
      { label: 'Solve', guidance: 'Introduce your crisp, low-friction remedy and its payoff.', durationSec: 35 },
    ],
    drillPassage:
      'Most meetings end without a single named owner. Over a quarter, that quiet ambiguity stalls decisions, drains morale, and forces the same conversation to repeat three times. Ending every meeting with two written commitments eliminates that waste immediately.',
    successCriteria: [
      'Make the problem concrete enough that any listener immediately recognizes it.',
      'Clearly explain the downstream cost before pitching the solution.',
      'Keep the solution crisp and easy to visualize.',
    ],
  },
  {
    day: 13,
    phase: 2,
    phaseName: 'Structural Clarity & Mental Frameworks',
    title: 'Cutting Verbal Clutter & Hedging',
    focusSkill: 'Eliminating Weakening Qualifiers',
    targetDurationSec: 75,
    targetWpmMin: 125,
    targetWpmMax: 145,
    principle:
      'Phrases like "I just wanted to say", "kind of", "sort of", "I guess maybe", and "to be honest" quietly erode credibility. Today you practice delivering nuanced opinions with clean, direct phrasing and zero apology hedges.',
    warmUpTitle: 'Hedge-Swap Translation',
    warmUpSteps: [
      'Say aloud: "I just kind of think maybe we should wait."',
      'Immediately replace it with: "We should wait until Friday, and here is why."',
      'Practice replacing "I guess" and "sort of" with precise qualifiers like "partially" or "in most cases".',
    ],
    prompt:
      'Give an honest critique of a popular movie, app, or productivity trend—stating both what works well and what falls short without using "just", "kind of", "sort of", "maybe", or "I guess".',
    frameworkName: 'Direct Balanced Critique',
    frameworkCues: [
      { label: 'Direct Verdict', guidance: 'Give your clear overall take without apologetic hedging.', durationSec: 15 },
      { label: 'What Works', guidance: 'Name one genuine strength precisely.', durationSec: 25 },
      { label: 'What Falls Short', guidance: 'State the flaw directly and cleanly.', durationSec: 25 },
      { label: 'Final Take', guidance: 'Close with who it is actually right for.', durationSec: 10 },
    ],
    drillPassage:
      'Confidence is not arrogance; it is removing unnecessary cushions from honest thought. Replace "I just sort of feel like" with "I recommend." Replace "kind of unclear" with "missing a deadline." Precision respects everyone’s time.',
    successCriteria: [
      'Keep detected hedge phrases at 0 or 1 across the entire recording.',
      'Express nuance using accurate words ("partially", "often") instead of weak hedges.',
      'Maintain a respectful, composed tone while speaking directly.',
    ],
  },
  {
    day: 14,
    phase: 2,
    phaseName: 'Structural Clarity & Mental Frameworks',
    title: 'Phase 2 Checkpoint: Rapid Framework Switching',
    focusSkill: 'Choosing the Right Structure Instantly',
    targetDurationSec: 120,
    targetWpmMin: 125,
    targetWpmMax: 148,
    principle:
      'True articulation means selecting a mental scaffold in three seconds and speaking through it effortlessly. Today you deliver a crisp two-minute briefing that blends BLUF at the open with signposted Rule-of-Three evidence.',
    warmUpTitle: 'Structure Recall',
    warmUpSteps: [
      'Name all four Week 2 frameworks aloud from memory: PREP, BLUF, Rule of Three, What/So What/Now What.',
      'Take two deep breaths and visualize a 3-point outline before pressing Record.',
    ],
    prompt:
      'Recommend one change—to a workplace policy, a personal habit, or a city service—in two minutes. Open with BLUF in the first 15 seconds, support it with three signposted reasons, and end with a clear Now What.',
    frameworkName: 'Executive Briefing Hybrid',
    frameworkCues: [
      { label: 'BLUF Open', guidance: 'State the exact recommendation immediately.', durationSec: 20 },
      { label: 'Three Signposted Reasons', guidance: 'Walk cleanly through First, Second, and Third.', durationSec: 75 },
      { label: 'Now What Close', guidance: 'Name the concrete first step to test it.', durationSec: 25 },
    ],
    drillPassage:
      'Structure turns scattered thoughts into persuasive architecture. Lead with the conclusion, organize the proof into three clean pillars, strip away verbal hedging, and leave the audience with one unmistakable next action.',
    successCriteria: [
      'State the core recommendation within the first 20 seconds.',
      'Keep filler words and hedging phrases combined under 3.',
      'Clearly signpost all three supporting reasons.',
    ],
  },
  {
    day: 15,
    phase: 3,
    phaseName: 'Precision Language & Persuasive Framing',
    title: 'Concrete Nouns & Active Verbs',
    focusSkill: 'Vivid Vocabulary over Vague Jargon',
    targetDurationSec: 75,
    targetWpmMin: 125,
    targetWpmMax: 145,
    principle:
      'Vague words ("things", "stuff", "optimize", "leverage", "impactful") blur mental images. Concrete nouns and active verbs ("cut wait time from twelve minutes to two", "rebuilt the onboarding checklist") immediately paint pictures listeners remember.',
    warmUpTitle: 'Word-Upgrade Drill',
    warmUpSteps: [
      'Replace "very good" aloud with three sharper alternatives (e.g. "reliable", "crisp", "decisive").',
      'Replace "a lot of stuff" with concrete countable nouns.',
      'Ban the words "things", "stuff", and "very" for the next 75 seconds.',
    ],
    prompt:
      'Describe a workspace, room, or craft environment you love—and what makes it effective—without using the words "things", "stuff", "nice", "good", or "very".',
    frameworkName: 'Sensory Precision',
    frameworkCues: [
      { label: 'Visual Anchor', guidance: 'Establish the space using specific physical nouns.', durationSec: 25 },
      { label: 'Active Workflow', guidance: 'Describe what happens there with crisp action verbs.', durationSec: 30 },
      { label: 'Why It Works', guidance: 'Explain the exact mental effect it creates.', durationSec: 20 },
    ],
    drillPassage:
      'Abstract jargon drifts past the ear without leaving a mark. Concrete language anchors attention. Instead of saying a process was improved significantly, say the revised checklist cut weekly errors in half.',
    successCriteria: [
      'Zero uses of "things", "stuff", or "very" during your take.',
      'Use at least four specific, vivid verbs or physical details.',
      'Pause briefly to find the exact noun rather than settling for a vague placeholder.',
    ],
  },
  {
    day: 16,
    phase: 3,
    phaseName: 'Precision Language & Persuasive Framing',
    title: 'The Contrast Frame',
    focusSkill: 'Sharpening Ideas Through Opposition',
    targetDurationSec: 75,
    targetWpmMin: 125,
    targetWpmMax: 145,
    principle:
      'Ideas become instantly sharper when set against their opposite: "Most people think X; in reality, Y" or "It is not about volume; it is about signal." Contrast hooks listener curiosity in a single breath.',
    warmUpTitle: 'Antithesis Cadence',
    warmUpSteps: [
      'Read aloud with a brief beat at the semicolon: "Busy is loud; effective is quiet."',
      'Try one of your own: "Most people assume ____; in practice, ____."',
    ],
    prompt:
      'Share a counterintuitive belief you hold about learning, leadership, fitness, or creativity. Open directly with a crisp contrast frame ("Most people think X; in reality, Y") and unpack it.',
    frameworkName: 'Contrast & Unpack',
    frameworkCues: [
      { label: 'The Contrast Hook', guidance: 'Deliver the "Most think X / Actually Y" opening cleanly.', durationSec: 15 },
      { label: 'Why the Myth Persists', guidance: 'Show why the conventional view sounds plausible.', durationSec: 25 },
      { label: 'The Deeper Reality', guidance: 'Explain what actually drives results with an example.', durationSec: 35 },
    ],
    drillPassage:
      'Articulate speech is not about using bigger words; it is about choosing truer ones. Amateurs try to sound impressive; masters work to be unmistakably clear.',
    successCriteria: [
      'Open with a crisp contrast sentence in the first 15 seconds.',
      'Pause cleanly right at the pivot between the two contrasting clauses.',
      'Back your counterintuitive claim with a real example.',
    ],
  },
  {
    day: 17,
    phase: 3,
    phaseName: 'Precision Language & Persuasive Framing',
    title: 'Micro-Storytelling with CAR',
    focusSkill: 'Context · Action · Result in 60 Seconds',
    targetDurationSec: 75,
    targetWpmMin: 125,
    targetWpmMax: 148,
    principle:
      'Most personal stories drag on because speakers spend 80% on unnecessary backstory. Keep Context under 20%, spend the core on the decisive Action, and land a measurable Result.',
    warmUpTitle: 'Backstory Trimming',
    warmUpSteps: [
      'Recall a small win or problem you solved in the last year.',
      'Compress the entire setup into two sentences—starting right before the tension began.',
    ],
    prompt:
      'Tell a tight, vivid 60-to-75-second story about a moment you untangled a tricky problem or changed your mind on something important using Context, Action, and Result.',
    frameworkName: 'CAR Micro-Story',
    frameworkCues: [
      { label: 'Context (20%)', guidance: 'Set the scene and the exact stakes in two sentences.', durationSec: 18 },
      { label: 'Action (55%)', guidance: 'Walk through the key decision and specific steps taken.', durationSec: 38 },
      { label: 'Result (25%)', guidance: 'State the tangible outcome and what stayed with you.', durationSec: 19 },
    ],
    drillPassage:
      'Enter the story late and leave early. Give listeners only the context needed to feel the stakes, show the specific action that shifted the outcome, and close on the exact result.',
    successCriteria: [
      'Finish the Context portion within the first 20 seconds.',
      'Include a clear moment of tension or choice.',
      'End with a specific, tangible Result rather than a vague moral.',
    ],
  },
  {
    day: 18,
    phase: 3,
    phaseName: 'Precision Language & Persuasive Framing',
    title: 'Analogies That Clarify Complexity',
    focusSkill: 'Bridging Abstract to Familiar',
    targetDurationSec: 90,
    targetWpmMin: 125,
    targetWpmMax: 145,
    principle:
      'The clearest communicators translate unfamiliar ideas into mental models the listener already owns. A crisp analogy ("Think of technical debt like cooking without washing pans") replaces five minutes of jargon.',
    warmUpTitle: 'Bridge Phrase Practice',
    warmUpSteps: [
      'Practice clean analogy lead-ins: "Think of it like…", "In everyday terms, it works much like…".',
      'Test mapping one abstract idea (compound interest, caching, burnout, feedback loops) to a physical object.',
    ],
    prompt:
      'Pick one complex concept from technology, finance, psychology, or your work. Explain it cleanly using one vivid everyday analogy—and explicitly point out where the analogy holds and where it ends.',
    frameworkName: 'Concept → Analogy → Precision',
    frameworkCues: [
      { label: 'Plain Name', guidance: 'Introduce the concept simply without jargon.', durationSec: 20 },
      { label: 'The Analogy', guidance: 'Paint the everyday comparison vividly.', durationSec: 40 },
      { label: 'Bridge Back', guidance: 'Map the analogy back to the real concept cleanly.', durationSec: 30 },
    ],
    drillPassage:
      'An apt analogy acts like a handrail in a dark stairwell. It lets the listener step from something they know intuitively onto unfamiliar ground without losing balance.',
    successCriteria: [
      'Introduce the analogy within the first 30 seconds.',
      'Explicitly connect the analogy back to the real concept.',
      'Avoid stacking two competing metaphors in the same explanation.',
    ],
  },
  {
    day: 19,
    phase: 3,
    phaseName: 'Precision Language & Persuasive Framing',
    title: 'Strategic Emphasis & Vocal Contrast',
    focusSkill: 'Stressing Operative Words',
    targetDurationSec: 75,
    targetWpmMin: 120,
    targetWpmMax: 140,
    principle:
      'The exact same sentence changes meaning completely depending on which word you stress. Place a microscopic pause just before your operative word, stretch its vowel slightly, and lift vocal clarity on that exact syllable.',
    warmUpTitle: 'Seven Meanings Drill',
    warmUpSteps: [
      'Speak "I never said she took my keys" three times, stressing "never", then "she", then "keys".',
      'Hear how pitch, slight slowdown, and vocal weight spotlight the operative word.',
    ],
    prompt:
      'Read or speak a 75-second manifesto on why clear communication matters in your life. Deliberately choose one operative word per sentence to spotlight with a micro-pause and clear emphasis.',
    frameworkName: 'Operative Emphasis',
    frameworkCues: [
      { label: 'The Core Belief', guidance: 'Emphasize the central verb in your opening line.', durationSec: 25 },
      { label: 'The Stakes', guidance: 'Spotlight the contrast between confusion and clarity.', durationSec: 25 },
      { label: 'The Commitment', guidance: 'Slow slightly on the final three words to land them.', durationSec: 25 },
    ],
    drillPassage:
      'Listeners do not remember every word you speak; they remember the words you make unmistakable. A fraction of a second of silence before a decisive word acts like a spotlight on stage.',
    successCriteria: [
      'Use deliberate micro-pauses before at least four key words.',
      'Vary pacing subtly—slower on core insights, crisp on transitions.',
      'Avoid over-emphasizing every single word (contrast creates emphasis).',
    ],
  },
  {
    day: 20,
    phase: 3,
    phaseName: 'Precision Language & Persuasive Framing',
    title: 'Precision Under Time Compression',
    focusSkill: 'The 60s → 30s → 15s Distillation',
    targetDurationSec: 60,
    targetWpmMin: 130,
    targetWpmMax: 150,
    principle:
      'True mastery of an idea shows up when you can explain it completely in 60 seconds, tighten it to 30 seconds without rushing, and distill it to a single crystal-clear 15-second sentence.',
    warmUpTitle: 'Three-Take Distillation Plan',
    warmUpSteps: [
      'Choose one project, goal, or idea you care deeply about.',
      'Take 1 (60s): Full explanation with an example.',
      'Take 2 (30s): Cut the example down to one phrase—do NOT speak faster, say fewer words.',
      'Take 3 (15s): Deliver the core essence in two crisp sentences.',
    ],
    prompt:
      'Explain your single most important goal for the next six months. Record a 60-second version first, then re-record the exact same message distilled into 30 seconds—cutting words, not increasing speed.',
    frameworkName: 'Distilled Core',
    frameworkCues: [
      { label: 'The Goal', guidance: 'State the exact target cleanly.', durationSec: 15 },
      { label: 'The Strategy', guidance: 'Name the core lever that makes it real.', durationSec: 25 },
      { label: 'The Measure', guidance: 'Define how you will know you succeeded.', durationSec: 20 },
    ],
    drillPassage:
      'Brevity is not talking faster; brevity is thinking cleaner. When you strip away repetition and decorative clauses, the remaining words carry twice the weight at the exact same calm speed.',
    successCriteria: [
      'Complete at least two takes: a 60-second take and a tighter 30-second take.',
      'Keep your WPM roughly the same across both takes (cut words, not pauses).',
      'Preserve the core takeaway intact in the shorter take.',
    ],
  },
  {
    day: 21,
    phase: 3,
    phaseName: 'Precision Language & Persuasive Framing',
    title: 'Framing Difficult Trade-Offs',
    focusSkill: 'Articulating Nuance Decisively',
    targetDurationSec: 90,
    targetWpmMin: 125,
    targetWpmMax: 145,
    principle:
      'Weak communicators hide trade-offs or sound wishy-washy when facing two good options. Articulate leaders name both sides fairly ("Option A buys speed at the cost of flexibility; Option B protects scale but adds two weeks") and then state a clear call.',
    warmUpTitle: 'Two-Column Clarity',
    warmUpSteps: [
      'Practice the phrasing: "The real tension here is between ___ and ___."',
      'Follow with: "Given our priority right now, I recommend ___."',
    ],
    prompt:
      'Walk through a real trade-off you face—such as quality vs. speed, saving vs. investing in a skill, or remote vs. in-person collaboration. Lay out both sides fairly and make a decisive recommendation.',
    frameworkName: 'Tension → Trade-Offs → Call',
    frameworkCues: [
      { label: 'Name the Tension', guidance: 'Define the two competing values cleanly.', durationSec: 20 },
      { label: 'Option A vs. Option B', guidance: 'State the upside and cost of each fairly.', durationSec: 45 },
      { label: 'The Call', guidance: 'Recommend one path and state the decision criterion.', durationSec: 25 },
    ],
    drillPassage:
      'Every meaningful decision involves a trade-off. Naming what you are choosing to give up builds instant trust, because listeners hear that you have thought past the surface.',
    successCriteria: [
      'Present both sides of the trade-off fairly without strawmanning either.',
      'Clearly state the criterion that breaks the tie.',
      'End with an unambiguous recommendation.',
    ],
  },
  {
    day: 22,
    phase: 3,
    phaseName: 'Precision Language & Persuasive Framing',
    title: 'Phase 3 Checkpoint: The 2-Minute Persuasive Pitch',
    focusSkill: 'Contrast, Analogy & Concrete Precision',
    targetDurationSec: 120,
    targetWpmMin: 125,
    targetWpmMax: 145,
    principle:
      'Combine Week 3’s linguistic precision—concrete nouns, a sharp contrast hook, one vivid analogy or micro-story, and strategic vocal emphasis—into a two-minute persuasive pitch.',
    warmUpTitle: 'Vocal & Lexical Prime',
    warmUpSteps: [
      'Run 2 deep breath cycles and articulate the drill passage at 135 WPM.',
      'Write down the single contrast phrase and single analogy you plan to use.',
    ],
    prompt:
      'Pitch an idea, book, habit, or project you believe in for two full minutes. Open with a contrast hook, include one vivid analogy or CAR micro-story, and close with a crisp call to action.',
    frameworkName: 'Persuasive Two-Minute Pitch',
    frameworkCues: [
      { label: 'Contrast Hook', guidance: 'Challenge a common assumption in the first 20 seconds.', durationSec: 20 },
      { label: 'Analogy / Story', guidance: 'Make the core insight tangible and memorable.', durationSec: 45 },
      { label: 'Concrete Proof', guidance: 'Share specific benefits using active language.', durationSec: 35 },
      { label: 'Crisp Close', guidance: 'Deliver a clear call to action with downward authority.', durationSec: 20 },
    ],
    drillPassage:
      'Persuasion without precision feels like sales pressure. Persuasion built on honest contrast, vivid imagery, and calm conviction feels like clarity itself.',
    successCriteria: [
      'Deliver a sharp contrast hook within the opening 20 seconds.',
      'Use concrete, jargon-free language throughout.',
      'Sustain vocal contrast and clean silent beats across two minutes.',
    ],
  },
  {
    day: 23,
    phase: 4,
    phaseName: 'High-Stakes Presence & Spontaneous Mastery',
    title: 'Bridging Tough Questions',
    focusSkill: 'Acknowledge · Bridge · Core Message',
    targetDurationSec: 75,
    targetWpmMin: 125,
    targetWpmMax: 145,
    principle:
      'When caught off guard by a tough or narrow question, defensive speakers panic or ramble. Use the three-step bridge: Acknowledge the validity of the question calmly, Bridge cleanly ("What matters most here is…"), and deliver your Core Message.',
    warmUpTitle: 'Composure Pause',
    warmUpSteps: [
      'Before answering a tough question, practice waiting a full 2 seconds while breathing calmly.',
      'Say aloud: "That is a fair concern. The key factor to look at is…"',
    ],
    prompt:
      'Respond to this skeptical challenge: "Why should we trust this new approach when the previous attempt failed six months ago?" Pause 2 seconds at the start, Acknowledge, Bridge, and land your Core Message.',
    frameworkName: 'Acknowledge · Bridge · Message',
    frameworkCues: [
      { label: '2s Composure + Acknowledge', guidance: 'Validate the question without defensiveness.', durationSec: 18 },
      { label: 'The Bridge', guidance: 'Pivot cleanly to what changed this time.', durationSec: 17 },
      { label: 'Core Message & Proof', guidance: 'State the two concrete safeguards now in place.', durationSec: 40 },
    ],
    drillPassage:
      'Composure under pressure is audible in the very first breath. Acknowledge the tension squarely, never argue with the premise emotionally, and guide the conversation back to verifiable facts.',
    successCriteria: [
      'Hold a calm 2-second beat before speaking your first word.',
      'Zero defensive tone or rushed pace.',
      'Transition smoothly from acknowledgment to concrete evidence.',
    ],
  },
  {
    day: 24,
    phase: 4,
    phaseName: 'High-Stakes Presence & Spontaneous Mastery',
    title: 'Thinking Out Loud Without Rambling',
    focusSkill: 'Structured Real-Time Reasoning',
    targetDurationSec: 90,
    targetWpmMin: 120,
    targetWpmMax: 140,
    principle:
      'Sometimes you genuinely do not have a rehearsed answer yet. Instead of filling space with "um, well, let me think…", frame your reasoning openly: "Let me look at this through two lenses: first cost, second timing."',
    warmUpTitle: 'Buying-Time Phrases',
    warmUpSteps: [
      'Practice three clean framing openers: "Let me separate two pieces of that…", "My initial instinct is X, pending one check…", "There are two angles worth weighing here."',
    ],
    prompt:
      'Think through an open question aloud cleanly: "If you had to design a 10-hour-per-week curriculum to learn a brand-new field from scratch, how would you allocate those ten hours?"',
    frameworkName: 'Transparent Live Reasoning',
    frameworkCues: [
      { label: 'Frame the Lenses', guidance: 'Announce the 2 or 3 buckets you will use to reason.', durationSec: 20 },
      { label: 'Walk Each Bucket', guidance: 'Assign concrete hours and explain the logic calmly.', durationSec: 50 },
      { label: 'Provisional Verdict', guidance: 'Summarize the allocation and note what you would adjust.', durationSec: 20 },
    ],
    drillPassage:
      'You do not need every answer pre-memorized to sound articulate. Naming the framework you are thinking through turns live problem-solving into visible clarity.',
    successCriteria: [
      'Announce your mental buckets before diving into details.',
      'Use silent pauses—never "um" or "let me see"—while calculating.',
      'Close with a crisp summary of your final answer.',
    ],
  },
  {
    day: 25,
    phase: 4,
    phaseName: 'High-Stakes Presence & Spontaneous Mastery',
    title: 'Disagreeing with Tact & Precision',
    focusSkill: 'Steelmanning Before Countering',
    targetDurationSec: 90,
    targetWpmMin: 120,
    targetWpmMax: 142,
    principle:
      'Sharp disagreement loses the room if the other person feels unheard. First steelman their position better than they stated it ("I see why moving fast protects our Q3 window"), then pivot cleanly ("Where I see a different risk is…") and offer your alternative.',
    warmUpTitle: 'Calm Pivot Tone',
    warmUpSteps: [
      'Replace "Yes, but…" with "I agree with X, and the risk I want us to weigh is Y."',
      'Keep your vocal tone steady, warm, and unhurried—never sharp or clipped.',
    ],
    prompt:
      'Respond to a colleague who proposes cutting user testing completely to hit an aggressive launch deadline. Steelman their goal, articulate your disagreement clearly, and propose a constructive third path.',
    frameworkName: 'Steelman · Counter · Alternative',
    frameworkCues: [
      { label: 'Steelman Their Goal', guidance: 'Affirm the valid priority behind their proposal.', durationSec: 25 },
      { label: 'Focused Disagreement', guidance: 'Name the specific risk cleanly without personal friction.', durationSec: 35 },
      { label: 'Constructive Path', guidance: 'Propose a concrete middle ground or safeguard.', durationSec: 30 },
    ],
    drillPassage:
      'Respectful disagreement separates people from ideas. When you state the strongest version of someone else’s view first, they lower their guard and genuinely hear your counterargument.',
    successCriteria: [
      'Avoid the dismissive phrase "Yes, but…".',
      'Keep tone steady, warm, and grounded throughout the counterargument.',
      'End with a concrete constructive proposal rather than only a critique.',
    ],
  },
  {
    day: 26,
    phase: 4,
    phaseName: 'High-Stakes Presence & Spontaneous Mastery',
    title: 'Executive Q&A Drill',
    focusSkill: 'Crisp 30-Second Answers Under Fire',
    targetDurationSec: 90,
    targetWpmMin: 128,
    targetWpmMax: 148,
    principle:
      'In high-stakes Q&A, the biggest mistake is over-answering—talking for three minutes when the room needed 25 crisp seconds. Answer the exact question asked, give one proof point, and stop cleanly.',
    warmUpTitle: 'Stop-at-the-Period Drill',
    warmUpSteps: [
      'Practice answering a direct yes/no question with "Yes" or "No" as your very first word.',
      'Hold silence for two full seconds after your final sentence instead of adding a nervous postscript.',
    ],
    prompt:
      'Answer three rapid executive questions back-to-back in 30 seconds each: (1) What is the single biggest risk in your current plan? (2) What will you cut if timelines tighten? (3) How will we measure success in 30 days?',
    frameworkName: '3 × 30s Rapid Q&A',
    frameworkCues: [
      { label: 'Q1: Biggest Risk (30s)', guidance: 'Name one specific risk + mitigation, then stop.', durationSec: 30 },
      { label: 'Q2: What You Cut (30s)', guidance: 'Name the exact scope cut and why it is safe.', durationSec: 30 },
      { label: 'Q3: 30-Day Metric (30s)', guidance: 'State one concrete measurable outcome and land.', durationSec: 30 },
    ],
    drillPassage:
      'The most confident move in any Q&A is stopping cleanly the moment you have answered the question. Extra words after the answer dilute its force.',
    successCriteria: [
      'Answer all three questions cleanly within their 30-second windows.',
      'Pause 1.5 seconds cleanly between Q1, Q2, and Q3.',
      'Zero hedging or apologetic filler words.',
    ],
  },
  {
    day: 27,
    phase: 4,
    phaseName: 'High-Stakes Presence & Spontaneous Mastery',
    title: 'Synthesis & Meeting Closing',
    focusSkill: 'Distilling Complexity into Alignment',
    targetDurationSec: 75,
    targetWpmMin: 125,
    targetWpmMax: 145,
    principle:
      'The person who can summarize a 45-minute messy discussion into 60 crisp seconds commands immediate trust. Capture what was decided, what remains open, and exact next owners with dates.',
    warmUpTitle: 'Three-Bucket Closing',
    warmUpSteps: [
      'Memorize the universal close: "To summarize where we landed: Decided, Open, Next Steps."',
      'Practice delivering each bucket with clean pauses and crisp downward inflection.',
    ],
    prompt:
      'Imagine closing a lively planning session where a team debated redesigning a product, agreed on the core direction, left budget approval open, and assigned two follow-ups. Deliver the 75-second closing synthesis.',
    frameworkName: 'Decided · Open · Next Steps',
    frameworkCues: [
      { label: 'What We Decided', guidance: 'Restate the agreed alignment in two clean sentences.', durationSec: 25 },
      { label: 'Open Question', guidance: 'Name the one unresolved item neutrally.', durationSec: 20 },
      { label: 'Owners & Dates', guidance: 'State who owns what and by when, then confirm alignment.', durationSec: 30 },
    ],
    drillPassage:
      'Synthesis is the highest leverage speaking skill in any room. When you turn forty minutes of debate into three clear commitments, everyone leaves calmer and faster.',
    successCriteria: [
      'Clearly separate Decided items from Open questions.',
      'Assign specific owners and timelines cleanly.',
      'Close with a crisp check: "Did I miss anything key?"',
    ],
  },
  {
    day: 28,
    phase: 4,
    phaseName: 'High-Stakes Presence & Spontaneous Mastery',
    title: 'High-Stakes Impromptu Table Topics',
    focusSkill: 'Zero-Prep 2-Minute Fluency',
    targetDurationSec: 120,
    targetWpmMin: 125,
    targetWpmMax: 148,
    principle:
      'Spontaneous articulation is the real-world test. With only 15 seconds of silent mental prep, pick one framework (PREP, Contrast, or Rule of Three) and sustain two clean, engaging minutes without losing your thread.',
    warmUpTitle: '15-Second Outline Sprint',
    warmUpSteps: [
      'Take 15 seconds of quiet time to pick your opening line and your single example.',
      'Do NOT script sentences in your head—only anchor three keywords.',
    ],
    prompt:
      'Speak spontaneously for two minutes on: "What is one small decision you made years ago that quietly reshaped the direction of your life, and what did it teach you about how change actually happens?"',
    frameworkName: 'Spontaneous 2-Minute Arc',
    frameworkCues: [
      { label: 'Opening Hook', guidance: 'Drop right into the moment or core insight.', durationSec: 25 },
      { label: 'The Story & Shift', guidance: 'Paint the concrete details concisely.', durationSec: 55 },
      { label: 'Universal Takeaway', guidance: 'Elevate the personal moment into a crisp closing principle.', durationSec: 40 },
    ],
    drillPassage:
      'Impromptu speaking rewards simple structure over cleverness. Anchor three mental signposts, trust your pauses, and speak to one idea at a time.',
    successCriteria: [
      'Sustain a cohesive arc across two minutes with minimal prep.',
      'Keep filler words at 2 or fewer across the entire spontaneous take.',
      'Also run at least two extra random rounds in the Impromptu Roulette tab.',
    ],
  },
  {
    day: 29,
    phase: 4,
    phaseName: 'High-Stakes Presence & Spontaneous Mastery',
    title: 'Full Dress Rehearsal & Self-Critique',
    focusSkill: 'Capstone Refinement & Precision Audit',
    targetDurationSec: 150,
    targetWpmMin: 125,
    targetWpmMax: 145,
    principle:
      'Elite speakers never rely on a single blind take for high-stakes moments. Today you rehearse your 2.5-minute capstone talk, review the transcript and audio clinically, identify your top two micro-habits to tighten, and run one refined take.',
    warmUpTitle: 'Full Studio Warm-Up',
    warmUpSteps: [
      '4 slow diaphragmatic breath cycles.',
      'Crisp articulation read of the drill passage at 135 WPM.',
      'Stand up if possible—posture immediately opens chest resonance.',
    ],
    prompt:
      'Deliver a 2.5-minute capstone talk on a topic you deeply care about—teaching one meaningful idea, sharing a vivid story or analogy, addressing one common misconception, and closing memorably.',
    frameworkName: 'Capstone Talk Architecture',
    frameworkCues: [
      { label: 'Contrast Opening', guidance: 'Hook attention cleanly in the first 25 seconds.', durationSec: 25 },
      { label: 'Core Idea & Structure', guidance: 'Lay out your central framework or pillars clearly.', durationSec: 55 },
      { label: 'Story / Analogy Proof', guidance: 'Make the concept vivid and personal.', durationSec: 45 },
      { label: 'Memorable Close', guidance: 'Land your final sentence with calm downward authority.', durationSec: 25 },
    ],
    drillPassage:
      'Rehearsal is not about memorizing a robotic script; it is about testing your transitions, hearing where a sentence runs long, and pruning until only the sharpest words remain.',
    successCriteria: [
      'Record one full rehearsal take and listen back start-to-finish.',
      'Write two concrete adjustments in your reflection notes for Day 30.',
      'Score all five rubric axes honestly to guide tomorrow’s final take.',
    ],
  },
  {
    day: 30,
    phase: 4,
    phaseName: 'High-Stakes Presence & Spontaneous Mastery',
    title: 'Capstone Showcase & Day 1 Comparison',
    focusSkill: 'Complete Articulate Mastery',
    targetDurationSec: 150,
    targetWpmMin: 125,
    targetWpmMax: 145,
    principle:
      'Thirty days of deliberate practice rewires how you breathe, pause, structure, and choose words. Deliver your polished capstone talk today, download the recording, and listen side-by-side with your Day 1 baseline to hear the transformation.',
    warmUpTitle: 'Calm Presence Ritual',
    warmUpSteps: [
      'Three deep breaths—shoulders relaxed, jaw loose.',
      'Read your two refinement notes from Day 29 once.',
      'Pause two full seconds after pressing Record before speaking your opening line.',
    ],
    prompt:
      'Deliver your final 2.5-minute Capstone Talk—either the refined version of your Day 29 talk, or an updated version of your Day 1 self-introduction and personal philosophy. Speak with calm authority, crisp diction, and deliberate silence.',
    frameworkName: 'Day 30 Capstone Showcase',
    frameworkCues: [
      { label: 'Poised Opening', guidance: 'Pause 2 seconds, then land a crisp opening claim.', durationSec: 25 },
      { label: 'Structured Core', guidance: 'Guide the listener smoothly with clear signposts.', durationSec: 60 },
      { label: 'Vivid Proof', guidance: 'Anchor with concrete language and vocal contrast.', durationSec: 40 },
      { label: 'Grounded Finale', guidance: 'Close decisively and hold a calm beat before stopping.', durationSec: 25 },
    ],
    drillPassage:
      'Articulate communication is a lifelong craft, not a one-time performance. You now own the mechanics, the frameworks, and the poise to step into any room and make every word count.',
    successCriteria: [
      'Deliver the complete 2.5-minute showcase with steady pacing (125–145 WPM).',
      'Download your Day 30 audio recording and compare it with Day 1.',
      'Export your 30-day JSON progress archive from the Progress tab.',
    ],
  },
];

export const IMPROMPTU_PROMPTS: ImpromptuPrompt[] = [
  {
    id: 'imp-1',
    category: 'Executive',
    framework: 'BLUF',
    prompt: 'Your team is split between shipping a lean version next week or waiting six weeks for a full feature set. Make the call and explain it in 60 seconds.',
    cues: [
      { label: 'Bottom Line', guidance: 'State the exact call in the first 12 seconds.', durationSec: 15 },
      { label: 'Key Trade-Off', guidance: 'Acknowledge what you are giving up transparently.', durationSec: 25 },
      { label: 'Next Step', guidance: 'Name the immediate milestone to validate the choice.', durationSec: 20 },
    ],
  },
  {
    id: 'imp-2',
    category: 'Executive',
    framework: 'What · So What · Now What',
    prompt: 'A recurring weekly meeting has drifted into low-energy status updates. Recommend how to restructure it starting Monday.',
    cues: [
      { label: 'What', guidance: 'Describe the current meeting drift objectively.', durationSec: 15 },
      { label: 'So What', guidance: 'State the cost to team focus and decision speed.', durationSec: 20 },
      { label: 'Now What', guidance: 'Propose the crisp new format.', durationSec: 25 },
    ],
  },
  {
    id: 'imp-3',
    category: 'Executive',
    framework: 'Rule of Three',
    prompt: 'A new teammate joins your group tomorrow. What are the three unwritten rules that will help them thrive in their first 30 days?',
    cues: [
      { label: 'Preview', guidance: 'Name all three unwritten rules upfront.', durationSec: 12 },
      { label: 'Points 1 & 2', guidance: 'Explain the first two with concrete examples.', durationSec: 32 },
      { label: 'Point 3 & Close', guidance: 'Land the third rule and wrap cleanly.', durationSec: 16 },
    ],
  },
  {
    id: 'imp-4',
    category: 'Analytical',
    framework: 'PREP',
    prompt: 'Does working remotely make teams more productive or quietly erode long-term creativity? Take a clear position.',
    cues: [
      { label: 'Point', guidance: 'State your clear stance immediately.', durationSec: 12 },
      { label: 'Reason', guidance: 'Explain the core mechanism behind your stance.', durationSec: 20 },
      { label: 'Example', guidance: 'Give one concrete illustration.', durationSec: 20 },
      { label: 'Point', guidance: 'Restate your conclusion crisply.', durationSec: 8 },
    ],
  },
  {
    id: 'imp-5',
    category: 'Analytical',
    framework: 'Contrast Frame',
    prompt: 'What is one piece of conventional career advice that sounds wise on the surface but often backfires in practice?',
    cues: [
      { label: 'Contrast Hook', guidance: 'Most people advise X; in reality, Y.', durationSec: 15 },
      { label: 'Why It Backfires', guidance: 'Unpack the hidden flaw precisely.', durationSec: 25 },
      { label: 'Better Principle', guidance: 'Offer the sharper alternative.', durationSec: 20 },
    ],
  },
  {
    id: 'imp-6',
    category: 'Analytical',
    framework: 'Analogy Bridge',
    prompt: 'Explain the difference between being genuinely busy and making real progress using one concrete everyday analogy.',
    cues: [
      { label: 'Core Distinction', guidance: 'State the difference plainly.', durationSec: 15 },
      { label: 'The Analogy', guidance: 'Develop one vivid physical comparison.', durationSec: 30 },
      { label: 'Practical Test', guidance: 'Give one question to tell them apart daily.', durationSec: 15 },
    ],
  },
  {
    id: 'imp-7',
    category: 'Storytelling',
    framework: 'CAR Micro-Story',
    prompt: 'Tell a tight 60-second story about a time a mistake or unexpected detour led to a better outcome than your original plan.',
    cues: [
      { label: 'Context', guidance: 'Set the stakes in two crisp sentences.', durationSec: 15 },
      { label: 'Action', guidance: 'Describe the turning-point response.', durationSec: 30 },
      { label: 'Result', guidance: 'Land the outcome and takeaway cleanly.', durationSec: 15 },
    ],
  },
  {
    id: 'imp-8',
    category: 'Storytelling',
    framework: 'CAR Micro-Story',
    prompt: 'Describe a mentor, colleague, or teacher whose single sentence of feedback changed how you approach your work.',
    cues: [
      { label: 'Context', guidance: 'Place us in the exact moment.', durationSec: 15 },
      { label: 'The Feedback', guidance: 'Quote the line with a micro-pause before it.', durationSec: 25 },
      { label: 'Lasting Shift', guidance: 'Explain how it still shapes your habits.', durationSec: 20 },
    ],
  },
  {
    id: 'imp-9',
    category: 'Storytelling',
    framework: 'Sensory Precision',
    prompt: 'Describe a city, neighborhood, or landscape you visited that surprised you—using vivid concrete details and zero vague adjectives.',
    cues: [
      { label: 'First Impression', guidance: 'Open with one specific visual or sound.', durationSec: 20 },
      { label: 'The Surprise', guidance: 'Contrast expectation with reality.', durationSec: 25 },
      { label: 'Closing Image', guidance: 'Leave one lasting detail.', durationSec: 15 },
    ],
  },
  {
    id: 'imp-10',
    category: 'Difficult Conversations',
    framework: 'Acknowledge · Bridge · Message',
    prompt: 'A stakeholder asks you in front of a group: "Why did this take twice as long as we estimated?" Respond with calm accountability.',
    cues: [
      { label: 'Acknowledge', guidance: 'Own the miss plainly with zero excuses.', durationSec: 15 },
      { label: 'Bridge', guidance: 'Explain the specific root cause objectively.', durationSec: 25 },
      { label: 'Core Message', guidance: 'State the exact safeguard preventing a repeat.', durationSec: 20 },
    ],
  },
  {
    id: 'imp-11',
    category: 'Difficult Conversations',
    framework: 'Steelman · Counter · Alternative',
    prompt: 'Push back respectfully on a request to take on an urgent low-impact task that would derail your team’s primary quarterly goal.',
    cues: [
      { label: 'Steelman', guidance: 'Validate why the request matters to them.', durationSec: 15 },
      { label: 'Trade-Off', guidance: 'Make the cost to the primary goal explicit.', durationSec: 25 },
      { label: 'Alternative', guidance: 'Offer a realistic timeline or lighter option.', durationSec: 20 },
    ],
  },
  {
    id: 'imp-12',
    category: 'Difficult Conversations',
    framework: 'Direct Clarity',
    prompt: 'Give constructive feedback to a sharp peer who frequently interrupts others during brainstorming sessions—firm, kind, and free of hedging.',
    cues: [
      { label: 'Strength First', guidance: 'Acknowledge their genuine energy and ideas briefly.', durationSec: 15 },
      { label: 'Specific Impact', guidance: 'Describe the observable behavior and its effect.', durationSec: 25 },
      { label: 'Forward Agreement', guidance: 'Suggest one simple habit to try next meeting.', durationSec: 20 },
    ],
  },
];
