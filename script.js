// Panel handling (navbar dropdown behaviour)
const navButtons = document.querySelectorAll('.tp-nav-item[data-panel]');
const panels = document.querySelectorAll('.tp-panel');
let openPanelId = null;

function closeAllPanels() {
  panels.forEach((panel) => {
    panel.classList.remove('active');
    panel.setAttribute('aria-hidden', 'true');
  });
  navButtons.forEach((btn) => btn.classList.remove('active'));
  openPanelId = null;
  
  // Also close Learning panel
  closeLearningPanel();
}

function togglePanel(targetKey, button) {
  const panelId = `panel-${targetKey}`;

  // If this panel is already open, close it (toggle behaviour)
  if (openPanelId === panelId) {
    closeAllPanels();
    return;
  }

  // Always close others first so only one is open
  closeAllPanels();

  const panelToOpen = document.getElementById(panelId);
  if (!panelToOpen) return;

  panelToOpen.classList.add('active');
  panelToOpen.setAttribute('aria-hidden', 'false');
  button.classList.add('active');
  openPanelId = panelId;
}

navButtons.forEach((btn) => {
  btn.addEventListener('click', (event) => {
    event.stopPropagation();
    const target = btn.getAttribute('data-panel');
    if (!target) return;
    togglePanel(target, btn);
  });
});

// Close dropdowns when clicking outside
document.addEventListener('click', (event) => {
  if (!openPanelId) return;
  const insideHeader = event.target.closest('.tp-header');
  const insidePanels = event.target.closest('.tp-panels');
  if (!insideHeader && !insidePanels) {
    closeAllPanels();
  }
});

// Close dropdowns on ESC key
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && openPanelId) {
    closeAllPanels();
  }
});

// All Domains illustration update
const allDomainsList = document.getElementById('allDomainsList');
const illustrationText = document.querySelector('.tp-illustration-text');

if (allDomainsList && illustrationText) {
  allDomainsList.addEventListener('click', (e) => {
    const li = e.target.closest('li');
    if (!li) return;

    allDomainsList.querySelectorAll('li').forEach((item) => {
      item.classList.remove('active');
    });
    li.classList.add('active');

    const label = li.textContent.trim();

    const messages = {
      'Game Development':
        'You enjoy interactive worlds, systems and mechanics – game development might be perfect for you.',
      'App Development':
        'You like practical tools that live on phones – app development could match your thinking.',
      'Web Development':
        'You enjoy creating interactive, usable screens – web development might be your playground.',
      'AI / ML':
        'You are curious about patterns and predictions – AI / ML could fit your analytical side.',
      'Cloud Computing':
        'You think in systems and scalability – cloud computing may be your domain.',
      'Data Science':
        'You like finding stories inside numbers – data science might excite you.',
      Cybersecurity:
        'You enjoy breaking, fixing and protecting systems – cybersecurity could be your zone.',
      'UI / UX Design':
        'You care about visuals and user feelings – UI / UX could be a strong match.',
      'Graphic Design':
        'You love visuals, colors and layouts – graphic design may fit your style.',
      Animator:
        'You see motion and storytelling in everything – animation can channel that energy.',
      'Game Art':
        'You imagine characters, worlds and props – game art can turn that into careers.',
      'Product Design':
        'You think about problems, users and solutions – product design matches that mindset.',
      'Tech Consultant':
        'You like advising, explaining and planning – tech consulting could fit you.',
      'Startup / Entrepreneurship':
        'You enjoy building new ideas and leading – entrepreneurship might be your core path.',
    };

    illustrationText.textContent =
      messages[label] ||
      'Nice pick! This domain has many paths – explore more details inside TechPath.';
  });
}

// Modal handling
const modal = document.getElementById('discoveryModal');
const startButtons = [
  document.getElementById('startDiscoveryTop'),
  document.getElementById('startDiscoveryHero'),
  document.getElementById('startDiscoveryAbout'),
];
const closeDiscoveryModal = document.getElementById('closeDiscoveryModal');
const closeResult = document.getElementById('closeResult');

startButtons.forEach((btn) => {
  if (!btn) return;
  btn.addEventListener('click', () => {
    openModal();
  });
});

function openModal() {
  if (!modal) return;
  modal.classList.add('active');
  showStage('intro');
}

function closeModal() {
  if (!modal) return;
  modal.classList.remove('active');
}

if (closeDiscoveryModal) {
  closeDiscoveryModal.addEventListener('click', closeModal);
}
if (closeResult) {
  closeResult.addEventListener('click', closeModal);
}

// Close on backdrop click
if (modal) {
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });
}

