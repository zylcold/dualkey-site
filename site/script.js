const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reduceMotion && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('js-motion');
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      }),
    { threshold: 0.1 }
  );
  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
}

/* 1. Real system keyboard scenario switcher */
const scenes = {
  daily: {
    src: './assets/host-input-glass.webp',
    alt: '双键 v1.9 流光玻璃键盘在备忘录中输入 nihao 的真机实拍，展示首选你好高亮、Emoji 候选、右侧展开按钮与 26 键上滑符号',
    caption: 'iPhone 真机实拍 · 流光玻璃（浅色）',
    code: 'nihao',
    before: '输入 ',
    after: ' 时，首选词独立高亮，候选栏顺手给出 Emoji 与右侧展开按钮，26 键支持上滑输入数字与符号。',
    points: [
      ['首选高亮与右侧「更多」', '候选焦点一眼可见，右侧展开按钮随手翻页。'],
      ['Emoji 候选直达', '常用词自动匹配表情候选，不必反复切换面板。'],
      ['26 键上滑符号', '数字与常用标点留在键帽上方，轻滑即出。'],
    ],
  },
  typo: {
    src: './assets/host-input-typo.webp',
    alt: '双键 v1.9 赛博霓虹键盘在备忘录中误打 nihui 的真机实拍，候选栏自动给出 ↺ 你好 错码恢复建议',
    caption: 'iPhone 真机实拍 · 赛博霓虹（错码恢复）',
    code: 'nihui',
    before: '不小心多打或误敲成 ',
    after: ' 时，候选栏直接提供「↺ 你好」回溯建议，无需删改重打，点一下即可纠正。',
    points: [
      ['可复现的错码回溯', '误打 nihui，候选栏即时提示「↺ 你好」。'],
      ['离线词库与上下文联想', '高频词频与语境推演全部在本地完成。'],
      ['一点即纠，保住节奏', '不必退格重输，顺手轻点继续下一句。'],
    ],
  },
};

const sceneImage = document.querySelector('#scene-image');
const sceneSummary = document.querySelector('#scene-summary');
const scenePoints = document.querySelector('#scene-points');
const sceneCaption = document.querySelector('#scene-caption');
let sceneTimer;

Object.values(scenes).forEach((item) => {
  const preloader = new Image();
  preloader.src = item.src;
});

