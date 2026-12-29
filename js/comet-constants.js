/*
=====================================================================
Change Log - Comet Constants
=====================================================================
change no: #2
description: Extract hardcoded comet minigame strings, colors, and tuning values into a shared immutable constants file
=====================================================================
*/

/*Change #2 start*/
const COMET_CONFIG = Object.freeze({
  DOM_IDS: Object.freeze({
    SKY: 'cometSky',
    CANVAS: 'cometCanvas',
    PLAY_BTN: 'cometPlay',
    PLAY_LABEL: 'cometPlayLabel'
  }),

  CSS_CLASSES: Object.freeze({
    VISIBLE: 'is-visible',
    PLAYING: 'is-playing'
  }),

  STORAGE_KEYS: Object.freeze({
    BEST_SCORE: 'cometRunnerBest'
  }),

  MODES: Object.freeze({
    IDLE: 'idle',
    PLAYING: 'playing',
    OVER: 'over'
  }),

  KEYS: Object.freeze({
    PLAY: 'p',
    SPACE: ' ',
    ENTER: 'enter',
    ESCAPE: 'escape',
    UP: 'arrowup',
    DOWN: 'arrowdown',
    RIGHT: 'arrowright',
    LEFT: 'arrowleft',
    W: 'w',
    S: 's',
    D: 'd',
    A: 'a'
  }),

  IGNORED_TAGS: Object.freeze(['INPUT', 'TEXTAREA']),

  LABELS: Object.freeze({
    PLAY_PILL: 'click or press <kbd>P</kbd> to play a minigame',
    RESTART_PILL: 'restart game <kbd>P</kbd>',
    DISTANCE_UNIT: 'light years',
    BEST_PREFIX: 'best',
    BOOST_BADGE: 'boost »',
    HUD_TIP: 'click above or below · →→ boost · ← slow down · esc to exit',
    NEW_BEST: 'new best! ✦',
    GAME_OVER: 'bonk.',
    RETRY_HINT: 'click to retry · esc to exit',
    STORAGE_DISABLED_ERR: 'localStorage is disabled'
  }),

  FONTS: Object.freeze({
    HUD_SCORE: "17px 'JetBrains Mono', monospace",
    HUD_OVERLAY_TITLE: "16px 'JetBrains Mono', monospace",
    HUD_OVERLAY_SUB: "14px 'JetBrains Mono', monospace"
  }),

  RUN: Object.freeze({
    START_SPEED: 180,
    MAX_SPEED: 520,
    ACCELERATION: 8,
    COMET_X_RATIO: 0.16,
    BOOST_MAX: 1.8,
    DOUBLE_TAP_MS: 300,
    BOOST_EASING: 4,
    AIM_EASING: 7,
    DISTANCE_DIVISOR: 10,
    KEY_STEP_RATIO: 0.28,
    EDGE_PADDING: 4,
    RETRY_GRACE_SEC: 0.6,
    TIP_SECONDS: 8,
    TIP_MAX_ALPHA: 0.55,
    SPAWN_START_DELAY: 1.2,
    SPAWN_GAP_MIN: 0.55,
    SPAWN_GAP_MAX: 1.4,
    SPAWN_SPEED_SCALE: 400,
    SPAWN_JITTER_MIN: 0.7,
    SPAWN_JITTER_MAX: 1.3,
    ROCK_RADIUS_MIN_RATIO: 0.06,
    ROCK_RADIUS_MAX_RATIO: 0.13,
    ROCK_HIT_SCALE: 0.85,
    COMET_HIT_SCALE: 0.8,
    BLINK_MIN_SEC: 2.5,
    BLINK_MAX_SEC: 6,
    BLINK_DURATION_SEC: 0.14,
    OVER_BLINK_SEC: 0.2,
    TRAIL_MAX_LENGTH: 72,
    TRAIL_INIT_POINTS: 52,
    TRAIL_STEP_PX: 1.8,
    TRAIL_MIN_DELTA: 1.5,
    TAIL_BOOST_SCALE: 0.9,
    SPEED_LINE_COUNT: 14,
    SPEED_LINE_MIN_RATIO: 0.05,
    STAR_PARALLAX_GOLD: 0.35,
    STAR_PARALLAX_DIM: 0.18
  }),

  COLORS: Object.freeze({
    head: '#5f9bff',
    headLight: '#a9cbff',
    headDark: '#3a6fd4',
    outline: 'rgba(14, 18, 34, 0.9)',
    gold: Object.freeze([212, 175, 55]),
    goldLight: Object.freeze([253, 230, 138]),
    rockLight: '#5a5f6b',
    rockDark: '#2a2d35',
    rockCrater: 'rgba(14, 18, 34, 0.45)',
    hudScore: 'rgba(253, 230, 138, 0.85)',
    hudBest: 'rgba(212, 175, 55, 0.7)',
    hudBoost: 'rgba(169, 203, 255, 0.9)',
    hudOverlayBg: 'rgba(5, 5, 5, 0.55)',
    hudOverlayTitle: 'rgba(253, 230, 138, 0.95)',
    hudOverlaySub: 'rgba(212, 175, 55, 0.6)',
    speedLineRgb: '169, 203, 255',
    hudTipRgb: '212, 175, 55',
    eyeFill: '#10131c',
    eyeHighlight: '#ffffff',
    cheekFill: 'rgba(255, 138, 170, 0.55)'
  })
});
/*Change #2 ends*/