// Stage switching
const stageIntro = document.getElementById('stage-intro');
const stageQuestions = document.getElementById('stage-questions');
const stageResult = document.getElementById('stage-result');

function showStage(name) {
  if (!stageIntro || !stageQuestions || !stageResult) return;
  stageIntro.classList.remove('active');
  stageQuestions.classList.remove('active');
  stageResult.classList.remove('active');

  if (name === 'intro') stageIntro.classList.add('active');
  if (name === 'questions') stageQuestions.classList.add('active');
  if (name === 'result') stageResult.classList.add('active');
}

// Hobby selection
const hobbyBadges = document.getElementById('hobbyBadges');
const otherHobbiesInput = document.getElementById('other-hobbies');

if (hobbyBadges) {
  hobbyBadges.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-hobby]');
    if (!btn) return;
    btn.classList.toggle('active');
  });
}

// Question system
const submitRoutineBtn = document.getElementById('submitRoutine');
const backToIntroBtn = document.getElementById('backToIntro');
const nextQuestionBtn = document.getElementById('nextQuestion');
const questionTextEl = document.getElementById('questionText');
const questionOptionsEl = document.getElementById('questionOptions');
const questionProgressEl = document.getElementById('questionProgress');
const questionCounterEl = document.getElementById('questionCounter');

let currentQuestionIndex = 0;
let selectedAnswer = null;
let questionSequence = [];
let domainScores = {};

const DOMAIN_KEYS = {
  CREATIVE: 'Creative / Visual',
  LOGIC: 'Logical / Analytical',
  SECURITY: 'Security / Systems',
  ENTRE: 'Entrepreneurial / Leadership',
  PRODUCT: 'Product / UX',
};

const QUESTIONS = [
  {
    id: 'creative-style',
    type: 'CREATIVE',
    text: 'When working on something new, what excites you the most?',
    options: [
      ['Designing how it will look and feel', 'CREATIVE', 2],
      ['Thinking about how users will use it', 'PRODUCT', 2],
      ['Figuring out the logic and structure', 'LOGIC', 2],
      ['Planning how to sell or launch it', 'ENTRE', 2],
    ],
  },
  {
    id: 'time-flow',
    type: 'LOGIC',
    text: 'In which activity do you lose track of time most often?',
    options: [
      ['Drawing, editing, or visual creation', 'CREATIVE', 2],
      ['Coding, solving problems or puzzles', 'LOGIC', 2],
      ['Exploring apps, tools, or tech news', 'PRODUCT', 1],
      ['Planning events, leading teams', 'ENTRE', 2],
    ],
  },
  {
    id: 'systems-mind',
    type: 'SECURITY',
    text: 'How do you feel about systems and rules?',
    options: [
      ['I like finding loopholes and breaking them (ethically)', 'SECURITY', 2],
      ['I enjoy making them neat and organized', 'LOGIC', 1],
      ['I focus on how people behave inside them', 'PRODUCT', 1],
      ['I think about how to scale and grow them', 'ENTRE', 1],
    ],
  },
  {
    id: 'people-focus',
    type: 'PRODUCT',
    text: 'When friends use a new app or website, what do you notice first?',
    options: [
      ['How beautiful or clean the visuals are', 'CREATIVE', 2],
      ['How easy or confusing it is to use', 'PRODUCT', 2],
      ['How fast, secure, or stable it feels', 'SECURITY', 2],
      ['How it could become a big business', 'ENTRE', 2],
    ],
  },
  {
    id: 'risk-style',
    type: 'ENTRE',
    text: 'Which statement sounds most like you?',
    options: [
      ['I like experimenting with bold, new ideas', 'ENTRE', 2],
      ['I prefer improving existing things step by step', 'PRODUCT', 1],
      ['I enjoy deeply understanding one system or topic', 'LOGIC', 1],
      ['I like creating polished, expressive outputs', 'CREATIVE', 1],
    ],
  },
];

function initScores() {
  domainScores = {
    [DOMAIN_KEYS.CREATIVE]: 0,
    [DOMAIN_KEYS.LOGIC]: 0,
    [DOMAIN_KEYS.SECURITY]: 0,
    [DOMAIN_KEYS.ENTRE]: 0,
    [DOMAIN_KEYS.PRODUCT]: 0,
  };
}