function setScene(key) {
  const item = scenes[key];
  if (!item || !sceneImage) return;

  document.querySelectorAll('[data-scene]').forEach((btn) => {
    const active = btn.dataset.scene === key;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  if (sceneSummary) {
    const codeEl = document.createElement('code');
    codeEl.textContent = item.code;
    sceneSummary.replaceChildren(
      document.createTextNode(item.before),
      codeEl,
      document.createTextNode(item.after)
    );
  }

  if (scenePoints) {
    const nodes = item.points.map(([title, desc]) => {
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = title;
      const span = document.createElement('span');
      span.textContent = desc;
      li.append(strong, span);
      return li;
    });
    scenePoints.replaceChildren(...nodes);
  }

  if (sceneCaption) {
    sceneCaption.textContent = item.caption;
  }

  clearTimeout(sceneTimer);
  sceneImage.classList.add('switching');
  sceneTimer = setTimeout(() => {
    sceneImage.src = item.src;
    sceneImage.alt = item.alt;
    sceneImage.classList.remove('switching');
  }, reduceMotion ? 0 : 150);
}

document.querySelectorAll('[data-scene]').forEach((btn) => {
  btn.addEventListener('click', () => setScene(btn.dataset.scene));
});

/* 2. Skins showcase & interactive stacked keyboard deck */
const skins = {
  glass: {
    name: '流光玻璃',
    badge: '主推皮肤 · 浅／深色随系统',
    caption: '通透磨砂与细腻高光，融入 iOS 系统质感。',
    src: './assets/keyboard-glass.webp',
    width: 960,
    height: 732,
    classic: false,
    alt: '双键流光玻璃浅色皮肤的真实键盘界面，展示透明磨砂键帽、首选高亮与 26 键上滑符号',
    stack: ['night', 'mechanical'],
  },
  night: {
    name: '夜航',
    badge: 'v1.9 实拍皮肤',
    caption: '深海靛蓝搭配克制高光，夜晚打字安静不刺眼。',
    src: './assets/keyboard-night.webp',
    width: 960,
    height: 732,
    classic: false,
    alt: '双键夜航皮肤的真实键盘界面，展示深蓝键帽、蓝紫首选高亮与键位提示',
    stack: ['glass', 'cyber'],
  },
  cyber: {
    name: '赛博霓虹',
    badge: 'v1.9 实拍皮肤',
    caption: '暗夜键帽镶以冷青微光，功能键带有一抹暗紫层次。',
    src: './assets/keyboard-cyber.webp',
    width: 960,
    height: 732,
    classic: false,
    alt: '双键赛博霓虹皮肤的真实键盘界面，展示冷青描边深色键帽与清晰双拼提示',
    stack: ['glass', 'forest'],
  },
  forest: {
    name: '森境',
    badge: 'v1.9 实拍皮肤',
    caption: '深林墨绿键帽配柔和绿意高亮，沉稳而清新。',
    src: './assets/keyboard-forest.webp',
    width: 960,
    height: 732,
    classic: false,
    alt: '双键森境皮肤的真实键盘界面，展示深绿键帽、翠绿首选高亮与双拼提示',
    stack: ['glass', 'mechanical'],
  },
  mechanical: {
    name: '机械橙',
    badge: '经典皮肤',
    caption: '立体键帽配暖橙与青蓝撞色，把机械手感带到指尖。',
    src: './assets/keyboard-mechanical.webp',
    width: 588,
    height: 530,
    classic: true,
    alt: '双键机械橙经典皮肤的真实键盘界面，展示立体灰白键帽、橙色功能键与青蓝空格键',
    stack: ['glass', 'night'],
  },
  classic: {
    name: '黑白极简',
    badge: '经典皮肤',
    caption: '克制黑白高对比，让每一次落键与表达成为唯一主角。',
    src: './assets/keyboard-classic.webp',
    width: 588,
    height: 530,
    classic: true,
    alt: '双键黑白极简经典皮肤的真实键盘界面，展示纯黑键帽与高对比白字',
    stack: ['glass', 'mechanical'],
  },
};

const styleSection = document.querySelector('#style');
const skinImage = document.querySelector('#skin-image');
const deckFront = document.querySelector('#deck-front');
const deckTopBtn = document.querySelector('[data-deck-slot="top"]');
const deckBottomBtn = document.querySelector('[data-deck-slot="bottom"]');
const deckTopImg = document.querySelector('#deck-top-image');
const deckBottomImg = document.querySelector('#deck-bottom-image');
const skinTitle = document.querySelector('#skin-title');
const skinBadge = document.querySelector('#skin-badge');
const skinCaption = document.querySelector('#skin-caption');
let skinTimer;

Object.values(skins).forEach((skin) => {
  const preloader = new Image();
  preloader.src = skin.src;
});

function applyDeckCard(container, img, skinKey) {
  const skin = skins[skinKey];
  if (!container || !img || !skin) return;
  container.dataset.classic = String(skin.classic);
  if (container.hasAttribute('data-target-skin')) {
    container.dataset.targetSkin = skinKey;
    container.setAttribute('aria-label', `切换到${skin.name}皮肤`);
  }
  img.src = skin.src;
  img.width = skin.width;
  img.height = skin.height;
  img.alt = skin.alt;
}

function selectSkin(name) {
  const skin = skins[name];
  if (!skin || !styleSection || !skinImage || !deckFront) return;

  document.querySelectorAll('[data-skin]').forEach((el) => {
    const selected = el.dataset.skin === name;
    el.classList.toggle('selected', selected);
    el.setAttribute('aria-pressed', String(selected));
  });

  styleSection.dataset.theme = name;

  if (skinTitle) skinTitle.textContent = skin.name;
  if (skinBadge) skinBadge.textContent = skin.badge;
  if (skinCaption) skinCaption.textContent = skin.caption;

  const [topKey, bottomKey] = skin.stack;
  applyDeckCard(deckTopBtn, deckTopImg, topKey);
  applyDeckCard(deckBottomBtn, deckBottomImg, bottomKey);

  clearTimeout(skinTimer);
  deckFront.classList.add('switching');
  skinTimer = setTimeout(() => {
    applyDeckCard(deckFront, skinImage, name);
    deckFront.classList.remove('switching');
  }, reduceMotion ? 0 : 150);
}

// Initialize deck classic flags cleanly
applyDeckCard(deckFront, skinImage, 'glass');
applyDeckCard(deckTopBtn, deckTopImg, skins.glass.stack[0]);
applyDeckCard(deckBottomBtn, deckBottomImg, skins.glass.stack[1]);

document.querySelectorAll('[data-skin]').forEach((button) => {
  button.addEventListener('click', () => selectSkin(button.dataset.skin));
});

[deckTopBtn, deckBottomBtn].forEach((btn) => {
  if (!btn) return;
  btn.addEventListener('click', () => {
    const target = btn.dataset.targetSkin;
    if (target) selectSkin(target);
  });
});

/* 3. Interactive dual-pinyin principle demo */
const words = [
  { char: '双', pinyin: 'shuāng', keys: ['U', 'L'], parts: ['sh', 'uang'] },
  { char: '拼', pinyin: 'pīn', keys: ['P', 'B'], parts: ['p', 'in'] },
  { char: '键', pinyin: 'jiàn', keys: ['J', 'M'], parts: ['j', 'ian'] },
];

let activeWord = 0;
let timers = [];
let demoTouched = false;

function demo(index) {
  timers.forEach(clearTimeout);
  timers = [];
  activeWord = index;
  const word = words[index];

  document.querySelectorAll('[data-word]').forEach((button, i) => {
    button.classList.toggle('active', index === i);
    button.setAttribute('aria-pressed', String(index === i));
  });

  const keys = [
    document.querySelector('#first-key'),
    document.querySelector('#second-key'),
  ];
  keys.forEach((el, i) => {
    el.classList.remove('pressed');
    el.querySelector('b').textContent = word.keys[i];
    el.querySelector('span').textContent = word.parts[i];
  });

  document.querySelector('#result-char').textContent = word.char;
  document.querySelector('#result-pinyin').textContent = word.pinyin;
  document.querySelector('#demo-description').textContent = `${word.parts[0]} + ${word.parts[1]}，一声「${word.char}」。`;

  const result = document.querySelector('.demo-result');
  result.classList.remove('flash');

  if (!reduceMotion) {
    [
      [100, () => keys[0].classList.add('pressed')],
      [400, () => keys[0].classList.remove('pressed')],
      [550, () => keys[1].classList.add('pressed')],
      [
        850,
        () => {
          keys[1].classList.remove('pressed');
          result.classList.add('flash');
        },
      ],
      [1150, () => result.classList.remove('flash')],
    ].forEach(([delay, fn]) => timers.push(setTimeout(fn, delay)));
  }
}

document.querySelectorAll('[data-word]').forEach((button) => {
  button.addEventListener('click', () => {
    demoTouched = true;
    demo(Number(button.dataset.word));
  });
});

document.querySelector('#replay-demo').addEventListener('click', () => {
  demoTouched = true;
  demo(activeWord);
});

if ('IntersectionObserver' in window) {
  const demoObserver = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        if (!demoTouched) demo(0);
        demoObserver.disconnect();
      }
    },
    { threshold: 0.45 }
  );
  demoObserver.observe(document.querySelector('.input-demo'));
}

/* 4. Film & guide dialogs */
const filmDialog = document.querySelector('#film-dialog');
const guideDialog = document.querySelector('#guide-dialog');
const video = filmDialog.querySelector('video');

function openDialog(dialog) {
  dialog.showModal();
  document.body.classList.add('modal-open');
}

function closeDialog(dialog) {
  if (dialog === filmDialog) video.pause();
  dialog.close();
}

document.querySelectorAll('[data-film]').forEach((button) => {
  button.addEventListener('click', () => {
    openDialog(filmDialog);
    video.play().catch(() => {});
  });
});

document.querySelectorAll('[data-guide]').forEach((button) => {
  button.addEventListener('click', () => openDialog(guideDialog));
});

filmDialog.addEventListener('cancel', () => video.pause());

document.querySelectorAll('dialog').forEach((dialog) => {
  dialog.querySelector('.dialog-close').addEventListener('click', () => closeDialog(dialog));
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (
        event.clientX < r.left ||
        event.clientX > r.right ||
        event.clientY < r.top ||
        event.clientY > r.bottom
      ) {
        closeDialog(dialog);
      }
    }
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    if (dialog === filmDialog) video.pause();
  });
});

document.querySelector('.guide-done').addEventListener('click', () => closeDialog(guideDialog));
