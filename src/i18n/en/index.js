export default {
  app: {
    name: 'System Human',
    altName: 'Система Човек',
    tagline: 'An interactive 3D atlas of the human body'
  },
  nav: {
    home: 'Home',
    explore: 'Atlas',
    diseases: 'Diseases',
    quiz: 'Quiz',
    cards: 'Cards',
    glossary: 'Glossary',
    about: 'About',
    search: 'Search'
  },
  common: {
    overview: 'Whole body',
    systems: 'Systems',
    system: 'System',
    parts: 'Organs and parts',
    part: 'part',
    partsCount: '{n} parts | {n} part | {n} parts',
    diseasesCount: '{n} diseases | {n} disease | {n} diseases',
    share: 'Share',
    linkCopied: 'Link copied',
    close: 'Close',
    back: 'Back',
    next: 'Next',
    prev: 'Previous',
    start: 'Start',
    restart: 'Restart',
    showOnModel: 'Show on the model',
    learnMore: 'Learn more',
    studied: 'Studied',
    progress: 'Progress',
    language: 'Language',
    theme: 'Theme',
    dark: 'Dark',
    light: 'Light',
    loading: 'Building the model…',
    latin: 'Latin',
    fact: 'Did you know',
    functions: 'Functions',
    relatedDiseases: 'Related diseases',
    alsoIn: 'Also part of',
    none: 'No results',
    female: 'Female',
    male: 'Male',
    sex: 'Anatomy',
    yes: 'Yes',
    no: 'No'
  },
  viewer: {
    noWebgl: 'Your browser does not support WebGL, so the 3D model cannot be shown. Try an up-to-date Chrome, Firefox, Edge or Safari.',
    lost: 'The graphics processor stopped the 3D view (often due to low memory on phones).',
    reload: 'Reload'
  },
  modes: {
    explore: 'Explore',
    process: 'How it works',
    diseases: 'Diseases',
    quiz: 'Find it'
  },
  modeHints: {
    explore: 'Tap an organ to learn more about it.',
    process: 'Follow the process step by step.',
    diseases: 'Pick a disease to see which organs it affects.',
    quiz: 'Find the organ on the model.'
  },
  tools: {
    xray: 'Skin transparency',
    context: 'Show other systems',
    isolate: 'Isolate selection',
    labels: 'Labels',
    autoRotate: 'Auto-rotate',
    animate: 'Animation',
    resetView: 'Reset view',
    focus: 'Zoom to it',
    quality: 'High quality',
    more: 'More',
    settings: 'View settings'
  },
  explorer: {
    pickSystem: 'Choose a system',
    overviewTitle: 'Whole body',
    overviewText:
      'The human body is built from systems that work together. Choose a system above or tap an organ on the model. Drag to rotate, scroll or pinch to zoom.',
    selectHint: 'Tap an organ on the model or pick one from the list.',
    step: 'Step {n} of {total}',
    play: 'Play',
    pause: 'Pause',
    affected: 'Affected organs',
    symptoms: 'Symptoms',
    causes: 'Causes and risk factors',
    prevention: 'Prevention',
    treatment: 'Treatment',
    chooseDisease: 'Pick a disease from the list.',
    disclaimer: 'This information is educational and does not replace advice from a doctor.',
    quizIntro: 'We’ll name an organ – find it on the 3D model. {n} questions.',
    quizFind: 'Find:',
    quizCorrect: 'That’s right!',
    quizWrong: 'Not this one – we’ve marked the correct organ.',
    quizScore: 'Score',
    quizDone: 'Done! You found {score} of {total}.',
    quizBest: 'Best score: {pct}%',
    quizSkip: 'Skip',
    quizNext: 'Next',
    quizAgain: 'Play again',
    sexToggle: 'Show anatomy'
  },
  home: {
    title: 'System Human',
    lead: 'Turn the body around, open it layer by layer and see how the organs work – from the heartbeat to the journey of a single bite.',
    ctaExplore: 'Open the atlas',
    ctaQuiz: 'Test yourself',
    systemsTitle: 'The body’s systems',
    systemsLead: 'Every system has four modes: explore, process, diseases and quiz.',
    progressTitle: 'Your progress',
    progressEmpty: 'You haven’t studied any organs yet. Start with any system.',
    progressStats: 'Studied {n} of {total} organs and parts',
    resetProgress: 'Clear progress',
    resetConfirm: 'Do you really want to clear all your progress?',
    factTitle: 'Did you know…',
    factNext: 'Another fact',
    factOpen: 'See it on the model',
    howTitle: 'How to learn',
    how: [
      { title: 'Explore', text: 'Tap an organ and read about its structure and functions.' },
      { title: 'Watch the process', text: 'Play the animation and follow the steps – circulation, breathing, digestion.' },
      { title: 'Understand diseases', text: 'Pick a disease to see the organs it affects, its symptoms and prevention.' },
      { title: 'Test yourself', text: 'Find organs on the model or take a question quiz.' }
    ]
  },
  diseases: {
    title: 'Diseases',
    lead: 'A catalogue of common diseases by system. Pick one to see the affected organs on the 3D model.',
    search: 'Search a disease or organ…',
    all: 'All',
    count: 'No diseases | 1 disease | {n} diseases'
  },
  quiz: {
    title: 'Quiz',
    lead: 'Check what you know about the structure and functions of the human body.',
    chooseSystem: 'Choose a topic',
    allSystems: 'All systems',
    questions: '{n} questions',
    best: 'Best: {pct}%',
    question: 'Question {n} of {total}',
    correct: 'Correct!',
    wrong: 'Wrong. The right answer is: {answer}',
    finish: 'See result',
    result: 'Score: {score} of {total}',
    great: 'Excellent! You know this system very well.',
    good: 'Good! A little more practice and you’ll master it.',
    tryAgain: 'Explore the system in the atlas and try again.',
    again: 'New quiz',
    toAtlas: 'Go to the atlas',
    findMode: 'Find it on the model',
    findModeText: 'The “Find it” mode in the atlas checks whether you can locate organs in 3D.',
    q: {
      partFunction: 'Which part has this function: “{fn}”?',
      partSystem: 'Which system does “{part}” belong to?',
      diseasePart: 'Which organ does “{disease}” affect?',
      diseaseSymptoms: 'Which disease causes: {symptoms}?',
      latin: 'Which organ is called “{latin}” in Latin?',
      fact: 'Which part is this about: “{fact}”'
    }
  },
  cards: {
    title: 'Flashcards',
    lead: 'Learn the organs with cards: see the name, recall what the organ does, flip the card and check. Cards you know come back less often.',
    reverse: 'Reverse cards – guess the organ from its description',
    boxes: 'Cards by box',
    due: '{n} to review',
    allDone: 'All reviewed',
    how: 'How it works: every card starts in box 1. “I know it” moves it up a box and it returns after 1, 3, 7 or 16 days. “Again” sends it back to box 1.',
    flip: 'Flip',
    askFront: 'What does this organ do? Recall it, then flip.',
    askBack: 'Which organ is this? Recall it, then flip.',
    again: 'Again',
    know: 'I know it',
    keys: 'Space – flip · 1 – again · 2 – I know it',
    done: 'You knew {known} of {total} cards',
    doneHint: 'Cards you didn’t know will come back in your next review.',
    more: 'More cards',
    decks: 'Back to decks'
  },
  badges: {
    title: 'Achievements',
    systems: 'Mastered systems',
    unlocked: 'New achievement!',
    see: 'View'
  },
  speech: {
    read: 'Read aloud',
    stop: 'Stop reading',
    noVoice: 'This device has no voice installed for this language'
  },
  pwa: {
    updated: 'A new version of the app is available.',
    reload: 'Update',
    offline: 'No internet – you are working offline.'
  },
  glossary: {
    title: 'Glossary',
    lead: 'All {n} organs and parts from A to Z, with their Latin names. Tap a name to see it on the model.',
    search: 'Search in English, Bulgarian or Latin…',
    letters: 'Letters'
  },
  search: {
    placeholder: 'Search an organ, system or disease',
    parts: 'Organs and parts',
    systems: 'Systems',
    diseases: 'Diseases',
    empty: 'No matches for “{q}”.'
  },
  about: {
    title: 'About',
    text: 'System Human is an educational 3D atlas for students and curious people. The model is generated procedurally with three.js – organs are simplified but placed in anatomically correct positions.',
    disclaimerTitle: 'Medical note',
    disclaimer:
      'The content is for education only. It is not medical advice and does not replace an examination or consultation with a doctor. In an emergency call 112.',
    techTitle: 'Technology',
    tech: 'Vue 3, Quasar, Pinia, vue-i18n, three.js. Hosting: Vercel.',
    shortcutsTitle: 'Atlas keyboard shortcuts',
    shortcuts: [
      '← / → – previous / next organ or step',
      'Esc – close the selected organ',
      '1–4 – mode: explore, how it works, diseases, find it',
      'R – reset view · F – zoom to selection',
      'C – other systems · L – labels · I – isolate · A – animation',
      'Space – pause the process · / or Ctrl+K – search'
    ],
    controlsTitle: 'Controls',
    controls: ['Drag – rotate the model', 'Scroll / pinch – zoom', 'Right-drag / two fingers – pan', 'Tap – select an organ']
  },
  notFound: {
    short: 'Page not found',
    title: 'This page is missing, like an appendix after surgery',
    text: 'The address doesn’t exist. Head back to the atlas.',
    back: 'Back home'
  }
}