function inferBiasFromHobbies() {
  if (!hobbyBadges) return;
  const activeHobbies = Array.from(
    hobbyBadges.querySelectorAll('button.active'),
  ).map((btn) => btn.getAttribute('data-hobby'));

  const mapping = {
    creative: [
      'Drawing',
      'Sketching',
      'Photo Editing',
      'Video Editing',
      'Visual World Building',
      'Interface Designing',
      'Graphic Design',
    ],
    logic: [
      'Puzzle Solving',
      'Mathematics Interest',
      'Coding Experiments',
      'Data Analysis',
      'Logic Games',
    ],
    security: ['System Breaking Curiosity', 'Automation Thinking'],
    entre: ['Leadership', 'Team Coordination', 'Entrepreneurship Thinking'],
    product: ['User Behavior Observation', 'Organizing Things', 'Storytelling'],
  };

  activeHobbies.forEach((hobby) => {
    if (mapping.creative.some((h) => hobby.includes(h))) {
      domainScores[DOMAIN_KEYS.CREATIVE] += 1;
      domainScores[DOMAIN_KEYS.PRODUCT] += 0.5;
    }
    if (mapping.logic.some((h) => hobby.includes(h))) {
      domainScores[DOMAIN_KEYS.LOGIC] += 1;
    }
    if (mapping.security.some((h) => hobby.includes(h))) {
      domainScores[DOMAIN_KEYS.SECURITY] += 1;
    }
    if (mapping.entre.some((h) => hobby.includes(h))) {
      domainScores[DOMAIN_KEYS.ENTRE] += 1;
    }
    if (mapping.product.some((h) => hobby.includes(h))) {
      domainScores[DOMAIN_KEYS.PRODUCT] += 1;
    }
  });
}

function buildQuestionSequence() {
  questionSequence = [...QUESTIONS];

  const scoresArray = Object.entries(domainScores).sort(
    (a, b) => b[1] - a[1],
  );
  const topDomainKey = scoresArray[0]?.[0] || DOMAIN_KEYS.CREATIVE;

  questionSequence.sort((a, b) => {
    const aIsTop = a.type && topDomainKey.includes(a.type);
    const bIsTop = b.type && topDomainKey.includes(b.type);
    if (aIsTop && !bIsTop) return -1;
    if (!aIsTop && bIsTop) return 1;
    return 0;
  });
}

function renderCurrentQuestion() {
  const total = questionSequence.length;
  if (!total) return;

  const current = questionSequence[currentQuestionIndex];
  selectedAnswer = null;
  nextQuestionBtn.disabled = true;

  if (questionTextEl) {
    questionTextEl.textContent = current.text;
  }

  if (questionOptionsEl) {
    questionOptionsEl.innerHTML = '';
    current.options.forEach(([label, key, weight], index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = label;
      btn.dataset.key = key;
      btn.dataset.weight = String(weight);
      btn.dataset.index = String(index);
      btn.addEventListener('click', () => {
        Array.from(questionOptionsEl.children).forEach((child) =>
          child.classList.remove('selected'),
        );
        btn.classList.add('selected');
        selectedAnswer = { key, weight: Number(weight) };
        nextQuestionBtn.disabled = false;
      });
      questionOptionsEl.appendChild(btn);
    });
  }

  const progress = ((currentQuestionIndex + 1) / total) * 100;
  if (questionProgressEl) {
    questionProgressEl.style.width = `${progress}%`;
  }
  if (questionCounterEl) {
    questionCounterEl.textContent = `${currentQuestionIndex + 1} / ${total}`;
  }
}

function applyAnswer() {
  if (!selectedAnswer) return;
  const { key, weight } = selectedAnswer;

  if (key === 'CREATIVE') {
    domainScores[DOMAIN_KEYS.CREATIVE] += weight;
    domainScores[DOMAIN_KEYS.PRODUCT] += weight * 0.3;
  }
  if (key === 'LOGIC') {
    domainScores[DOMAIN_KEYS.LOGIC] += weight;
  }
  if (key === 'SECURITY') {
    domainScores[DOMAIN_KEYS.SECURITY] += weight;
    domainScores[DOMAIN_KEYS.LOGIC] += weight * 0.5;
  }
  if (key === 'ENTRE') {
    domainScores[DOMAIN_KEYS.ENTRE] += weight;
    domainScores[DOMAIN_KEYS.PRODUCT] += weight * 0.5;
  }
  if (key === 'PRODUCT') {
    domainScores[DOMAIN_KEYS.PRODUCT] += weight;
  }
}

