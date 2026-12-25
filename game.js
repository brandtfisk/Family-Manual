(function () {
  'use strict';

  const DECKS = [
    {
      roll: 1,
      id: 'behind-the-scenes',
      name: 'Behind the Scenes',
      prompts: [
        'What was hardest about your role in your family?',
        'What sacrifice did you make for loved ones?',
        'What responsibility felt heavy?',
        'What did you try to protect your family from?',
        'What did you push through for others?',
        'What strength did you develop over time?',
        'What did you quietly carry for your family without telling them?',
        'What effort helped your family thrive?',
        'What role in your life so far required the most energy?',
        'What parts of your parents or caregivers do you see in yourself, for better or worse?',
        "What's a behind-the-scenes effort for your family that you're proud of?",
        "What's a time helping your family turned out to be fun or memorable?",
        "How has your relationship with your mother and/or father changed as you've gotten older?",
        'What challenge shaped your resilience?',
        'What effort matters deeply to you?',
        'What strength surprised you over time?',
        'What season of your life tested you most?',
        'What effort paid off over time?',
        'What challenge helped you grow?',
        "What was the most important sacrifice you've made?",
        "What's something you've done that younger you would be proud of?",
        'What unfinished thing in your life would suddenly become most important if you had only one year left?',
        'What was your motivation for being successful in life?',
        "What's a responsibility you take seriously that most people don't see?",
        "What's a time you were exhausted but glad you didn't quit?",
        "What's a way you're still a work in progress, and that's okay?"
      ]
    },
    {
      roll: 2,
      id: 'inner-world',
      name: 'Inner World',
      prompts: [
        'What worried you most about your family growing up?',
        'What responsibility did you feel early in life?',
        'What did you feel pressure to be for your family?',
        'What emotion did you hide the most growing up?',
        'What did love feel like in your childhood home?',
        'What made you feel safe in your family?',
        'What made you feel unseen?',
        'What did you worry about as a parent, partner, or child?',
        'What part of yourself did you protect within family dynamics?',
        'What did you hope your family would understand about you?',
        'What helped you feel emotionally supported as you got older?',
        'Was there anything you were nervous about your family finding out?',
        'What feels lighter now than it once did in your family life?',
        'What drains your emotional energy?',
        'What emotion do you struggle to express?',
        'What kind of environment brings out the best in you—quiet, busy, structured, free—and how do you know?',
        'What type of feedback helps you grow, and what type shuts you down?',
        "What's one small change that would make it easier for you to grow right now?",
        'What strong inner belief shapes you today?',
        'What helps you reset when you feel overwhelmed?',
        "What's something that used to scare you that doesn't anymore?",
        'What helps you feel most like yourself?',
        "What's a part of your personality you've grown to appreciate?",
        "What's a way you take care of your mental health?",
        "What's a time you were kinder to yourself than you used to be?",
        "What's a time your family or friends helped you through a tough moment?",
        "What's a habit or practice that keeps you grounded?"
      ]
    },
    {
      roll: 3,
      id: 'love-and-connection',
      name: 'Love and Connection',
      prompts: [
        'What did you learn about love from your parents?',
        'How did your family show affection?',
        'What helped shape how you choose your partner?',
        'What do you admire most about your partner / want most in a partner?',
        'What helped your relationship through hard seasons?',
        'What factors make a relationship last?',
        'How do you go about repairing conflict?',
        'What do you appreciate most about your family now?',
        'What helps you stay connected to your family over time?',
        'What do you hope your loved ones think of you?',
        'What love lesson took the longest to learn?',
        "What's a small way your family or partner makes you feel cared for?",
        "What's your favorite way to celebrate the people you love?",
        'When do you feel most loved?',
        'How do you show love?',
        'What makes you feel appreciated?',
        'What helps you feel connected?',
        'What does friendship mean to you in practice—what do real friends actually do?',
        'When have you felt the most supported by friends, and what did they do?',
        "What's one way you like to receive affection that people might not expect?",
        'What deepens emotional closeness?',
        'What do you give easily in relationships?',
        'What do you have a hard time giving in your relationships?',
        'What keeps connection strong?',
        "What's a little gesture that makes you feel instantly closer to someone?",
        'What\'s a "love language moment" that really landed for you?',
        "What's a funny or sweet memory from a past or current relationship?"
      ]
    },
    {
      roll: 4,
      id: 'memory-lane',
      name: 'Memory Lane',
      prompts: [
        "What's your earliest family memory?",
        'What was your childhood home like?',
        'What did holidays look like growing up?',
        'What was your favorite holiday growing up and why?',
        "What's a tradition that faded or stopped that you miss?",
        "What's a meal that reminds you of home?",
        'What was your favorite family vacation?',
        "What's a memory from your childhood with your siblings that stands out?",
        "What's a funny family story that always gets retold?",
        "What's a holiday memory that stands out?",
        "What's a memory involving friends and family?",
        "What's an interesting family habit or quirk you still notice today?",
        'What is your first significant memory involving water, sun, earth, or wind?',
        'What did a normal day look like when you were younger?',
        'When you think of sunshine or weather, what specific day or moment comes to mind first?',
        "What's a moment from childhood that still feels vivid?",
        "What's a time being outside in nature completely changed your mood?",
        "What's a memory tied to a specific song?",
        "What's a moment you felt most proud of yourself?",
        "What's a time you laughed uncontrollably?",
        "What's a place that isn't home but feels like home to you?",
        "What's a memory you wish you could relive?",
        "What's a simple moment that meant a lot?",
        'What chapter of your life do you revisit most in your head?',
        'What\'s a "you had to be there" story that still makes you smile?',
        "What's a harmless trouble or mischief you got into as a kid?"
      ]
    },
    {
      roll: 5,
      id: 'turning-points',
      name: 'Turning Points',
      prompts: [
        'What moment changed how you viewed your parents?',
        'What experience changed your relationship with a sibling?',
        'What turning point shaped what you started looking for in a partner?',
        'What moment or experience changed how you thought about commitment?',
        'What was the biggest influence that shaped how you wanted to build a family?',
        'What moment changed how or why you set boundaries with family?',
        'What experience changed how you handle family conflict?',
        'What moment changed how you define "home"?',
        'What experience created distance or closeness in your family?',
        'What moment reshaped your parenting or mentoring style?',
        'What experience shaped how you express love?',
        'What turning point influenced the family you have today?',
        "What's an example of a plan with family that went wrong but became a favorite story?",
        'What decision most changed the direction of your life?',
        'What moment made you feel like an adult?',
        'What experience changed how you see yourself?',
        'What setback ended up helping you grow?',
        'What moment changed how you define success?',
        'What experience shifted your priorities?',
        "What risk are you glad you took?",
        'What turning point changed your confidence for the better or worse?',
        'What experience reshaped your goals?',
        'If you had one year left, what is something you would finally start?',
        'If time were short, what would you stop doing immediately?',
        'What recent decision are you most grateful for right now?',
        'What\'s a "wrong turn" or mistake that turned into a good story?',
        'If you had one year left, who would you want to spend more time with, and why?'
      ]
    },
    {
      roll: 6,
      id: 'untold',
      name: 'Untold',
      prompts: [
        "What's your favorite thing about where you grew up?",
        "What's your least favorite thing about where you grew up?",
        "What's something about your parents you didn't understand until later?",
        "What's a family rule or habit that shaped how you live now?",
        "What's a family tradition that meant a lot to you?",
        "What's something you admired about each of your parents?",
        'What about your sibling(s) dynamic helped shape you?',
        "What's a family belief you questioned as you got older?",
        "What's something your family did really well?",
        "What's something you wish your family talked about more?",
        'What was the moment you realized your parents were human?',
        "What's a family tradition you chose not to continue, and why?",
        "What's a time your family completely cracked up together?",
        "What's a side of you most people don't see?",
        "What's a belief you had to unlearn?",
        'What movie completely changed how you saw something in your life?',
        "What's a quiet habit that helps you get through life?",
        'What movie do you turn to when you need comfort, and why that one?',
        "What's a story from your life that feels important but rarely comes up?",
        "What's something you wish people understood about you?",
        "What's a version of yourself that no longer exists?",
        "What's something you're quietly proud of?",
        "What's something that shaped you more than people realize?",
        "What's a funny or awkward story about you that's safe to share now?",
        "What's a simple pleasure that always brightens your day?",
        "What is one habit you're proud of that you'd like to keep for the rest of your life?",
        "What's a time you surprised yourself in a good way?"
      ]
    }
  ];

  const STORAGE_KEY = 'family-manual.reel-rolls.used.v1';
  const HANDOFF_KEY = 'storypot-dark.game-handoff';

  let usedMap = loadUsed();
  let activeDeck = DECKS[0];
  let currentPrompt = null;

  const $ = (id) => document.getElementById(id);

  function loadUsed() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {};
    } catch {
      return {};
    }
  }

  function saveUsed() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(usedMap));
    } catch {}
  }

  function renderPills() {
    const wrap = $('deckPills');
    wrap.innerHTML = '';
    DECKS.forEach((deck) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-btn' + (deck.id === activeDeck.id ? ' is-active' : '');
      btn.textContent = `${deck.roll}. ${deck.name}`;
      btn.addEventListener('click', () => selectDeck(deck, false));
      wrap.appendChild(btn);
    });
  }

  function updateMeta() {
    const used = new Set(usedMap[activeDeck.id] || []);
    $('activeDeckLabel').textContent = `${activeDeck.roll} · ${activeDeck.name}`;
    $('deckProgress').textContent = `${used.size} / ${activeDeck.prompts.length} drawn`;
    $('diceFace').textContent = String(activeDeck.roll);
    $('diceSummary').textContent = `Deck ${activeDeck.roll}: ${activeDeck.name}`;
  }

  function drawPrompt() {
    const used = new Set(usedMap[activeDeck.id] || []);
    let pool = activeDeck.prompts.map((text, idx) => ({ text, idx })).filter((p) => !used.has(p.idx));
    if (pool.length === 0) {
      usedMap[activeDeck.id] = [];
      pool = activeDeck.prompts.map((text, idx) => ({ text, idx }));
    }
    const picked = pool[Math.floor(Math.random() * pool.length)];
    usedMap[activeDeck.id] = Array.from(new Set([...used, picked.idx]));
    saveUsed();

    currentPrompt = picked.text;
    $('cardBack').hidden = true;
    $('cardPrompt').textContent = currentPrompt;
    $('cardPrompt').hidden = false;
    $('recordPromptBtn').disabled = false;
    updateMeta();
  }

  function selectDeck(deck, autoDraw) {
    activeDeck = deck;
    currentPrompt = null;
    $('cardPrompt').hidden = true;
    $('cardBack').hidden = false;
    $('recordPromptBtn').disabled = true;
    renderPills();
    updateMeta();
    if (autoDraw) drawPrompt();
  }

  $('rollBtn').addEventListener('click', () => {
    const face = $('diceFace');
    face.classList.add('is-rolling');
    const roll = Math.floor(Math.random() * 6) + 1;
    const deck = DECKS.find((d) => d.roll === roll) || DECKS[0];
    setTimeout(() => {
      face.classList.remove('is-rolling');
      selectDeck(deck, true);
    }, 220);
  });

  $('drawAnotherBtn').addEventListener('click', drawPrompt);

  $('resetDeckBtn').addEventListener('click', () => {
    usedMap[activeDeck.id] = [];
    saveUsed();
    currentPrompt = null;
    $('cardPrompt').hidden = true;
    $('cardBack').hidden = false;
    $('recordPromptBtn').disabled = true;
    updateMeta();
  });

  $('recordPromptBtn').addEventListener('click', () => {
    if (!currentPrompt) return;
    sessionStorage.setItem(HANDOFF_KEY, JSON.stringify({
      deckId: activeDeck.id,
      deckName: activeDeck.name,
      roll: activeDeck.roll,
      prompt: currentPrompt
    }));
    window.location.href = 'recorder.html';
  });

  renderPills();
  updateMeta();
})();