function computeDomains() {
  const sorted = Object.entries(domainScores).sort((a, b) => b[1] - a[1]);
  const [primary, secondary, ...rest] = sorted;

  function getMapping(label) {
    if (label === DOMAIN_KEYS.CREATIVE) {
      return {
        primary: 'UI / UX Design',
        secondary: 'Graphic Design',
        related: ['Game Interface Design', 'Product Design'],
      };
    }
    if (label === DOMAIN_KEYS.LOGIC) {
      return {
        primary: 'Data Science',
        secondary: 'Backend / Systems',
        related: ['AI / ML', 'Cybersecurity'],
      };
    }
    if (label === DOMAIN_KEYS.SECURITY) {
      return {
        primary: 'Cybersecurity',
        secondary: 'Cloud & DevOps',
        related: ['Ethical Hacking', 'System Design'],
      };
    }
    if (label === DOMAIN_KEYS.ENTRE) {
      return {
        primary: 'Startup / Entrepreneurship',
        secondary: 'Tech Consultant',
        related: ['Product Management', 'Growth & Marketing'],
      };
    }
    return {
      primary: 'Product Design',
      secondary: 'UI / UX Design',
      related: ['Frontend Development', 'Tech Consultant'],
    };
  }

  const primaryMap = getMapping(primary?.[0] || DOMAIN_KEYS.CREATIVE);
  const secondaryMap = getMapping(secondary?.[0] || DOMAIN_KEYS.PRODUCT);

  return {
    primary: primaryMap.primary,
    secondary: primaryMap.secondary,
    related: Array.from(
      new Set([
        ...primaryMap.related,
        ...(secondaryMap.related || []),
      ]),
    ).slice(0, 4),
  };
}

function showResult() {
  const { primary, secondary, related } = computeDomains();

  const primaryEl = document.getElementById('primaryDomain');
  const secondaryEl = document.getElementById('secondaryDomain');
  const relatedEl = document.getElementById('relatedDomains');

  if (primaryEl) primaryEl.textContent = primary;
  if (secondaryEl) secondaryEl.textContent = secondary;
  if (relatedEl) {
    relatedEl.innerHTML = '';
    related.forEach((r) => {
      const li = document.createElement('li');
      li.textContent = r;
      relatedEl.appendChild(li);
    });
  }

  showStage('result');
}

if (submitRoutineBtn) {
  submitRoutineBtn.addEventListener('click', () => {
    initScores();
    inferBiasFromHobbies();
    buildQuestionSequence();
    currentQuestionIndex = 0;
    selectedAnswer = null;
    showStage('questions');
    renderCurrentQuestion();
  });
}

if (backToIntroBtn) {
  backToIntroBtn.addEventListener('click', () => {
    showStage('intro');
  });
}

if (nextQuestionBtn) {
  nextQuestionBtn.addEventListener('click', () => {
    if (!selectedAnswer) return;
    applyAnswer();
    if (currentQuestionIndex < questionSequence.length - 1) {
      currentQuestionIndex += 1;
      renderCurrentQuestion();
    } else {
      showResult();
    }
  });
}

// Restart
const restartDiscoveryBtn = document.getElementById('restartDiscovery');

if (restartDiscoveryBtn) {
  restartDiscoveryBtn.addEventListener('click', () => {
    initScores();
    questionSequence = [];
    currentQuestionIndex = 0;
    selectedAnswer = null;
    showStage('intro');
  });
}

// Learning panel (from navbar "Learning")
const learningTrigger = document.getElementById('learningTrigger');
const learningPanelBackdrop = document.getElementById('learningPanel');
const learningCloseBtn = document.getElementById('learningClose');

function openLearningPanel() {
  if (!learningPanelBackdrop) return;
  learningPanelBackdrop.classList.add('active');
  learningPanelBackdrop.setAttribute('aria-hidden', 'false');
  
  // Also set the Learning trigger button as active
  if (learningTrigger) {
    learningTrigger.classList.add('active');
  }
}

function closeLearningPanel() {
  if (!learningPanelBackdrop) return;
  learningPanelBackdrop.classList.remove('active');
  learningPanelBackdrop.setAttribute('aria-hidden', 'true');
  
  // Also reset the Learning trigger button state
  if (learningTrigger) {
    learningTrigger.classList.remove('active');
  }
}

if (learningTrigger) {
  learningTrigger.addEventListener('click', (event) => {
    event.stopPropagation();
    
    // Close all other panels first
    panels.forEach((panel) => {
      panel.classList.remove('active');
      panel.setAttribute('aria-hidden', 'true');
    });
    navButtons.forEach((btn) => btn.classList.remove('active'));
    openPanelId = null;
    
    // Then open Learning panel
    openLearningPanel();
  });
}

if (learningCloseBtn) {
  learningCloseBtn.addEventListener('click', () => {
    closeLearningPanel();
  });
}

if (learningPanelBackdrop) {
  learningPanelBackdrop.addEventListener('click', (event) => {
    if (event.target === learningPanelBackdrop) {
      closeLearningPanel();
    }
  });
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeLearningPanel();
  }
});

