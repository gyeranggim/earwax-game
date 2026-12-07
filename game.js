// ============================================================
// Ear Cleaning Master (v3.0) - Clinical Variety & Diverse Tools
// 꿀꿀선아 구름칼·편백롤러 + 이비인후과 양파껍질·원통형 주형·귓털 엉킴 귀지
// ============================================================

(function () {
  'use strict';

  const canvas = document.getElementById('game-canvas');
  let ctx = canvas.getContext('2d');

  const trayCanvas = document.getElementById('tray-canvas');
  const trayCtx = trayCanvas ? trayCanvas.getContext('2d') : null;
  const trayCountEl = document.getElementById('tray-count');
  const trayWeightEl = document.getElementById('tray-weight-text');

  // 살점 구강 괴물(Flesh Mouth Entity) 캔버스 및 DOM
  const giantContainerEl = document.getElementById('giant-feeder-container');
  const entityCanvas = document.getElementById('entity-canvas');
  const entityCtx = entityCanvas ? entityCanvas.getContext('2d') : null;
  const giantMouthTargetEl = document.getElementById('giant-mouth-target');
  const giantHungerStatusEl = document.getElementById('giant-hunger-status');
  const giantFullnessFillEl = document.getElementById('giant-fullness-fill');
  const giantFedCountEl = document.getElementById('giant-fed-count');
  const giantFedWeightEl = document.getElementById('giant-fed-weight');
  const giantCycleTimerEl = document.getElementById('giant-cycle-timer');
  const mouthWarningLabelEl = document.getElementById('mouth-warning-label');
  const lensSplatOverlayEl = document.getElementById('lens-splat-overlay');
  const splatCanvas = document.getElementById('splat-canvas');
  const splatCtx = splatCanvas ? splatCanvas.getContext('2d') : null;

  // 귀여운 주황 식신 몬스터 스프라이트 이미지 로드
  const imgMonsterOpen = new Image();
  imgMonsterOpen.src = 'assets/monster_open.png';
  const imgMonsterClosed = new Image();
  imgMonsterClosed.src = 'assets/monster_closed.png';

  // 몬스터 자유 유영 좌표 및 상태 변수
  let monsterPos = { x: 750, y: 150, vx: 0.6, vy: 0.4, baseAngle: 0 };
  let monsterTargetPos = { x: 750, y: 150 };

  // 구강 상태 머신 (State Machine)
  // 'OPEN': 입 벌림, 섭취 가능
  // 'CLOSING': 다물기 직전 전조 (턱 경련 및 깜빡임)
  // 'CLOSED': 입 꽉 다뭄 / 씹는 중, 거부 상태
  // 'CHEWING': 섭취 후 우적우적 씹음
  let monsterState = 'OPEN';
  let monsterCycleTimer = 7.0; // 남은 시간 (초)
  let monsterOpenDuration = 7.0;   // 입 벌리고 있는 시간 (다물기 시작 전 2초 포함)
  let monsterClosedDuration = 4.5; // 입 다물고 있는 시간
  const MONSTER_CLOSING_TIME = 2.0; // 입을 천천히 다무는 데 걸리는 시간
  let mouthOpenAmt = 1;            // 0(다뭄) ~ 1(벌림): 이미지 교차 페이드 정도
  let monsterChewTimer = 0;
  let monsterAngerTimer = 0; // 거부 및 포효 연출 타이머
  let monsterShakeAmount = 0;
  let lensSplats = []; // 렌즈에 튄 점액 얼룩

  // 1단계 외이 처방전 미션 DOM 엘리먼트
  const spaMissionsContainerEl = document.getElementById('spa-missions-container');
  const missionsListEl = document.getElementById('missions-list');
  const missionScoreEl = document.getElementById('mission-score');
  const statSatisfactionEl = document.getElementById('stat-satisfaction');
  const statScoreEl = document.getElementById('stat-score');

  // DOM 엘리먼트
  const phaseBadgeEl = document.getElementById('phase-badge');
  const patientNameEl = document.getElementById('patient-name');
  const movesContainerEl = document.getElementById('moves-container');
  const movesValEl = document.getElementById('moves-val');
  const movesMaxEl = document.getElementById('moves-max');
  const meterLabelEl = document.getElementById('meter-label');
  const painFillEl = document.getElementById('pain-fill');
  const painTextEl = document.getElementById('pain-text');
  const cleanFillEl = document.getElementById('clean-fill');
  const cleanTextEl = document.getElementById('clean-text');
  const btnSoundToggle = document.getElementById('btn-sound-toggle');
  const btnRestart = document.getElementById('btn-restart');
  const btnStageSelect = document.getElementById('btn-stage-select');
  const dialogBubble = document.getElementById('dialog-bubble');
  const dialogText = document.getElementById('dialog-text');
  const feedbackLayer = document.getElementById('feedback-layer');
  const endoscopeOverlay = document.getElementById('endoscope-overlay');
  const relaxGuideBanner = document.getElementById('relax-guide-banner');

  const toolsRelaxEl = document.getElementById('tools-relax');
  const toolsProcedureEl = document.getElementById('tools-procedure');
  const toolBtnDrops = document.getElementById('tool-btn-drops');
  const dropsAmmoBadge = document.getElementById('drops-ammo-badge');

  // 모달 엘리먼트
  const modalStart = document.getElementById('modal-start');
  const btnGameStart = document.getElementById('btn-game-start');
  const btnContinue = document.getElementById('btn-continue');
  const continueInfoEl = document.getElementById('continue-info');
  const btnResetSave = document.getElementById('btn-reset-save');
  const btnRandomStart = document.getElementById('btn-random-start');
  const modalClear = document.getElementById('modal-clear');
  const btnNextStage = document.getElementById('btn-next-stage');
  const btnReplayStage = document.getElementById('btn-replay-stage');
  const statCleanEl = document.getElementById('stat-clean');
  const statWeightEl = document.getElementById('stat-weight');
  const statRemainingMovesEl = document.getElementById('stat-remaining-moves');

  const modalFail = document.getElementById('modal-fail');
  const failCleanEl = document.getElementById('fail-clean');
  const btnRetryFail = document.getElementById('btn-retry-fail');
  const btnRestartFail = document.getElementById('btn-restart-fail');

  const modalStageSelect = document.getElementById('modal-stage-select');
  const stageCaseListEl = document.getElementById('stage-case-list');
  const btnCloseStageSelect = document.getElementById('btn-close-stage-select');

  // --- 게임 상태 변수 ---
  let currentStageIndex = 0;
  let gamePhase = 'relax'; // 'relax' | 'transition' | 'procedure'
  let activeTool = 'cloud_knife';
  let mouse = { x: 0, y: 0, prevX: 0, prevY: 0, isDown: false, isInside: false, isTouch: false };

  let tension = 100;
  let pain = 0;
  let maxMoves = 22;
  let remainingMoves = 22;
  let maxDropsAmmo = 3;
  let remainingDropsAmmo = 3;
  let cleanPercentage = 0;
  let hasMadeActionThisStroke = false;

  let grippedWax = null;
  let animationFrameId = null;

  // ============================================================
  // 박리 모델 튜닝값 (양파껍질 프로토타입). 손맛 조정은 여기 숫자만 바꾸면 됩니다.
  // 길이 단위는 귀지 반지름(r) 배수, 속도는 px/프레임(약 60fps 기준)
  // ============================================================
  const PEEL_TUNING = {
    onion_peel: {
      edgeInner: 0.6,       // 가장자리 판정 시작 (타원 기준 0=중심, 1=테두리)
      edgeOuter: 1.3,       // 가장자리 판정 끝 (테두리 바깥 약간까지)
      centerZone: 0.42,     // 이 안쪽을 긁으면 통증 (가운데 긁기 금지)
      centerPain: 0.5,      // 가운데 긁을 때 프레임당 통증
      liftPerPx: 0.013,     // 가장자리를 1px 긁을 때마다 들림 진행도 (1이 되면 모서리가 다 들림)
      liftArc: 0.7,         // 처음 조금 들릴 때 모서리 위치가 따라오는 각도 범위 (라디안)
      gripMinLift: 0.4,     // 이만큼 들렸으면 다 안 들렸어도 핀셋으로 집을 수 있음
      gripRadius: 0.5,      // 들린 부분에서 이 거리(r배) 안을 핀셋으로 집어야 함
      warnTension: 0.7,     // 게이지가 빨갛게 변하는 속도 비율 (1이 되면 찢어짐)
      tearSpeed: 0.14,      // 이 속도(r배/프레임)보다 휙 당기면 찢어짐 (털 뽑기와 비슷한 감)
      tearAfter: 0.15,      // 이만큼 벗겨진 뒤부터 찢어짐 판정 (잡자마자 찢어지지 않게)
      peelLen: 1.6,         // 끝까지 벗기려면 당겨야 하는 거리 (r배)
      tearPain: 18,         // 찢어질 때 통증
      tearExtraMove: 1,     // 찢어질 때 추가로 소모되는 이동 횟수
      tearKeepLift: 0.5,    // 찢어진 뒤 남은 껍질의 들림 진행도 (다시 들어올리기 시작점)
      releaseFreezeMs: 120, // 쑥 빠지는 순간 화면 멈춤 시간
      releaseShakePx: 2,    // 쑥 빠지는 순간 화면 흔들림 폭
      releaseShakeMs: 220
    },
    // 대왕귀지(ear_cast) 통째로 뽑기 — 길이는 px 단위
    ear_cast: {
      gripRadius: 0.55,     // 귀지 중심에서 이 거리(크기배) 안을 핀셋으로 잡아야 함
      slackPx: 70,          // 완전히 뽑힐 때까지 당겨야 하는 총 거리
      maxStretchPx: 55,     // 장력 1.0 = 이만큼 팽팽하게 당긴 상태
      minTension: 0.3,      // 이보다 약하면 안 빠짐
      maxTension: 0.85,     // 이보다 세면 안 빠지고 장력만 쌓임 (빨간 경고)
      slipTension: 1.2,     // 이 장력을 넘으면 핀셋이 미끄러짐
      slipSpeed: 16,        // 이 속도(px/프레임)보다 휙 당기면 미끄러짐
      pullRate: 0.33,       // 초록 구간에서 초당 빠져나오는 정도 (1이면 뽑힘, 약 3초)
      give: 0.22,           // 당기는 쪽으로 귀지가 따라 나오는 정도 (화면 표현)
      creakMs: 380,         // '끄윽' 걸리는 소리·떨림 간격
      slipPain: 12,         // 미끄러질 때 통증
      slipKeep: 0.6,        // 미끄러진 뒤 남는 진행도 비율
      releaseFreezeMs: 180, // '뽁' 순간 화면 멈춤
      releaseShakePx: 5,    // '뽁' 순간 흔들림 폭
      releaseShakeMs: 380,
      pop: 'cast',          // 빠질 때 소리: 'cast' = 묵직한 뽁, 'snap' = 가벼운 툭
      vol: 0.45,            // 당기는 동안 장력 소리 크기
      dust: 'rgba(90, 50, 20, 0.9)'
    },
    // 아래 종류들은 핀셋으로 떼어낼 때 같은 방식(집기 → 게이지 보며 천천히 당기기 → 쑥)을 쓰되, 느낌이 다름
    // 얇고 마른 조각: 가볍고 빨리 떨어지지만 휙 당기면 바로 미끄러짐
    flake: {
      gripRadius: 0.6, slackPx: 40, maxStretchPx: 40, minTension: 0.25, maxTension: 0.85, slipTension: 1.15,
      slipSpeed: 12, pullRate: 0.9, give: 0.35, creakMs: 260, slipPain: 6, slipKeep: 0.5,
      releaseFreezeMs: 50, releaseShakePx: 1.5, releaseShakeMs: 140, pop: 'snap', vol: 0.3, dust: 'rgba(235, 205, 140, 0.9)'
    },
    // 끈적한 귀지: 길게 늘어나며 천천히 떨어짐 (오래 버티는 느낌)
    sticky: {
      gripRadius: 0.6, slackPx: 90, maxStretchPx: 70, minTension: 0.3, maxTension: 0.9, slipTension: 1.25,
      slipSpeed: 14, pullRate: 0.4, give: 0.5, creakMs: 320, slipPain: 8, slipKeep: 0.7,
      releaseFreezeMs: 90, releaseShakePx: 2.5, releaseShakeMs: 220, pop: 'snap', vol: 0.4, dust: 'rgba(120, 60, 20, 0.9)'
    },
    // 고막에 붙은 얇은 귀지: 아주 예민함. 조금만 세게 당겨도 미끄러지고 아픔
    eardrum_flake: {
      gripRadius: 0.7, slackPx: 28, maxStretchPx: 30, minTension: 0.3, maxTension: 0.7, slipTension: 0.95,
      slipSpeed: 7, pullRate: 0.5, give: 0.25, creakMs: 400, slipPain: 20, slipKeep: 0.4,
      releaseFreezeMs: 70, releaseShakePx: 1, releaseShakeMs: 160, pop: 'snap', vol: 0.25, dust: 'rgba(235, 215, 190, 0.9)'
    },
    // 털을 자른 뒤 남은 엉킨 덩어리: 중간 정도
    hairy_tangle: {
      gripRadius: 0.6, slackPx: 55, maxStretchPx: 50, minTension: 0.25, maxTension: 0.9, slipTension: 1.2,
      slipSpeed: 15, pullRate: 0.6, give: 0.3, creakMs: 300, slipPain: 10, slipKeep: 0.6,
      releaseFreezeMs: 70, releaseShakePx: 2, releaseShakeMs: 180, pop: 'snap', vol: 0.35, dust: 'rgba(140, 95, 40, 0.9)'
    },
    // 귀지 결석(돌): 소리굽쇠 진동으로 균열을 낸 뒤 뽑음. 묵직하게 빠짐
    stone: {
      gripRadius: 0.55, slackPx: 55, maxStretchPx: 50, minTension: 0.3, maxTension: 0.85, slipTension: 1.2,
      slipSpeed: 15, pullRate: 0.45, give: 0.2, creakMs: 330, slipPain: 10, slipKeep: 0.6,
      releaseFreezeMs: 120, releaseShakePx: 3, releaseShakeMs: 260, pop: 'cast', vol: 0.4, dust: 'rgba(80, 55, 30, 0.9)'
    },
    // 딱지 귀지: 불린 뒤에도 무리하게 당기면 아프게 미끄러짐
    scab: {
      gripRadius: 0.55, slackPx: 40, maxStretchPx: 45, minTension: 0.3, maxTension: 0.85, slipTension: 1.1,
      slipSpeed: 13, pullRate: 0.55, give: 0.25, creakMs: 300, slipPain: 14, slipKeep: 0.5,
      releaseFreezeMs: 90, releaseShakePx: 2, releaseShakeMs: 200, pop: 'peel', vol: 0.4, dust: 'rgba(120, 40, 30, 0.9)'
    }
  };
  let grippedCast = null;      // 핀셋으로 뽑는 중인 대왕귀지
  let castSpeed = 0;
  let castMuffled = false;     // 귀가 막혀 소리가 먹먹한 상태
  let castFlashAt = 0, castFlashX = 0, castFlashY = 0;
  let grippedPeel = null;      // 핀셋으로 벗기는 중인 양파껍질 귀지
  let peelSpeed = 0;           // 부드럽게 평균낸 당김 속도
  const peelScars = [];        // 껍질이 떨어진 자리의 밝은/붉은 자국
  let hitStopUntil = 0;
  let shakeUntil = 0;
  let shakeAmp = 0;
  let lastScrapeSoundTime = 0;
  let lastFoamSoundTime = 0;
  let lastGuaShaSoundTime = 0;
  let lastFeatherSoundTime = 0;
  // 말총 귀솔: 귓구멍 위치(귓바퀴 좌표)와 돌리는 상태
  const EAR_CANAL = { x: 8, y: 10, r: 46 };
  let earBrushSpin = 0;   // 빙글빙글 돌린 각도
  let earBrushIn = 0;     // 귓구멍에 들어간 정도 0~1
  // 구름칼: 날 크기 배수와 귓구멍 안에서 돌린 각도
  const KNIFE_BLADE = 1.8;
  let knifeSpin = 0;
  // 귓구멍 드러내기 수치 (여기서 조정)
  const CANAL_REVEAL = {
    hairCount: 34,        // 귓구멍 입구를 덮은 털 가닥 수
    hairLen: [11, 22],    // 털 길이 범위 (귓바퀴 좌표)
    cutRadius: 18,        // 칼끝에서 이 거리 안의 털이 깎임
    cutPerMove: 0.06,     // 한 번 움직일 때 깎이는 양 (1이 되면 사라짐)
    massageWeight: 0.5,   // 귓구멍이 열리는 정도 중 마사지 몫 (나머지는 털 제거 몫)
    massageFull: 0.6,     // 마사지 미션 평균 달성률이 이만큼이면 마사지 몫은 다 열림
    openRx: [16, 29],     // 귓구멍 가로 반지름 (닫힘 → 활짝)
    openRy: [20, 35]      // 귓구멍 세로 반지름
  };
  const canalHairs = [];  // {x,y,ang,len,curl,th,cut,gone}
  let canalOpenShown = 0;
  let canalHintShown = false;
  let lastSwabSoundTime = 0;
  let lastRollerSoundTime = 0;
  let lastRazorSoundTime = 0;
  let dialogTimeout = null;

  let transitionProgress = 0;
  const trayItems = [];
  let currentTotalWeight = 0;

  const particles = [];
  const bubbles = [];
  const tingles = [];
  const blings = [];
  const foamLather = [];
  let foamWiped = 0;          // 소독솜으로 닦아낸 거품 수
  let foamWipeHinted = false; // '거품 닦기' 안내를 한 번만 띄움

  // ============================================================
  // 귓바퀴 피부 상태: 홍조 / 눌림 / 각질층 / 솜털 / 혈관 + 점수
  // ============================================================
  const skinFlush = [];        // 문지른 곳에 쌓이는 붉은 홍조 {x,y,r,a}
  const keratinFlakes = [];    // 각질층 조각 {x,y,r,rot,shed}
  const vellusHairs = [];      // 미세 솜털 {x,y,len,shaved}
  const ripples = [];          // 소리굽쇠 공명 파문 {x,y,r,a}
  const skinPress = { x: 0, y: 0, depth: 0 };
  const FLUSH_STRENGTH = { cloud_knife: 0.05, roller: 0.09, guasha: 0.1, foam_brush: 0.02, feather: 0.02 };
  const MISSION_BONUS = 300;
  let score = 0;
  let missionBonusCount = 0;
  let lastForkTick = 0;
  let lastForkSound = 0;

  // 혈관 베지어 곡선 [x0,y0, cx1,cy1, cx2,cy2, x1,y1] (귓바퀴 좌표계)
  const EAR_VEINS = [
    [-10, -95, 20, -120, 60, -110, 80, -70],
    [80, -70, 90, -45, 90, -20, 84, 5],
    [40, -125, 55, -100, 70, -88, 80, -70],
    [60, -20, 70, 10, 72, 40, 62, 70],
    [20, 70, 50, 90, 70, 100, 75, 135],
    [-25, 110, -10, 150, 20, 170, 45, 160]
  ];

  // 피부 결 패턴 (한 번만 생성해 재사용)
  let skinPatternCache = null;
  function getSkinPattern() {
    if (skinPatternCache) return skinPatternCache;
    const pc = document.createElement('canvas');
    pc.width = 160;
    pc.height = 160;
    const p = pc.getContext('2d');
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 900; i++) {
      const dark = rnd() < 0.5;
      p.fillStyle = dark ? `rgba(120, 55, 40, ${0.05 + rnd() * 0.12})` : `rgba(255, 235, 220, ${0.05 + rnd() * 0.12})`;
      p.beginPath();
      p.arc(rnd() * 160, rnd() * 160, 0.5 + rnd() * 1.3, 0, Math.PI * 2);
      p.fill();
    }
    // 미세 잔주름
    p.strokeStyle = 'rgba(130, 60, 45, 0.1)';
    p.lineWidth = 0.6;
    for (let i = 0; i < 26; i++) {
      const x = rnd() * 160;
      const y = rnd() * 160;
      p.beginPath();
      p.moveTo(x, y);
      p.quadraticCurveTo(x + 8, y + (rnd() - 0.5) * 8, x + 16, y + (rnd() - 0.5) * 6);
      p.stroke();
    }
    skinPatternCache = ctx.createPattern(pc, 'repeat');
    return skinPatternCache;
  }

  function inEar(x, y) {
    return Math.pow((x - 30) / 110, 2) + Math.pow(y / 200, 2) < 1;
  }

  // 터치로 핀셋을 쓸 때는 손가락이 끝을 가리므로, 핀셋 끝(조준점)을 손가락보다 위에 둠
  // 핀셋 끝 위치: 사람마다 손가락 크기·쥐는 위치가 달라 게임 안에서 조절하고 기기에 저장
  const AIM_KEY = 'earwaxAimUp';
  let aimUp = null;
  function getAimUp() {
    if (aimUp === null) {
      aimUp = HAIR_TUNING.touchAimUp;
      try { const v = parseInt(localStorage.getItem(AIM_KEY), 10); if (isFinite(v)) aimUp = Math.max(0, Math.min(HAIR_TUNING.touchAimMax, v)); } catch (e) { /* 저장소를 못 쓰면 기본값 */ }
    }
    return aimUp;
  }
  function setAimUp(v) {
    aimUp = Math.max(0, Math.min(HAIR_TUNING.touchAimMax, Math.round(v)));
    try { localStorage.setItem(AIM_KEY, String(aimUp)); } catch (e) { /* 저장 실패는 무시 */ }
    return aimUp;
  }

  function aimPoint() {
    const up = (mouse.isTouch && gamePhase === 'relax' && activeTool === 'tweezers' && relaxHeld === 'tweezers') ? getAimUp() : 0;
    return { x: mouse.x, y: Math.max(0, mouse.y - up) };
  }
  function hairGripRadius() { return HAIR_TUNING.gripRadius * (mouse.isTouch ? HAIR_TUNING.touchGripMul : 1); }
  function hairBreakSpeed() { return HAIR_TUNING.breakSpeed * (mouse.isTouch ? HAIR_TUNING.touchBreakMul : 1); }

  function mouseToEar(rect) {
    const s = Math.min(rect.width, rect.height) / 460;
    const a = aimPoint();
    return { x: (a.x - rect.width / 2) / s, y: (a.y - rect.height / 2) / s };
  }

  function seedSkin() {
    seedEarHairs();
    skinFlush.length = 0;
    keratinFlakes.length = 0;
    vellusHairs.length = 0;
    ripples.length = 0;
    skinPress.depth = 0;

    let guard = 0;
    while (keratinFlakes.length < 46 && guard++ < 500) {
      const x = -45 + Math.random() * 150;
      const y = -160 + Math.random() * 320;
      if (!inEar(x, y)) continue;
      keratinFlakes.push({ x, y, r: 2 + Math.random() * 3, rot: Math.random() * Math.PI, shed: false });
    }
    for (let i = 0; i < 26; i++) {
      vellusHairs.push({
        x: 70 + Math.cos(i * 0.4) * 35,
        y: -120 + i * 11,
        len: 12 + Math.random() * 6,
        shaved: false
      });
    }
  }

  function addFlush(x, y, strength) {
    const near = skinFlush.find(f => Math.hypot(f.x - x, f.y - y) < 9);
    if (near) {
      near.a = Math.min(0.55, near.a + strength);
    } else {
      skinFlush.push({ x, y, r: 16 + Math.random() * 8, a: strength });
      if (skinFlush.length > 140) skinFlush.shift();
    }
  }

  function shaveVellus(pt) {
    vellusHairs.forEach(h => {
      if (!h.shaved && Math.hypot(h.x - pt.x, h.y - pt.y) < 20) {
        h.shaved = true;
        for (let k = 0; k < 2; k++) {
          particles.push({
            x: mouse.x + (Math.random() - 0.5) * 12, y: mouse.y + (Math.random() - 0.5) * 12,
            vx: (Math.random() - 0.5) * 2, vy: Math.random() * 1.5,
            size: 1 + Math.random(), color: 'rgba(255, 240, 230, 0.9)', alpha: 0.9
          });
        }
      }
    });
  }

  function shedFlakes(pt, radius = 22) {
    keratinFlakes.forEach(f => {
      if (!f.shed && Math.hypot(f.x - pt.x, f.y - pt.y) < radius) {
        f.shed = true;
        for (let k = 0; k < 3; k++) {
          particles.push({
            x: mouse.x + (Math.random() - 0.5) * 14, y: mouse.y + (Math.random() - 0.5) * 14,
            vx: (Math.random() - 0.5) * 2.5, vy: -0.5 + Math.random(),
            size: 1.5 + Math.random() * 1.5, color: 'rgba(250, 235, 220, 0.95)', alpha: 0.9
          });
        }
        if (Math.random() < 0.15) showFloatingFeedback('각질 제거 ✨', mouse.x, mouse.y - 20, '#ffd6a5');
      }
    });
  }

  function updateScoreUI() {
    if (missionScoreEl) missionScoreEl.textContent = `⭐ ${score}점`;
  }

  // ============================================================
  // 1단계 외이 마사지 구체적 미션 처방전 (Stage Missions)
  // ============================================================
  const STAGE_MISSIONS = [
    // Case 1: 베트남 이발소
    [
      { id: 'm_knife', tool: 'cloud_knife', name: '구름칼 솜털/각질 정리', current: 0, target: 15, unit: '회', done: false },
      { id: 'm_foam', tool: 'foam_brush', name: '버블 폼 탄산 스파 도포', current: 0, target: 12, unit: '점', done: false },
      { id: 'm_wipe', tool: 'cotton', name: '소독솜으로 남은 거품 닦아내기', current: 0, target: 100, unit: '%', done: false },
      { id: 'm_feather', tool: 'feather', name: '공작새 깃털 팅글 자극', current: 0, target: 15, unit: '회', done: false },
      { id: 'm_brush', tool: 'ear_brush', name: '말총 귀솔 귓속 빙글빙글 이완', current: 0, target: 16, unit: '회', done: false }
    ],
    // Case 2: 양파껍질 각질
    [
      { id: 'm_guasha', tool: 'guasha', name: '옥 괄사 귓바퀴 림프 긁기', current: 0, target: 18, unit: '회', done: false },
      { id: 'm_feather', tool: 'feather', name: '공작새 깃털 귓바퀴 팅글', current: 0, target: 16, unit: '회', done: false },
      { id: 'm_knife', tool: 'cloud_knife', name: '구름칼 귓가 각질 박리', current: 0, target: 12, unit: '회', done: false }
    ],
    // Case 3: 귓구멍 모형 석고 대왕귀지
    [
      { id: 'm_knife', tool: 'cloud_knife', name: '구름칼 귓바퀴 각질 정리', current: 0, target: 15, unit: '회', done: false },
      { id: 'm_guasha', tool: 'guasha', name: '옥 괄사 이륜 지압', current: 0, target: 15, unit: '회', done: false },
      { id: 'm_foam', tool: 'foam_brush', name: '탄산 버블 귓바퀴 소독', current: 0, target: 14, unit: '점', done: false },
      { id: 'm_wipe', tool: 'cotton', name: '소독솜으로 남은 거품 닦아내기', current: 0, target: 100, unit: '%', done: false }
    ],
    // Case 4: 고막 밀착 얇은 귀지
    [
      { id: 'm_feather', tool: 'feather', name: '공작새 깃털 심신 이완 팅글', current: 0, target: 22, unit: '회', done: false },
      { id: 'm_knife', tool: 'cloud_knife', name: '구름칼 귓바퀴 미세 면도', current: 0, target: 12, unit: '회', done: false },
      { id: 'm_guasha', tool: 'guasha', name: '옥 괄사 귓볼 지압', current: 0, target: 14, unit: '회', done: false },
      { id: 'm_fork', tool: 'tuning_fork', name: '소리굽쇠 432Hz 공명 진동 유도 (꾹 누르기)', current: 0, target: 18, unit: '회', done: false },
      { id: 'm_brush', tool: 'ear_brush', name: '말총 귀솔 귓속 각질 털기', current: 0, target: 14, unit: '회', done: false }
    ],
    // Case 5: 피지 낭종 폭발
    [
      { id: 'm_foam', tool: 'foam_brush', name: '버블 폼 피지 세정 스파', current: 0, target: 18, unit: '점', done: false },
      { id: 'm_wipe', tool: 'cotton', name: '소독솜으로 남은 거품 닦아내기', current: 0, target: 100, unit: '%', done: false },
      { id: 'm_guasha', tool: 'guasha', name: '옥 괄사 낭종 주변 림프 순환', current: 0, target: 15, unit: '회', done: false },
      { id: 'm_knife', tool: 'cloud_knife', name: '구름칼 귓바퀴 각질 다듬기', current: 0, target: 12, unit: '회', done: false }
    ],
    // Case 6: 이진균증 흑색 곰팡이
    [
      { id: 'm_foam', tool: 'foam_brush', name: '버블 폼 귓바퀴 항균 세척', current: 0, target: 16, unit: '점', done: false },
      { id: 'm_wipe', tool: 'cotton', name: '소독솜으로 남은 거품 닦아내기', current: 0, target: 100, unit: '%', done: false },
      { id: 'm_guasha', tool: 'guasha', name: '옥 괄사 림프 배농 지압', current: 0, target: 18, unit: '회', done: false },
      { id: 'm_feather', tool: 'feather', name: '공작새 깃털 팅글 신경 안정', current: 0, target: 15, unit: '회', done: false },
      { id: 'm_fork', tool: 'tuning_fork', name: '소리굽쇠 432Hz 공명 진동 유도 (꾹 누르기)', current: 0, target: 18, unit: '회', done: false }
    ],
    // Case 7: 채이르 명품 코스 (5대 도구 풀세트 미션!)
    [
      { id: 'm_knife', tool: 'cloud_knife', name: '구름칼 명품 잔털 면도', current: 0, target: 12, unit: '회', done: false },
      { id: 'm_foam', tool: 'foam_brush', name: '대만식 탄산 버블 스파', current: 0, target: 12, unit: '점', done: false },
      { id: 'm_wipe', tool: 'cotton', name: '소독솜으로 남은 거품 닦아내기', current: 0, target: 100, unit: '%', done: false },
      { id: 'm_guasha', tool: 'guasha', name: '천연 옥 괄사 기혈 지압', current: 0, target: 12, unit: '회', done: false },
      { id: 'm_feather', tool: 'feather', name: '공작새 깃털 극락 팅글', current: 0, target: 14, unit: '회', done: false },
      { id: 'm_brush', tool: 'ear_brush', name: '말총 귀솔 귓속 극락 이완', current: 0, target: 14, unit: '회', done: false },
      { id: 'm_fork', tool: 'tuning_fork', name: '소리굽쇠 432Hz 공명 진동 유도 (꾹 누르기)', current: 0, target: 18, unit: '회', done: false }
    ]
  ];

  let currentMissions = [];

  // 미션 UI 동적 갱신
  function renderMissionsUI() {
    if (!missionsListEl) return;
    missionsListEl.innerHTML = '';

    currentMissions.forEach(m => {
      const item = document.createElement('div');
      item.className = `mission-item ${m.done ? 'completed' : (activeTool === m.tool ? 'active' : '')}`;
      item.innerHTML = `
        <div class="mission-text-group">
          <span class="mission-status-icon">${m.done ? '✅' : '⚪'}</span>
          <span class="mission-name">${m.name}</span>
        </div>
        <span class="mission-progress-tag">${Math.min(m.target, m.current)} / ${m.target} ${m.unit}</span>
      `;
      missionsListEl.appendChild(item);
    });
  }

  // 거품 닦기 미션: 닦아낸 비율(%)로 진행. 버블 폼 미션이 끝나고 거품이 하나도 안 남아야 100%
  function updateWipeMission() {
    const m = currentMissions.find(x => x.id === 'm_wipe');
    if (!m || m.done) return;
    const foamM = currentMissions.find(x => x.id === 'm_foam');
    const total = foamWiped + foamLather.length;
    let pct = total ? Math.floor((foamWiped / total) * 100) : 0;
    if (foamM && foamM.done && foamWiped > 0 && foamLather.length === 0) pct = 100;
    else pct = Math.min(99, pct);
    if (pct > m.current) {
      progressMission('cotton', pct - m.current);
    } else if (pct < m.current) {
      m.current = pct; // 거품을 더 올리면 남은 비율만큼 다시 내려감
      renderMissionsUI();
    }
  }

  // 미션 진행도 카운트 및 체크
  function progressMission(toolName, amount = 1) {
    if (gamePhase !== 'relax') return;

    let updated = false;
    currentMissions.forEach(m => {
      if (m.tool === toolName && !m.done) {
        m.current += amount;
        updated = true;
        if (m.current >= m.target) {
          m.done = true;
          m.current = m.target;
          window.asmrAudio.playMissionDing();
          score += MISSION_BONUS;
          missionBonusCount++;
          updateScoreUI();
          showFloatingFeedback(`🎉 미션 완료: ${m.name}! ✔ +${MISSION_BONUS}점`, mouse.x, mouse.y - 25, '#00e676');
        }
      }
    });

    if (updated) {
      renderMissionsUI();

      // 전체 미션 완료 여부 검사
      const allDone = currentMissions.every(m => m.done);
      if (allDone) {
        tension = 0;
        updateTensionUI();
        setTimeout(() => {
          startZoomTransition();
        }, 400);
      } else {
        // 남은 미션 진행률에 따라 긴장도 연동
        // 미션마다 단위가 달라(회/점/%) 각 미션 달성률의 평균으로 계산
        const progressRate = currentMissions.reduce((acc, m) => acc + Math.min(1, m.current / m.target), 0) / currentMissions.length;
        tension = Math.max(5, Math.round((1 - progressRate) * 100));
        updateTensionUI();
      }
    }
  }

  // ============================================================
  // 7대 다채로운 임상 & 채이르 스테이지 (이비인후과 & 베트남 이발소)
  // ============================================================
  const STAGE_DEFS = [
    {
      id: 1,
      title: '베트남 이발소 귓털 엉킴 귀지',
      patient: '#01 베트남 이발소 귓털 엉킴 귀지',
      depth: '14.5 mm',
      maxMoves: 22,
      dropsAmmo: 2,
      targetWeight: 1.15,
      description: '귓털에 거미줄처럼 엉킨 귀지입니다! ✂️ 미세 가위로 털을 자르고 핀셋으로 적출하세요.',
      waxes: [
        { type: 'hairy_tangle', x: 0.35, y: 0.38, size: 40, color: '#b27a32', hp: 30, maxHp: 30, hairCut: false, weight: 0.28, detached: false },
        { type: 'hairy_tangle', x: 0.65, y: 0.40, size: 42, color: '#9c6628', hp: 30, maxHp: 30, hairCut: false, weight: 0.32, detached: false },
        { type: 'hairy_tangle', x: 0.48, y: 0.68, size: 46, color: '#85531d', hp: 35, maxHp: 35, hairCut: false, weight: 0.35, detached: false },
        { type: 'flake', x: 0.28, y: 0.60, size: 24, color: '#c8923a', hp: 20, maxHp: 20, weight: 0.10, detached: false },
        { type: 'flake', x: 0.72, y: 0.62, size: 24, color: '#c8923a', hp: 20, maxHp: 20, weight: 0.10, detached: false }
      ],
      blackheads: []
    },
    {
      id: 2,
      title: '양파껍질 원통형 각질 귀지 (Keratosis)',
      patient: '#02 이비인후과 양파껍질 각질 귀지',
      depth: '16.0 mm',
      maxMoves: 20,
      dropsAmmo: 2,
      targetWeight: 2.10,
      description: '귓벽 전체를 둘러싼 양파껍질 각질입니다! 귀이개로 끝을 들어올린 후 핀셋으로 스르륵 벗겨내세요.',
      waxes: [
        { type: 'onion_peel', x: 0.50, y: 0.30, size: 85, color: 'rgba(245, 235, 220, 0.85)', hp: 40, maxHp: 40, peeled: false, weight: 0.95, detached: false },
        { type: 'onion_peel', x: 0.50, y: 0.70, size: 80, color: 'rgba(240, 225, 205, 0.85)', hp: 40, maxHp: 40, peeled: false, weight: 0.85, detached: false },
        { type: 'crumb', x: 0.32, y: 0.50, size: 16, color: '#baa07b', hp: 10, maxHp: 10, weight: 0.15, detached: true },
        { type: 'crumb', x: 0.68, y: 0.50, size: 16, color: '#baa07b', hp: 10, maxHp: 10, weight: 0.15, detached: true }
      ],
      blackheads: []
    },
    {
      id: 3,
      title: '귓구멍 모형 석고 대왕귀지 (Ear Canal Cast)',
      patient: '#03 [충격] 귓구멍 모형 석고 대왕귀지',
      depth: '18.8 mm',
      maxMoves: 26,
      dropsAmmo: 4,
      targetWeight: 4.60,
      description: '외이도 모양 그대로 굳어버린 거대 원통형 귀지입니다! 연화제로 둘레를 녹인 뒤 핀셋으로 통째로 뽑아내세요!',
      waxes: [
        { 
          type: 'ear_cast', 
          x: 0.50, 
          y: 0.50, 
          size: 120, 
          color: '#341a08', 
          hp: 130, 
          maxHp: 130, 
          softness: 0, 
          crackHp: 100, 
          weight: 3.80, 
          detached: false 
        },
        { type: 'sticky', x: 0.25, y: 0.48, size: 32, color: '#54260a', hp: 40, maxHp: 40, weight: 0.40, detached: false },
        { type: 'sticky', x: 0.75, y: 0.52, size: 34, color: '#54260a', hp: 40, maxHp: 40, weight: 0.40, detached: false }
      ],
      blackheads: []
    },
    {
      id: 4,
      title: '고막(Eardrum) 밀착형 초박막 낙엽 귀지',
      patient: '#04 [극비위험] 고막 밀착 얇은 귀지',
      depth: '21.5 mm',
      maxMoves: 24, // 18 → 24: 입 다문 괴물 벌칙(실수 1번에 이동 2회)을 감당할 수 있게
      dropsAmmo: 2,
      targetWeight: 0.90,
      description: '민감한 고막 바로 위에 찰싹 붙어있습니다! 고막을 세게 건드리면 극심한 통증이 발생하니 초정밀 핀셋으로만 다루세요!',
      waxes: [
        { type: 'eardrum_flake', x: 0.50, y: 0.50, size: 48, color: '#b8823d', hp: 20, maxHp: 20, weight: 0.50, detached: false },
        { type: 'flake', x: 0.30, y: 0.32, size: 26, color: '#c8923a', hp: 25, maxHp: 25, weight: 0.20, detached: false },
        { type: 'flake', x: 0.70, y: 0.68, size: 28, color: '#c8923a', hp: 25, maxHp: 25, weight: 0.20, detached: false }
      ],
      blackheads: []
    },
    {
      id: 5,
      title: '외이도 거대 면포 & 화농성 낭종 (Cyst)',
      patient: '#05 외이도 거대 피지 낭종 폭발',
      depth: '15.2 mm',
      maxMoves: 24,
      dropsAmmo: 2,
      targetWeight: 3.40,
      description: '귓구멍 입구에 부풀어 오른 대형 피지 낭종입니다! 압출기로 꾹 눌러 피지 기둥을 솟구치게 하고 석션으로 흡입하세요.',
      waxes: [
        { type: 'cyst', x: 0.50, y: 0.42, size: 60, color: '#d9435e', sebumLength: 0, popped: false, weight: 2.20, hp: 1, maxHp: 1, detached: false }
      ],
      blackheads: [
        { x: 0.20, y: 0.55, size: 22, popped: false, sebumLength: 0, weight: 0.40 },
        { x: 0.80, y: 0.58, size: 24, popped: false, sebumLength: 0, weight: 0.45 },
        { x: 0.50, y: 0.78, size: 20, popped: false, sebumLength: 0, weight: 0.35 }
      ]
    },
    {
      id: 6,
      title: '이진균증 흑색 곰팡이 포자 군락 (Fungi)',
      patient: '#06 [이진균증] 흑색 곰팡이 포자 군락',
      depth: '17.0 mm',
      maxMoves: 26,
      dropsAmmo: 3,
      targetWeight: 2.70,
      description: '검은 후추 같은 진균 포자와 솜뭉치 곰팡이가 번졌습니다! 소독약과 면봉으로 닦아내고 석션하세요.',
      waxes: [
        { type: 'fungi_spore', x: 0.30, y: 0.35, size: 45, color: '#2b2d42', hp: 35, maxHp: 35, weight: 0.60, detached: false },
        { type: 'fungi_spore', x: 0.70, y: 0.38, size: 48, color: '#2b2d42', hp: 35, maxHp: 35, weight: 0.65, detached: false },
        { type: 'fungi_spore', x: 0.50, y: 0.70, size: 50, color: '#2b2d42', hp: 40, maxHp: 40, weight: 0.75, detached: false },
        { type: 'crumb', x: 0.40, y: 0.45, size: 16, color: '#4a4e69', hp: 10, maxHp: 10, weight: 0.20, detached: true },
        { type: 'crumb', x: 0.60, y: 0.55, size: 18, color: '#4a4e69', hp: 10, maxHp: 10, weight: 0.20, detached: true },
        { type: 'crumb', x: 0.50, y: 0.30, size: 14, color: '#4a4e69', hp: 10, maxHp: 10, weight: 0.15, detached: true },
        { type: 'crumb', x: 0.35, y: 0.65, size: 15, color: '#4a4e69', hp: 10, maxHp: 10, weight: 0.15, detached: true }
      ],
      blackheads: []
    },
    {
      id: 7,
      title: '칭다오 & 대만 마스터 종합 케어 코스',
      patient: '#07 [마스터] 채이르 전통 명품 코스',
      depth: '19.0 mm',
      maxMoves: 28,
      dropsAmmo: 4,
      targetWeight: 4.80,
      description: '가위, 압출기, 핀셋, 연화제, 소리굽쇠 진동침까지! 10대 도구를 총동원해 최고의 마스터피스를 완성하세요!',
      waxes: [
        { type: 'hairy_tangle', x: 0.30, y: 0.35, size: 42, color: '#9c6628', hp: 30, maxHp: 30, hairCut: false, weight: 0.60, detached: false },
        { type: 'onion_peel', x: 0.68, y: 0.35, size: 65, color: 'rgba(240, 225, 205, 0.85)', hp: 35, maxHp: 35, peeled: false, weight: 0.80, detached: false },
        { type: 'ear_cast', x: 0.50, y: 0.55, size: 90, color: '#3d1d07', hp: 90, maxHp: 90, softness: 0, crackHp: 100, weight: 2.40, detached: false }
      ],
      blackheads: [
        { x: 0.20, y: 0.68, size: 22, popped: false, sebumLength: 0, weight: 0.50 },
        { x: 0.80, y: 0.68, size: 24, popped: false, sebumLength: 0, weight: 0.50 }
      ]
    }
  ];

  // ============================================================
  // A1. 스테이지 값 랜덤화: 같은 스테이지도 시작할 때마다 배치·크기·색·체력이 달라짐
  //     원본(STAGE_DEFS)은 그대로 두고, 시작할 때마다 새 복사본을 만들어 STAGES 에 넣어 씀.
  //     손맛 조정처럼 수치는 아래 VARIETY 만 바꾸면 됩니다.
  // ============================================================
  const VARIETY = {
    pos: 0.06,           // 귀지 위치를 흔드는 폭 (0~1 비율 좌표)
    posCenter: 0.025,    // 귓구멍 가운데에 놓이는 귀지(고막 밀착·대왕귀지)는 조금만
    size: 0.15,          // 크기 ±비율
    hp: 0.10,            // 체력 ±비율
    color: 0.08,         // 색 밝기 ±비율 (#rrggbb 색만)
    mirror: true,        // 좌우·상하 뒤집기 (배치가 거울상으로 바뀜)
    sepRatio: 0.6,       // 귀지끼리 최소 간격 = 두 크기 합 × 이 값 (비율 좌표로 환산)
    sepRef: 300,         // 비율 좌표 1.0 이 대략 몇 px 인지 (폰 화면 기준으로 넉넉하게)
    margin: 0.14,        // 화면 가장자리에서 이만큼은 비워 둠
    tries: 40            // 겹치지 않는 자리를 찾는 시도 횟수
  };
  // ============================================================
  // A3. 귓속 벽 변주: 시작할 때마다 벽 사진, 뒤집기, 확대·위치, 색조가 달라짐
  // ============================================================
  const WALL_VARIETY = {
    keys: ['canal_a', 'canal_b'],   // 쓸 벽 사진
    zoomMin: 1.0, zoomMax: 1.5,     // 확대 배율 (1이면 화면을 딱 채우는 크기)
    rotMax: 0.5,                    // 사진을 기울이는 최대 각도 (라디안, ±0.5 = 약 ±29도)
    shadeMax: 0.16,                 // 전체 밝기 변화 폭 (어둡게 +, 밝게 -)
    flipX: 0.5, flipY: 0.35,        // 좌우·상하로 뒤집힐 확률
    tints: [                        // 벽에 얹는 색조 (null = 원본 색)
      null,
      'rgba(255, 140, 70, 0.17)',   // 따뜻한 주황
      'rgba(255, 90, 140, 0.16)',   // 분홍
      'rgba(210, 40, 40, 0.15)',    // 붉은 기
      'rgba(255, 235, 215, 0.14)',  // 창백한
      'rgba(90, 110, 210, 0.16)'    // 서늘한
    ]
  };
  let wallVariant = null;
  function makeWallVariant() {
    const W = WALL_VARIETY;
    const tint = W.tints[Math.floor(Math.random() * W.tints.length)];
    const v = {
      key: W.keys[Math.floor(Math.random() * W.keys.length)],
      zoom: W.zoomMin + Math.random() * (W.zoomMax - W.zoomMin),
      rot: (Math.random() * 2 - 1) * W.rotMax,
      shade: (Math.random() * 2 - 1) * W.shadeMax,
      fx: Math.random() < W.flipX,
      fy: Math.random() < W.flipY,
      sx: Math.random() * 2 - 1,   // 확대로 생긴 여유 안에서 옮기는 정도 (-1~1)
      sy: Math.random() * 2 - 1,
      tint
    };
    v.sig = [v.key, v.zoom.toFixed(2), v.rot.toFixed(2), v.shade.toFixed(2), v.fx, v.fy, v.sx.toFixed(2), v.sy.toFixed(2), tint].join('|');
    return v;
  }

  const CENTER_TYPES = ['eardrum_flake', 'ear_cast'];
  // 같은 종류라도 사진이 여러 장이면 귀지마다 무작위로 골라 씀 (파일이 없으면 기본 그림으로 대체됨)
  const SPRITE_VARIANTS = {
    flake: ['wax_dry', 'wax_scroll_a', 'wax_scroll_b', 'wax_heart', 'wax_roll'],
    sticky: ['wax_sticky', 'wax_cotton'],
    crumb: ['wax_dry', 'wax_crumbs']
  };
  function pickSprite(w) {
    const v = SPRITE_VARIANTS[w.type];
    return w.spriteKey || (v ? v[Math.floor(Math.random() * v.length)] : undefined);
  }
  let stageSeed = 0;     // 이번 시작의 무작위 값 (귀 털·클로즈업 모양·귀지 질감이 바뀜)

  function tintColor(c, k) {
    const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(c || '');
    if (!m) return c;
    const f = h => Math.max(0, Math.min(255, Math.round(parseInt(h, 16) * k)));
    return '#' + [m[1], m[2], m[3]].map(h => f(h).toString(16).padStart(2, '0')).join('');
  }

  function variantStage(def) {
    const V = VARIETY;
    const st = JSON.parse(JSON.stringify(def));
    const rnd = () => Math.random();
    const spread = a => (rnd() * 2 - 1) * a;
    const flipX = V.mirror && rnd() < 0.5;
    const flipY = V.mirror && rnd() < 0.5;
    const clampPos = v => Math.max(V.margin, Math.min(1 - V.margin, v));
    const oldSum = def.waxes.reduce((a, w) => a + (w.weight || 0), 0) + def.blackheads.reduce((a, b) => a + (b.weight || 0), 0);

    // 크기·체력·색·무게를 먼저 정함
    const items = [];
    st.waxes.forEach(w => {
      const sc = 1 + spread(V.size);
      w.size = Math.round(w.size * sc);
      w.weight = Math.round((w.weight || 0.1) * sc * sc * 100) / 100;
      const hp = Math.max(1, Math.round(w.hp * (1 + spread(V.hp))));
      w.hp = hp; w.maxHp = hp;
      w.color = tintColor(w.color, 1 + spread(V.color));
      items.push({ o: w, center: CENTER_TYPES.includes(w.type) });
    });
    st.blackheads.forEach(b => {
      const sc = 1 + spread(V.size * 0.7);
      b.size = Math.round(b.size * sc);
      b.weight = Math.round((b.weight || 0.25) * sc * sc * 100) / 100;
      items.push({ o: b, center: false });
    });

    // 큰 것부터 자리를 잡되, 원래 배치보다 더 빽빽해지지는 않게 (원래 간격의 95% 이상은 지킴)
    const placed = [];
    items.map((it, i) => ({ it, i })).sort((a, b) => b.it.o.size - a.it.o.size).forEach(({ it }) => {
      const o = it.o;
      const bx = flipX ? 1 - o.x : o.x, by = flipY ? 1 - o.y : o.y;
      const amp = it.center ? V.posCenter : V.pos;
      let best = { x: clampPos(bx), y: clampPos(by) };
      for (let t = 0; t < V.tries; t++) {
        const cand = { x: clampPos(bx + spread(amp)), y: clampPos(by + spread(amp)) };
        const ok = placed.every(p => {
          const need = Math.min(V.sepRatio * (p.size + o.size) / V.sepRef, Math.hypot(bx - p.bx, by - p.by) * 0.95);
          return Math.hypot(cand.x - p.x, cand.y - p.y) >= need;
        });
        if (ok) { best = cand; break; }
      }
      o.x = Math.round(best.x * 1000) / 1000;
      o.y = Math.round(best.y * 1000) / 1000;
      placed.push({ x: o.x, y: o.y, bx, by, size: o.size });
    });

    // 무게 합이 달라진 만큼 거인 포만 기준도 같이 조정
    const newSum = st.waxes.reduce((a, w) => a + w.weight, 0) + st.blackheads.reduce((a, b) => a + b.weight, 0);
    if (oldSum > 0 && def.targetWeight) st.targetWeight = Math.round(def.targetWeight * (newSum / oldSum) * 100) / 100;
    return st;
  }

  // ============================================================
  // A2. 랜덤 진료: 기존 7종 귀지를 2~4종씩 무작위로 조합해 새 환자를 만듦
  //     (고정 7개 스테이지는 그대로 두고, 별도 진입점으로 추가)
  //     이동 횟수는 귀지 종류별 '예상 소요 횟수(cost)'를 더해 계산 — 수치는 RANDOM_TUNING / RAND_KINDS 에서 조정
  // ============================================================
  const CAMPAIGN_COUNT = STAGE_DEFS.length;     // 고정 스테이지 수
  const RANDOM_INDEX = CAMPAIGN_COUNT;          // 랜덤 진료가 쓰는 자리
  const RANDOM_TUNING = {
    mainKinds: [2, 4],     // 주 귀지 종류 수
    maxItems: 9,           // 한 판의 귀지(블랙헤드 포함) 최대 개수
    maxCost: 20,           // 예상 소요 횟수 합 상한
    movesBase: 10,         // 이동 횟수 = 기본 + 소요 합 × 배수
    movesPerCost: 1.6,
    movesMin: 18,          // 이동 횟수 하한 (고정 스테이지의 최솟값과 같게)
    fillerSep: 1.2         // 처음 배치할 때 귀지 사이 간격 여유 (A1 의 흔들림이 겹치지 않게)
  };
  // 주 귀지: n = 개수 범위, cost = 1개당 예상 소요 횟수(도구 사용 횟수), bh = 딸린 블랙헤드, sticky = 딸린 끈적 귀지
  const RAND_KINDS = {
    hairy_tangle:  { name: '귓털 엉킴',      n: [1, 3], cost: 2, tool: 'scissors' },
    onion_peel:    { name: '양파껍질 각질',  n: [1, 2], cost: 2, tool: 'pick' },
    fungi_spore:   { name: '곰팡이 포자',    n: [1, 3], cost: 2, tool: 'swab' },
    cyst:          { name: '피지 낭종',      n: [1, 1], cost: 2, tool: 'extractor', bh: [1, 3] },
    ear_cast:      { name: '석고 대왕귀지',  n: [1, 1], cost: 7, tool: 'drops', sticky: [0, 2] },
    // 랜덤 진료에만 나오는 종류 (고정 스테이지에는 없음)
    layered_sheet: { name: '겹겹 시트 귀지', n: [1, 1], cost: 6, tool: 'pick', waxType: 'onion_peel', layers: 3 },
    stone:         { name: '귀지 결석',      n: [1, 2], cost: 3, tool: 'drops' },
    eardrum_flake: { name: '고막 밀착 귀지', n: [1, 1], cost: 1, tool: 'tweezers' },
    jelly:         { name: '젤리 물귀지',    n: [1, 2], cost: 2, tool: 'pick' },
    creeping_mold: { name: '번지는 곰팡이',  n: [1, 2], cost: 3, tool: 'swab' },
    plug:          { name: '이물 품은 마개', n: [1, 1], cost: 4, tool: 'pick' },
    scab:          { name: '딱지 귀지',      n: [1, 2], cost: 3, tool: 'drops' },
    twins:         { name: '쌍둥이 연결 귀지', n: [1, 1], cost: 3, tool: 'scissors' },
    crumb_pile:    { name: '부스러기 군집',   n: [1, 2], cost: 2, tool: 'suction' },
    slick:         { name: '미끄러운 귀지',   n: [1, 1], cost: 3, tool: 'drops' }
  };
  // 보조 귀지: p = 나올 확률
  const RAND_FILLERS = {
    flake:  { n: [1, 2], cost: 2, p: 0.55 },
    crumb:  { n: [1, 3], cost: 1, p: 0.6 },
    sticky: { n: [1, 2], cost: 3, p: 0.3 }
  };
  const BH_COST = 2, STICKY_COST = 3;
  // 배치 틀 확률과 모양: 성벽 = 귀벽 가까이 빙 둘러선 고리, 더미 = 몇 개가 서로 겹쳐 붙음
  const FORMATION = { wall: 0.2, pile: 0.2, wallMax: 8, wallRad: 0.31, pileMax: 4, pileSep: 0.3 };
  const FORM_HINT = { wall: ' 🏰 귀벽을 따라 빙 둘러 쌓여 있어요!', pile: ' 🧱 몇 개는 서로 겹쳐 붙어 있어요!', spread: '' };
  const RAND_HINT = {
    hairy_tangle: '✂️ 가위로 털을 자르고 🤏', onion_peel: '🥄 가장자리를 들어올려 🤏', fungi_spore: '🥢 면봉으로 닦고 💨',
    cyst: '🔘 압출기로 짜고 💨', ear_cast: '💧 연화제로 녹여 🥄 틈을 내고 🤏 통째로', eardrum_flake: '🤏 아주 살살',
    layered_sheet: '🥄 겹마다 들어올려 🤏 한 겹씩', stone: '💧 연화제 1방울 → 🔔 소리굽쇠 진동 → 🤏',
    jelly: '🥄 떠내서 💨 통째로 흡입 (🤏로 집으면 터져요)', creeping_mold: '🥢 번지기 전에 빨리 닦고 💨', plug: '🥄 균열을 내 열면 속에서… 🤏',
    scab: '💧 연화제로 2방울 불려서 🤏 천천히 떼기', twins: '✂️ 가닥을 먼저 자르고 🤏 하나씩 (안 자르면 짝이 부서져요)',
    crumb_pile: '💨 흡입기를 누른 채 쓸어 담기', slick: '💧 연화제로 붙여 두고 🥄 긁어 🤏 (그냥 건드리면 도망가요)'
  };
  // 귀지 결석 견본 (고정 스테이지에 없는 종류)
  const STONE_TEMPLATE = { type: 'stone', x: 0.5, y: 0.5, size: 78, color: '#4a3220', hp: 1, maxHp: 1, softness: 0, crackHp: 0, weight: 1.6, detached: false };
  const JELLY_TEMPLATE = { type: 'jelly', x: 0.5, y: 0.5, size: 50, color: '#8fd3c2', hp: 7, maxHp: 7, weight: 0.5, detached: false };
  const PLUG_TEMPLATE = { type: 'plug', x: 0.5, y: 0.5, size: 74, color: '#5a3b24', hp: 16, maxHp: 16, weight: 1.1, detached: false };
  const PLUG_TRINKET_WEIGHT = 0.4;
  const SCAB_TEMPLATE = { type: 'scab', x: 0.5, y: 0.5, size: 62, color: '#6e4426', hp: 1, maxHp: 1, softness: 0, crackHp: 0, weight: 0.9, detached: false };
  const CRUMBPILE_TEMPLATE = { type: 'crumb_pile', x: 0.5, y: 0.5, size: 84, color: '#d9c3a0', hp: 1, maxHp: 1, weight: 0.5, detached: true, grains: 12 };
  const SLICK_TEMPLATE = { type: 'slick', x: 0.5, y: 0.5, size: 58, color: '#7a5230', hp: 5, maxHp: 5, softness: 0, weight: 0.8, detached: false };
  const TWIN_TEMPLATE = { type: 'twin', x: 0.5, y: 0.5, size: 46, color: '#b98a52', hp: 0, maxHp: 0, weight: 0.6, detached: true };
  const TRINKETS = [
    { e: '🧶', name: '솜 조각' }, { e: '🔮', name: '구슬' }, { e: '🪙', name: '동전' },
    { e: '📎', name: '클립' }, { e: '🦷', name: '아기 이빨' }, { e: '🧷', name: '옷핀' }
  ];
  let randomCount = 0;

  function generateRandomStage() {
    const R = RANDOM_TUNING;
    const rnd = Math.random;
    const pickN = ([a, b]) => a + Math.floor(rnd() * (b - a + 1));
    const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const clone = o => JSON.parse(JSON.stringify(o));

    // 고정 스테이지에서 종류별 견본을 모음 (크기·체력·무게가 실제 게임 값)
    const tpls = {}, bhTpls = [];
    STAGE_DEFS.slice(0, CAMPAIGN_COUNT).forEach(dd => {
      dd.waxes.forEach(w => (tpls[w.type] = tpls[w.type] || []).push(w));
      dd.blackheads.forEach(b => bhTpls.push(b));
    });
    const tpl = type => clone(tpls[type][Math.floor(rnd() * tpls[type].length)]);
    // 종류 이름 → 실제 귀지 객체 (겹겹 시트는 양파껍질을 크게 + 겹 수, 결석은 전용 견본)
    const makeWax = k => {
      if (k === 'layered_sheet') {
        const o = tpl('onion_peel');
        o.layers = RAND_KINDS[k].layers;
        o.size = Math.round(o.size * 1.15);
        o.weight = Math.round(o.weight * o.layers * 0.7 * 100) / 100;
        return o;
      }
      if (k === 'stone') return clone(STONE_TEMPLATE);
      if (k === 'jelly') return clone(JELLY_TEMPLATE);
      if (k === 'plug') return clone(PLUG_TEMPLATE);
      if (k === 'scab') return clone(SCAB_TEMPLATE);
      if (k === 'crumb_pile') return clone(CRUMBPILE_TEMPLATE);
      if (k === 'slick') return clone(SLICK_TEMPLATE);
      if (k === 'twins') return { type: 'twin_pair', x: 0.5, y: 0.5, size: 110, color: '#b98a52', hp: 0, maxHp: 0, weight: 0, detached: true };
      if (k === 'creeping_mold') { const o = tpl('fungi_spore'); o.creep = true; o.size = Math.round(o.size * 0.8); return o; }
      return tpl(k);
    };

    // 1) 주 귀지 종류 고르기 (대왕귀지와 고막 밀착 귀지는 둘 다 가운데라 함께 나오지 않게)
    const K = pickN(R.mainKinds);
    const chosen = [];
    let coreCost = 0;
    shuffle(Object.keys(RAND_KINDS)).forEach(k => {
      if (chosen.length >= K) return;
      if ((k === 'eardrum_flake' && chosen.includes('ear_cast')) || (k === 'ear_cast' && chosen.includes('eardrum_flake'))) return;
      // 비싼 종류가 겹쳐 이동 횟수 상한을 넘기면 건너뜀 (최소 2종은 보장)
      const kc = RAND_KINDS[k].cost + (RAND_KINDS[k].bh ? BH_COST : 0);
      if (chosen.length >= 2 && coreCost + kc > R.maxCost) return;
      chosen.push(k);
      coreCost += kc;
    });

    // 2) 항목 만들기. core = 줄이면 안 되는 것, 나머지는 상한을 넘으면 무작위로 뺌
    const items = [];   // { w, cost, core, bh }
    chosen.forEach(k => {
      const spec = RAND_KINDS[k], n = pickN(spec.n);
      for (let i = 0; i < n; i++) items.push({ w: makeWax(k), cost: spec.cost, core: i === 0 });
      if (spec.bh) { const m = pickN(spec.bh); for (let i = 0; i < m; i++) items.push({ w: clone(bhTpls[Math.floor(rnd() * bhTpls.length)]), cost: BH_COST, core: i === 0, bh: true }); }
      if (spec.sticky) { const m = pickN(spec.sticky); for (let i = 0; i < m; i++) items.push({ w: tpl('sticky'), cost: STICKY_COST, core: false }); }
    });
    Object.entries(RAND_FILLERS).forEach(([k, spec]) => {
      if (rnd() >= spec.p) return;
      const n = pickN(spec.n);
      for (let i = 0; i < n; i++) items.push({ w: tpl(k), cost: spec.cost, core: false });
    });
    // 성벽 틀이면 귀벽을 따라 쌓일 작은 귀지를 몇 개 더 얹음 (개수·소요 상한을 넘으면 아래에서 다시 줄어듦)
    const wantWall = rnd() < FORMATION.wall;
    if (wantWall) {
      const m = 3 + Math.floor(rnd() * 3);
      for (let i = 0; i < m; i++) { const k = rnd() < 0.5 ? 'flake' : 'crumb'; items.push({ w: tpl(k), cost: RAND_FILLERS[k].cost, core: false }); }
    }
    const total = () => ({ n: items.length, cost: items.reduce((a, it) => a + it.cost, 0) });
    while (total().n > R.maxItems || total().cost > R.maxCost) {
      const removable = items.filter(it => !it.core);
      if (!removable.length) break;
      items.splice(items.indexOf(removable[Math.floor(rnd() * removable.length)]), 1);
    }

    // 3) 배치: 가운데에 놓이는 귀지 → 필수(core) 귀지 → 나머지 순으로, 큰 것부터. 간격을 점점 줄여가며 자리를 찾고,
    //    그래도 안 나면 그 귀지는 뺌 (겹쳐 놓지는 않음)
    const V = VARIETY, margin = V.margin + 0.04;
    const placed = [];
    const rank = it => (CENTER_TYPES.includes(it.w.type) ? 0 : it.core ? 1 : 2);
    const order = items.slice().sort((a, b) => rank(a) - rank(b) || b.w.size - a.w.size);
    const out = [];
    // 배치 틀: 흩어짐(기본) / 성벽(귀벽을 따라 빙 둘러쌈) / 더미(몇 개가 겹쳐 붙음)
    const movable = shuffle(order.filter(it => !CENTER_TYPES.includes(it.w.type) && !it.bh && it.w.type !== 'twin_pair'));
    let form = 'spread';
    if (wantWall && movable.length >= 5) form = 'wall';
    else if (!wantWall && rnd() < FORMATION.pile / (1 - FORMATION.wall) && movable.length >= 2) form = 'pile';
    const grp = new Map();
    if (form === 'wall') {
      const ring = movable.slice(0, FORMATION.wallMax), a0 = rnd() * Math.PI * 2;
      ring.forEach((it, k) => grp.set(it, { ang: a0 + (k * Math.PI * 2) / ring.length, rad: FORMATION.wallRad + rnd() * 0.03 }));
    } else if (form === 'pile') {
      const ax = 0.34 + rnd() * 0.32, ay = 0.34 + rnd() * 0.32;
      movable.slice(0, FORMATION.pileMax).forEach(it => grp.set(it, { ax, ay, pile: true }));
    }
    const clampM = v => Math.max(margin, Math.min(1 - margin, v));
    order.forEach(it => {
      const o = it.w;
      const isCenter = CENTER_TYPES.includes(o.type);
      const g = grp.get(it);
      let pos = null;
      for (const f of [R.fillerSep, 1.0, 0.85, 0.7]) {
        for (let t = 0; t < 250 && !pos; t++) {
          const useGroup = g && t < 150;
          const cand = isCenter ? { x: 0.5 + (rnd() - 0.5) * 0.04, y: 0.5 + (rnd() - 0.5) * 0.04 }
            : useGroup && g.pile ? { x: clampM(g.ax + (rnd() - 0.5) * 0.22), y: clampM(g.ay + (rnd() - 0.5) * 0.22) }
            : useGroup ? { x: clampM(0.5 + Math.cos(g.ang) * g.rad + (rnd() - 0.5) * 0.03), y: clampM(0.5 + Math.sin(g.ang) * g.rad + (rnd() - 0.5) * 0.03) }
            : it.bh ? { x: margin + rnd() * (1 - 2 * margin), y: 0.5 + rnd() * (0.82 - 0.5) }
            : { x: margin + rnd() * (1 - 2 * margin), y: margin + rnd() * (1 - 2 * margin) };
          // 더미끼리는 겹쳐도 되고(간격 30%), 그 밖의 귀지와는 겹치지 않음
          if (placed.every(p => Math.hypot(cand.x - p.x, cand.y - p.y) >= f * ((g && g.pile && p.pile) ? FORMATION.pileSep : 1) * V.sepRatio * (p.size + o.size) / V.sepRef)) pos = cand;
        }
        if (pos) break;
      }
      if (!pos) return;
      o.x = Math.round(pos.x * 1000) / 1000;
      o.y = Math.round(pos.y * 1000) / 1000;
      placed.push({ x: o.x, y: o.y, size: o.size, pile: !!(g && g.pile) });
      out.push(it);
    });

    // 3b) 쌍둥이 한 쌍은 배치할 땐 한 덩어리로 보고, 자리를 정한 뒤 둘로 펼침 (가닥으로 이어짐)
    {
      const flat = [];
      out.forEach(it => {
        if (it.w.type !== 'twin_pair') { flat.push(it); return; }
        const key = 'tw' + Math.floor(rnd() * 1e6), a = rnd() * Math.PI, d = 0.13;
        const cl = v => Math.round(Math.max(0.14, Math.min(0.86, v)) * 1000) / 1000;
        [-1, 1].forEach(sg => {
          const o = clone(TWIN_TEMPLATE);
          o.twinKey = key;
          o.x = cl(it.w.x + Math.cos(a) * d * sg);
          o.y = cl(it.w.y + Math.sin(a) * d * sg);
          flat.push(Object.assign({}, it, { w: o, cost: it.cost / 2 }));
        });
      });
      out.length = 0;
      flat.forEach(it => out.push(it));
    }

    // 4) 환자 정보·이동 횟수·거인 포만 기준
    const waxes = out.filter(it => !it.bh).map(it => it.w);
    const blackheads = out.filter(it => it.bh).map(it => it.w);
    const cost = out.reduce((a, it) => a + it.cost, 0);
    const hasCast = waxes.some(w => w.type === 'ear_cast');
    const stoneCount = waxes.filter(w => w.type === 'stone').length;
    const scabCount = waxes.filter(w => w.type === 'scab').length;
    const slickCount = waxes.filter(w => w.type === 'slick').length;
    const mainNames = chosen.map(k => RAND_KINDS[k].name);
    const shown = mainNames.length > 3 ? mainNames.slice(0, 3).join(' + ') + ' 외' : mainNames.join(' + ');
    randomCount++;
    const def = {
      id: 100 + randomCount,
      title: '랜덤 진료: ' + shown,
      patient: '#R' + String(randomCount).padStart(2, '0') + ' [랜덤] ' + shown,
      depth: (14 + rnd() * 8).toFixed(1) + ' mm',
      maxMoves: Math.max(R.movesMin, Math.round(R.movesBase + R.movesPerCost * cost)),
      dropsAmmo: Math.max(2, (hasCast ? 2 : 0) + stoneCount + scabCount * 2 + slickCount + 1), // 대왕귀지 2방울 + 결석 1방울씩 + 여분 1
      targetWeight: Math.round((waxes.reduce((a, w) => a + (w.weight || 0) + (w.type === 'plug' ? PLUG_TRINKET_WEIGHT : 0), 0) + blackheads.reduce((a, b) => a + (b.weight || 0), 0)) * 100) / 100,
      description: '🎲 오늘의 랜덤 환자: ' + shown + '! ' + chosen.slice(0, 2).map(k => RAND_HINT[k]).join(' / ') + (chosen.length > 2 ? ' …' : '') + FORM_HINT[form],
      startTool: RAND_KINDS[chosen[0]].tool,
      waxes, blackheads
    };
    STAGE_DEFS[RANDOM_INDEX] = def;
    return def;
  }

  // 시작할 때마다 새로 만든 작업용 복사본 (STAGES[i] 는 initStage 에서 새로 채워짐)
  STAGE_DEFS.push(JSON.parse(JSON.stringify(STAGE_DEFS[0])));   // 랜덤 진료 자리(처음엔 임시)
  const STAGES = STAGE_DEFS.map(d => JSON.parse(JSON.stringify(d)));
  generateRandomStage();

  let currentWaxes = [];
  let currentBlackheads = [];
  let totalItemsCount = 0;

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1); // 3배 화면 폰에서 픽셀 수를 줄여 버벅임 방지
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0); // 기존 스케일 리셋
    ctx.scale(dpr, dpr);

    // 창 크기나 캔버스 크기가 바뀌었을 때 귀지 및 블랙헤드 위치 재계산
    if (STAGES && STAGES[currentStageIndex]) {
      recalcWaxPositions();
    }
  }

  function recalcWaxPositions() {
    const stage = STAGES[currentStageIndex];
    if (!stage) return;
    const rect = canvas.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const radius = Math.min(cx, cy) * 0.82;
    const sizeK = Math.max(1, Math.min(1.7, Math.min(cx, cy) / 250));

    // 귀지가 아직 생성되지 않았으면 새로 생성
    if (!currentWaxes || currentWaxes.length === 0) {
      currentWaxes = stage.waxes.map((w, idx) => {
        const px = cx + (w.x - 0.5) * (radius * 1.8);
        const py = cy + (w.y - 0.5) * (radius * 1.8);
        return {
          id: `w-${stageSeed}-${idx}`,
          type: w.type,
          x: px,
          y: py,
          initialX: px,
          initialY: py,
          size: w.size * sizeK,
          color: w.color,
          hp: w.hp,
          maxHp: w.maxHp,
          softness: w.softness !== undefined ? w.softness : 100,
          crackHp: w.crackHp || 0,
          isCracked: false,
          hairCut: w.hairCut !== undefined ? w.hairCut : true,
          peeled: !!w.peeled,
          layers: w.layers || 1,   // 겹겹 시트 귀지: 남은 겹 수
          layerTear: 1,            // 깊은 겹일수록 쉽게 찢어짐 (곱해지는 값)
          vibe: 0,                 // 귀지 결석: 소리굽쇠 진동으로 쌓인 균열 진행도 (0~1)
          creep: !!w.creep,        // 번지는 곰팡이: 시간이 지나면 커지고 닦는 횟수가 늘어남
          level: 0, wipes: 0, creepT: 0, baseSize: w.size * sizeK,
          opened: false,           // 이물 품은 마개: 열렸는지
          spriteKey: (w.spriteKey = pickSprite(w)), // 사진 변주 (스테이지에도 기억해 내시경 재도전 때 그대로 유지)
          grains: w.grains || 0, grainMax: w.grains || 0, // 부스러기 군집: 남은 알갱이
          stuck: false,            // 미끄러운 귀지: 연화제로 붙였는지
          twinKey: w.twinKey,      // 쌍둥이 연결 귀지: 짝과 같은 값
          linked: !!w.twinKey,     // 가닥으로 아직 이어져 있는지
          strandLen: 0,
          sebumLength: w.sebumLength || 0, // 낭종 압출 진행도 (빠져 있으면 NaN 이 되어 영영 안 터졌음)
          popped: !!w.popped,
          liftProgress: 0,     // 귀이개로 가장자리를 들어올린 정도 (0~1)
          liftTheta: null,     // 들어올리는 모서리의 각도 (귀지 기준 타원 각도)
          lifted: false,
          peelProgress: 0,     // 핀셋으로 벗겨낸 정도 (0~1)
          peelTension: 0,
          weight: w.weight || 0.1,
          detached: w.detached,
          startDetached: !!w.detached, // 처음부터 떨어진 채 시작하는 귀지(쌍둥이·부스러기 군집): 화면 크기가 바뀌면 자리를 다시 계산
          angle: (Math.random() - 0.5) * 0.3,
          scale: 1.0,
          isRemoved: false
        };
      });

      currentBlackheads = stage.blackheads.map((b, idx) => {
        const px = cx + (b.x - 0.5) * (radius * 1.85);
        const py = cy + (b.y - 0.5) * (radius * 1.85);
        return {
          id: `bh-${idx}`,
          x: px,
          y: py,
          size: b.size,
          popped: false,
          sebumLength: 0,
          weight: b.weight || 0.25,
          isRemoved: false
        };
      });
    } else {
      // 이미 생성되어 있는 경우 화면 중심 및 크기에 맞춰 위치 보정 (떼어내서 드래그 중인 것 제외)
      stage.waxes.forEach((w, idx) => {
        const cw = currentWaxes[idx];
        if (cw && !cw.isRemoved && (!cw.detached || (cw.startDetached && !cw.extracted)) && cw !== grippedWax) {
          cw.x = cx + (w.x - 0.5) * (radius * 1.8);
          cw.y = cy + (w.y - 0.5) * (radius * 1.8);
          cw.size = w.size * sizeK;
          if (cw.type === 'twin') cw.strandLen = 0;   // 가닥 길이도 새 간격으로 다시 잼
          if (cw.creep) { cw.baseSize = cw.size; cw.size *= 1 + MOLD_TUNING.growK * (cw.level || 0); }
        }
      });
      stage.blackheads.forEach((b, idx) => {
        const cb = currentBlackheads[idx];
        if (cb && !cb.isRemoved && !cb.popped) {
          cb.x = cx + (b.x - 0.5) * (radius * 1.85);
          cb.y = cy + (b.y - 0.5) * (radius * 1.85);
        }
      });
    }
  }

  window.addEventListener('resize', () => {
    resizeCanvas();
    drawPetriDish();
  });

  // --- 스테이지 선택 모달 렌더링 ---
  // 스테이지 목록에 붙이는 클리어 표시 (아직 안 깼으면 빈 문자열)
  function clearBadge(key) {
    const c = getSave().clears[key];
    if (!c || !(c.n > 0)) return '';
    const st = Math.max(0, Math.min(5, c.stars | 0));
    const times = key === 'r' ? ` ${c.n}회` : '';
    return `<span class="badge-tag clear">✅${times} ${'⭐'.repeat(st)} ${c.score | 0}점</span>`;
  }

  function buildStageSelectList() {
    stageCaseListEl.innerHTML = '';
    const rnd = document.createElement('div');
    rnd.className = `stage-case-item ${currentStageIndex >= CAMPAIGN_COUNT ? 'active' : ''}`;
    rnd.innerHTML = `
        <div class="case-info">
          <span class="case-title">🎲 랜덤 진료</span>
          <span class="case-desc">기존 귀지 종류를 무작위로 조합한 새 환자! 누를 때마다 다른 조합이 나옵니다.</span>
        </div>
        <div class="case-badges"><span class="badge-tag">매번 다름</span>${clearBadge('r')}</div>`;
    rnd.addEventListener('click', () => { modalStageSelect.classList.add('hidden'); startRandomStage(); });
    stageCaseListEl.appendChild(rnd);
    STAGES.slice(0, CAMPAIGN_COUNT).forEach((st, idx) => {
      const item = document.createElement('div');
      item.className = `stage-case-item ${idx === currentStageIndex ? 'active' : ''}`;
      item.innerHTML = `
        <div class="case-info">
          <span class="case-title">${st.title}</span>
          <span class="case-desc">${st.description}</span>
        </div>
        <div class="case-badges">
          ${clearBadge(String(idx))}
          <span class="badge-tag">무브: ${st.maxMoves}회</span>
          <span class="badge-tag">💧 ${st.dropsAmmo}방울</span>
        </div>
      `;
      item.addEventListener('click', () => {
        modalStageSelect.classList.add('hidden');
        initStage(idx);
      });
      stageCaseListEl.appendChild(item);
    });
  }

  // ============================================================
  // 이어하기·클리어 기록: 브라우저(localStorage)에 마지막 스테이지와 스테이지별 기록만 저장
  //  - 판 중간 상태(귀지 위치·남은 횟수 등)는 저장하지 않고, 이어하면 그 스테이지를 처음부터 시작
  //  - 저장소를 못 쓰는 환경(시크릿 모드 등)에서도 게임은 정상 동작
  // ============================================================
  const SAVE_KEY = 'earwaxSave_v1';
  let saveData = null;
  function getSave() {
    if (saveData) return saveData;
    let dd = null;
    try { dd = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { dd = null; }
    if (!dd || typeof dd !== 'object') dd = {};
    if (!dd.clears || typeof dd.clears !== 'object') dd.clears = {};
    saveData = dd;
    return dd;
  }
  function writeSave() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(getSave())); } catch (e) { /* 저장 실패는 무시 */ }
  }
  function clearSave() {
    saveData = { clears: {} };
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* 무시 */ }
  }
  // 마지막으로 하던 곳: { i: 고정 스테이지 번호 } 또는 { r: true } (랜덤 진료)
  function getResume() {
    const l = getSave().last;
    if (!l || typeof l !== 'object') return null;
    if (l.r === true) return { r: true };
    if (Number.isInteger(l.i) && l.i >= 0 && l.i < CAMPAIGN_COUNT) return { i: l.i };
    return null;
  }
  function rememberLast(index) {
    getSave().last = index >= CAMPAIGN_COUNT ? { r: true } : { i: index };
    writeSave();
  }
  function clearKey(index) { return index >= CAMPAIGN_COUNT ? 'r' : String(index); }
  // 클리어 기록. 이전 최고 점수를 돌려줌 (신기록 표시용)
  function recordClear(index, stars, total) {
    const sd = getSave(), key = clearKey(index);
    const prev = sd.clears[key] || { n: 0, stars: 0, score: 0 };
    sd.clears[key] = { n: prev.n + 1, stars: Math.max(prev.stars, stars), score: Math.max(prev.score, total) };
    // 클리어하면 다음에 이어할 곳은 다음 스테이지 (랜덤 진료는 계속 랜덤)
    sd.last = index >= CAMPAIGN_COUNT ? { r: true } : { i: (index + 1) % CAMPAIGN_COUNT };
    writeSave();
    return prev;
  }

  function startRandomStage() {
    generateRandomStage();
    initStage(RANDOM_INDEX);
  }

  // 시작 화면: 저장된 기록이 있으면 '이어서 하기'를 맨 위에 보여줌
  function refreshContinueUI() {
    if (!btnContinue) return;
    const r = getResume();
    const done = Object.keys(getSave().clears).filter(k => k !== 'r' && getSave().clears[k] && getSave().clears[k].n > 0).length;
    if (!r) {
      btnContinue.style.display = 'none';
      if (continueInfoEl) continueInfoEl.style.display = 'none';
      btnGameStart.className = 'btn-primary pulse';
      btnGameStart.textContent = '클리닉 입장 및 진료 시작 🎧';
      return;
    }
    const label = r.r ? '🎲 랜덤 진료 (새 환자)' : STAGE_DEFS[r.i].patient;
    btnContinue.textContent = '▶ 이어서 하기 · ' + label;
    btnContinue.style.display = '';
    if (continueInfoEl) {
      continueInfoEl.textContent = `고정 스테이지 ${done}/${CAMPAIGN_COUNT} 클리어 · 이어하면 해당 스테이지를 처음부터 시작해요`;
      continueInfoEl.style.display = '';
    }
    btnGameStart.className = 'btn-secondary';
    btnGameStart.textContent = '처음부터 시작 🎧';
  }

  // --- 스테이지 초기화 ---
  function initStage(index) {
    currentStageIndex = index;
    penaltyExtra = 0;
    // 입문 판정: 입문을 끝낸 적이 없고, (이미 입문을 시작했거나 / 예전 기록이 전혀 없는 새 사람)일 때.
    // 이 기능이 생기기 전부터 하던 사람(기록은 있는데 입문 표시가 없음)은 입문 없이 전부 열림
    const tutSd = getSave();
    tutorialActive = !tutSd.tutDone && (!!tutSd.tutSeen || !tutSd.last);
    if (tutorialActive) tutSd.tutSeen = true;
    rememberLast(index);
    stageSeed = Math.floor(Math.random() * 1e9);
    wallVariant = makeWallVariant(); // A3: 매번 다른 벽
    STAGES[index] = variantStage(STAGE_DEFS[index]); // A1: 매번 다른 배치·크기·색
    const stage = STAGES[index];

    gamePhase = 'relax';
    stopCloseupSuction();
    closeup = null;
    showCloseupTools(false);
    tension = 100;
    pain = 0;
    maxMoves = stage.maxMoves;
    remainingMoves = stage.maxMoves;
    maxDropsAmmo = stage.dropsAmmo || 3;
    remainingDropsAmmo = stage.dropsAmmo || 3;

    // 1단계 외이 처방전 미션 초기화
    const templateMissions = STAGE_MISSIONS[(index < CAMPAIGN_COUNT ? index : Math.floor(Math.random() * STAGE_MISSIONS.length)) % STAGE_MISSIONS.length];
    // 팅글 도구(깃털·말총 귀솔·소리굽쇠) 중 하나만 무작위로: 나머지 둘의 미션은 빼고, 고른 도구 미션이 없으면 넣음
    tingleTool = TINGLE_TOOLS[Math.floor(Math.random() * TINGLE_TOOLS.length)];
    currentMissions = templateMissions
      .filter(m => !TINGLE_TOOLS.includes(m.tool) || m.tool === tingleTool)
      .map(m => ({ ...m, current: 0, done: false }));
    if (!currentMissions.some(m => m.tool === tingleTool)) currentMissions.push({ ...TINGLE_MISSIONS[tingleTool], current: 0, done: false });
    // 모든 스테이지 공통: 구름칼로 귓구멍 입구 털을 돌려 깎기
    currentMissions.push({ id: 'm_canal', tool: 'canal_knife', name: '구름칼로 귓구멍 털 돌려 깎기', current: 0, target: 100, unit: '%', done: false });
    // 모든 스테이지 공통: 핀셋으로 귓바퀴에 삐져나온 굵은 털 뽑기
    currentMissions.push({ id: 'm_hair', tool: 'tweezers', name: '핀셋으로 삐져나온 굵은 털 뽑기', current: 0, target: HAIR_TUNING.missionTarget, unit: '가닥', done: false });
    if (tutorialActive) {
      // 입문: 열려 있는 도구 2개의 미션만 (1번 스테이지 처방전에서 가져옴)
      currentMissions = STAGE_MISSIONS[0].filter(m => TUTORIAL_TOOLS.includes(m.tool)).map(m => ({ ...m, current: 0, done: false }));
    }
    const guideTextEl = document.getElementById('relax-guide-text');
    if (guideTextEl) guideTextEl.textContent = tutorialActive
      ? '🔰 처음이라 도구 2개만 열었어요! 구름칼과 버블폼 미션을 해보세요 (다음 판부터 전부 열려요)'
      : '처방전의 도구 미션을 모두 달성하여 귓바퀴를 완벽하게 이완시켜 주세요!';
    renderMissionsUI();

    if (spaMissionsContainerEl) spaMissionsContainerEl.classList.remove('hidden');

    // 거인 먹이통 초기화
    if (giantFullnessFillEl) giantFullnessFillEl.style.width = '0%';
    if (giantFedCountEl) giantFedCountEl.textContent = '섭취 0개';
    if (giantFedWeightEl) giantFedWeightEl.textContent = '0.00g 삼킴';
    if (giantHungerStatusEl) {
      giantHungerStatusEl.textContent = '배고픔 95%';
      giantHungerStatusEl.style.background = 'rgba(255, 61, 113, 0.3)';
      giantHungerStatusEl.style.borderColor = 'rgba(255, 61, 113, 0.6)';
    }

    patientNameEl.textContent = stage.patient;
    phaseBadgeEl.textContent = '1단계: 대만식 외이 스파';
    phaseBadgeEl.className = 'badge';
    meterLabelEl.textContent = 'TENSION / 긴장도';

    updateTensionUI();
    updateMovesUI();
    updateDropsAmmoUI();

    grippedWax = null;
    grippedPeel = null;
    grippedCast = null;
    castFlashAt = 0;
    castMuffled = false;
    if (window.asmrAudio.setMuffle) window.asmrAudio.setMuffle(false, 0.05);
    peelScars.length = 0;
    hitStopUntil = 0;
    shakeUntil = 0;
    if (window.asmrAudio.stopPeelPull) window.asmrAudio.stopPeelPull();
    particles.length = 0;
    bubbles.length = 0;
    tingles.length = 0;
    blings.length = 0;
    foamLather.length = 0;
    foamWiped = 0;
    foamWipeHinted = false;
    trayItems.length = 0;
    currentTotalWeight = 0;
    score = 0;
    missionBonusCount = 0;
    updateScoreUI();
    seedSkin();
    updateTrayUI();

    endoscopeOverlay.classList.add('hidden');
    relaxGuideBanner.classList.remove('hidden');

    toolsRelaxEl.classList.remove('hidden');
    toolsProcedureEl.classList.add('hidden');
    setTool('cloud_knife');
    resetPouch();
    setPouchMode(true);

    currentWaxes = [];
    currentBlackheads = [];
    recalcWaxPositions();

    totalItemsCount = currentWaxes.length + currentBlackheads.length;
    updateCleanProgress();
    showDialog(tutorialActive ? '🔰 처음이라 도구 2개만 열었어요! 구름칼과 버블폼으로 처방전 미션 2개를 해보세요 (다음 판부터 전부 열려요)' : stage.description, tutorialActive ? 7000 : 4500);
  }

  function setTool(toolName) {
    activeTool = toolName;
    document.querySelectorAll('.tool-btn').forEach(b => {
      if (b.dataset.tool === toolName) {
        b.classList.add('active');
      } else {
        b.classList.remove('active');
      }
    });
    if (grippedWax) grippedWax = null;
    if (gamePhase === 'relax') renderMissionsUI();
  }

  function updateDropsAmmoUI() {
    dropsAmmoBadge.textContent = `${remainingDropsAmmo}방울 남음`;
    if (remainingDropsAmmo <= 0) {
      toolBtnDrops.classList.add('empty-ammo');
      dropsAmmoBadge.textContent = '약물 소진';
    } else {
      toolBtnDrops.classList.remove('empty-ammo');
    }
  }

  function consumeMove() {
    if (gamePhase !== 'procedure') return true;

    if (remainingMoves <= 0) {
      triggerGameOver();
      return false;
    }

    remainingMoves--;
    window.asmrAudio.playActionTick();
    updateMovesUI();

    if (remainingMoves <= 0 && cleanPercentage < 100) {
      setTimeout(() => {
        triggerGameOver();
      }, 500);
      return false;
    }
    return true;
  }

  function updateMovesUI() {
    movesValEl.textContent = remainingMoves;
    movesMaxEl.textContent = `/ ${maxMoves}`;

    if (remainingMoves <= 5) {
      movesContainerEl.classList.add('moves-critical');
    } else {
      movesContainerEl.classList.remove('moves-critical');
    }
  }

  function triggerGameOver() {
    window.asmrAudio.playFail();
    failCleanEl.textContent = `${cleanPercentage}%`;
    modalFail.classList.remove('hidden');
    showDialog('환자의 귀가 너무 피로해져 치료가 중단되었습니다 😵');
  }

  function startZoomTransition() {
    if (gamePhase !== 'relax') return; // 중복 호출 방지 (보너스 중복 지급 방지)
    gamePhase = 'transition';
    transitionProgress = 0;
    skinPress.depth = 0;
    if (tutorialActive) {
      tutorialActive = false;
      getSave().tutDone = true;
      writeSave();
      setTimeout(() => showFloatingFeedback('🎓 첫 마사지 완료! 다음 판부터 도구가 전부 열려요', canvas.getBoundingClientRect().width / 2, 240, '#ffe600'), 900);
    }
    score += 500;
    updateScoreUI();
    relaxGuideBanner.classList.add('hidden');
    if (spaMissionsContainerEl) spaMissionsContainerEl.classList.add('hidden');
    window.asmrAudio.playRelaxDing();

    showFloatingFeedback('🧘‍♀️ 뇌가 녹는 스파 완료! 🧘‍♀️', canvas.getBoundingClientRect().width / 2, 180, '#00e676');
    showDialog('환자가 깊은 릴랙스 상태에 들어갔습니다. 귓구멍을 가까이 볼게요 🔍');

    setTimeout(() => {
      window.asmrAudio.playTransitionWhoosh();
    }, 400);

    const zoomInterval = setInterval(() => {
      if (gamePhase !== 'transition') { clearInterval(zoomInterval); return; } // 도중에 다시 시작한 경우
      transitionProgress += 0.035;
      if (transitionProgress >= 1) {
        clearInterval(zoomInterval);
        enterCloseupPhase();
      }
    }, 16);
  }

  let procedureEntryScore = 0;
  // 스테이지 유형에 따른 기본 도구 세팅
  function setProcedureStartTool(stage) {
    if (stage.startTool) {
      setTool(stage.startTool); // 랜덤 진료: 첫 번째 귀지에 맞는 도구
    } else if (stage.id === 1) {
      setTool('scissors'); // 베트남 이발소 털 자르기
    } else if (stage.id === 5) {
      setTool('extractor'); // 피지 낭종
    } else {
      setTool('pick');
    }
  }

  // 내시경(2단계)에서 실패했을 때: 마사지·귓구멍 클로즈업은 건너뛰고, 같은 환자(같은 배치)로 내시경부터 다시
  function retryProcedure() {
    const stage = STAGES[currentStageIndex];
    modalFail.classList.add('hidden');
    modalClear.classList.add('hidden');
    modalClear.classList.remove('active');
    if (!stage || gamePhase !== 'procedure') { initStage(currentStageIndex); return; }

    pain = 0;
    penaltyExtra = 0;
    maxMoves = stage.maxMoves;
    remainingMoves = stage.maxMoves;
    remainingDropsAmmo = maxDropsAmmo;
    grippedWax = null;
    grippedPeel = null;
    grippedCast = null;
    castFlashAt = 0;
    castMuffled = false;
    if (window.asmrAudio.setMuffle) window.asmrAudio.setMuffle(false, 0.05);
    if (window.asmrAudio.stopPeelPull) window.asmrAudio.stopPeelPull();
    peelScars.length = 0;
    hitStopUntil = 0;
    shakeUntil = 0;
    particles.length = 0;
    bubbles.length = 0;
    tingles.length = 0;
    blings.length = 0;
    trayItems.length = 0;
    currentTotalWeight = 0;
    score = procedureEntryScore;
    updateScoreUI();

    // 거인(괴물) 먹이통·입 상태 처음처럼
    if (giantFullnessFillEl) giantFullnessFillEl.style.width = '0%';
    if (giantFedCountEl) giantFedCountEl.textContent = '섭취 0개';
    if (giantFedWeightEl) giantFedWeightEl.textContent = '0.00g 삼킴';
    monsterState = 'OPEN';
    monsterCycleTimer = 7.0;
    monsterChewTimer = 0;

    // 귀지·블랙헤드를 같은 배치로 다시 만듦
    currentWaxes = [];
    currentBlackheads = [];
    recalcWaxPositions();
    totalItemsCount = currentWaxes.length + currentBlackheads.length;
    updateCleanProgress();

    updatePainUI();
    updateMovesUI();
    updateDropsAmmoUI();
    updateTrayUI();
    setProcedureStartTool(stage);
    window.asmrAudio.playRelaxDing();
    showFloatingFeedback('🔁 같은 환자, 내시경부터 다시 도전!', canvas.getBoundingClientRect().width / 2, 160, '#00d2ff');
    showDialog('같은 환자를 내시경부터 다시 시작해요. 이번엔 횟수를 아껴 보세요 💪', 3200);
  }

  function enterProcedurePhase() {
    gamePhase = 'procedure';
    showCloseupTools(false);
    transitionProgress = 1;

    // 2단계 진입 시 현재 캔버스 크기 기준으로 귀지/블랙헤드 위치 재계산
    recalcWaxPositions();

    phaseBadgeEl.textContent = '2단계: 정밀 시술';
    phaseBadgeEl.className = 'badge badge-moves';
    meterLabelEl.textContent = 'PAIN / 자극';
    updatePainUI();

    endoscopeOverlay.classList.remove('hidden');

    toolsRelaxEl.classList.add('hidden');
    toolsProcedureEl.classList.remove('hidden');
    setPouchMode(false);

    procedureEntryScore = score;   // 내시경에서 실패해 다시 도전할 때 이 점수로 되돌림
    setProcedureStartTool(STAGES[currentStageIndex]);

    showFloatingFeedback('🎯 내시경 진입 완료! 도구 횟수와 한정된 연화제를 활용하세요', canvas.getBoundingClientRect().width / 2, 160, '#00d2ff');
  }

  function updateTensionUI() {
    painFillEl.style.width = `${Math.min(100, tension)}%`;
    painTextEl.textContent = `${Math.round(tension)}%`;
  }

  function updatePainUI() {
    painFillEl.style.width = `${Math.min(100, pain)}%`;
    painTextEl.textContent = `${Math.round(pain)}%`;

    if (pain >= 50 && pain < 80) {
      if (Math.random() < 0.06) {
        showDialog('아야..! 조금만 더 살살 해주세요 🥺');
      }
    } else if (pain >= 80) {
      if (Math.random() < 0.1) {
        showDialog('너무 아파요!! 고막에 닿거나 귓벽이 찔렸어요 😭');
      }
    }
  }

  function showDialog(text, duration = 2500) {
    dialogText.textContent = text;
    dialogBubble.classList.remove('hidden');
    clearTimeout(dialogTimeout);
    dialogTimeout = setTimeout(() => {
      dialogBubble.classList.add('hidden');
    }, duration);
  }

  function showFloatingFeedback(text, x, y, color = '#00d2ff') {
    const el = document.createElement('div');
    el.className = 'floating-text';
    el.textContent = text;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.color = color;
    feedbackLayer.appendChild(el);

    setTimeout(() => {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 1200);
  }

  // 귀여운 주황 식신 몬스터 실시간 유영 이동 & 렌더링 업데이트
  function updateAndDrawMonster(deltaTime = 0.016) {
    if (!entityCtx || !entityCanvas) return;

    // 1. 상태 머신 타이머 갱신 (시술 단계일 때만 주기 순환)
    if (gamePhase === 'procedure') {
      if (monsterChewTimer > 0) {
        monsterChewTimer -= deltaTime;
        monsterState = 'CHEWING';
        if (monsterChewTimer <= 0) {
          monsterState = 'OPEN';
          monsterCycleTimer = monsterOpenDuration;
        }
      } else {
        monsterCycleTimer -= deltaTime;
        if (monsterState === 'OPEN') {
          if (monsterCycleTimer <= MONSTER_CLOSING_TIME) {
            monsterState = 'CLOSING'; // 다물기 직전 흔들림
          }
        } else if (monsterState === 'CLOSING') {
          if (monsterCycleTimer <= 0) {
            monsterState = 'CLOSED';
            monsterCycleTimer = monsterClosedDuration;
            window.asmrAudio.playMouthReject(); // 앙 다무는 턱 소리
          }
        } else if (monsterState === 'CLOSED') {
          if (monsterCycleTimer <= 0) {
            monsterState = 'OPEN';
            monsterCycleTimer = monsterOpenDuration;
          }
        }
      }

      // 2. 귓속 화면 자유 유영 (Roaming AI - 귓벽과 화면 가장자리를 부드럽게 순찰)
      const rect = canvas.getBoundingClientRect();
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const wanderRadius = Math.min(cx, cy) * 0.72;

      // 우측 하단 모서리에 고정 (움직이지 않음, 항상 불투명)
      const half = (giantMouthTargetEl && giantMouthTargetEl.offsetWidth ? giantMouthTargetEl.offsetWidth : 180) / 2;
      monsterPos.x = rect.width - half - 16;
      monsterPos.y = rect.height - half - 24;
      if (giantMouthTargetEl) giantMouthTargetEl.style.opacity = '1';

      // DOM 컨테이너 위치 갱신
      if (giantMouthTargetEl) {
        giantMouthTargetEl.style.left = `${monsterPos.x}px`;
        giantMouthTargetEl.style.top = `${monsterPos.y}px`;
      }
    }

    if (monsterAngerTimer > 0) {
      monsterAngerTimer -= deltaTime;
      monsterShakeAmount = Math.sin(Date.now() * 0.05) * 8;
    } else if (monsterState === 'CLOSING') {
      monsterShakeAmount = (Math.random() - 0.5) * 4; // 다물기 직전 안달복달
    } else {
      monsterShakeAmount = 0;
    }

    // UI 배지 갱신
    if (giantHungerStatusEl) {
      giantHungerStatusEl.className = 'entity-state-pill';
      if (monsterState === 'OPEN') {
        giantHungerStatusEl.classList.add('open');
        giantHungerStatusEl.textContent = '입 벌림 👄';
      } else if (monsterState === 'CLOSING') {
        giantHungerStatusEl.classList.add('closing');
        giantHungerStatusEl.textContent = '곧 닫힘! ⚠️';
      } else {
        giantHungerStatusEl.classList.add('closed');
        giantHungerStatusEl.textContent = '입 다뭄 🚫';
      }
    }

    if (giantCycleTimerEl) {
      if (monsterState === 'CHEWING') {
        giantCycleTimerEl.textContent = '냠냠 씹는 중 😋';
      } else if (monsterState === 'CLOSED') {
        giantCycleTimerEl.textContent = `열림까지 ${Math.max(0, monsterCycleTimer).toFixed(1)}s`;
      } else {
        giantCycleTimerEl.textContent = `다뭄까지 ${Math.max(0, monsterCycleTimer).toFixed(1)}s`;
      }
    }

    if (mouthWarningLabelEl) {
      mouthWarningLabelEl.className = 'mouth-warning-label';
      if (monsterState === 'CLOSED') {
        mouthWarningLabelEl.classList.add('closed');
        mouthWarningLabelEl.textContent = 'CLOSED';
      } else {
        mouthWarningLabelEl.classList.add('open');
        mouthWarningLabelEl.textContent = monsterState === 'CLOSING' ? 'SHUTTING...' : 'FEED ME!';
      }
    }

    // 3. 몬스터 캔버스 렌더링 (220 x 220)
    const w = entityCanvas.width;
    const h = entityCanvas.height;
    entityCtx.clearRect(0, 0, w, h);

    entityCtx.save();
    entityCtx.translate(w / 2 + monsterShakeAmount, h / 2);

    // 둥둥 떠다니는 상하 바운스 효과
    const bobbing = Math.sin(Date.now() * 0.005) * 5;
    entityCtx.translate(0, bobbing);

    // 입 벌림 정도(0~1)를 목표값으로 부드럽게 이동 → 천천히 열리고 닫힘
    let mouthTarget = 1;
    if (monsterState === 'CLOSED') mouthTarget = 0;
    else if (monsterState === 'CLOSING') mouthTarget = Math.max(0, Math.min(1, monsterCycleTimer / MONSTER_CLOSING_TIME));
    else if (monsterState === 'CHEWING') mouthTarget = 0.5 + 0.5 * Math.sin(Date.now() * 0.012); // 우물우물 씹기
    const mouthSpeed = monsterState === 'CHEWING' ? 6 : 0.9; // 초당 변화량
    const dm = mouthTarget - mouthOpenAmt;
    mouthOpenAmt += Math.sign(dm) * Math.min(Math.abs(dm), mouthSpeed * deltaTime);

    // 이미지 렌더링: 다문 얼굴 위에 벌린 얼굴을 mouthOpenAmt 만큼 겹쳐 교차 페이드
    const imgsReady = imgMonsterOpen.complete && imgMonsterOpen.naturalWidth > 0 && imgMonsterClosed.complete && imgMonsterClosed.naturalWidth > 0;
    if (imgsReady) {
      const targetH = 175;
      const drawFace = (img, a) => {
        if (a <= 0.01) return;
        const targetW = targetH * img.naturalWidth / img.naturalHeight;
        entityCtx.globalAlpha = a;
        entityCtx.drawImage(img, -targetW / 2, -targetH / 2, targetW, targetH);
      };
      drawFace(imgMonsterClosed, 1);
      drawFace(imgMonsterOpen, mouthOpenAmt);
      entityCtx.globalAlpha = 1;
    } else {
      // 이미지 로딩 중 대체 폴백
      entityCtx.beginPath();
      entityCtx.arc(0, 0, 60, 0, Math.PI * 2);
      entityCtx.fillStyle = '#ff7b00';
      entityCtx.fill();
    }

    // 입 벌린 상태일 때 입안으로 빨려 들어가는 반짝이 팅글 이펙트
    if (monsterState === 'OPEN') {
      const sparkTime = Date.now() * 0.008;
      entityCtx.fillStyle = 'rgba(255, 230, 100, 0.7)';
      for (let s = 0; s < 3; s++) {
        const sx = Math.sin(sparkTime + s * 2) * 22;
        const sy = 8 + Math.cos(sparkTime * 1.3 + s) * 12;
        entityCtx.beginPath();
        entityCtx.arc(sx, sy, 2 + Math.sin(sparkTime + s), 0, Math.PI * 2);
        entityCtx.fill();
      }
    }

    entityCtx.restore();

    // 4. 점액 얼룩 오버레이 애니메이션 (카메라 렌즈 오염)
    updateAndDrawLensSplats(deltaTime);
  }

  // 카메라 렌즈 침/점액 튐 효과 렌더링
  function updateAndDrawLensSplats(deltaTime) {
    if (!splatCtx || !splatCanvas) return;
    if (lensSplats.length === 0) {
      if (lensSplatOverlayEl && !lensSplatOverlayEl.classList.contains('hidden')) {
        lensSplatOverlayEl.classList.add('hidden');
      }
      return;
    }

    if (lensSplatOverlayEl) lensSplatOverlayEl.classList.remove('hidden');
    splatCtx.clearRect(0, 0, splatCanvas.width, splatCanvas.height);

    for (let i = lensSplats.length - 1; i >= 0; i--) {
      const s = lensSplats[i];
      s.alpha -= deltaTime * 0.45; // 2초에 걸쳐 서서히 투명해짐
      s.y += deltaTime * 12; // 점액이 렌즈를 타고 미끄러짐
      if (s.alpha <= 0) {
        lensSplats.splice(i, 1);
        continue;
      }

      splatCtx.save();
      splatCtx.globalAlpha = Math.max(0, s.alpha);
      const sGrad = splatCtx.createRadialGradient(s.x, s.y, 2, s.x, s.y, s.size);
      sGrad.addColorStop(0, 'rgba(180, 240, 140, 0.7)');
      sGrad.addColorStop(0.6, 'rgba(120, 190, 80, 0.45)');
      sGrad.addColorStop(1, 'rgba(80, 140, 40, 0)');
      splatCtx.fillStyle = sGrad;

      splatCtx.beginPath();
      splatCtx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      splatCtx.fill();

      // 튄 물방울 튀김 방울들
      for (let j = 0; j < s.drops.length; j++) {
        const d = s.drops[j];
        splatCtx.beginPath();
        splatCtx.arc(s.x + d.ox, s.y + d.oy + (s.y - s.initialY) * 0.7, d.r, 0, Math.PI * 2);
        splatCtx.fillStyle = 'rgba(190, 245, 150, 0.6)';
        splatCtx.fill();
      }
      splatCtx.restore();
    }
  }

  // 닫힌 입 거부 액션 (Rejection / Bite & Spit / Lens Attack)
  // 벌칙: 3단계(귀내시경, 괴물 등장)에서 입 다문 괴물에게 먹이려 하면, 그 귀지가 복제되어 2배로 늘어남
  //  - 모든 스테이지(1~7)와 랜덤 진료에 적용. 특정 스테이지에만 걸고 싶으면 stageIds 에 스테이지 번호(id)를 넣음
  //  - 복제본은 이미 떨어진 상태라 핀셋으로 옮기기만 하면 됨 (처음부터 다시 녹이고 깨야 하지는 않음)
  //  - 한 판에 늘어나는 총 개수에 상한이 있음
  const FEED_PENALTY = { stageIds: null, clones: 1, maxExtra: 6 };
  let penaltyExtra = 0;
  function applyFeedPenalty(item) {
    const st = STAGES[currentStageIndex];
    if (!st || !item || gamePhase !== 'procedure') return false;
    if (FEED_PENALTY.stageIds && !FEED_PENALTY.stageIds.includes(st.id)) return false;
    let made = 0;
    for (let i = 0; i < FEED_PENALTY.clones && penaltyExtra < FEED_PENALTY.maxExtra; i++) {
      const ang = Math.random() * Math.PI * 2, dist = item.size * 0.55 + 18;
      const clone = Object.assign({}, item, {
        id: 'pen-' + Date.now() + '-' + (penaltyExtra + 1),
        x: item.x + Math.cos(ang) * dist, y: item.y + Math.sin(ang) * dist,
        isRemoved: false, detached: true, extracted: true, scale: 1, castTension: 0, linked: false
      });
      delete clone._shape;
      currentWaxes.push(clone);
      totalItemsCount++;
      penaltyExtra++;
      made++;
      peelBurst(clone.x, clone.y, 'rgba(255, 120, 120, 0.9)', 10, 4);
    }
    if (made) updateCleanProgress();
    return made > 0;
  }

  function rejectFeeding(item) {
    if (!item) return;

    // 1. 딱! 부딪히는 튕겨냄 사운드 + 앙탈 포효음
    window.asmrAudio.playMouthReject();
    setTimeout(() => window.asmrAudio.playMonsterRoar(), 120);

    // 2. 괴물 분노 떨림 연출
    monsterAngerTimer = 0.8;

    // 3. 카메라 렌즈에 귀여운 점액/침 튐 생성
    for (let k = 0; k < 4; k++) {
      const dropArr = [];
      for (let d = 0; d < 4; d++) {
        dropArr.push({
          ox: (Math.random() - 0.5) * 40,
          oy: (Math.random() - 0.5) * 40,
          r: 2 + Math.random() * 3
        });
      }
      lensSplats.push({
        x: 100 + Math.random() * (splatCanvas ? splatCanvas.width - 200 : 400),
        y: 60 + Math.random() * (splatCanvas ? splatCanvas.height - 120 : 250),
        initialY: 0,
        size: 20 + Math.random() * 25,
        alpha: 0.85,
        drops: dropArr
      });
      lensSplats[lensSplats.length - 1].initialY = lensSplats[lensSplats.length - 1].y;
    }

    // 4. 귀지 뱉어내기: 집고 있던 귀지를 귓속 중앙으로 퉤 뱉어냄
    const rect = canvas.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;

    item.isRemoved = false;
    item.detached = true;
    item.x = cx + (Math.random() - 0.5) * 60;
    item.y = cy + (Math.random() - 0.5) * 60;

    showFloatingFeedback('🚫 "우웅! 지금 입 닫았단 말야!" (퉤!)', mouse.x, mouse.y - 45, '#ffaa00');
    if (applyFeedPenalty(item)) {
      showFloatingFeedback('💢 벌칙! 귀지가 2배로 늘어났다!', mouse.x, mouse.y - 110, '#ff3d71');
      showDialog('입 다문 식신 몬스터에게 억지로 먹이려다 귀지가 2배로 늘어났어요! 😱 입이 열릴 때(FEED ME!)만 먹이세요', 4200);
    } else {
      showDialog('식신 몬스터가 입을 다물었을 때 넣자 귀지를 귓속으로 퉤 뱉어버렸습니다! 😮', 3000);
    }
  }

  // 거인의 입맛: 종류/크기에 따라 반응이 다름
  function getGiantTaste(item) {
    const type = item.type || 'wax';
    if (type === 'fungi_spore') {
      return { mood: 'yuck', mult: 0.5, hearts: 0, bonus: 0, color: '#9bc53d',
        lines: ['으웩! 곰팡이 맛이야... 퉤퉤! 🤢', '윽, 쿰쿰해! 이건 상한 맛! 😖', '이거 먹으면 배탈 나겠다... 우웩! 🤮'] };
    }
    if (type === 'trinket') {
      return { mood: 'meh', mult: 0.5, hearts: 0, bonus: 40, color: '#ffe600',
        lines: ['어라? 이건 귀지가 아니잖아! 그래도 꿀꺽 😲', '딱딱해! 깜짝 선물이네? 😮', '귀 속에 이런 게… 신기한 맛이야! 🤔'] };
    }
    if (type === 'jelly' || type === 'jelly_drop') {
      return { mood: 'love', mult: 1, hearts: 2, bonus: 20, color: '#7fe0c8',
        lines: ['말랑말랑 젤리 귀지! 쫀득해~ 😋', '탱글탱글! 푸딩 같아! 🤤', '시원한 젤리 맛이야! 꿀꺽! 💦'] };
    }
    if (type === 'hairy_tangle' || type === 'eardrum_flake') {
      return { mood: 'meh', mult: 0.8, hearts: 0, bonus: 5, color: '#e9c46a',
        lines: ['켁켁! 털이 목에 걸려... 그래도 꿀꺽 😖', '덜 정제된 찌꺼기 맛... 쩝. 🥴', '질기다 질겨! 이빨에 끼었어! 😬'] };
    }
    if (type === 'ear_cast' || (item.size || 0) >= 44) {
      return { mood: 'ecstatic', mult: 1, hearts: 6, bonus: 50, color: '#ff4d8d',
        lines: ['대왕 귀지 덩어리 한입에 삼켰다! 황홀해~ 👹✨', '이 특대형 캐스트는 예술이야! 감사합니다! 🥹', '꺄아~ 평생 못 잊을 맛! 더 줘! 😍'] };
    }
    if (type === 'sebum' || type === 'cyst') {
      return { mood: 'love', mult: 1, hearts: 3, bonus: 30, color: '#ff8fab',
        lines: ['캬아! 피지 낭종 젤리 터지는 맛 끝내준다! 💥', '쫀득쫀득 피지 푸딩! 사랑해! 😋', '크림처럼 부드러워! 꿀꺽! 🤤'] };
    }
    return { mood: 'good', mult: 1, hearts: 1, bonus: 15, color: '#ffb703',
      lines: ['우걱우걱! 짭짭! 고소하고 쫄깃해! 😋', '크아~ 이 집 귀지 맛집이네! 꿀꺽! 🤤', '와작와작! 바삭바삭한 귀지 과자 최고! 🍪'] };
  }

  function spawnGiantHearts(count) {
    if (!giantContainerEl || !canvas) return;
    const gb = giantContainerEl.getBoundingClientRect();
    const cb = canvas.getBoundingClientRect();
    const gx = gb.left - cb.left + gb.width / 2;
    const gy = gb.top - cb.top + gb.height * 0.35;
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        showFloatingFeedback('💖', gx + (Math.random() - 0.5) * gb.width * 0.8, gy + (Math.random() - 0.5) * 20, '#ff4d8d');
      }, i * 90);
    }
  }

  // 거인에게 귀지 먹이기 (Giant Feeding Handler)
  function feedGiant(item) {
    if (!item) return;

    // 만약 입이 닫혀있는 상태라면 섭취를 거부하고 공격/뱉어냄
    if (monsterState === 'CLOSED') {
      rejectFeeding(item);
      return;
    }

    window.asmrAudio.playGiantChomp();
    const taste = getGiantTaste(item);
    currentTotalWeight += (item.weight || 0.15) * taste.mult;
    trayItems.push({
      size: item.size || 20,
      color: item.color || '#e0a941',
      type: item.type || 'wax'
    });

    // 괴물 우적우적 씹기 상태 전환
    monsterChewTimer = 1.2;
    monsterState = 'CHEWING';

    if (giantContainerEl) {
      giantContainerEl.classList.add('eating');
      setTimeout(() => {
        giantContainerEl.classList.remove('eating');
      }, 500);
    }

    // 포만감 게이지 & 카운트 업데이트
    const stage = STAGES[currentStageIndex];
    const targetW = stage.targetWeight || 2.0;
    const fullness = Math.min(100, Math.round((currentTotalWeight / targetW) * 100));

    if (giantFullnessFillEl) giantFullnessFillEl.style.width = `${fullness}%`;
    if (giantFedCountEl) giantFedCountEl.textContent = `섭취 ${trayItems.length}개`;
    if (giantFedWeightEl) giantFedWeightEl.textContent = `${currentTotalWeight.toFixed(2)}g`;

    // 거인의 반응 대사
    const randomSay = taste.lines[Math.floor(Math.random() * taste.lines.length)];
    showFloatingFeedback(`👹 괴물: "${randomSay}"`, mouse.x, mouse.y - 35, taste.color);

    if (taste.mood === 'yuck') {
      setTimeout(() => window.asmrAudio.playGiantYuck(), 150);
    }
    if (taste.hearts > 0) spawnGiantHearts(taste.hearts);
    if (taste.bonus > 0) {
      score += taste.bonus;
      updateScoreUI();
      showFloatingFeedback(`+${taste.bonus}점`, mouse.x + 40, mouse.y - 10, '#ffd166');
    }

    // 100% 도달 시 트림 사운드
    if (fullness >= 100 && Math.random() < 0.6) {
      setTimeout(() => {
        window.asmrAudio.playGiantBurp();
        showFloatingFeedback('👹 "꺼-억~! 너무 잘 먹었다!"', mouse.x, mouse.y - 50, '#00e676');
      }, 600);
    }

    updateTrayUI();
  }

  function addSpecimenToTray(item) {
    feedGiant(item);
  }

  function updateTrayUI() {
    if (trayCountEl) trayCountEl.textContent = `${trayItems.length}개 적출`;
    if (trayWeightEl) trayWeightEl.textContent = `총 ${currentTotalWeight.toFixed(2)} g`;
  }

  function drawPetriDish() {
    if (!trayCanvas || !trayCtx) return;
    trayCtx.clearRect(0, 0, trayCanvas.width, trayCanvas.height);
  }

  function updateCleanProgress() {
    const remainingWaxes = currentWaxes.filter(w => !w.isRemoved).length;
    const remainingBH = currentBlackheads.filter(b => !b.isRemoved).length;
    const totalRemaining = remainingWaxes + remainingBH;

    const progress = Math.max(0, Math.min(100, Math.round(((totalItemsCount - totalRemaining) / totalItemsCount) * 100)));
    cleanPercentage = progress;
    cleanFillEl.style.width = `${cleanPercentage}%`;
    cleanTextEl.textContent = `${cleanPercentage}%`;

    if (progress === 100 && gamePhase === 'procedure' && !modalClear.classList.contains('active')) {
      setTimeout(() => {
        triggerStageClear();
      }, 700);
    }
  }

  function triggerStageClear() {
    if (modalClear.classList.contains('active')) return; // 같은 판을 두 번 기록하지 않음
    window.asmrAudio.playStageClear();
    modalClear.classList.remove('hidden');
    modalClear.classList.add('active');

    statCleanEl.textContent = '100%';
    if (statWeightEl) statWeightEl.textContent = `${currentTotalWeight.toFixed(2)} g`;
    // 별점/총점 계산 (남은 횟수 + 거인 포만감 + 낮은 통증 + 미션 보너스)
    const moveRatio = maxMoves > 0 ? remainingMoves / maxMoves : 0;
    const targetW = STAGES[currentStageIndex].targetWeight || 2.0;
    const fullness = Math.min(100, Math.round((currentTotalWeight / targetW) * 100));
    const moveStars = 1 + (moveRatio >= 0.15 ? 1 : 0) + (moveRatio >= 0.35 ? 1 : 0);
    const stars = Math.min(5, 1 + (moveRatio >= 0.15 ? 1 : 0) + (moveRatio >= 0.35 ? 1 : 0) + (fullness >= 100 ? 1 : 0) + (pain < 40 ? 1 : 0));
    const total = score + remainingMoves * 50 + fullness * 3 + stars * 100;

    statRemainingMovesEl.textContent = `${remainingMoves}회 남김 (⭐ ${moveStars}스타)`;
    if (statSatisfactionEl) statSatisfactionEl.textContent = '⭐'.repeat(stars) + '☆'.repeat(5 - stars);
    const prevBest = recordClear(currentStageIndex, stars, total);
    const newBest = prevBest.n > 0 && total > prevBest.score;
    if (statScoreEl) statScoreEl.textContent = `${total}점 (미션 ${missionBonusCount}개 ✔)` + (newBest ? ' 🏆 최고 기록!' : '');

    createCelebrationParticles();
  }

  function createCelebrationParticles() {
    const rect = canvas.getBoundingClientRect();
    for (let i = 0; i < 40; i++) {
      tingles.push({
        x: rect.width / 2,
        y: rect.height / 2,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8,
        size: 3 + Math.random() * 5,
        alpha: 1.0,
        color: ['#00d2ff', '#ffe600', '#00e676', '#c084fc'][Math.floor(Math.random() * 4)]
      });
    }
  }

  // --- 1단계: 외이(Outer Ear) 실감나는 사실적 렌더링 ---
  function drawOuterEar(rect) {
    const cx = rect.width / 2;
    const cy = rect.height / 2;

    // 고급스러운 클리닉 앰비언트 배경
    const bgGrad = ctx.createRadialGradient(cx, cy, 50, cx, cy, Math.max(cx, cy) * 1.1);
    bgGrad.addColorStop(0, '#1c151a');
    bgGrad.addColorStop(0.5, '#120d13');
    bgGrad.addColorStop(1, '#070508');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, rect.width, rect.height);

    ctx.save();
    
    const earScale = Math.min(rect.width, rect.height) / 460;
    const usePhoto = !!IMG.ear;
    if (usePhoto) {
      // 사진 에셋: 귓구멍(사진 좌표 665,385)을 게임의 가이드링 중심(8,10)에 정렬
      const kpx = Math.max(0.66 * earScale, rect.width / 1408, rect.height / 768);
      let ox = cx + 8 * earScale - 665 * kpx;
      let oy = cy + 10 * earScale - 385 * kpx;
      ox = Math.min(0, Math.max(rect.width - 1408 * kpx, ox));
      oy = Math.min(0, Math.max(rect.height - 768 * kpx, oy));
      ctx.drawImage(IMG.ear, ox, oy, 1408 * kpx, 768 * kpx);
      ctx.translate(cx, cy);
      ctx.scale(earScale, earScale);
      // 귓구멍 안쪽의 깊이감
      const hole = ctx.createRadialGradient(8, 10, 2, 8, 10, 34);
      hole.addColorStop(0, 'rgba(12, 3, 5, 0.85)');
      hole.addColorStop(0.55, 'rgba(40, 12, 14, 0.45)');
      hole.addColorStop(1, 'rgba(40, 12, 14, 0)');
      ctx.fillStyle = hole;
      ctx.beginPath();
      ctx.arc(8, 10, 34, 0, Math.PI * 2);
      ctx.fill();
    } else {
    // 얼굴 측면 두개골/뺨 피부 베이스
    const headGrad = ctx.createLinearGradient(cx - 300, cy, cx + 50, cy);
    headGrad.addColorStop(0, '#e8bca6');
    headGrad.addColorStop(0.5, '#dfad95');
    headGrad.addColorStop(0.9, '#c78d73');
    headGrad.addColorStop(1.0, '#784734');
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.ellipse(cx - 160, cy, 210, 310, 0.05, 0, Math.PI * 2);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
    ctx.shadowBlur = 35;
    ctx.fill();

    ctx.translate(cx, cy);
    ctx.scale(earScale, earScale);

    // 1. 귓바퀴(Helix) 외곽 전체 윤곽선 그림자
    ctx.shadowColor = 'rgba(20, 10, 15, 0.7)';
    ctx.shadowBlur = 25;
    ctx.shadowOffsetX = -10;
    ctx.shadowOffsetY = 12;

    ctx.beginPath();
    ctx.moveTo(-55, -180);
    ctx.bezierCurveTo(45, -210, 125, -155, 135, -55);
    ctx.bezierCurveTo(145, 45, 125, 135, 70, 190);
    ctx.bezierCurveTo(25, 225, -25, 215, -45, 170);
    ctx.bezierCurveTo(-58, 145, -58, 100, -45, 70);
    ctx.bezierCurveTo(-72, 45, -72, -45, -45, -95);
    ctx.closePath();

    // 부드러운 피부 톤 & 입체 음영 그라데이션
    const skinGrad = ctx.createRadialGradient(-20, -30, 20, 30, 20, 190);
    skinGrad.addColorStop(0.0, '#ffe0d2');
    skinGrad.addColorStop(0.3, '#f5c6b0');
    skinGrad.addColorStop(0.7, '#e4aa92');
    skinGrad.addColorStop(0.95, '#c9856c');
    skinGrad.addColorStop(1.0, '#a5624b');
    ctx.fillStyle = skinGrad;
    ctx.fill();

    // 피부 결(모공/잔주름) + 얇은 가장자리로 비치는 붉은 속살(역광 표현)
    ctx.save();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.clip();
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = getSkinPattern();
    ctx.fillRect(-200, -260, 400, 520);
    ctx.globalAlpha = 1;
    ctx.lineJoin = 'round';
    ctx.lineWidth = 34;
    ctx.strokeStyle = 'rgba(205, 70, 55, 0.2)';
    ctx.stroke();
    ctx.lineWidth = 12;
    ctx.strokeStyle = 'rgba(235, 95, 70, 0.18)';
    ctx.stroke();
    ctx.restore();

    // 그림자 리셋
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;

    // 2. 이륜 림(Helix Rim) 접힘 입체감
    ctx.beginPath();
    ctx.moveTo(-45, -170);
    ctx.bezierCurveTo(40, -195, 110, -145, 118, -50);
    ctx.bezierCurveTo(126, 40, 108, 120, 58, 168);
    ctx.bezierCurveTo(20, 200, -10, 190, -30, 155);
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#e6af97';
    ctx.stroke();

    // 이륜 안쪽 깊은 그림자 홈 (Scapha groove)
    ctx.beginPath();
    ctx.moveTo(-35, -155);
    ctx.bezierCurveTo(35, -175, 95, -130, 102, -45);
    ctx.bezierCurveTo(108, 35, 92, 105, 48, 148);
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(138, 70, 55, 0.45)';
    ctx.stroke();

    // 3. 대이륜(Antihelix) Y자 융기
    ctx.beginPath();
    ctx.moveTo(-15, -120);
    ctx.bezierCurveTo(45, -130, 75, -85, 78, -20);
    ctx.bezierCurveTo(80, 45, 65, 95, 30, 125);
    ctx.lineWidth = 20;
    ctx.strokeStyle = '#f8cfbd';
    ctx.lineCap = 'round';
    ctx.stroke();

    // 대이륜 상박/하박 분기 그림자
    ctx.beginPath();
    ctx.moveTo(10, -115);
    ctx.bezierCurveTo(55, -85, 55, -20, 50, 40);
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(120, 55, 42, 0.35)';
    ctx.stroke();

    // 4. 이갑개(Concha) - 귓구멍으로 빨려 들어가는 깊은 암흑 와동
    ctx.beginPath();
    ctx.ellipse(8, 10, 38, 48, 0.15, 0, Math.PI * 2);
    const conchaGrad = ctx.createRadialGradient(10, 12, 4, 8, 10, 50);
    conchaGrad.addColorStop(0.0, '#090405'); // 귓속 심연
    conchaGrad.addColorStop(0.3, '#2a1114');
    conchaGrad.addColorStop(0.65, '#6b2d2a');
    conchaGrad.addColorStop(0.9, '#b86650');
    conchaGrad.addColorStop(1.0, '#d98b73');
    ctx.fillStyle = conchaGrad;
    ctx.fill();

    // 5. 이주(Tragus - 귓구멍 앞쪽 덮개 연골)
    ctx.beginPath();
    ctx.ellipse(-26, 12, 18, 26, -0.25, 0, Math.PI * 2);
    const tragusGrad = ctx.createRadialGradient(-30, 6, 2, -26, 12, 24);
    tragusGrad.addColorStop(0, '#ffe5d9');
    tragusGrad.addColorStop(0.6, '#ecb59d');
    tragusGrad.addColorStop(1, '#a85e48');
    ctx.fillStyle = tragusGrad;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetX = 3;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;

    // 6. 귓불(Lobule) - 도톰하고 말랑한 하단 살
    ctx.beginPath();
    ctx.ellipse(26, 172, 28, 34, 0.25, 0, Math.PI * 2);
    const lobuleGrad = ctx.createRadialGradient(22, 168, 5, 26, 172, 32);
    lobuleGrad.addColorStop(0, '#ffd9cb');
    lobuleGrad.addColorStop(0.6, '#f0b49c');
    lobuleGrad.addColorStop(1, '#c57760');
    ctx.fillStyle = lobuleGrad;
    ctx.fill();

    // 7. 실감나는 피부 질감 텍스처 (미세 모공 & 솜털 Vellus Hairs)
    ctx.fillStyle = 'rgba(140, 70, 50, 0.15)';
    for (let i = 0; i < 28; i++) {
      const px = -30 + ((i * 37) % 110);
      const py = -140 + ((i * 53) % 280);
      ctx.beginPath();
      ctx.arc(px, py, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    }

    ctx.save();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.lineCap = 'round';

    // 귓가 미세 솜털 (구름칼로 깎아낼 대상 - 깎이면 사라짐)
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(255, 240, 230, 0.4)';
    vellusHairs.forEach(h => {
      if (h.shaved) return;
      ctx.beginPath();
      ctx.moveTo(h.x, h.y);
      ctx.quadraticCurveTo(h.x + h.len * 0.5, h.y - 4, h.x + h.len, h.y - 2);
      ctx.stroke();
    });

    // 굵은 털 (예전 혈관 선 자리) — 🤏 핀셋으로 뽑기
    drawEarHairsOnEar(mouseToEar(rect));

    // 각질층 조각 (구름칼/괄사로 벗겨냄)
    keratinFlakes.forEach(f => {
      if (f.shed) return;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, f.r * 1.6, f.r, f.rot, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 245, 235, 0.55)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(200, 165, 145, 0.45)';
      ctx.lineWidth = 0.6;
      ctx.stroke();
    });

    // 피부 홍조 (도구로 문지른 곳이 붉어짐 = 혈액순환)
    skinFlush.forEach(f => {
      const g = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, f.r);
      g.addColorStop(0, `rgba(214, 62, 62, ${f.a})`);
      g.addColorStop(1, 'rgba(214, 62, 62, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // 마사지로 열리는 귓구멍 + 입구를 가린 털 (홍조 위에 그려 구멍이 붉게 덮이지 않게)
    drawCanalReveal();
    drawCanalHairs();

    // 압력 셰이딩: 도구가 누르는 곳이 푹 꺼지고 가장자리가 솟아오름
    if (skinPress.depth > 0.02) {
      const d = skinPress.depth;
      const px = skinPress.x;
      const py = skinPress.y;
      const pg = ctx.createRadialGradient(px, py, 2, px, py, 34);
      pg.addColorStop(0, `rgba(110, 45, 38, ${0.38 * d})`);
      pg.addColorStop(0.55, `rgba(140, 70, 55, ${0.18 * d})`);
      pg.addColorStop(0.85, `rgba(255, 235, 225, ${0.22 * d})`);
      pg.addColorStop(1, 'rgba(255, 235, 225, 0)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(px, py, 34, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 8. 몽글몽글 거품 자국 (버블 스파 도포 시)
    foamLather.forEach(f => {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
      const fGrad = ctx.createRadialGradient(f.x - f.size * 0.3, f.y - f.size * 0.3, 1, f.x, f.y, f.size);
      fGrad.addColorStop(0, `rgba(255, 255, 255, ${f.alpha})`);
      fGrad.addColorStop(0.7, `rgba(240, 248, 255, ${f.alpha * 0.85})`);
      fGrad.addColorStop(1, `rgba(200, 225, 255, ${f.alpha * 0.4})`);
      ctx.fillStyle = fGrad;
      ctx.fill();
      
      // 거품 하이라이트
      ctx.beginPath();
      ctx.arc(f.x - f.size * 0.35, f.y - f.size * 0.35, f.size * 0.25, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha * 0.9})`;
      ctx.fill();
    });

    ctx.restore();
  }

  // --- 2단계: 외이도(Ear Canal) 배경 렌더링 ---
  // ============================================================
  // 실사 렌더링 헬퍼 (시드 난수 / 색 보정 / 유기적 덩어리)
  // ============================================================
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function toRGB(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return [140, 100, 60];
    const n = parseInt(m[1], 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  }

  // amt: -1(검정) ~ 1(흰색)
  function shade(hex, amt) {
    const [r, g, b] = toRGB(hex);
    const t = amt < 0 ? 0 : 255;
    const p = Math.abs(amt);
    return `rgb(${Math.round(r + (t - r) * p)},${Math.round(g + (t - g) * p)},${Math.round(b + (t - b) * p)})`;
  }

  function rgbaOf(hex, a) {
    const [r, g, b] = toRGB(hex);
    return `rgba(${r},${g},${b},${a})`;
  }

  // ============================================================
  // 사진 에셋 (assets/processed). 로드 실패 시 기존 코드 그래픽으로 자동 대체
  // ============================================================
  const IMG = {};
  const IMG_SRC = {
    wax_wet: 'assets/processed/wax_wet.png',
    wax_dry: 'assets/processed/wax_dry.png',
    wax_sticky: 'assets/processed/wax_sticky.png',
    wax_big: 'assets/processed/wax_big.png',
    wax_scab: 'assets/processed/wax_scab.png',
    wax_scroll_a: 'assets/processed/wax_scroll_a.png',
    wax_scroll_b: 'assets/processed/wax_scroll_b.png',
    wax_cotton: 'assets/processed/wax_cotton.png',
    wax_hair: 'assets/processed/wax_hair.png',
    wax_heart: 'assets/processed/wax_heart.png',
    wax_roll: 'assets/processed/wax_roll.png',
    wax_crumbs: 'assets/processed/wax_crumbs.png',
    wax_chunk: 'assets/processed/wax_chunk.png',
    wax_jelly: 'assets/processed/wax_jelly.png',
    canal_a: 'assets/processed/canal_wall_a.jpg',
    canal_b: 'assets/processed/canal_wall_b.jpg',
    ear: 'assets/processed/ear_outer.jpg',
    guasha: 'assets/processed/guasha.jpg',
    handFront: 'assets/processed/hand_front.png',
    handThumb: 'assets/processed/hand_thumb.png',
    foamHand: 'assets/processed/foam_hand.png',
    closeup: 'assets/processed/ear_closeup.jpg',     // 귓구멍 클로즈업 사진 (jpg 또는 png 중 있는 것)
    closeupPng: 'assets/processed/ear_closeup.png'
  };

  function loadImages() {
    Object.keys(IMG_SRC).forEach(key => {
      const im = new Image();
      im.onload = () => {
        IMG[key] = im;
        if (key.startsWith('canal')) canalBg = null; // 벽 사진이 로드되면 배경 캐시 재생성
      };
      im.onerror = () => { /* 파일이 없으면 코드로 그린 기본 그래픽 사용 */ };
      im.src = IMG_SRC[key];
    });
  }

  // 사진 귀지 스프라이트 그리기 (접촉 그림자 + 좌우 반전 변주 + 제거 가능 표시 글로우)
  function drawWaxSprite(w, r, o) {
    const im = IMG[o.sprite];
    const width = r * 2 * (o.spriteScale || 1.2);
    const height = width * im.height / im.width;
    const flip = (hashStr(String(w.id || w.type)) & 1) ? -1 : 1;

    ctx.save();
    ctx.translate(r * 0.06, height * 0.4);
    ctx.scale(1, 0.3);
    const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, width * 0.55);
    sg.addColorStop(0, 'rgba(18, 3, 7, 0.7)');
    sg.addColorStop(1, 'rgba(18, 3, 7, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(0, 0, width * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    if (w.detached) {
      ctx.shadowColor = '#00e676';
      ctx.shadowBlur = 12;
    }
    ctx.scale(flip, 1);
    ctx.drawImage(im, -width / 2, -height / 2, width, height);
    ctx.restore();
  }

  // 귀지 한 덩어리의 고유 형태/질감 데이터 (한 번 생성 후 캐시)
  function ensureWaxShape(w) {
    if (w._shape) return w._shape;
    const rnd = mulberry32(hashStr(String(w.id || '') + String(w.type) + Math.round(w.size || 0)));
    const n = 16;
    const phase = rnd() * 6.28;
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const k = 1 + (rnd() - 0.5) * 0.3 + Math.sin(a * 3 + phase) * 0.08 + Math.sin(a * 5 + phase * 2) * 0.04;
      pts.push([Math.cos(a) * k, Math.sin(a) * k]);
    }
    const speck = [];
    for (let i = 0; i < 80; i++) {
      const a = rnd() * Math.PI * 2;
      const d = Math.sqrt(rnd()) * 0.95;
      speck.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, s: 0.015 + rnd() * 0.05, dark: rnd() < 0.55, a: 0.25 + rnd() * 0.6 });
    }
    const fibers = [];
    for (let i = 0; i < 9; i++) {
      const y0 = (rnd() - 0.5) * 1.6;
      fibers.push([-0.9 + rnd() * 0.3, y0, (rnd() - 0.5) * 0.6, y0 + (rnd() - 0.5) * 0.5, 0.6 + rnd() * 0.35, y0 + (rnd() - 0.5) * 0.7]);
    }
    const cracks = [];
    for (let c = 0; c < 4; c++) {
      let x = (rnd() - 0.5) * 1.2;
      let y = (rnd() - 0.5) * 1.2;
      let ang = rnd() * Math.PI * 2;
      const line = [[x, y]];
      for (let s = 0; s < 5; s++) {
        ang += (rnd() - 0.5) * 1.3;
        x += Math.cos(ang) * 0.22;
        y += Math.sin(ang) * 0.22;
        line.push([x, y]);
      }
      cracks.push(line);
    }
    const hairs = [];
    for (let i = 0; i < 16; i++) {
      hairs.push({ a: rnd() * Math.PI * 2, len: 1.05 + rnd() * 0.9, bend: (rnd() - 0.5) * 0.9, th: 0.8 + rnd() * 1.3 });
    }
    w._shape = { pts, speck, fibers, cracks, hairs };
    return w._shape;
  }

  // 점 배열을 부드러운 폐곡선으로 그리기
  function traceBlob(pts, sx, sy) {
    const n = pts.length;
    const mid = (a, b) => [((a[0] + b[0]) / 2) * sx, ((a[1] + b[1]) / 2) * sy];
    ctx.beginPath();
    const m0 = mid(pts[n - 1], pts[0]);
    ctx.moveTo(m0[0], m0[1]);
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const m = mid(p, pts[(i + 1) % n]);
      ctx.quadraticCurveTo(p[0] * sx, p[1] * sy, m[0], m[1]);
    }
    ctx.closePath();
  }

  // 실사 귀지 덩어리: 접촉 그림자 + 입체 음영 + 알갱이/섬유/균열 + 가장자리 빛 + 촉촉한 광택
  function paintWaxBody(w, r, o) {
    if (o.sprite && IMG[o.sprite]) {
      drawWaxSprite(w, r, o);
      return;
    }
    const sh = ensureWaxShape(w);
    const ang = w.angle || 0;
    const sx = r * (o.sx || 1);
    const sy = r * (o.sy || 0.82);
    const base = o.base;
    const ca = Math.cos(-ang);
    const sa = Math.sin(-ang);
    const toLocal = (x, y) => [x * ca - y * sa, x * sa + y * ca]; // 빛 방향 고정용 좌표 변환

    // 1) 외이도 벽에 드리우는 접촉 그림자
    ctx.save();
    const [shx, shy] = toLocal(r * 0.14, r * 0.22);
    ctx.translate(shx, shy);
    traceBlob(sh.pts, sx * 1.04, sy * 1.04);
    ctx.shadowColor = 'rgba(25, 4, 8, 0.65)';
    ctx.shadowBlur = r * 0.55;
    ctx.fillStyle = 'rgba(25, 4, 8, 0.5)';
    ctx.fill();
    ctx.restore();

    // 2) 본체
    ctx.save();
    traceBlob(sh.pts, sx, sy);
    ctx.clip();

    ctx.save();
    ctx.rotate(-ang);
    const g = ctx.createRadialGradient(-sx * 0.38, -sx * 0.42, sx * 0.04, 0, 0, sx * 1.15);
    g.addColorStop(0.0, shade(base, 0.42));
    g.addColorStop(0.35, shade(base, 0.08));
    g.addColorStop(0.75, shade(base, -0.38));
    g.addColorStop(1.0, shade(base, -0.65));
    ctx.fillStyle = g;
    ctx.fillRect(-sx * 2, -sx * 2, sx * 4, sx * 4);
    ctx.restore();

    // 알갱이(결정/먼지/각질 입자)
    const grain = o.grain || 1;
    sh.speck.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x * sx, p.y * sy, Math.max(0.5, p.s * sx * grain), 0, Math.PI * 2);
      ctx.fillStyle = p.dark ? `rgba(40, 18, 6, ${p.a * 0.5})` : `rgba(255, 238, 195, ${p.a * 0.42})`;
      ctx.fill();
    });

    // 결(섬유/주름)
    ctx.lineWidth = Math.max(0.6, r * 0.03);
    ctx.strokeStyle = 'rgba(55, 25, 8, 0.26)';
    sh.fibers.forEach(f => {
      ctx.beginPath();
      ctx.moveTo(f[0] * sx, f[1] * sy);
      ctx.quadraticCurveTo(f[2] * sx, f[3] * sy, f[4] * sx, f[5] * sy);
      ctx.stroke();
    });

    // 마른 귀지의 갈라진 균열 (어두운 선 + 밝은 모서리)
    if (o.dry > 0.2) {
      sh.cracks.forEach(line => {
        ctx.beginPath();
        line.forEach((p, i) => (i ? ctx.lineTo(p[0] * sx, p[1] * sy) : ctx.moveTo(p[0] * sx, p[1] * sy)));
        ctx.lineWidth = Math.max(0.8, r * 0.045);
        ctx.strokeStyle = `rgba(28, 11, 3, ${0.6 * o.dry})`;
        ctx.stroke();
        ctx.save();
        ctx.translate(r * 0.02, r * 0.025);
        ctx.lineWidth = Math.max(0.5, r * 0.02);
        ctx.strokeStyle = `rgba(255, 228, 175, ${0.3 * o.dry})`;
        ctx.stroke();
        ctx.restore();
      });
    }

    // 가장자리 어두워짐(주변광 차폐) + 속살 비침
    ctx.save();
    ctx.rotate(-ang);
    const ao = ctx.createRadialGradient(0, 0, sx * 0.5, 0, 0, sx * 1.08);
    ao.addColorStop(0, 'rgba(0, 0, 0, 0)');
    ao.addColorStop(1, 'rgba(30, 10, 4, 0.5)');
    ctx.fillStyle = ao;
    ctx.fillRect(-sx * 2, -sx * 2, sx * 4, sx * 4);
    ctx.restore();

    // 촉촉한 반사광 (젖은 귀지/피지일수록 강함)
    if (o.wet > 0) {
      ctx.save();
      ctx.rotate(-ang);
      const hx = -sx * 0.36;
      const hy = -sy * 0.42;
      const hl = ctx.createRadialGradient(hx, hy, 0, hx, hy, sx * 0.4);
      hl.addColorStop(0, `rgba(255, 255, 246, ${0.8 * o.wet})`);
      hl.addColorStop(1, 'rgba(255, 255, 246, 0)');
      ctx.fillStyle = hl;
      ctx.beginPath();
      ctx.ellipse(hx, hy, sx * 0.4, sy * 0.24, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(sx * 0.3, sy * 0.35, Math.max(1, sx * 0.07), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 246, ${0.45 * o.wet})`;
      ctx.fill();
      ctx.restore();
    }
    ctx.restore(); // clip 해제

    // 3) 가장자리 림 라이트 (좌상단 밝고 우하단 어두움)
    ctx.save();
    traceBlob(sh.pts, sx, sy);
    const [x1, y1] = toLocal(-sx, -sy);
    const [x2, y2] = toLocal(sx, sy);
    const rg = ctx.createLinearGradient(x1, y1, x2, y2);
    rg.addColorStop(0, 'rgba(255, 242, 214, 0.7)');
    rg.addColorStop(0.5, 'rgba(255, 242, 214, 0.02)');
    rg.addColorStop(1, 'rgba(20, 6, 2, 0.55)');
    ctx.lineWidth = Math.max(1, r * 0.07);
    ctx.strokeStyle = rg;
    ctx.stroke();
    ctx.restore();
  }

  function outlineWaxBlob(w, r, color, lw, sxk = 1, syk = 0.82) {
    const sh = ensureWaxShape(w);
    ctx.save();
    traceBlob(sh.pts, r * sxk, r * syk);
    ctx.lineWidth = lw;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.restore();
  }

  // ============================================================
  // 외이도 벽 (캐시된 실사 배경) + 고막
  // ============================================================
  let canalBg = null;

  function buildCanalBg(rect, wallKey, variant) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = rect.width;
    const H = rect.height;
    const oc = document.createElement('canvas');
    oc.width = Math.max(1, Math.round(W * dpr));
    oc.height = Math.max(1, Math.round(H * dpr));
    const c = oc.getContext('2d');
    c.scale(dpr, dpr);
    const rnd = mulberry32(20261123);
    const cx = W / 2;
    const cy = H / 2;
    const maxR = Math.max(W, H) * 0.72;

    // 사진 외이도 벽: 화면에 꽉 차게 깔고 → 안쪽으로 갈수록 어두운 터널 + 렌즈 비네팅
    if (wallKey && wallKey !== 'proc' && IMG[wallKey]) {
      const img = IMG[wallKey];
      const v = variant || { zoom: 1, rot: 0, shade: 0, fx: false, fy: false, sx: 0, sy: 0, tint: null };
      // 기울인 사진이 화면을 빈틈없이 덮도록 필요한 만큼 더 확대
      const ar = Math.abs(v.rot), cr = Math.cos(ar), sr = Math.sin(ar);
      const needW = W * cr + H * sr, needH = W * sr + H * cr;
      let k = Math.max(W / img.width, H / img.height) * 1.05 * v.zoom;
      k *= Math.max(1, needW / (img.width * k), needH / (img.height * k));
      const dw = img.width * k;
      const dh = img.height * k;
      // 덮고 남은 여유 안에서만 옮겨 빈 곳이 보이지 않게
      const mx = Math.max(0, (dw - needW) / 2), my = Math.max(0, (dh - needH) / 2);
      c.save();
      c.translate(W / 2 + v.sx * mx, H / 2 + v.sy * my);
      c.rotate(v.rot);
      c.scale(v.fx ? -1 : 1, v.fy ? -1 : 1);
      c.drawImage(img, -dw / 2, -dh / 2, dw, dh);
      c.restore();
      if (v.tint) { c.fillStyle = v.tint; c.fillRect(0, 0, W, H); }
      if (v.shade > 0.01) { c.fillStyle = 'rgba(0, 0, 0, ' + v.shade + ')'; c.fillRect(0, 0, W, H); }
      else if (v.shade < -0.01) { c.fillStyle = 'rgba(255, 238, 228, ' + (-v.shade * 0.7) + ')'; c.fillRect(0, 0, W, H); }

      const tg = c.createRadialGradient(cx, cy, 8, cx, cy, maxR * 0.8);
      tg.addColorStop(0.0, 'rgba(10, 2, 4, 0.97)');
      tg.addColorStop(0.16, 'rgba(26, 6, 10, 0.88)');
      tg.addColorStop(0.38, 'rgba(60, 16, 24, 0.5)');
      tg.addColorStop(0.75, 'rgba(60, 16, 24, 0)');
      c.fillStyle = tg;
      c.fillRect(0, 0, W, H);

      // 해상도 보강용 미세 입자
      for (let i = 0; i < 4000; i++) {
        const dark = rnd() < 0.5;
        c.fillStyle = dark ? `rgba(60, 12, 22, ${0.04 + rnd() * 0.06})` : `rgba(255, 220, 215, ${0.03 + rnd() * 0.05})`;
        c.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 1.4, 1 + rnd() * 1.4);
      }

      const pv = c.createRadialGradient(cx, cy, Math.min(W, H) * 0.35, cx, cy, maxR * 0.95);
      pv.addColorStop(0, 'rgba(0, 0, 0, 0)');
      pv.addColorStop(1, 'rgba(0, 0, 0, 0.7)');
      c.fillStyle = pv;
      c.fillRect(0, 0, W, H);

      return { w: W, h: H, canvas: oc, key: wallKey };
    }

    // 1) 깊이감 있는 점막 베이스
    const base = c.createRadialGradient(cx, cy, 10, cx, cy, maxR);
    base.addColorStop(0.0, '#14080a');
    base.addColorStop(0.1, '#3a1519');
    base.addColorStop(0.28, '#7d3238');
    base.addColorStop(0.5, '#b9585d');
    base.addColorStop(0.75, '#dc7f80');
    base.addColorStop(1.0, '#8f434a');
    c.fillStyle = base;
    c.fillRect(0, 0, W, H);

    // 2) 외이도 벽의 방사형 주름/융기
    for (let i = 0; i < 55; i++) {
      const a = rnd() * Math.PI * 2;
      const r0 = maxR * (0.1 + rnd() * 0.15);
      const r1 = maxR * (0.4 + rnd() * 0.45);
      const bend = (rnd() - 0.5) * 1.1;
      const x0 = cx + Math.cos(a) * r0;
      const y0 = cy + Math.sin(a) * r0;
      const x1 = cx + Math.cos(a + bend) * r1;
      const y1 = cy + Math.sin(a + bend) * r1;
      const mx = cx + Math.cos(a + bend * 0.4) * (r0 + r1) * 0.5;
      const my = cy + Math.sin(a + bend * 0.4) * (r0 + r1) * 0.5;
      const lw = 8 + rnd() * 26;
      c.lineCap = 'round';
      c.lineWidth = lw;
      c.strokeStyle = `rgba(70, 18, 28, ${0.03 + rnd() * 0.05})`;
      c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1); c.stroke();
      c.lineWidth = lw * 0.3;
      c.strokeStyle = `rgba(255, 190, 185, ${0.03 + rnd() * 0.05})`;
      c.beginPath(); c.moveTo(x0 - 2, y0 - 2); c.quadraticCurveTo(mx - 2, my - 2, x1 - 2, y1 - 2); c.stroke();
    }

    // 동심원 주름(연골부-뼈부 경계 느낌)
    for (let k = 0; k < 6; k++) {
      c.beginPath();
      c.ellipse(cx, cy, maxR * (0.22 + k * 0.1), maxR * (0.2 + k * 0.095), 0, 0, Math.PI * 2);
      c.lineWidth = 3 + rnd() * 6;
      c.strokeStyle = `rgba(60, 14, 24, ${0.05 + rnd() * 0.05})`;
      c.stroke();
    }

    // 3) 모세혈관 (가지치기하며 뻗는 붉은 실핏줄)
    c.lineCap = 'round';
    for (let v = 0; v < 26; v++) {
      let a = rnd() * Math.PI * 2;
      let d = maxR * (0.25 + rnd() * 0.2);
      let x = cx + Math.cos(a) * d;
      let y = cy + Math.sin(a) * d;
      const segs = 5 + Math.floor(rnd() * 5);
      for (let s = 0; s < segs; s++) {
        a += (rnd() - 0.5) * 0.9;
        const len = 14 + rnd() * 22;
        const nx = x + Math.cos(a) * len;
        const ny = y + Math.sin(a) * len;
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo((x + nx) / 2 + (rnd() - 0.5) * 8, (y + ny) / 2 + (rnd() - 0.5) * 8, nx, ny);
        c.lineWidth = Math.max(0.5, 1.8 - s * 0.2);
        c.strokeStyle = `rgba(150, 14, 38, ${0.4 - s * 0.03})`;
        c.stroke();
        c.lineWidth = Math.max(0.3, (1.8 - s * 0.2) * 0.4);
        c.strokeStyle = 'rgba(255, 120, 130, 0.18)';
        c.stroke();
        x = nx; y = ny;
      }
    }

    // 4) 피부 결(미세 입자)
    for (let i = 0; i < 5500; i++) {
      const x = rnd() * W;
      const y = rnd() * H;
      const dark = rnd() < 0.5;
      c.fillStyle = dark ? `rgba(70, 14, 24, ${0.05 + rnd() * 0.07})` : `rgba(255, 215, 210, ${0.04 + rnd() * 0.06})`;
      c.fillRect(x, y, 1 + rnd() * 1.6, 1 + rnd() * 1.6);
    }

    // 5) 외이도 입구 쪽 가는 솜털
    for (let i = 0; i < 60; i++) {
      const a = rnd() * Math.PI * 2;
      const d = maxR * (0.7 + rnd() * 0.3);
      const hx = cx + Math.cos(a) * d;
      const hy = cy + Math.sin(a) * d;
      const len = 8 + rnd() * 12;
      c.beginPath();
      c.moveTo(hx, hy);
      c.quadraticCurveTo(hx - Math.cos(a) * len * 0.5 + 3, hy - Math.sin(a) * len * 0.5, hx - Math.cos(a) * len, hy - Math.sin(a) * len);
      c.lineWidth = 0.9;
      c.strokeStyle = 'rgba(225, 195, 170, 0.4)';
      c.stroke();
    }

    // 6) 젖은 점막의 번들거림(하이라이트)
    for (let i = 0; i < 9; i++) {
      const a = -2.4 + rnd() * 1.6;
      const d = maxR * (0.3 + rnd() * 0.35);
      const hx = cx + Math.cos(a) * d;
      const hy = cy + Math.sin(a) * d;
      const hg = c.createRadialGradient(hx, hy, 0, hx, hy, 30 + rnd() * 30);
      hg.addColorStop(0, 'rgba(255, 238, 232, 0.2)');
      hg.addColorStop(1, 'rgba(255, 238, 232, 0)');
      c.fillStyle = hg;
      c.beginPath();
      c.ellipse(hx, hy, 46 + rnd() * 30, 20 + rnd() * 14, a, 0, Math.PI * 2);
      c.fill();
    }

    // 7) 내시경 렌즈 비네팅
    const vg = c.createRadialGradient(cx, cy, Math.min(W, H) * 0.35, cx, cy, maxR * 0.95);
    vg.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vg.addColorStop(1, 'rgba(0, 0, 0, 0.7)');
    c.fillStyle = vg;
    c.fillRect(0, 0, W, H);

    return { w: W, h: H, canvas: oc };
  }

  function drawEarCanal(rect) {
    const cx = rect.width / 2;
    const cy = rect.height / 2;

    if (!wallVariant) wallVariant = makeWallVariant();
    const wallKey = IMG[wallVariant.key] ? wallVariant.key : 'proc';
    const wallSig = wallKey + '#' + wallVariant.sig;
    if (!canalBg || canalBg.w !== rect.width || canalBg.h !== rect.height || canalBg.sig !== wallSig) {
      canalBg = buildCanalBg(rect, wallKey, wallVariant);
      canalBg.sig = wallSig;
    }
    ctx.drawImage(canalBg.canvas, 0, 0, rect.width, rect.height);

    // 고막: 진주빛 반투명 + 추골 + 광추
    const eardrumR = Math.min(cx, cy) * 0.22;
    const pulse = Math.sin(Date.now() * 0.002) * 2;
    const rx = eardrumR + pulse;
    const ry = eardrumR * 0.85 + pulse;

    // 고막 테두리(고리)
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 1.12, ry * 1.12, 0.2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(70, 25, 32, 0.55)';
    ctx.fill();

    const drumGrad = ctx.createRadialGradient(cx - rx * 0.25, cy - ry * 0.3, 3, cx, cy, rx);
    drumGrad.addColorStop(0, '#d9c3bb');
    drumGrad.addColorStop(0.45, '#b99590');
    drumGrad.addColorStop(0.85, '#85585f');
    drumGrad.addColorStop(1, '#4e2830');
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0.2, 0, Math.PI * 2);
    ctx.fillStyle = drumGrad;
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0.2, 0, Math.PI * 2);
    ctx.clip();

    // 방사형 섬유
    ctx.strokeStyle = 'rgba(255, 245, 238, 0.12)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry);
      ctx.stroke();
    }

    // 추골 병부(망치뼈 손잡이): 중심에서 위쪽으로 비치는 하얀 줄기
    const mx = cx - rx * 0.12;
    const my = cy - ry * 0.85;
    const mg = ctx.createLinearGradient(cx, cy, mx, my);
    mg.addColorStop(0, 'rgba(255, 250, 244, 0.95)');
    mg.addColorStop(1, 'rgba(240, 225, 215, 0.55)');
    ctx.beginPath();
    ctx.moveTo(cx + 3, cy + 2);
    ctx.lineTo(mx + 4, my);
    ctx.lineTo(mx - 3, my + 2);
    ctx.lineTo(cx - 3, cy + 2);
    ctx.closePath();
    ctx.fillStyle = mg;
    ctx.fill();

    // 추골 위의 실핏줄
    ctx.strokeStyle = 'rgba(190, 40, 55, 0.4)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(cx + 5, cy - ry * 0.1);
    ctx.quadraticCurveTo(cx + 10, cy - ry * 0.5, mx + 7, my + 4);
    ctx.stroke();
    ctx.restore();

    // 배꼽(umbo)
    ctx.beginPath();
    ctx.arc(cx, cy + 1, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 252, 248, 0.9)';
    ctx.fill();

    // 광추 (Cone of light)
    const cg = ctx.createLinearGradient(cx, cy, cx + rx * 0.6, cy + ry * 0.7);
    cg.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
    cg.addColorStop(1, 'rgba(255, 255, 255, 0.05)');
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + rx * 0.62, cy + ry * 0.5);
    ctx.lineTo(cx + rx * 0.22, cy + ry * 0.78);
    ctx.closePath();
    ctx.fillStyle = cg;
    ctx.fill();

    // 내시경 라이트 (마우스를 따라다니는 광원 + 젖은 점막 반사)
    const lightX = mouse.isInside ? mouse.x : cx;
    const lightY = mouse.isInside ? mouse.y : cy;
    const lightGrad = ctx.createRadialGradient(lightX, lightY, 10, lightX, lightY, 300);
    lightGrad.addColorStop(0, 'rgba(255, 252, 240, 0.16)');
    lightGrad.addColorStop(0.35, 'rgba(255, 238, 215, 0.06)');
    lightGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = lightGrad;
    ctx.fillRect(0, 0, rect.width, rect.height);

    const glint = ctx.createRadialGradient(lightX - 14, lightY - 16, 0, lightX - 14, lightY - 16, 24);
    glint.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
    glint.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = glint;
    ctx.fillRect(lightX - 40, lightY - 40, 80, 80);
  }

  // --- 블랙헤드 렌더링 (융기된 모공 + 산화된 피지 마개) ---
  function drawBlackheads() {
    currentBlackheads.forEach(b => {
      if (b.isRemoved) return;

      ctx.save();
      ctx.translate(b.x, b.y);
      const R = b.size * 0.6;

      // 모공 주변 붓기(융기) + 그림자
      const bump = ctx.createRadialGradient(-R * 0.3, -R * 0.35, R * 0.1, 0, 0, R * 1.5);
      bump.addColorStop(0, 'rgba(255, 190, 180, 0.5)');
      bump.addColorStop(0.6, 'rgba(200, 90, 90, 0.35)');
      bump.addColorStop(1, 'rgba(120, 30, 40, 0)');
      ctx.beginPath();
      ctx.arc(0, 0, R * 1.5, 0, Math.PI * 2);
      ctx.fillStyle = bump;
      ctx.fill();

      if (!b.popped) {
        // 산화돼 검게 변한 마개
        const plug = ctx.createRadialGradient(-R * 0.25, -R * 0.3, 1, 0, 0, R);
        plug.addColorStop(0, '#5a3a24');
        plug.addColorStop(0.45, '#241008');
        plug.addColorStop(1, '#0b0503');
        ctx.beginPath();
        ctx.arc(0, 0, R * 0.78, 0, Math.PI * 2);
        ctx.fillStyle = plug;
        ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
        ctx.shadowBlur = 5;
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.beginPath();
        ctx.arc(0, 0, R * 0.78, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(110, 45, 30, 0.8)';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // 반짝이는 기름기
        ctx.beginPath();
        ctx.ellipse(-R * 0.28, -R * 0.32, R * 0.22, R * 0.12, -0.6, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 245, 225, 0.65)';
        ctx.fill();
      } else {
        const sLen = b.sebumLength;
        // 열린 모공
        ctx.beginPath();
        ctx.arc(0, 0, R * 0.62, 0, Math.PI * 2);
        ctx.fillStyle = '#2a0e0c';
        ctx.fill();

        // 압출된 피지 기둥 (반투명 유지 + 광택)
        const col = ctx.createLinearGradient(-b.size * 0.35, 0, b.size * 0.35, 0);
        col.addColorStop(0, '#d9b95a');
        col.addColorStop(0.35, '#fff4b3');
        col.addColorStop(0.7, '#f1d36e');
        col.addColorStop(1, '#b8943a');
        ctx.beginPath();
        ctx.ellipse(0, -sLen * 0.5, b.size * 0.33, Math.max(1, sLen * 0.6), 0.08, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        ctx.shadowBlur = 5;
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.beginPath();
        ctx.ellipse(-b.size * 0.12, -sLen * 0.55, b.size * 0.05, Math.max(1, sLen * 0.3), 0.08, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.fill();

        // 산화된 검은 머리
        const head = ctx.createRadialGradient(-b.size * 0.08, -sLen - b.size * 0.08, 1, 0, -sLen, b.size * 0.3);
        head.addColorStop(0, '#6b4a2a');
        head.addColorStop(1, '#1d0d05');
        ctx.beginPath();
        ctx.arc(0, -sLen, b.size * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = head;
        ctx.fill();
      }

      ctx.restore();
    });
  }

  // --- 7대 다채로운 귀지 렌더링 (실사 질감) ---
  // ============================================================
  // 양파껍질 박리 모델 (들어올리기 → 집기 → 장력 유지하며 당기기 → 쑥 / 찢어짐)
  // 수치는 위쪽 PEEL_TUNING.onion_peel 에서 조정
  // ============================================================
  const ONION_RY = 0.62; // 양파껍질 시트의 세로/가로 비율 (그리기 모양과 맞춤)

  // 들어올린 모서리의 화면 좌표(L), 바깥 방향(dir), 크기 정보
  function onionLiftFrame(w) {
    const t = w.liftTheta || 0;
    const r = w.size / 2;
    const k = w.scale || 1;
    const lx = r * Math.cos(t);
    const ly = ONION_RY * r * Math.sin(t);
    let nx = Math.cos(t);
    let ny = Math.sin(t) / ONION_RY;
    const nl = Math.hypot(nx, ny) || 1;
    nx /= nl; ny /= nl;
    const ca = Math.cos(w.angle), sa = Math.sin(w.angle);
    return {
      L: { x: w.x + (lx * ca - ly * sa) * k, y: w.y + (lx * sa + ly * ca) * k },
      dir: { x: nx * ca - ny * sa, y: nx * sa + ny * ca },
      local: { lx, ly, nx, ny },
      r: r * k,
      span: 2 * Math.hypot(lx, ly) * k
    };
  }

  // 들린 모서리가 접혀 올라간 깊이 (시트 좌표, 들림 진행도에 비례)
  function onionFoldDepth(w) {
    const lp = w.lifted ? 1 : Math.max(0, Math.min(1, w.liftProgress));
    const t = w.liftTheta || 0;
    const r = w.size / 2;
    const span = 2 * Math.hypot(r * Math.cos(t), ONION_RY * r * Math.sin(t));
    return span * (0.05 + 0.15 * lp);
  }

  // 화면 좌표 → 시트 기준 (타원 정규화 거리 de, 타원 각도 theta)
  function onionLocal(w, x, y) {
    const ca = Math.cos(w.angle), sa = Math.sin(w.angle), k = w.scale || 1;
    const dx = x - w.x, dy = y - w.y;
    const lx = (dx * ca + dy * sa) / k;
    const ly = (-dx * sa + dy * ca) / k;
    const r = w.size / 2;
    const ex = lx / r, ey = ly / (ONION_RY * r);
    return { de: Math.hypot(ex, ey), theta: Math.atan2(ey, ex) };
  }

  function peelBurst(x, y, color, n, spread) {
    for (let i = 0; i < n; i++) {
      particles.push({
        x, y,
        vx: (Math.random() - 0.5) * spread,
        vy: (Math.random() - 0.5) * spread - 0.5,
        size: 1 + Math.random() * 2.2,
        color,
        alpha: 0.95
      });
    }
  }

  function buzz(pattern) {
    try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) { /* 진동 미지원 기기 */ }
  }

  // 귀이개로 긁기: 가장자리만 모서리를 들어올리고, 가운데는 통증
  function scrapeOnionEdge(w, moveDist, now) {
    const T = PEEL_TUNING.onion_peel;
    if (w.lifted) {
      if (Math.random() < 0.02) showDialog('모서리가 들렸어요! 🤏 핀셋으로 반짝이는 모서리를 집고 천천히 당기세요.');
      return;
    }
    const p = onionLocal(w, mouse.x, mouse.y);
    if (p.de < T.centerZone) {
      pain = Math.min(100, pain + T.centerPain);
      updatePainUI();
      if (now - lastScrapeSoundTime > 260) {
        window.asmrAudio.playOuch();
        lastScrapeSoundTime = now;
      }
      if (Math.random() < 0.04) showDialog('가운데를 긁으면 아파요! 껍질 가장자리를 따라 살살 긁어 모서리를 들어올리세요.');
      return;
    }
    if (p.de < T.edgeInner || p.de > T.edgeOuter) return;

    // 처음 긁은 곳이 들리는 모서리가 됨. 가장자리 어디를 긁어도 들림은 계속 쌓이고 줄어들지 않음
    if (w.liftTheta === null) {
      w.liftTheta = p.theta;
    } else if (w.liftProgress < 0.25) {
      // 아주 조금 들렸을 때만, 가까운 곳을 긁으면 모서리 위치가 살짝 따라옴
      let d = p.theta - w.liftTheta;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      if (Math.abs(d) < T.liftArc) w.liftTheta += d * 0.1;
    }
    // 실제로 커서가 움직인 거리만 셈 (멈춰 있는 프레임은 들림이 쌓이지 않게)
    const fresh = w.scrapeAt && now - w.scrapeAt < 120;
    const realMove = fresh ? Math.min(30, Math.hypot(mouse.x - w.scrapeX, mouse.y - w.scrapeY)) : 0;
    w.scrapeX = mouse.x;
    w.scrapeY = mouse.y;
    w.scrapeAt = now;
    w.liftProgress = Math.min(1, w.liftProgress + realMove * T.liftPerPx);
    if (now - lastScrapeSoundTime > 70) {
      window.asmrAudio.playScrape(0.7, false);
      lastScrapeSoundTime = now;
    }
    if (Math.random() < 0.3) peelBurst(mouse.x, mouse.y, 'rgba(255, 245, 225, 0.85)', 1, 1.5);

    if (w.liftProgress >= 1) {
      w.lifted = true;
      window.asmrAudio.playPeeling();
      const f = onionLiftFrame(w);
      showFloatingFeedback('모서리가 들렸다! 🧅', f.L.x, f.L.y - 22, '#ffe600');
      showDialog('껍질 모서리가 들렸습니다! 🤏 핀셋으로 들린 모서리를 집고, 바깥쪽으로 천천히 당기세요.');
    }
  }

  // 핀셋 누르는 순간: 양파껍질과 관련된 입력이면 true (일반 집기 판정 건너뜀)
  function tryGripOnion() {
    const T = PEEL_TUNING.onion_peel;
    // 이미 떨어진 조각(벗겨낸 껍질·찢어진 조각 등)이 핀셋 아래에 있으면 그걸 먼저 집게 양보
    const looseUnder = currentWaxes.some(w => !w.isRemoved && w.detached && Math.hypot(mouse.x - w.x, mouse.y - w.y) < w.size * 0.9);
    if (looseUnder) return false;
    for (let i = currentWaxes.length - 1; i >= 0; i--) {
      const w = currentWaxes[i];
      if (w.isRemoved || w.type !== 'onion_peel' || w.detached) continue;
      const dist = Math.hypot(mouse.x - w.x, mouse.y - w.y);
      // 어느 정도(gripMinLift) 들렸으면 다 들리지 않았어도 집을 수 있음
      const grabbable = w.lifted || (w.liftTheta !== null && w.liftProgress >= T.gripMinLift);
      if (!grabbable) {
        if (dist < w.size * 0.9) {
          showDialog('아직 벽에 붙어 있어요! 🥄 귀이개로 가장자리를 긁어 모서리부터 들어올리세요.');
          return true;
        }
        continue;
      }
      const f = onionLiftFrame(w);
      // 들린(접혀 올라간) 부분 어디든, 이미 벗겨져 늘어진 날개 끝도 집을 수 있게
      const tipD = w.peelProgress * f.span * 0.55 + 6;
      const tip = { x: f.L.x - f.dir.x * w.peelProgress * f.span + f.dir.x * tipD, y: f.L.y - f.dir.y * w.peelProgress * f.span + f.dir.y * tipD };
      const fd = onionFoldDepth(w) * 2 * (w.scale || 1);
      let dGrip = Math.hypot(mouse.x - tip.x, mouse.y - tip.y);
      for (let k = 0; k <= 4; k++) {
        const q = { x: f.L.x - f.dir.x * fd * k / 4, y: f.L.y - f.dir.y * fd * k / 4 };
        dGrip = Math.min(dGrip, Math.hypot(mouse.x - q.x, mouse.y - q.y));
      }
      if (dGrip < T.gripRadius * f.r + 14) {
        if (!w.lifted) { w.lifted = true; w.liftProgress = 1; }
        w.pullStartX = mouse.x;
        w.pullStartY = mouse.y;
        w.pullBase = w.peelProgress;
        grippedPeel = w;
        w.gripX = mouse.x;
        w.gripY = mouse.y;
        peelSpeed = 0;
        window.asmrAudio.playPop(0.9);
        window.asmrAudio.startPeelPull();
        showFloatingFeedback('집었다! 바깥쪽으로 천천히 🤏', mouse.x, mouse.y - 25, '#00e676');
        return true;
      }
      if (dist < w.size * 0.9) {
        showDialog('반짝이는 들린 모서리를 정확히 집어야 해요!');
        return true;
      }
    }
    return false;
  }

  function endPeelGrip(quiet) {
    const w = grippedPeel;
    grippedPeel = null;
    window.asmrAudio.stopPeelPull();
    if (!w) return;
    w.peelTension = 0;
    if (!quiet && w.peelProgress > 0 && w.peelProgress < 1) {
      showDialog('손을 떼서 멈췄어요. 들린 모서리를 다시 집고 이어서 천천히 당기세요.');
    }
  }

  // 매 프레임: 장력 = (모서리에서 당긴 거리 - 이미 벗겨진 길이) / 허용 늘어남
  function updatePeelPull() {
    const T = PEEL_TUNING.onion_peel;
    const w = grippedPeel;
    if (!w || w.isRemoved || activeTool !== 'tweezers' || !mouse.isDown) {
      endPeelGrip(false);
      return;
    }
    const f = onionLiftFrame(w);
    const frameMove = Math.hypot(mouse.x - w.gripX, mouse.y - w.gripY);
    w.gripX = mouse.x;
    w.gripY = mouse.y;
    peelSpeed = peelSpeed * 0.5 + frameMove * 0.5;

    // 털 뽑기처럼: 집은 곳에서 당긴 거리만큼 껍질이 쭈욱 딸려 올라옴 (방향은 자유)
    const pulled = Math.hypot(mouse.x - w.pullStartX, mouse.y - w.pullStartY);
    const reach = w.pullBase + pulled / (T.peelLen * f.r);
    // 장력 = 당기는 속도가 찢어지는 기준에 얼마나 가까운지 (게이지·소리·붉은 경고)
    const tension = peelSpeed / (T.tearSpeed * (w.layerTear || 1) * f.r); // 깊은 겹일수록 더 쉽게 찢어짐
    w.peelTension = tension;
    window.asmrAudio.setPeelTension(Math.min(1.3, 0.3 + tension), peelSpeed);

    if (tension > 1 && reach > T.tearAfter) {
      tearOnion(w, 'speed');
      return;
    }
    if (reach > w.peelProgress) {
      w.peelProgress = Math.min(1, reach);
      if (Math.random() < 0.3) {
        const d = w.peelProgress * f.span;
        peelBurst(f.L.x - f.dir.x * d, f.L.y - f.dir.y * d, 'rgba(255, 238, 215, 0.9)', 1, 1.2);
      }
    }
    if (w.peelProgress >= 1) releaseOnion(w, f);
  }

  // 찢어짐: 벗겨진 부분이 조각으로 떨어지고, 남은 껍질은 다시 들어올려야 함
  function tearOnion(w, why) {
    const T = PEEL_TUNING.onion_peel;
    endPeelGrip(true);
    window.asmrAudio.playPeelTear();
    buzz([25, 40, 25]);
    pain = Math.min(100, pain + T.tearPain);
    updatePainUI();
    for (let i = 0; i < T.tearExtraMove; i++) {
      if (!consumeMove()) break;
    }

    const frac = Math.max(0.25, w.peelProgress);
    const fragWeight = (w.weight || 1) * 0.35 * frac;
    w.weight = Math.max(0.05, (w.weight || 1) - fragWeight);
    currentWaxes.push({
      id: `frag-${Date.now()}`,
      type: 'flake',
      x: mouse.x,
      y: mouse.y,
      initialX: mouse.x,
      initialY: mouse.y,
      size: Math.max(16, w.size * 0.26 * (0.6 + frac)),
      color: '#e9dcc4',
      hp: 6,
      maxHp: 6,
      softness: 100,
      crackHp: 0,
      isCracked: false,
      hairCut: true,
      peeled: true,
      liftProgress: 0,
      liftTheta: null,
      lifted: false,
      peelProgress: 0,
      peelTension: 0,
      weight: fragWeight,
      detached: true,
      angle: Math.random() * Math.PI * 2,
      scale: 1,
      isRemoved: false
    });
    totalItemsCount++;
    updateCleanProgress();

    w.peelProgress = 0;
    w.lifted = false;
    w.liftProgress = T.tearKeepLift;
    w.size *= 0.92;
    peelBurst(mouse.x, mouse.y, 'rgba(255, 120, 120, 0.85)', 8, 4);
    peelBurst(mouse.x, mouse.y, 'rgba(255, 240, 220, 0.9)', 8, 3);
    showFloatingFeedback(why === 'speed' ? '찌익! 너무 휙 당겼어요 💢' : '찌익! 너무 세게 당겼어요 💢', mouse.x, mouse.y - 28, '#ff3d71');
    showDialog('껍질이 찢어졌어요 😣 찢어진 조각은 핀셋으로 치우고, 남은 껍질은 귀이개로 다시 가장자리부터 들어올리세요.', 3500);
  }

  // 해방: 쑥 빠지는 순간 (스냅 소리, 잠깐 멈춤, 화면 흔들림, 벽 자국)
  function releaseOnion(w, f) {
    const T = PEEL_TUNING.onion_peel;
    endPeelGrip(true);
    window.asmrAudio.playPeelSnap();
    buzz(35);
    const t = performance.now();
    hitStopUntil = t + T.releaseFreezeMs;
    shakeUntil = t + T.releaseShakeMs;
    shakeAmp = T.releaseShakePx;

    // 겹겹 시트: 벗겨낸 한 겹은 새 조각이 되어 손에 들리고, 원래 귀지는 한 겹 줄어 다시 붙어 있음
    if ((w.layers || 1) > 1) {
      const per = (w.weight || 1) / w.layers;
      const piece = Object.assign({}, w, {
        id: 'layer-' + Date.now() + '-' + w.layers, layers: 1, weight: Math.round(per * 100) / 100,
        peeled: true, detached: true, extracted: true, peelProgress: 1, peelTension: 0,
        liftProgress: 0, liftTheta: null, lifted: false, layerTear: 1, scale: 1.3, x: mouse.x, y: mouse.y, isRemoved: false
      });
      delete piece._onionOutline; delete piece._onionTex;
      currentWaxes.push(piece);
      totalItemsCount++;
      w.layers--;
      w.weight = Math.round((w.weight - per) * 100) / 100;
      w.layerTear = (w.layerTear || 1) * 0.88;
      w.lifted = false; w.liftProgress = 0; w.liftTheta = null; w.peelProgress = 0; w.peelTension = 0;
      w.size *= 0.95;
      w.angle += (Math.random() - 0.5) * 0.25;
      grippedWax = piece;
      updateCleanProgress();
      peelBurst(f.L.x, f.L.y, 'rgba(255, 250, 235, 0.95)', 10, 4);
      showFloatingFeedback('쏙! 한 겹 벗겼다 🧅 (아래에 ' + w.layers + '겹 더)', mouse.x, mouse.y - 30, '#00e676');
      showDialog('한 겹 벗겨졌어요! 몬스터 입에 넣고, 아래 겹도 같은 방법으로 벗기세요 (깊은 겹일수록 더 잘 찢어져요)');
      return;
    }

    peelScars.push({ x: w.x, y: w.y, size: w.size, angle: w.angle, born: t });

    w.peeled = true;
    w.detached = true;
    w.peelProgress = 1;
    w.peelTension = 0;
    w.scale = 1.3;
    w.x = mouse.x;
    w.y = mouse.y;
    grippedWax = w;

    peelBurst(f.L.x, f.L.y, 'rgba(255, 250, 235, 0.95)', 14, 5);
    showFloatingFeedback('쑥! 통째로 벗겨냄 🧅✨', mouse.x, mouse.y - 30, '#00e676');
    showDialog('시원하게 통째로 벗겨졌어요! 그대로 몬스터 입이나 화면 밖으로 옮기세요.');
  }

  // 벗겨지는 날개(늘어난 껍질)를 화면 좌표로 그림
  function drawOnionFlaps() {
    // 들린 귀퉁이 자체는 drawWaxes 에서 그림. 여기서는 잡고 당기는 동안의 속도 게이지와 떨어지는 섬유만
    const T = PEEL_TUNING.onion_peel;
    const w = grippedPeel;
    if (!w || w.isRemoved || w.detached) return;
    const tension = w.peelTension || 0;
    ctx.save();
    // 아직 붙어 있는 경계에서 실처럼 늘어나는 섬유 (빠르게 당길수록 많이)
    if (tension > 0.35) {
      const f = onionLiftFrame(w);
      const d = Math.max(onionFoldDepth(w) * (w.scale || 1), w.peelProgress * f.span);
      const F = { x: f.L.x - f.dir.x * d, y: f.L.y - f.dir.y * d };
      const u = { x: -f.dir.y, y: f.dir.x };
      ctx.strokeStyle = 'rgba(255, 235, 215, ' + (0.2 + 0.4 * Math.min(1, tension)) + ')';
      ctx.lineWidth = 0.8;
      for (let i = -3; i <= 3; i++) {
        const bx = F.x + u.x * f.r * 0.45 * (i / 3.4);
        const by = F.y + u.y * f.r * 0.45 * (i / 3.4);
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + f.dir.x * (3 + tension * 6), by + f.dir.y * (3 + tension * 6));
        ctx.stroke();
      }
    }
    // 속도 게이지 (핀셋 끝 둘레): 초록 = 괜찮음, 빨강 = 너무 빨라서 찢어지기 직전
    const R = 17;
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, R, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = tension > T.warnTension ? '#ff3d71' : '#00e676';
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, R, -Math.PI / 2, -Math.PI / 2 + Math.min(1, tension) * Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

// 껍질이 떨어진 자리: 밝게 드러난 벽 + 금방 가라앉는 붉은기
  function drawPeelScars() {
    const now = performance.now();
    for (let i = peelScars.length - 1; i >= 0; i--) {
      const sc = peelScars[i];
      const a = (now - sc.born) / 3200;
      if (a >= 1) { peelScars.splice(i, 1); continue; }
      const rx = sc.size / 2;
      ctx.save();
      ctx.translate(sc.x, sc.y);
      ctx.rotate(sc.angle);
      ctx.scale(1, sc.ry || ONION_RY);
      const g = ctx.createRadialGradient(0, 0, 1, 0, 0, rx);
      g.addColorStop(0, `rgba(255, 238, 228, ${0.5 * (1 - a)})`);
      g.addColorStop(0.6, `rgba(255, 150, 150, ${0.42 * Math.max(0, 1 - a * 1.7)})`);
      g.addColorStop(1, 'rgba(255, 120, 120, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // ============================================================
  // 대왕귀지(ear_cast) 통째로 뽑기: 들뜬 주형을 핀셋으로 잡고 장력을 유지하며 천천히 → "뽁!"
  // 수치는 위쪽 PEEL_TUNING.ear_cast 에서 조정
  // ============================================================
  // 핀셋으로 당겨서 뽑는 방식을 쓰는 귀지 종류와, 지금 잡을 수 있는 상태인지
  const TUG_TYPES = ['ear_cast', 'stone', 'scab', 'flake', 'sticky', 'eardrum_flake', 'hairy_tangle'];
  function tugTuning(w) { return (w && PEEL_TUNING[w.type]) || PEEL_TUNING.ear_cast; }
  function tugGrippable(w) {
    if (w.isRemoved || w.extracted || !TUG_TYPES.includes(w.type)) return false;
    if (w.type === 'ear_cast' || w.type === 'stone' || w.type === 'scab') return !!w.loose && !w.detached; // 들뜬 대왕귀지·균열 난 결석·불린 딱지
    if (w.type === 'eardrum_flake') return true;                     // 고막 밀착 조각은 바로 집을 수 있음
    return !!w.detached;                                             // 귀이개·가위로 떼어낸 뒤
  }

  function tryGripCast() {
    for (let i = currentWaxes.length - 1; i >= 0; i--) {
      const w = currentWaxes[i];
      if (!tugGrippable(w)) continue;
      const T = tugTuning(w);
      const dist = Math.hypot(mouse.x - w.x, mouse.y - w.y);
      if (dist > w.size * T.gripRadius + 10) continue;
      grippedCast = w;
      if (w.homeX === undefined) { w.homeX = w.x; w.homeY = w.y; }
      w.castProgress = w.castProgress || 0;
      w.grip0X = mouse.x;
      w.grip0Y = mouse.y;
      w.gripX = mouse.x;
      w.gripY = mouse.y;
      w.nextCreakAt = performance.now() + 200;
      castSpeed = 0;
      window.asmrAudio.playPop(0.6);
      window.asmrAudio.startPeelPull(T.vol);
      showFloatingFeedback('꽉 잡았다! 천천히 당겨서 뽑으세요 🤏', mouse.x, mouse.y - 30, '#00e676');
      return true;
    }
    return false;
  }

  function endCastGrip(quiet) {
    const w = grippedCast;
    grippedCast = null;
    window.asmrAudio.stopPeelPull();
    if (!w) return;
    w.castTension = 0;
    w.x = w.homeX;
    w.y = w.homeY;
    if (!quiet && w.castProgress > 0 && w.castProgress < 1) {
      showDialog('손을 떼서 다시 박혔어요. 다시 잡고 이어서 천천히 당기세요. (진행도는 남아 있어요)');
    }
  }

  // 매 프레임: 장력 = (잡은 곳에서 당긴 거리 - 이미 빠져나온 만큼의 여유) / 허용 늘어남
  function updateCastPull(now) {
    const w = grippedCast;
    const T = tugTuning(w);
    if (!w || w.isRemoved || activeTool !== 'tweezers' || !mouse.isDown) {
      endCastGrip(false);
      return;
    }
    const frameMove = Math.hypot(mouse.x - w.gripX, mouse.y - w.gripY);
    w.gripX = mouse.x;
    w.gripY = mouse.y;
    castSpeed = castSpeed * 0.7 + frameMove * 0.3;

    const px = mouse.x - w.grip0X;
    const py = mouse.y - w.grip0Y;
    const pl = Math.hypot(px, py);
    const stretch = pl - w.castProgress * T.slackPx;
    const tension = Math.max(0, stretch / T.maxStretchPx);
    w.castTension = tension;
    window.asmrAudio.setPeelTension(Math.min(1.3, tension), castSpeed);

    if (tension > T.slipTension || castSpeed > T.slipSpeed) {
      slipCast(w, tension > T.slipTension ? 'tension' : 'speed');
      return;
    }

    const inSweet = tension >= T.minTension && tension <= T.maxTension;
    if (inSweet) {
      w.castProgress = Math.min(1, w.castProgress + T.pullRate / 60);
    }

    // 주형이 당기는 쪽으로 조금씩 끌려 나옴 (+ 끄윽 끄윽 걸리는 떨림)
    const give = T.give * (0.3 + 0.7 * w.castProgress);
    let jx = 0, jy = 0;
    if (inSweet && now >= w.nextCreakAt) {
      w.nextCreakAt = now + T.creakMs * (0.75 + Math.random() * 0.5);
      w.creakUntil = now + 90;
      window.asmrAudio.playCastCreak(0.5 + 0.5 * w.castProgress);
      if (Math.random() < 0.5) peelBurst(w.homeX + (Math.random() - 0.5) * w.size * 0.8, w.homeY + (Math.random() - 0.5) * w.size * 0.8, T.dust, 2, 2);
    }
    if (w.creakUntil && now < w.creakUntil) {
      jx = (Math.random() - 0.5) * 3;
      jy = (Math.random() - 0.5) * 3;
    }
    w.x = w.homeX + px * give + jx;
    w.y = w.homeY + py * give + jy;

    if (w.castProgress >= 1) releaseCast(w);
  }

  // 너무 세게/빨리 당기면 핀셋이 미끄러짐: 통증 + 다시 쑥 들어감
  function slipCast(w, why) {
    const T = tugTuning(w);
    w.castProgress *= T.slipKeep;
    endCastGrip(true);
    window.asmrAudio.playPeelTear();
    window.asmrAudio.playOuch();
    buzz([30, 30, 30]);
    pain = Math.min(100, pain + T.slipPain);
    updatePainUI();
    shakeUntil = performance.now() + 140;
    shakeAmp = 2;
    showFloatingFeedback(why === 'speed' ? '미끄덩! 너무 휙 당겼어요 💢' : '미끄덩! 너무 세게 당겼어요 💢', mouse.x, mouse.y - 28, '#ff3d71');
    showDialog('핀셋이 미끄러져서 귀지가 다시 박혔어요 😣 다시 잡고, 게이지가 초록색일 때만 천천히 당기세요.', 3200);
  }

  // 통째로 빠지는 순간: 묵직한 "뽁!" + 정지 + 흔들림 + 먹먹하던 소리가 뻥 뚫림 + 빛
  function releaseCast(w) {
    const T = tugTuning(w);
    const big = w.type === 'ear_cast';
    endCastGrip(true);
    if (T.pop === 'cast') window.asmrAudio.playCastPop(); else window.asmrAudio.playPeelSnap();
    if (big) {
      window.asmrAudio.setMuffle(false, 0.7);
      castMuffled = false;
    }
    buzz(big ? [70] : [25]);
    const t = performance.now();
    hitStopUntil = t + T.releaseFreezeMs;
    shakeUntil = t + T.releaseShakeMs;
    shakeAmp = T.releaseShakePx;
    if (big) {
      castFlashAt = t;
      castFlashX = w.homeX;
      castFlashY = w.homeY;
    }
    peelScars.push({ x: w.homeX, y: w.homeY, size: w.size * (big ? 1.1 : 1.3), angle: 0, born: t, ry: big ? 1 : 0.8 });

    w.detached = true;
    w.extracted = true;
    w.castTension = 0;
    w.scale = big ? 1.3 : 1.15;
    w.x = mouse.x;
    w.y = mouse.y;
    grippedWax = w;

    if (big) {
      peelBurst(w.homeX, w.homeY, 'rgba(70, 35, 12, 0.95)', 18, 7);
      peelBurst(w.homeX, w.homeY, 'rgba(255, 245, 225, 0.9)', 10, 5);
      showFloatingFeedback('뽁!! 통째로 뽑았다 🎉', mouse.x, mouse.y - 40, '#00e676');
      showDialog('뻥 뚫렸어요! 귀가 시원해졌습니다 😌 그대로 몬스터 입이나 화면 밖으로 옮기세요.', 3200);
    } else {
      peelBurst(w.homeX, w.homeY, T.dust, 6, 3);
      showFloatingFeedback('쏙! 떼어냈다 ✨', mouse.x, mouse.y - 32, '#00e676');
    }
  }

  // 막힌 귀: 대왕귀지가 박혀 있는 동안 소리가 먹먹하게
  function updateCastMuffle() {
    const blocked = gamePhase === 'procedure' && currentWaxes.some(w => w.type === 'ear_cast' && !w.isRemoved && !w.extracted);
    if (blocked !== castMuffled) {
      // 소리 잠금 해제 전이면 false → 다음 프레임에 다시 시도
      if (window.asmrAudio.setMuffle(blocked, blocked ? 0.3 : 0.7) !== false) castMuffled = blocked;
    }
  }

  // 당기는 동안: 귀지가 빠져나오며 생기는 틈, 장력 게이지
  function drawCastPull(layer) {
    const w = grippedCast;
    if (!w) return;
    const T = tugTuning(w);
    const dx = w.x - w.homeX, dy = w.y - w.homeY;
    const off = Math.hypot(dx, dy);
    // 원래 자리에 드러나는 어두운 틈 (귀지 아래층에 그림)
    if (layer === 'gap') {
      if (off > 0.5) {
        ctx.beginPath();
        ctx.ellipse(w.homeX - dx * 0.6, w.homeY - dy * 0.6, w.size * 0.45, w.size * 0.47, 0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(10, 2, 2, ${Math.min(0.55, off / 30)})`;
        ctx.fill();
      }
      return;
    }
    ctx.save();
    // 장력 게이지 (핀셋 끝 둘레)
    const tension = w.castTension || 0;
    const R = 20;
    const frac = Math.min(1, tension / T.slipTension);
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, R, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0, 230, 118, 0.35)';
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, R + 4, -Math.PI / 2 + (T.minTension / T.slipTension) * Math.PI * 2, -Math.PI / 2 + (T.maxTension / T.slipTension) * Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = tension > T.maxTension ? '#ff3d71' : (tension >= T.minTension ? '#00e676' : '#ffcc33');
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, R, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2);
    ctx.stroke();
    // 빠져나온 정도
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(mouse.x - 30, mouse.y + R + 8, 60, 7);
    ctx.fillStyle = '#ffaa00';
    ctx.fillRect(mouse.x - 29, mouse.y + R + 9, 58 * w.castProgress, 5);
    ctx.restore();
  }

  // 뚫리는 순간 귓속 안쪽에서 퍼지는 빛
  function drawCastFlash(rect) {
    if (!castFlashAt) return;
    const a = (performance.now() - castFlashAt) / 900;
    if (a >= 1) { castFlashAt = 0; return; }
    const rad = 40 + a * Math.max(rect.width, rect.height) * 0.7;
    const g = ctx.createRadialGradient(castFlashX, castFlashY, 0, castFlashX, castFlashY, rad);
    g.addColorStop(0, `rgba(255, 250, 235, ${0.55 * (1 - a)})`);
    g.addColorStop(1, 'rgba(255, 250, 235, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, rect.width, rect.height);
  }

// ============================================================
  // 귓바퀴 굵은 털 뽑기 (1단계 스파, 🤏 핀셋)
  // 털 뿌리 쪽을 집고 천천히 당기면 모근째 '쏙', 휙 당기면 '툭' 끊어짐
  // 길이 단위는 귓바퀴 좌표계(화면 크기와 무관)
  // ============================================================
  const HAIR_TUNING = {
    gripRadius: 13,     // 털에서 이 거리 안을 집어야 잡힘
    touchAimUp: 28,     // 터치할 때 핀셋 끝을 손가락보다 이만큼(px) 위에 둠 (손가락이 끝을 가리지 않게). 기본값이며 게임 안에서 조절 가능, 0 이면 끔
    touchAimStep: 8,    // 가깝게/멀게 버튼을 한 번 누를 때 바뀌는 양(px)
    touchAimMax: 80,    // 최대로 띄울 수 있는 거리(px)
    touchGripMul: 1.6,  // 터치는 집는 범위를 이만큼 넓힘
    touchBreakMul: 1.8, // 터치는 끊어지는 속도 기준을 이만큼 넉넉하게 (손가락은 마우스보다 빠르고 흔들림)
    touchLatchMs: 140,  // 터치: 조준 링이 털 위에 이만큼(ms) 머물면 자동으로 집힘
    pluckDist: 30,      // 이만큼 당기면 모근째 뽑힘
    breakSpeed: 4,      // 이 속도(귓바퀴 좌표 기준 프레임당, 부드럽게 평균)보다 휙 당기면 끊어짐
    breakAfter: 0.3,    // 당김 정도가 이 이상일 때만 끊어짐 판정 (살짝 잡자마자 끊기지 않게)
    stubKeep: 0.35,     // 끊어진 뒤 남는 털 길이 비율
    pluckScore: 40,     // 하나 뽑을 때 점수
    missionTarget: 8,   // 털 뽑기 미션 목표 가닥 수 (전부 뽑으면 보너스 따로)
    perVein: [0.3, 0.75], // 혈관 선 하나에 털이 나는 자리 (개수 = 길이)
    pairChance: 0.15,   // 한 자리에 털이 한 가닥 더 같이 날 확률
    tuftCount: 3,       // 이주(귓구멍 앞) 털 뭉치 가닥 수
    allBonus: 300       // 전부 뽑으면 보너스
  };
  const earHairs = [];        // {x,y,ang,len,curl,th,plucked,broken}
  let grippedHair = null;     // {h, sx, sy, px, py, speed}
  let hairAimHinted = false;  // 터치 안내 문구를 이미 보여줬는지
  let hairLatch = null;       // 터치 자동 집기: {h, t0} 링이 한 털 위에 머문 시작 시각
  let heldHair = null;        // 뽑혀서 핀셋에 들린 털 (화면 좌표)
  const fallingHairs = [];    // 떨어지는 털 (화면 좌표)
  const follicleMarks = [];   // 뽑힌 자리 붉은 점 {x,y,a}
  let hairBonusGiven = false;

  function bezierPt(v, t) {
    const u = 1 - t;
    return {
      x: u * u * u * v[0] + 3 * u * u * t * v[2] + 3 * u * t * t * v[4] + t * t * t * v[6],
      y: u * u * u * v[1] + 3 * u * u * t * v[3] + 3 * u * t * t * v[5] + t * t * t * v[7]
    };
  }

  // 귓바퀴 곳곳에 굵고 거친 털을 심음: 혈관 선 자리 + 이주(귓구멍 앞 연골) 털 뭉치
  // 일부는 2~3가닥이 한 모공 근처에서 뭉쳐 나고, 흰 털·꼬불한 털이 섞임
  function seedEarHairs() {
    earHairs.length = 0;
    follicleMarks.length = 0;
    fallingHairs.length = 0;
    grippedHair = null;
    heldHair = null;
    hairBonusGiven = false;
    const rnd = mulberry32(hashStr('earhair' + currentStageIndex + '#' + stageSeed));
    const add = (x, y, ang, opt = {}) => {
      earHairs.push({
        x, y, ang,
        len: (opt.len || 30) * (0.8 + rnd() * 0.5),
        curl: (rnd() - 0.5) * (opt.curl || 0.7),              // 완만하게 휘는 정도
        th: 2.2 + rnd() * 1.1,
        wave: 0,                                                 // 꼬불거림 없음 (부드럽게 뻗음)
        waveF: 2 + rnd() * 3,
        wph: rnd() * 6.28,
        gray: rnd() < 0.12,                                       // 가끔 흰 털
        split: rnd() < 0.25,                                      // 끝이 갈라진 털
        bump: 0.5 + rnd() * 0.5,                                  // 모공 주변 붉은 돌기
        plucked: false,
        broken: false,
        seed: earHairs.length
      });
    };
    EAR_VEINS.forEach(v => {
      HAIR_TUNING.perVein.forEach(t => {
        const p = bezierPt(v, t);
        const q = bezierPt(v, Math.min(1, t + 0.05));
        const tangent = Math.atan2(q.y - p.y, q.x - p.x);
        const side = rnd() < 0.5 ? -1 : 1;
        const base = tangent + side * (0.5 + rnd() * 0.6);
        add(p.x, p.y, base, { len: 50 });
        if (rnd() < HAIR_TUNING.pairChance) add(p.x + (rnd() - 0.5) * 5, p.y + (rnd() - 0.5) * 5, base + (rnd() - 0.5) * 0.9, { len: 42 }); // 같이 난 털
      });
    });
    seedCanalHairs(rnd);
    // 이주(귓구멍 앞) 털 뭉치: 바깥쪽으로 삐죽 뻗음
    [[-34, 2], [-37, 10], [-35, 18], [-31, 25]].slice(0, HAIR_TUNING.tuftCount).forEach(([x, y], i) => {
      add(x, y, Math.PI + (i - 1.5) * 0.35 + (rnd() - 0.5) * 0.3, { len: 58, curl: 0.5 });
    });
  }

  // 귓구멍 입구 테두리에서 안쪽으로 뻗어 구멍을 가리는 털
  function seedCanalHairs(rnd) {
    const C = CANAL_REVEAL;
    canalHairs.length = 0;
    canalOpenShown = 0;
    canalHintShown = false;
    for (let i = 0; i < C.hairCount; i++) {
      const a = (i / C.hairCount) * Math.PI * 2 + (rnd() - 0.5) * 0.3;
      const rr = 0.72 + rnd() * 0.5;
      const x = EAR_CANAL.x + Math.cos(a) * C.openRx[1] * rr;
      const y = EAR_CANAL.y + Math.sin(a) * C.openRy[1] * rr;
      canalHairs.push({
        x, y,
        ang: a + Math.PI + (rnd() - 0.5) * 2.4, // 제멋대로 안쪽으로 삐침
        len: (C.hairLen[0] + rnd() * (C.hairLen[1] - C.hairLen[0])) * (rnd() < 0.2 ? 1.6 : 1),
        curl: (rnd() - 0.5) * 1.1,
        th: 0.9 + rnd() * 0.8,
        gray: rnd() < 0.1,
        cut: 0,
        gone: false
      });
    }
  }

  // 귓구멍이 열린 목표 정도 0~1: 마사지 미션 진행 + 귓구멍 털 제거
  function canalRevealTarget() {
    const C = CANAL_REVEAL;
    const ms = currentMissions.filter(m => m.id !== 'm_canal' && m.id !== 'm_hair' && m.id !== 'm_knife');
    const mass = ms.length ? ms.reduce((a, m) => a + Math.min(1, m.current / m.target), 0) / ms.length : 0;
    const cleared = canalHairs.length ? canalHairs.filter(h => h.gone).length / canalHairs.length : 1;
    const massPart = Math.min(1, mass / C.massageFull);
    if (massPart >= 1 && !canalHintShown && gamePhase === 'relax') {
      canalHintShown = true;
      showDialog('귀가 말랑하게 풀리면서 귓구멍이 열렸어요! 구름칼을 귓구멍에 넣고 빙글빙글 돌려서 털을 깎아 주세요 🪒', 4200);
    }
    return Math.min(1, massPart * C.massageWeight + cleared * (1 - C.massageWeight));
  }

  // 귓구멍 입구: 안쪽으로 깊어지는 살결 터널 (귀 바깥 모양은 그대로)
  function drawCanalReveal() {
    const C = CANAL_REVEAL;
    canalOpenShown += (canalRevealTarget() - canalOpenShown) * 0.04;
    const o = canalOpenShown;
    if (o < 0.01) return;
    const rx = C.openRx[0] + (C.openRx[1] - C.openRx[0]) * o;
    const ry = C.openRy[0] + (C.openRy[1] - C.openRy[0]) * o;
    ctx.save();
    ctx.translate(EAR_CANAL.x, EAR_CANAL.y);
    ctx.rotate(-0.25);
    // 입구 둘레 그늘
    ctx.save();
    ctx.scale(1, (ry * 1.45) / (rx * 1.5));
    let g = ctx.createRadialGradient(0, 0, rx * 0.6, 0, 0, rx * 1.5);
    g.addColorStop(0, 'rgba(30, 8, 10, ' + (0.55 * o) + ')');
    g.addColorStop(1, 'rgba(30, 8, 10, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx * 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // 터널: 분홍 살결 벽 → 깊은 어둠 (안쪽 중심이 살짝 아래로 치우침)
    ctx.save();
    ctx.scale(1, ry / rx);
    g = ctx.createRadialGradient(rx * 0.14, rx * 0.2, 0, 0, 0, rx);
    g.addColorStop(0, 'rgba(4, 1, 2, ' + (o) + ')');
    g.addColorStop(0.3, 'rgba(14, 4, 6, ' + (o) + ')');
    g.addColorStop(0.55, 'rgba(70, 24, 26, ' + (o) + ')');
    g.addColorStop(0.8, 'rgba(150, 72, 68, ' + (0.9 * o) + ')');
    g.addColorStop(0.93, 'rgba(196, 118, 104, ' + (0.6 * o) + ')');
    g.addColorStop(1, 'rgba(196, 118, 104, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    // 촉촉한 벽 광택 (위쪽 안벽)
    ctx.strokeStyle = 'rgba(255, 215, 200, ' + (0.35 * o) + ')';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(rx * 0.05, rx * 0.08, rx * 0.72, Math.PI * 1.1, Math.PI * 1.55);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 225, 210, ' + (0.18 * o) + ')';
    ctx.beginPath();
    ctx.arc(rx * 0.1, rx * 0.15, rx * 0.48, Math.PI * 1.15, Math.PI * 1.45);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  // 귓구멍 털 (구름칼로 돌려 깎으면 점점 짧아지다 사라짐)
  function drawCanalHairs() {
    ctx.save();
    ctx.lineCap = 'round';
    canalHairs.forEach(h => {
      if (h.gone) return;
      const len = h.len * (1 - h.cut * 0.65);
      const a2 = h.ang + h.curl;
      const mx = h.x + Math.cos(h.ang + h.curl * 0.4) * len * 0.55;
      const my = h.y + Math.sin(h.ang + h.curl * 0.4) * len * 0.55;
      const ex = h.x + Math.cos(a2) * len, ey = h.y + Math.sin(a2) * len;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.lineWidth = h.th + 1;
      ctx.beginPath(); ctx.moveTo(h.x + 1, h.y + 1.5); ctx.quadraticCurveTo(mx + 1, my + 1.5, ex + 1, ey + 1.5); ctx.stroke();
      ctx.strokeStyle = h.gray ? '#b9ada4' : '#2a1a12';
      ctx.lineWidth = h.th;
      ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.quadraticCurveTo(mx, my, ex, ey); ctx.stroke();
      ctx.strokeStyle = h.gray ? 'rgba(255,255,255,0.5)' : 'rgba(150, 110, 90, 0.45)';
      ctx.lineWidth = h.th * 0.35;
      ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.quadraticCurveTo(mx, my, ex, ey); ctx.stroke();
    });
    ctx.restore();
  }

  // 구름칼을 귓구멍에서 돌리면 칼끝 주변 털이 깎임
  function shaveCanalHairs(pt) {
    const C = CANAL_REVEAL;
    let cutAny = false;
    canalHairs.forEach(h => {
      if (h.gone) return;
      const len = h.len * (1 - h.cut * 0.65);
      let near = false;
      for (let k = 0; k <= 3; k++) {
        const t = k / 3, a = h.ang + h.curl * t;
        if (Math.hypot(h.x + Math.cos(a) * len * t - pt.x, h.y + Math.sin(a) * len * t - pt.y) < C.cutRadius) { near = true; break; }
      }
      if (!near) return;
      h.cut += C.cutPerMove;
      cutAny = true;
      if (h.cut >= 1) {
        h.gone = true;
        for (let k = 0; k < 4; k++) {
          particles.push({
            x: mouse.x + (Math.random() - 0.5) * 16, y: mouse.y + (Math.random() - 0.5) * 16,
            vx: (Math.random() - 0.5) * 2, vy: 0.5 + Math.random() * 1.5,
            size: 0.8 + Math.random() * 1.2, color: h.gray ? 'rgba(210, 200, 190, 0.95)' : 'rgba(40, 26, 18, 0.95)', alpha: 0.95
          });
        }
      }
    });
    if (!cutAny) return;
    const cleared = canalHairs.filter(h => h.gone).length / canalHairs.length;
    const m = currentMissions.find(x => x.id === 'm_canal');
    if (m && !m.done) {
      const pct = Math.round(cleared * 100);
      if (pct > m.current) progressMission('canal_knife', pct - m.current);
    }
    if (cleared >= 1 && m && m.done && !m.revealSaid) {
      m.revealSaid = true;
      showDialog('귓구멍 털이 싹 정리됐어요! 이제 귓구멍 속이 훤히 보여요 ✨', 3600);
    }
  }

  // 털 위의 점들 (뿌리 → 끝). 꼬불거림(wave)까지 그림과 같은 모양
  function hairPoints(h, n = 5) {
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      const a = h.ang + h.curl * t;
      const w = (h.wave || 0) * Math.sin(t * (h.waveF || 3) * Math.PI + (h.wph || 0)) * t;
      pts.push({
        x: h.x + Math.cos(a) * h.len * t - Math.sin(a) * w,
        y: h.y + Math.sin(a) * h.len * t + Math.cos(a) * w
      });
    }
    return pts;
  }

  function tryGripHair(earPt) {
    const T = HAIR_TUNING;
    let best = null, bestD = hairGripRadius();
    earHairs.forEach(h => {
      if (h.plucked) return;
      hairPoints(h).forEach(p => {
        const d = Math.hypot(p.x - earPt.x, p.y - earPt.y);
        if (d < bestD) { bestD = d; best = h; }
      });
    });
    if (!best) return false;
    grippedHair = { h: best, sx: earPt.x, sy: earPt.y, px: earPt.x, py: earPt.y, speed: 0, pull: 0 };
    window.asmrAudio.playPop(1.8);
    window.asmrAudio.startPeelPull(1.6);
    showFloatingFeedback('털을 집었다! 천천히 당기세요 🤏', mouse.x, mouse.y - 28, '#00e676');
    return true;
  }

  // 가장 가까운 안 뽑힌 털 (조준 링이 닿는 범위 안일 때만)
  function hairNear(earPt) {
    let best = null, bestD = hairGripRadius();
    earHairs.forEach(h => {
      if (h.plucked) return;
      hairPoints(h).forEach(p => {
        const d = Math.hypot(p.x - earPt.x, p.y - earPt.y);
        if (d < bestD) { bestD = d; best = h; }
      });
    });
    return best;
  }

  // 터치: 누른 채로 조준 링을 끌어 털 위에 잠깐 머물면 자동으로 집힘 (손가락이 끝을 가려도 조준할 수 있게)
  function updateHairLatch(earPt) {
    // 뽑은 털을 든 동안에는 자동으로 다음 털을 집지 않음 (손을 뗀 뒤 다시 조준)
    if (!(mouse.isDown && mouse.isTouch && activeTool === 'tweezers' && relaxHeld === 'tweezers' && !pickAnim && !relaxPouchPress) || heldHair) { hairLatch = null; return; }
    const h = hairNear(earPt);
    if (!h) { hairLatch = null; return; }
    const now = performance.now();
    if (!hairLatch || hairLatch.h !== h) { hairLatch = { h, t0: now }; return; }
    if (now - hairLatch.t0 >= HAIR_TUNING.touchLatchMs) { hairLatch = null; tryGripHair(earPt); }
  }

  // 조준 링: 핀셋 끝 표시. 털 위에 올라가면 초록색, 털을 잡으면 속도 게이지
  function drawHairAim() {
    if (gamePhase !== 'relax' || relaxHeld !== 'tweezers' || pickAnim || mouse.x === undefined) return;
    const rect = canvas.getBoundingClientRect();
    const ap = aimPoint();
    const T = HAIR_TUNING;
    ctx.save();
    // 손가락과 핀셋 끝을 잇는 점선 (터치로 위로 띄웠을 때)
    if (ap.y < mouse.y - 4 && mouse.isDown) {
      ctx.setLineDash([3, 4]);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(mouse.x, mouse.y); ctx.lineTo(ap.x, ap.y + 10); ctx.stroke();
      ctx.setLineDash([]);
    }
    const g = grippedHair;
    if (g) {
      const R = 16;
      const f = Math.min(1.2, g.speed / hairBreakSpeed());
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.beginPath(); ctx.arc(ap.x, ap.y, R, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = f < 0.6 ? '#00e676' : (f < 0.9 ? '#ffcc33' : '#ff3d71');
      ctx.beginPath(); ctx.arc(ap.x, ap.y, R, -Math.PI / 2, -Math.PI / 2 + Math.min(1, f) * Math.PI * 2); ctx.stroke();
      // 얼마나 당겼는지 (뿌리째 뽑히려면 한 바퀴)
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath(); ctx.arc(ap.x, ap.y, R + 5, -Math.PI / 2, -Math.PI / 2 + Math.min(1, g.pull) * Math.PI * 2); ctx.stroke();
    } else if (!heldHair) {
      const earPt = mouseToEar(rect);
      const near = hairNear(earPt);
      const R = near ? 11 : 8;
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = near ? '#00e676' : 'rgba(255, 255, 255, 0.75)';
      ctx.beginPath(); ctx.arc(ap.x, ap.y, R, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = near ? 'rgba(0, 230, 118, 0.35)' : 'rgba(255, 255, 255, 0.0)';
      if (near) { ctx.beginPath(); ctx.arc(ap.x, ap.y, R, 0, Math.PI * 2); ctx.fill(); }
      // 링이 털 위에 머무는 동안 차오르는 호 (터치 자동 집기)
      if (near && hairLatch && hairLatch.h === near) {
        const k = Math.min(1, (performance.now() - hairLatch.t0) / T.touchLatchMs);
        ctx.strokeStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(ap.x, ap.y, R + 4, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); ctx.stroke();
      }
    }
    ctx.restore();
  }

  function releaseHairGrip() {
    if (!grippedHair) return;
    grippedHair = null;
    window.asmrAudio.stopPeelPull();
  }

  function updateHairPull(earPt) {
    const T = HAIR_TUNING;
    const g = grippedHair;
    if (!g) return;
    if (!mouse.isDown || activeTool !== 'tweezers') { releaseHairGrip(); return; }
    const fm = Math.hypot(earPt.x - g.px, earPt.y - g.py);
    g.px = earPt.x;
    g.py = earPt.y;
    g.speed = g.speed * 0.7 + fm * 0.3; // 터치 떨림에 한 번 튄 값으로 끊어지지 않게 조금 더 부드럽게
    g.pull = Math.min(1.2, Math.hypot(earPt.x - g.sx, earPt.y - g.sy) / T.pluckDist);
    window.asmrAudio.setPeelTension(g.pull, g.speed * 2);

    if (g.speed > hairBreakSpeed() && g.pull > T.breakAfter) {
      // 휙 당겨서 털이 중간에 끊어짐 → 짧은 그루터기가 남음
      const h = g.h;
      releaseHairGrip();
      h.len = Math.max(6, h.len * T.stubKeep);
      h.broken = true;
      window.asmrAudio.playPeelTear();
      showFloatingFeedback('툭! 털이 끊어졌어요 😣', mouse.x, mouse.y - 28, '#ff3d71');
      showDialog('너무 휙 당기면 털이 중간에 끊어져요. 남은 짧은 털을 뿌리 쪽부터 집고 천천히 당겨 보세요.', 3000);
      return;
    }
    if (g.pull >= 1) pluckHair(g.h);
  }

  function pluckHair(h) {
    const T = HAIR_TUNING;
    releaseHairGrip();
    h.plucked = true;
    window.asmrAudio.playPop(2.2);
    window.asmrAudio.playPeelSnap();
    buzz(15);
    follicleMarks.push({ x: h.x, y: h.y, a: 0.8 });
    // 뽑힌 털은 핀셋에 들린 채로 (손을 떼면 떨어짐)
    heldHair = { len: h.len, th: h.th, curl: h.curl, broken: h.broken, gray: h.gray, wave: h.wave, waveF: h.waveF, wph: h.wph };
    score += T.pluckScore;
    updateScoreUI();
    progressMission('tweezers', 1);
    showFloatingFeedback(h.broken ? '쏙! 남은 털까지 뽑았다' : '쏙! 모근까지 깔끔하게 🌱', mouse.x, mouse.y - 30, '#00e676');
    const left = earHairs.filter(x => !x.plucked).length;
    if (left === 0 && !hairBonusGiven) {
      hairBonusGiven = true;
      score += T.allBonus;
      updateScoreUI();
      setTimeout(() => showFloatingFeedback(`굵은 털 전부 제거! +${T.allBonus} ✨`, mouse.x, mouse.y - 55, '#ffe600'), 350);
    } else if (left > 0 && Math.random() < 0.4) {
      showDialog(`굵은 털이 ${left}가닥 남았어요 🤏`);
    }
  }

  function dropHeldHair() {
    if (!heldHair) return;
    const ap = aimPoint();
    fallingHairs.push({ x: ap.x, y: ap.y, vx: (Math.random() - 0.5) * 1.5, vy: -0.5, rot: Math.PI / 2, vr: (Math.random() - 0.5) * 0.08, alpha: 1, ...heldHair });
    heldHair = null;
  }

  // 뿌리는 굵고 끝은 가늘게 테이퍼진 털 한 가닥 (pts: 뿌리→끝)
  function hairStrandPath(pts, th, tipTh) {
    const n = pts.length;
    const L = [], R = [];
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const q = pts[Math.min(n - 1, i + 1)], o = pts[Math.max(0, i - 1)];
      let dx = q.x - o.x, dy = q.y - o.y;
      const d = Math.hypot(dx, dy) || 1;
      dx /= d; dy /= d;
      const t = i / (n - 1);
      const w = (th * (1 - t) + tipTh * t) / 2;
      L.push([p.x - dy * w, p.y + dx * w]);
      R.push([p.x + dy * w, p.y - dx * w]);
    }
    ctx.beginPath();
    ctx.moveTo(L[0][0], L[0][1]);
    for (let i = 1; i < n; i++) ctx.lineTo(L[i][0], L[i][1]);
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
    ctx.closePath();
  }

  // 털 한 가닥 그리기: 떠 있는 그림자 → 테이퍼 털 → 기름진 윤기 → 갈라진 끝
  function drawHairStrand(h, pts, lift) {
    const n = pts.length;
    const dark = h.gray ? '#b9b2a8' : (h.broken ? '#21140d' : '#2a1810');
    // 피부에서 솟아 있어 끝으로 갈수록 그림자가 멀어짐
    const sh = pts.map((p, i) => {
      const t = i / (n - 1);
      return { x: p.x + (0.6 + 4.5 * t) * lift, y: p.y + (1 + 6.5 * t) * lift };
    });
    hairStrandPath(sh, h.th * 1.25, 0.8);
    ctx.fillStyle = 'rgba(70, 25, 15, 0.22)';
    ctx.fill();
    hairStrandPath(pts, h.th, h.broken ? h.th * 0.7 : 0.35);
    ctx.fillStyle = dark;
    ctx.fill();
    // 윤기 (한쪽 가장자리를 따라 가늘게)
    ctx.beginPath();
    for (let i = 0; i < n - 1; i++) {
      const p = pts[i];
      if (i === 0) ctx.moveTo(p.x - 0.35 * h.th, p.y - 0.35 * h.th); else ctx.lineTo(p.x - 0.3 * h.th * (1 - i / n), p.y - 0.3 * h.th * (1 - i / n));
    }
    ctx.strokeStyle = h.gray ? 'rgba(255,255,255,0.55)' : 'rgba(255, 220, 190, 0.32)';
    ctx.lineWidth = Math.max(0.35, h.th * 0.22);
    ctx.stroke();
    // 갈라진 끝
    if (h.split && !h.broken) {
      const a = pts[n - 3], b = pts[n - 1];
      const dx = b.x - a.x, dy = b.y - a.y;
      ctx.strokeStyle = dark;
      ctx.lineWidth = 0.45;
      [-0.5, 0.45].forEach(r => {
        ctx.beginPath();
        ctx.moveTo(a.x + dx * 0.4, a.y + dy * 0.4);
        ctx.lineTo(b.x + (dx * Math.cos(r) - dy * Math.sin(r)) * 0.5, b.y + (dx * Math.sin(r) + dy * Math.cos(r)) * 0.5);
        ctx.stroke();
      });
    }
  }

  // 모공: 붉게 부어오른 돌기 + 검은 털구멍 + 피지 윤기
  function drawFollicle(h, pullAmt) {
    const R = 3.2 + h.bump * 2 + pullAmt * 6;
    const g = ctx.createRadialGradient(h.x, h.y, 0, h.x, h.y, R);
    g.addColorStop(0, `rgba(205, 95, 85, ${0.45 + pullAmt * 0.3})`);
    g.addColorStop(0.55, `rgba(215, 120, 100, ${0.22 + pullAmt * 0.2})`);
    g.addColorStop(1, 'rgba(215, 120, 100, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(h.x, h.y, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(35, 12, 8, 0.85)';
    ctx.beginPath();
    ctx.ellipse(h.x, h.y, h.th * 0.75, h.th * 0.6, h.ang, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 245, 220, 0.45)';
    ctx.beginPath();
    ctx.arc(h.x - 1.2, h.y - 1.3, 0.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // 귓바퀴 좌표계 안에서 그림 (drawOuterEar 의 변환 안)
  function drawEarHairsOnEar(earPt) {
    ctx.save();
    ctx.lineCap = 'round';
    // 뽑힌 자리 붉은 점 (서서히 가라앉음)
    for (let i = follicleMarks.length - 1; i >= 0; i--) {
      const f = follicleMarks[i];
      f.a -= 0.002;
      if (f.a <= 0) { follicleMarks.splice(i, 1); continue; }
      const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 5);
      g.addColorStop(0, `rgba(200, 40, 50, ${f.a})`);
      g.addColorStop(1, 'rgba(200, 40, 50, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(f.x, f.y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    earHairs.forEach(h => {
      if (h.plucked) return;
      const gripped = grippedHair && grippedHair.h === h;
      drawFollicle(h, gripped ? grippedHair.pull : 0);
      let pts;
      if (gripped) {
        // 잡고 당기는 중: 집은 곳까지 팽팽하게 펴지고, 남은 끝은 그 너머로
        const dx = earPt.x - h.x, dy = earPt.y - h.y, d = Math.hypot(dx, dy) || 1;
        const total = Math.max(d + 4, h.len);
        pts = [];
        for (let k = 0; k <= 12; k++) {
          const t = (k / 12) * total;
          pts.push({ x: h.x + (dx / d) * t, y: h.y + (dy / d) * t });
        }
      } else {
        pts = hairPoints(h, 14);
      }
      drawHairStrand(h, pts, gripped ? 1.7 : 1);
      if (h.broken && !gripped) {
        // 끊어진 단면
        const e = pts[pts.length - 1];
        ctx.fillStyle = '#140a06';
        ctx.beginPath();
        ctx.arc(e.x, e.y, h.th * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.restore();
  }

  // 화면 좌표: 핀셋에 들린 털, 떨어지는 털 (모근 달린 털)
  function drawLooseHairs() {
    const drawOne = (x, y, rot, hh, alpha) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.rotate(rot);
      const L = hh.len * 1.1;
      // 뿌리(L 쪽) → 끝(핀셋 쪽 0) 순서의 점, 꼬불거림 포함
      const pts = [];
      for (let k = 0; k <= 12; k++) {
        const t = k / 12;
        const w = (hh.wave || 0) * Math.sin(t * (hh.waveF || 3) * Math.PI + (hh.wph || 0)) * t;
        pts.push({ x: L * (1 - t), y: hh.curl * L * 0.15 * (1 - t) * (1 - t) + w });
      }
      hairStrandPath(pts, hh.th * 1.1, hh.broken ? hh.th * 0.7 : 0.4);
      ctx.fillStyle = hh.gray ? '#b9b2a8' : '#2a1810';
      ctx.fill();
      // 모근: 끈적한 반투명 모낭 덩어리 + 하얀 뿌리 + 살짝 피
      const rx = L, ry = hh.curl * L * 0.15;
      const sheath = ctx.createRadialGradient(rx, ry, 0, rx, ry, 6);
      sheath.addColorStop(0, 'rgba(255, 250, 235, 0.95)');
      sheath.addColorStop(0.55, 'rgba(240, 225, 190, 0.6)');
      sheath.addColorStop(1, 'rgba(240, 225, 190, 0)');
      ctx.fillStyle = sheath;
      ctx.beginPath();
      ctx.ellipse(rx - 2, ry, 7, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(rx, ry, 2.8, 1.9, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 252, 244, 0.98)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(rx + 2.4, ry + 0.6, 1, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(190, 30, 40, 0.6)';
      ctx.fill();
      ctx.restore();
    };
    if (heldHair) {
      if (!mouse.isDown || activeTool !== 'tweezers' || gamePhase !== 'relax') dropHeldHair();
      else { const ap = aimPoint(); drawOne(ap.x, ap.y, Math.PI / 2 + 0.3, heldHair, 1); }
    }
    for (let i = fallingHairs.length - 1; i >= 0; i--) {
      const f = fallingHairs[i];
      f.vy += 0.12;
      f.x += f.vx;
      f.y += f.vy;
      f.rot += f.vr;
      f.alpha -= 0.012;
      if (f.alpha <= 0) { fallingHairs.splice(i, 1); continue; }
      drawOne(f.x, f.y, f.rot, f, f.alpha);
    }
  }

// ============================================================
  // 양파껍질 각질 시트의 실사풍 텍스처 (한 번 만들어 귀지마다 캐시)
  //  - 얇고 반투명한 누르스름한 각질, 겹겹이 쌓인 층, 결 방향 섬유, 마른 잔금, 갈색 귀지 얼룩
  //  - 테두리는 들쭉날쭉하고 얇아서 더 투명
  // ============================================================
  const ONION_TEX_SCALE = 2;

  // 들쭉날쭉한 시트 외곽선 (시트 좌표, 타원 비율은 ONION_RY 와 맞춤)
  function onionOutline(w) {
    const r = w.size / 2;
    if (w._onionOutline && w._onionOutline.r === r) return w._onionOutline.pts;
    const rnd = mulberry32(hashStr(String(w.id || 'onion') + 'outline'));
    const N = 44;
    const p1 = rnd() * 6.28, p2 = rnd() * 6.28, p3 = rnd() * 6.28;
    const pts = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      // 큰 굴곡 + 잔 굴곡 + 각질 조각이 떨어져 나간 듯한 들쭉날쭉함
      let k = 1 + 0.07 * Math.sin(a * 2 + p1) + 0.05 * Math.sin(a * 3 + p2) + 0.03 * Math.sin(a * 7 + p3);
      k += (rnd() - 0.5) * 0.09;
      if (rnd() < 0.12) k -= 0.06 + rnd() * 0.06; // 작게 패인 곳
      pts.push({ x: Math.cos(a) * r * k, y: Math.sin(a) * r * ONION_RY * k });
    }
    w._onionOutline = { r, pts };
    return pts;
  }

  function onionOutlinePath(w) {
    const pts = onionOutline(w);
    ctx.beginPath();
    // 점 사이를 살짝 부드럽게 (꼭짓점은 중간점 기준 곡선)
    const n = pts.length;
    const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    let m0 = mid(pts[n - 1], pts[0]);
    ctx.moveTo(m0.x, m0.y);
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const m = mid(p, q);
      ctx.quadraticCurveTo(p.x, p.y, m.x, m.y);
    }
    ctx.closePath();
  }

  function onionTexture(w) {
    const r = w.size / 2;
    if (w._onionTex && w._onionTex.r === r) return w._onionTex;
    const S = ONION_TEX_SCALE;
    const W = Math.ceil(r * 2.4 * S), H = Math.ceil(r * 2.4 * ONION_RY * S);
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const g = cv.getContext('2d');
    const rnd = mulberry32(hashStr(String(w.id || 'onion') + 'tex'));
    // 시트 좌표 → 텍스처 좌표: 중심 (W/2, H/2), 배율 S
    g.translate(W / 2, H / 2);
    g.scale(S, S);
    const RX = r * 1.2, RY = r * 1.2 * ONION_RY;

    // 1) 바탕: 누르스름한 반투명 각질
    const base = g.createLinearGradient(-RX, -RY, RX, RY);
    base.addColorStop(0, 'rgb(246, 236, 212)');
    base.addColorStop(0.5, 'rgb(232, 214, 178)');
    base.addColorStop(1, 'rgb(214, 190, 150)');
    g.fillStyle = base;
    g.fillRect(-RX, -RY, RX * 2, RY * 2);

    // 2) 겹겹이 쌓인 층: 위치가 조금씩 어긋난 얇은 막들 (층마다 경계가 밝게)
    for (let i = 0; i < 6; i++) {
      const cx = (rnd() - 0.5) * r * 0.9, cy = (rnd() - 0.5) * r * 0.5;
      const rx = r * (0.35 + rnd() * 0.45), ry = rx * ONION_RY * (0.7 + rnd() * 0.5);
      const rot = (rnd() - 0.5) * 0.6;
      g.save();
      g.translate(cx, cy);
      g.rotate(rot);
      g.beginPath();
      g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      g.fillStyle = rnd() < 0.5 ? 'rgba(255, 250, 236, 0.22)' : 'rgba(190, 160, 115, 0.16)';
      g.fill();
      g.strokeStyle = 'rgba(255, 252, 240, 0.35)';
      g.lineWidth = 0.7;
      g.stroke();
      g.restore();
    }

    // 3) 결 방향 섬유 (가로로 길게 늘어진 각질 결)
    for (let i = 0; i < 90; i++) {
      const y = (rnd() - 0.5) * RY * 2;
      const x0 = -RX + rnd() * RX;
      const len = r * (0.4 + rnd() * 1.1);
      const wav = (rnd() - 0.5) * r * 0.08;
      g.beginPath();
      g.moveTo(x0, y);
      g.bezierCurveTo(x0 + len * 0.33, y + wav, x0 + len * 0.66, y - wav, x0 + len, y + wav * 0.5);
      const light = rnd() < 0.55;
      g.strokeStyle = light ? `rgba(255, 252, 242, ${0.12 + rnd() * 0.2})` : `rgba(150, 115, 75, ${0.08 + rnd() * 0.14})`;
      g.lineWidth = 0.3 + rnd() * 0.6;
      g.stroke();
    }

    // 4) 마른 잔금 (각질이 바스러질 듯 갈라진 선)
    for (let i = 0; i < 14; i++) {
      let x = (rnd() - 0.5) * RX * 1.6, y = (rnd() - 0.5) * RY * 1.6;
      g.beginPath();
      g.moveTo(x, y);
      const segs = 3 + Math.floor(rnd() * 4);
      let a = rnd() * Math.PI * 2;
      for (let k = 0; k < segs; k++) {
        a += (rnd() - 0.5) * 1.2;
        x += Math.cos(a) * r * (0.05 + rnd() * 0.08);
        y += Math.sin(a) * r * (0.05 + rnd() * 0.08);
        g.lineTo(x, y);
      }
      g.strokeStyle = 'rgba(120, 88, 55, 0.28)';
      g.lineWidth = 0.5;
      g.stroke();
      g.translate(0.5, 0.5);
      g.strokeStyle = 'rgba(255, 252, 240, 0.35)';
      g.stroke();
      g.translate(-0.5, -0.5);
    }

    // 5) 갈색 귀지 얼룩·티끌 (각질 사이에 낀 귀지)
    for (let i = 0; i < 7; i++) {
      const x = (rnd() - 0.5) * RX * 1.4, y = (rnd() - 0.5) * RY * 1.4;
      const rr = r * (0.06 + rnd() * 0.12);
      const st = g.createRadialGradient(x, y, 0, x, y, rr);
      st.addColorStop(0, `rgba(160, 105, 45, ${0.25 + rnd() * 0.25})`);
      st.addColorStop(1, 'rgba(160, 105, 45, 0)');
      g.fillStyle = st;
      g.beginPath();
      g.arc(x, y, rr, 0, Math.PI * 2);
      g.fill();
    }
    for (let i = 0; i < 70; i++) {
      g.fillStyle = rnd() < 0.7 ? `rgba(110, 70, 35, ${0.2 + rnd() * 0.4})` : `rgba(255, 255, 248, ${0.5 + rnd() * 0.4})`;
      g.beginPath();
      g.arc((rnd() - 0.5) * RX * 1.8, (rnd() - 0.5) * RY * 1.8, 0.3 + rnd() * 0.8, 0, Math.PI * 2);
      g.fill();
    }

    // 6) 젖은 듯한 윤기 (내시경 조명 반사)
    const sh = g.createRadialGradient(-r * 0.3, -r * 0.25, 0, -r * 0.3, -r * 0.25, r * 0.7);
    sh.addColorStop(0, 'rgba(255, 255, 250, 0.35)');
    sh.addColorStop(1, 'rgba(255, 255, 250, 0)');
    g.fillStyle = sh;
    g.fillRect(-RX, -RY, RX * 2, RY * 2);

    const pat = ctx.createPattern(cv, 'no-repeat');
    w._onionTex = { r, cv, pat, W, H };
    return w._onionTex;
  }

  // 현재 좌표계(시트 좌표)에 텍스처 패턴을 맞춰서 반환
  function onionPattern(w) {
    const t = onionTexture(w);
    const S = ONION_TEX_SCALE;
    if (t.pat.setTransform) t.pat.setTransform(new DOMMatrix([1 / S, 0, 0, 1 / S, -t.W / (2 * S), -t.H / (2 * S)]));
    return t.pat;
  }

  // 시트 본체 칠하기: 텍스처 + 얇고 투명한 테두리 + 두께감
  function paintOnionSheet(w, opts = {}) {
    const r = w.size / 2;
    // 아래 그림자
    if (opts.shadow !== false) {
      ctx.save();
      ctx.translate(2, 3);
      onionOutlinePath(w);
      ctx.fillStyle = 'rgba(25, 4, 8, 0.35)';
      ctx.filter = 'blur(3px)';
      ctx.fill();
      ctx.restore();
    }
    onionOutlinePath(w);
    ctx.save();
    ctx.globalAlpha = 0.9; // 살짝 비쳐서 아래 벽이 보임
    ctx.fillStyle = onionPattern(w);
    ctx.fill();
    ctx.restore();
    // 테두리 쪽은 더 얇아서 밝고 투명하게 (안쪽 그림자 반대: 테두리 하이라이트)
    ctx.save();
    onionOutlinePath(w);
    ctx.clip();
    ctx.lineJoin = 'round';
    onionOutlinePath(w);
    ctx.strokeStyle = 'rgba(255, 250, 238, 0.55)';
    ctx.lineWidth = r * 0.12;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(120, 85, 50, 0.25)';
    ctx.lineWidth = r * 0.03;
    ctx.translate(1, 1);
    ctx.stroke();
    ctx.restore();
    // 바깥 윤곽 (떨어진 껍질은 기존 규칙대로 초록 테두리)
    onionOutlinePath(w);
    ctx.strokeStyle = w.peeled ? '#00e676' : 'rgba(255, 252, 240, 0.75)';
    ctx.lineWidth = w.peeled ? 2 : 0.9;
    ctx.stroke();
  }

// ============================================================
  // 1단계 스파 도구 파우치: 가죽 파우치에 도구가 꽂혀 있고,
  // 터치하면 엄지·검지가 나타나 도구를 집어 들어 올림 → 크게 들고 사용
  // ============================================================
  const POUCH_TOOLS = [
    { tool: 'cloud_knife', name: '구름칼', hint: '구름칼로 귓바퀴를 밀면 사각사각 솜털·각질이 깎여요 🪒' },
    { tool: 'guasha', name: '옥 괄사', hint: '옥 괄사로 귓바퀴 테두리를 부드럽게 긁어 림프를 풀어 주세요' },
    { tool: 'foam_brush', name: '버블폼', hint: '버블폼 펌프를 눌러 귓바퀴에 거품을 톡톡 올려 주세요 🫧' },
    { tool: 'cotton', name: '소독솜', hint: '소독솜으로 남은 거품을 깨끗이 닦아 주세요' },
    { tool: 'feather', name: '공작새 깃털', hint: '공작새 깃털로 귓바퀴를 살랑살랑 간지럽혀 주세요' },
    { tool: 'ear_brush', name: '말총 귀솔', hint: '말총 귀솔을 귓구멍에 살짝 넣고 빙글빙글 돌려 귓속을 풀어 주세요 🌾' },
    { tool: 'tweezers', name: '핀셋', hint: '굵은 털을 핀셋으로 집고 천천히 당기면 모근째 쏙 뽑혀요 🤏' },
    { tool: 'tuning_fork', name: '소리굽쇠', hint: '소리굽쇠를 귓바퀴에 꾹 대고 있으면 432Hz 진동이 퍼져요 🔔' }
  ];
  // 성격이 비슷한 팅글 도구 3개: 스테이지마다 이 중 하나만 무작위로 파우치·미션에 나옴
  const TINGLE_TOOLS = ['feather', 'ear_brush', 'tuning_fork'];
  const TINGLE_MISSIONS = {
    feather: { id: 'm_feather', tool: 'feather', name: '공작새 깃털 팅글 자극', target: 15, unit: '회' },
    ear_brush: { id: 'm_brush', tool: 'ear_brush', name: '말총 귀솔 귓속 빙글빙글 이완', target: 16, unit: '회' },
    tuning_fork: { id: 'm_fork', tool: 'tuning_fork', name: '소리굽쇠 432Hz 공명 진동 (꾹 누르기)', target: 18, unit: '회' }
  };
  let tingleTool = 'feather';
  // 첫 판 입문: 처음 하는 사람은 도구 2개로만 시작 (이후엔 전부 열림). 열 도구는 여기서 바꿈
  const TUTORIAL_TOOLS = ['cloud_knife', 'foam_brush'];
  let tutorialActive = false;
  function pouchTools() {
    if (tutorialActive) return POUCH_TOOLS.filter(t => TUTORIAL_TOOLS.includes(t.tool));
    return POUCH_TOOLS.filter(t => !TINGLE_TOOLS.includes(t.tool) || t.tool === tingleTool);
  }
  const HELD_ANGLE = -0.5;     // 들고 있을 때 기울기 (손잡이가 오른쪽 아래로)
  let relaxHeld = null;        // 지금 손에 든 스파 도구 (없으면 null)
  let pouchOpen = 1, pouchTarget = 1;
  let pouchBodyOpen = null;   // 말풍선 위치용 body 클래스 상태
  let pickAnim = null;         // { tool, t0, slot, toX, toY }
  let pressAmt = 0;            // 누르는 힘 (도구가 살짝 눌림)
  const POUCH_TAB_H = 34;

  function heldToolLen(rect) {
    return Math.max(140, Math.min(260, Math.min(rect.width, rect.height) * 0.42));
  }

  function pouchLayout(rect) {
    const W = rect.width, H = rect.height;
    const ph = Math.max(118, Math.min(175, H * 0.22));
    const pw = Math.min(W - 16, 720);
    const x = (W - pw) / 2;
    const y = H - (POUCH_TAB_H + (ph - POUCH_TAB_H) * pouchOpen);
    const tools = pouchTools();
    const n = tools.length;
    const slotW = pw / n;
    const slots = tools.map((t, i) => ({
      ...t,
      cx: x + slotW * (i + 0.5),
      top: y + 22,
      bottom: y + ph - 26,
      w: slotW
    }));
    return { x, y, w: pw, h: ph, slots };
  }

  // ---------- 도구 그리기 (작업하는 끝이 (0,0), 손잡이는 +y 방향, 길이 L) ----------
  function steelGrad(x0, x1, y) {
    const g = ctx.createLinearGradient(x0, y, x1, y);
    g.addColorStop(0, '#6d747c');
    g.addColorStop(0.35, '#f4f7fa');
    g.addColorStop(0.55, '#c3c9d0');
    g.addColorStop(1, '#5b6168');
    return g;
  }
  function bambooGrad(x0, x1, y) {
    const g = ctx.createLinearGradient(x0, y, x1, y);
    g.addColorStop(0, '#b8925a');
    g.addColorStop(0.4, '#f1dcae');
    g.addColorStop(1, '#a98450');
    return g;
  }
  function stick(L, from, to, wd, grad) {
    ctx.beginPath();
    ctx.moveTo(-wd / 2, from);
    ctx.lineTo(wd / 2, from);
    ctx.lineTo(wd / 2, to - wd / 2);
    ctx.quadraticCurveTo(wd / 2, to, 0, to);
    ctx.quadraticCurveTo(-wd / 2, to, -wd / 2, to - wd / 2);
    ctx.closePath();
    ctx.fillStyle = grad(-wd / 2, wd / 2, from);
    ctx.fill();
  }

  let guashaCut = null;
  function guashaImage() {
    if (guashaCut) return guashaCut;
    const im = IMG.guasha;
    if (!im) return null;
    // 흰 배경을 투명하게 (사진 가장자리 부드럽게)
    const c = document.createElement('canvas');
    c.width = im.width;
    c.height = im.height;
    const g = c.getContext('2d');
    g.drawImage(im, 0, 0);
    try {
      const d = g.getImageData(0, 0, c.width, c.height);
      const p = d.data;
      for (let i = 0; i < p.length; i += 4) {
        const mn = Math.min(p[i], p[i + 1], p[i + 2]);
        const sat = Math.max(p[i], p[i + 1], p[i + 2]) - mn;
        if (mn > 238 && sat < 18) p[i + 3] = 0;
        else if (mn > 214 && sat < 26) p[i + 3] = Math.round(255 * (238 - mn) / 24);
      }
      g.putImageData(d, 0, 0);
    } catch (e) { /* file:// 등에서 픽셀 접근이 막히면 원본 사용 */ }
    guashaCut = c;
    return c;
  }

  function drawSpaTool(tool, L, t) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    switch (tool) {
      case 'cloud_knife': {
        // 가는 스테인리스 손잡이 + 끝의 반달형 구름칼 날
        stick(L, L * 0.12, L, L * 0.05, steelGrad);
        ctx.beginPath();
        ctx.arc(0, L * 0.94, L * 0.022, 0, Math.PI * 2);
        ctx.fillStyle = '#2a2d31';
        ctx.fill();
        // 날은 KNIFE_BLADE 배로 키우고, 귓구멍에서 돌릴 때는 날 폭이 좁아졌다 넓어짐
        ctx.save();
        ctx.translate(0, L * 0.04);
        ctx.scale(KNIFE_BLADE * (t === undefined ? 1 : t), KNIFE_BLADE);
        ctx.translate(0, -L * 0.04);
        ctx.beginPath();
        ctx.moveTo(-L * 0.11, L * 0.02);
        ctx.quadraticCurveTo(0, -L * 0.07, L * 0.11, L * 0.02);
        ctx.quadraticCurveTo(L * 0.05, L * 0.15, 0, L * 0.15);
        ctx.quadraticCurveTo(-L * 0.05, L * 0.15, -L * 0.11, L * 0.02);
        ctx.fillStyle = steelGrad(-L * 0.11, L * 0.11, 0);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.95)';
        ctx.lineWidth = Math.max(1, L * 0.008);
        ctx.beginPath();
        ctx.moveTo(-L * 0.1, L * 0.015);
        ctx.quadraticCurveTo(0, -L * 0.062, L * 0.1, L * 0.015);
        ctx.stroke();
        ctx.restore();
        break;
      }
      case 'guasha': {
        const im = guashaImage();
        const S = L * GUASHA_SIZE;
        if (im) {
          ctx.save();
          ctx.rotate(0.35);
          ctx.drawImage(im, -S / 2, -S * 0.12, S, S * im.height / im.width);
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.ellipse(0, S * 0.4, S * 0.38, S * 0.45, 0, 0, Math.PI * 2);
          ctx.fillStyle = '#5fae7c';
          ctx.fill();
        }
        break;
      }
      case 'foam_brush': {
        // 버블폼 펌프 병 (파우치에 꽂힌 모습): 노즐 끝이 (0,0), 병은 아래로
        const bw = L * 0.3;
        const body = ctx.createLinearGradient(-bw / 2, 0, bw / 2, 0);
        body.addColorStop(0, '#d9d8dc');
        body.addColorStop(0.35, '#ffffff');
        body.addColorStop(1, '#c4c3c9');
        // 병 몸통
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(-bw / 2, L * 0.4, bw, L * 0.6, bw * 0.22) : ctx.rect(-bw / 2, L * 0.4, bw, L * 0.6);
        ctx.fillStyle = body;
        ctx.fill();
        ctx.strokeStyle = 'rgba(90, 90, 100, 0.35)';
        ctx.lineWidth = 1;
        ctx.stroke();
        // 목 + 펌프 머리
        ctx.fillStyle = body;
        ctx.fillRect(-bw * 0.32, L * 0.3, bw * 0.64, L * 0.11);
        ctx.strokeRect(-bw * 0.32, L * 0.3, bw * 0.64, L * 0.11);
        ctx.fillRect(-bw * 0.12, L * 0.18, bw * 0.24, L * 0.13);
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(-bw * 0.22, L * 0.06, bw * 0.44, L * 0.13, 3) : ctx.rect(-bw * 0.22, L * 0.06, bw * 0.44, L * 0.13);
        ctx.fill();
        ctx.stroke();
        // 노즐 (왼쪽 위로 뻗음)
        ctx.beginPath();
        ctx.moveTo(-bw * 0.2, L * 0.07);
        ctx.lineTo(-bw * 0.02, -L * 0.005);
        ctx.lineTo(bw * 0.08, L * 0.03);
        ctx.lineTo(-bw * 0.05, L * 0.1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // 몽글한 거품 한 방울
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        [[0.02, -0.03, 0.05], [0.07, -0.05, 0.035], [-0.03, -0.06, 0.03]].forEach(([x, y, r]) => {
          ctx.beginPath();
          ctx.arc(x * L, y * L, r * L, 0, Math.PI * 2);
          ctx.fill();
        });
        break;
      }
      case 'cotton': {
        stick(L, L * 0.12, L, L * 0.045, bambooGrad);
        // 알코올에 젖은 솜뭉치
        const R = L * 0.1;
        const cg = ctx.createRadialGradient(-R * 0.35, R * 0.2, 1, 0, R * 0.55, R * 1.2);
        cg.addColorStop(0, '#ffffff');
        cg.addColorStop(0.7, '#e8eef4');
        cg.addColorStop(1, '#b9c7d4');
        ctx.fillStyle = cg;
        ctx.beginPath();
        for (let i = 0; i <= 18; i++) {
          const a = (i / 18) * Math.PI * 2;
          const rr = R * (0.95 + 0.12 * Math.sin(i * 2.9));
          const px = Math.cos(a) * rr * 0.85, py = R * 0.6 + Math.sin(a) * rr * 1.1;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(150, 170, 190, 0.5)';
        ctx.lineWidth = 0.8;
        for (let i = 0; i < 7; i++) {
          ctx.beginPath();
          ctx.arc(Math.sin(i * 2.1) * R * 0.4, R * 0.6 + Math.cos(i * 1.7) * R * 0.5, R * 0.25, 0, Math.PI);
          ctx.stroke();
        }
        break;
      }
      case 'feather': {
        // 공작새 깃털: 긴 깃대 + 청록·구리빛 깃가지 + 끝의 눈 무늬
        const FL = L * 1.15;
        ctx.strokeStyle = '#efe6cf';
        ctx.lineWidth = Math.max(1.2, L * 0.012);
        ctx.beginPath();
        ctx.moveTo(0, -L * 0.02);
        ctx.quadraticCurveTo(L * 0.02, FL * 0.5, 0, FL);
        ctx.stroke();
        // 깃가지 (아래로 갈수록 짧고 성김)
        for (let i = 0; i < 46; i++) {
          const yy = i / 46 * FL * 0.72;
          const len = L * (0.22 - 0.16 * (i / 46)) * (0.8 + 0.4 * Math.abs(Math.sin(i * 1.9)));
          [-1, 1].forEach(sd => {
            ctx.beginPath();
            ctx.moveTo(0, yy);
            ctx.quadraticCurveTo(sd * len * 0.6, yy - len * 0.15, sd * len, yy + len * 0.35);
            const hue = i % 4 === 0 ? 'rgba(176, 120, 52, 0.75)' : (i % 2 ? 'rgba(46, 140, 110, 0.7)' : 'rgba(70, 160, 90, 0.65)');
            ctx.strokeStyle = hue;
            ctx.lineWidth = Math.max(0.6, L * 0.004);
            ctx.stroke();
          });
        }
        // 눈 무늬
        const ex = 0, ey = L * 0.1;
        const ring = (rx, ry, col) => { ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); };
        ring(L * 0.13, L * 0.15, 'rgba(70, 150, 80, 0.85)');
        ring(L * 0.1, L * 0.115, '#b9873c');
        ring(L * 0.075, L * 0.085, '#1aa3a0');
        ring(L * 0.052, L * 0.06, '#1b3f8f');
        ring(L * 0.03, L * 0.036, '#0b1a3a');
        ctx.beginPath();
        ctx.ellipse(ex - L * 0.02, ey - L * 0.03, L * 0.02, L * 0.012, -0.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.fill();
        break;
      }
      case 'ear_brush': {
        // 말총 귀솔: 대나무 대 + 검은 실 매듭 + 황금빛 말총 다발 (털 끝이 (0,0))
        // t: 돌릴 때 보이는 다발 폭 (1 = 정면, 작을수록 옆으로 돌아간 모습)
        const spin = t === undefined ? 1 : t;
        stick(L, L * 0.4, L, L * 0.034, bambooGrad);
        const wy = L * 0.34;
        const cols = ['#b9803e', '#d9a35a', '#e8bf7a', '#c98f48', '#f3dcae'];
        for (let i = 0; i < 70; i++) {
          const k = i / 69;
          const spread = (k - 0.5) * 2;                                  // -1 ~ 1
          const tipX = spread * L * 0.11 * spin + Math.sin(i * 7.7) * L * 0.012;
          const tipY = L * (0.01 + 0.05 * Math.abs(Math.sin(i * 3.1))) + Math.abs(spread) * L * 0.04;
          const baseX = spread * L * 0.012;
          ctx.beginPath();
          ctx.moveTo(baseX, wy);
          ctx.quadraticCurveTo(baseX + (tipX - baseX) * 0.25, wy - L * 0.12, tipX, tipY);
          ctx.strokeStyle = cols[i % cols.length];
          ctx.globalAlpha = 0.75 + 0.25 * Math.abs(Math.sin(i * 1.3));
          ctx.lineWidth = Math.max(0.5, L * 0.0045);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        // 다발 가운데 윤기
        ctx.beginPath();
        ctx.moveTo(0, wy);
        ctx.quadraticCurveTo(-L * 0.01, wy - L * 0.14, -L * 0.02 * spin, L * 0.06);
        ctx.strokeStyle = 'rgba(255, 240, 200, 0.55)';
        ctx.lineWidth = Math.max(0.8, L * 0.01);
        ctx.stroke();
        // 검은 실 매듭
        ctx.fillStyle = '#151210';
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(-L * 0.026, wy - L * 0.01, L * 0.052, L * 0.075, L * 0.012) : ctx.rect(-L * 0.026, wy - L * 0.01, L * 0.052, L * 0.075);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.18)';
        ctx.lineWidth = 0.6;
        for (let j = 0; j < 4; j++) {
          ctx.beginPath();
          ctx.moveTo(-L * 0.024, wy + L * (0.005 + j * 0.016));
          ctx.lineTo(L * 0.024, wy + L * (0.012 + j * 0.016));
          ctx.stroke();
        }
        break;
      }
      case 'tweezers': {
        // 스테인리스 핀셋: 끝이 모인 두 갈래
        const gap = L * 0.03;
        [-1, 1].forEach(sd => {
          ctx.beginPath();
          ctx.moveTo(sd * L * 0.004, 0);
          ctx.lineTo(sd * (gap + L * 0.022), L * 0.6);
          ctx.lineTo(sd * (L * 0.018), L);
          ctx.lineTo(sd * (L * 0.004), L);
          ctx.lineTo(sd * (gap * 0.6), L * 0.6);
          ctx.closePath();
          ctx.fillStyle = steelGrad(sd < 0 ? -gap - L * 0.03 : 0, sd < 0 ? 0 : gap + L * 0.03, 0);
          ctx.fill();
          ctx.strokeStyle = 'rgba(40,45,50,0.5)';
          ctx.lineWidth = 0.7;
          ctx.stroke();
        });
        break;
      }
      case 'pick': {
        // 귀이개: 가는 스테인리스 막대 + 끝의 작은 숟가락(스푼) 날
        stick(L, L * 0.1, L, L * 0.035, steelGrad);
        ctx.beginPath();
        ctx.arc(0, L * 0.97, L * 0.03, 0, Math.PI * 2);
        ctx.fillStyle = '#2a2d31';
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(0, L * 0.025, L * 0.035, L * 0.055, 0, 0, Math.PI * 2);
        ctx.fillStyle = steelGrad(-L * 0.035, L * 0.035, 0);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.9)';
        ctx.lineWidth = Math.max(1, L * 0.007);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(0, L * 0.02, L * 0.02, L * 0.032, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(60, 66, 72, 0.55)';
        ctx.fill();
        break;
      }
      case 'suction': {
        // 흡입기: 굵은 손잡이 관 + 끝으로 갈수록 가늘어지는 노즐
        ctx.beginPath();
        ctx.moveTo(-L * 0.014, 0);
        ctx.lineTo(L * 0.014, 0);
        ctx.lineTo(L * 0.032, L * 0.2);
        ctx.lineTo(-L * 0.032, L * 0.2);
        ctx.closePath();
        ctx.fillStyle = steelGrad(-L * 0.032, L * 0.032, 0);
        ctx.fill();
        ctx.strokeStyle = 'rgba(40,45,50,0.5)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, L * 0.012, 0, Math.PI * 2);
        ctx.fillStyle = '#15181b';
        ctx.fill();
        const tb = ctx.createLinearGradient(-L * 0.04, 0, L * 0.04, 0);
        tb.addColorStop(0, '#2b3036');
        tb.addColorStop(0.45, '#6a727b');
        tb.addColorStop(1, '#23272c');
        ctx.fillStyle = tb;
        ctx.fillRect(-L * 0.04, L * 0.2, L * 0.08, L * 0.8);
        ctx.fillStyle = '#9aa3ad';
        ctx.fillRect(-L * 0.045, L * 0.2, L * 0.09, L * 0.03);
        break;
      }
      case 'tuning_fork': {
        // 갈라진 두 날(진동하는 부분)이 귀 쪽 작업 끝(0,0), 줄기(손잡이)는 손 쪽(+y).
        // 아래는 줄기가 위(0)에 있는 모양으로 그린 것을 위아래로 뒤집어 씀.
        ctx.save();
        ctx.translate(0, L);
        ctx.scale(1, -1);
        stick(L, 0, L * 0.45, L * 0.045, steelGrad);
        ctx.beginPath();
        ctx.arc(0, 0, L * 0.035, 0, Math.PI * 2);
        ctx.fillStyle = steelGrad(-L * 0.035, L * 0.035, 0);
        ctx.fill();
        ctx.lineWidth = L * 0.04;
        ctx.strokeStyle = steelGrad(-L * 0.12, L * 0.12, 0);
        ctx.beginPath();
        ctx.moveTo(-L * 0.07, L);
        ctx.lineTo(-L * 0.07, L * 0.55);
        ctx.quadraticCurveTo(-L * 0.07, L * 0.45, 0, L * 0.45);
        ctx.quadraticCurveTo(L * 0.07, L * 0.45, L * 0.07, L * 0.55);
        ctx.lineTo(L * 0.07, L);
        ctx.stroke();
        ctx.restore();
        break;
      }
    }
  }

  // 도구를 쥐는 높이 (작업 끝에서 L 의 몇 배)
  const GUASHA_SIZE = 0.85; // 옥 괄사 돌 크기 (도구 길이 L 배수). 바꾸면 GRIP_AT·GRIP_DX 의 guasha 값도 같은 비율로
  const GRIP_AT = { pick: 0.55, suction: 0.62, cloud_knife: 0.55, guasha: 0.41, foam_brush: 0.55, cotton: 0.55, feather: 0.8, tweezers: 0.5, tuning_fork: 0.76, ear_brush: 0.72 };
  // 말총 귀솔을 돌릴 때 보이는 다발 폭 (7단계로 묶어 캐시)
  function brushSpinV(tool) {
    if (tool === 'cloud_knife') return Math.round((0.25 + 0.75 * Math.abs(Math.cos(knifeSpin))) * 6) / 6;
    if (tool !== 'ear_brush') return undefined;
    return Math.round((0.3 + 0.7 * Math.abs(Math.cos(earBrushSpin))) * 6) / 6;
  }
  // 쥐는 자리의 가로 위치 (L 배수). 옥 괄사는 돌이 기울어 있어 돌 가운데 아래쪽을 집도록 왼쪽으로
  const GRIP_DX = { guasha: -0.15 };

  // ---------- 엄지·검지 ----------
  function drawFinger(tipX, tipY, dirX, dirY, len, wd, nailSide) {
    // 손가락: 끝(tip)에서 dir 방향(손 쪽)으로 len 만큼, 굵기 wd
    const ang = Math.atan2(dirY, dirX);
    ctx.save();
    ctx.translate(tipX, tipY);
    ctx.rotate(ang);
    // 그림자
    ctx.save();
    ctx.translate(3, 5);
    ctx.beginPath();
    ctx.moveTo(0, -wd * 0.42);
    ctx.lineTo(len, -wd * 0.55);
    ctx.lineTo(len, wd * 0.55);
    ctx.lineTo(0, wd * 0.42);
    ctx.arc(0, 0, wd * 0.42, Math.PI / 2, Math.PI * 1.5);
    ctx.fillStyle = 'rgba(20, 5, 8, 0.25)';
    ctx.filter = 'blur(4px)';
    ctx.fill();
    ctx.restore();
    // 손가락 본체 (끝은 둥글고 손 쪽으로 굵어짐)
    ctx.beginPath();
    ctx.moveTo(0, -wd * 0.42);
    ctx.bezierCurveTo(len * 0.4, -wd * 0.5, len * 0.75, -wd * 0.56, len, -wd * 0.6);
    ctx.lineTo(len, wd * 0.6);
    ctx.bezierCurveTo(len * 0.75, wd * 0.56, len * 0.4, wd * 0.5, 0, wd * 0.42);
    ctx.arc(0, 0, wd * 0.42, Math.PI / 2, Math.PI * 1.5);
    ctx.closePath();
    const sk = ctx.createLinearGradient(0, -wd * 0.6, 0, wd * 0.6);
    sk.addColorStop(0, '#f3c9b1');
    sk.addColorStop(0.45, '#eab89c');
    sk.addColorStop(1, '#c98d72');
    ctx.fillStyle = sk;
    ctx.fill();
    ctx.strokeStyle = 'rgba(150, 90, 70, 0.35)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    // 마디 주름
    ctx.strokeStyle = 'rgba(160, 100, 80, 0.35)';
    ctx.lineWidth = 0.9;
    [0.42, 0.47].forEach(k => {
      ctx.beginPath();
      ctx.moveTo(len * k, -wd * 0.3);
      ctx.quadraticCurveTo(len * k + wd * 0.06, 0, len * k, wd * 0.3);
      ctx.stroke();
    });
    // 손톱
    ctx.beginPath();
    ctx.ellipse(wd * 0.28, nailSide * wd * 0.08, wd * 0.34, wd * 0.25, 0, 0, Math.PI * 2);
    const ng = ctx.createLinearGradient(0, -wd * 0.3, 0, wd * 0.3);
    ng.addColorStop(0, '#fbe3da');
    ng.addColorStop(1, '#e9b3a3');
    ctx.fillStyle = ng;
    ctx.fill();
    ctx.strokeStyle = 'rgba(190, 120, 110, 0.6)';
    ctx.lineWidth = 0.7;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(wd * 0.2, nailSide * wd * 0.02, wd * 0.12, wd * 0.05, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fill();
    ctx.restore();
  }

  // 도구 + 쥔 손가락을 함께 그림. open: 0(꽉 집음)~1(벌림), slide: 0(쥔 자리)~1(멀리서 다가옴)
  function drawHeldTool(tool, x, y, scale, angle, open, slide, L) {
    const gy = L * (GRIP_AT[tool] || 0.55);
    const fw = L * 0.13;
    const fl = L * 0.75;
    const spread = L * 0.035 + open * L * 0.1;
    const away = slide * L * 0.9;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    // 버블폼: 펌프 병을 쥔 손 사진을 통째로 (노즐 끝이 작업점)
    if (tool === 'foam_brush' && IMG.foamHand) {
      const k = L * FOAM_HAND.scale / FOAM_HAND.fingerPx;
      ctx.rotate(-angle + FOAM_HAND.tilt + (angle - HELD_ANGLE)); // 사진 원래 각도 유지 (누를 때 살짝 기울기만)
      ctx.translate(away * 0.8, away * 0.6);
      ctx.scale(k, k);
      ctx.translate(-FOAM_HAND.tipX, -FOAM_HAND.tipY);
      // 그림자
      ctx.save();
      ctx.translate(16, 28);
      ctx.globalAlpha = 0.28;
      ctx.drawImage(foamShadow(), 0, 0, IMG.foamHand.width, IMG.foamHand.height);
      ctx.restore();
      ctx.drawImage(fadedImg('foamHand'), 0, 0);
      ctx.restore();
      return;
    }
    // 실사 손 사진이 있으면 그것으로 (검지·손등은 도구 뒤, 엄지는 도구 앞)
    if (IMG.handFront && IMG.handThumb) {
      const k = L * HAND.scale / HAND.fingerPx;
      const shift = HAND.close - open * (HAND.close + HAND.spread);
      const place = () => {
        ctx.translate(L * (GRIP_DX[tool] || 0) + away * 0.85, gy + away * 0.5);
        ctx.scale(k, k);
        ctx.translate(-HAND.gripX, -HAND.gripY);
      };
      // 손 그림자
      ctx.save();
      place();
      ctx.translate(HAND.shadowDx, HAND.shadowDy);
      ctx.globalAlpha = 0.3;
      const sh = handShadow();
      ctx.drawImage(sh, 0, 0, IMG.handFront.width, IMG.handFront.height);
      ctx.restore();
      // 검지·손등 (도구 뒤)
      ctx.save();
      place();
      ctx.drawImage(fadedImg('handFront'), 0, 0);
      ctx.restore();
      // 도구
      const ts = toolSprite(tool, L, brushSpinV(tool));
      ctx.save();
      ctx.translate(L * 0.03, L * 0.05);
      ctx.globalAlpha = 0.25;
      blitSprite(ts.shadow, ts.k);
      ctx.restore();
      blitSprite(ts.body, ts.k);
      // 엄지 (도구 앞)
      ctx.save();
      place();
      ctx.drawImage(handThumbWarped(shift), 0, 0);
      ctx.restore();
      ctx.restore();
      return;
    }
    // (사진이 아직 없으면) 코드로 그린 손가락
    const tdx = 0.55, tdy = 0.83;
    fingerSprite(-spread + tdx * away, gy + L * 0.03 + tdy * away, tdx, tdy, fl * 0.85, fw * 1.15, -1);
    // 도구 그림자 + 도구 (미리 그려 둔 그림을 찍기만 함)
    const ts = toolSprite(tool, L, brushSpinV(tool));
    ctx.save();
    ctx.translate(L * 0.03, L * 0.05);
    ctx.globalAlpha = 0.25;
    blitSprite(ts.shadow, ts.k);
    ctx.restore();
    blitSprite(ts.body, ts.k);
    // 검지 (도구 앞쪽, 위에서 누름)
    const idx = 0.93, idy = 0.36;
    fingerSprite(spread + idx * away, gy - L * 0.02 + idy * away, idx, idy, fl, fw, 1);
    ctx.restore();
  }

  // ---------- 실사 손 사진 (assets/processed/hand_front.png + hand_thumb.png) ----------
  // 좌표는 잘라낸 사진 기준(px). 엄지는 끝쪽일수록 많이 들어 올려 도구를 집음
  const HAND = {
    gripX: 110,      // 도구 손잡이가 지나가는 x (검지·엄지 끝 사이)
    gripY: 194,      // 집었을 때 손잡이 중심 y
    fingerPx: 85,    // 사진 속 검지 굵기
    scale: 0.15,     // 검지 굵기 = 도구 길이 × 이 값
    close: 66,       // 꽉 집을 때 엄지 끝을 올리는 양 (px)
    spread: 25,      // 벌릴 때 원래보다 더 내리는 양 (px)
    bendFrom: 70,    // 이 x 보다 왼쪽(엄지 끝)은 끝까지 움직임
    bendTo: 280,     // 이 x 부터는 고정 (엄지 뿌리 관절)
    shadowDx: 14, shadowDy: 26
  };
  const handWarpCache = new Map();
  function handThumbWarped(shift) {
    const q = Math.round(shift / 3) * 3;
    let cv = handWarpCache.get(q);
    if (cv) return cv;
    const im = fadedImg('handThumb');
    cv = document.createElement('canvas');
    cv.width = im.width;
    cv.height = im.height;
    const g = cv.getContext('2d');
    const SW = 4;
    for (let x = 0; x < im.width; x += SW) {
      let s = (HAND.bendTo - (x + SW / 2)) / (HAND.bendTo - HAND.bendFrom);
      s = Math.max(0, Math.min(1, s));
      s = s * s * (3 - 2 * s);
      g.drawImage(im, x, 0, SW, im.height, x, -q * s, SW, im.height);
    }
    handWarpCache.set(q, cv);
    return cv;
  }
  // ---------- 손 사진 손목 끝 페이드 (이미지 레이어 자체에 알파 그라데이션 마스크) ----------
  // 잘라낸 사진 기준 px. from 에서 불투명(1) → to 에서 완전 투명(0). 여러 개면 곱해짐.
  // 손목 절단면이 더 일찍/늦게 사라지게 하려면 from·to 좌표를 팔 방향으로 옮기면 됨
  const WRIST_FADE = {
    pinch: [{ from: [630, 560], to: [720, 680] }],                 // 손목: 오른쪽 아래(팔 방향)로 사라짐
    foam: [{ from: [670, 300], to: [835, 372] },                   // 손목: 오른쪽(팔 방향)으로 사라짐
           { from: [0, 560], to: [0, 722] }]                       // 병 바닥: 아래로 사라짐
  };
  const fadedCache = {};
  function fadedImg(key) {
    if (fadedCache[key]) return fadedCache[key];
    const im = IMG[key];
    const fades = key === 'foamHand' ? WRIST_FADE.foam : WRIST_FADE.pinch;
    const cv = document.createElement('canvas');
    cv.width = im.width;
    cv.height = im.height;
    const g = cv.getContext('2d');
    g.drawImage(im, 0, 0);
    g.globalCompositeOperation = 'destination-in';
    fades.forEach(f => {
      const lg = g.createLinearGradient(f.from[0], f.from[1], f.to[0], f.to[1]);
      lg.addColorStop(0, 'rgba(0,0,0,1)');
      lg.addColorStop(0.5, 'rgba(0,0,0,0.55)');
      lg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = lg;
      g.fillRect(0, 0, cv.width, cv.height);
    });
    fadedCache[key] = cv;
    return cv;
  }

  // 버블폼 손 사진 (assets/processed/foam_hand.png, 잘라낸 사진 기준 px)
  const FOAM_HAND = {
    tipX: 36, tipY: 252,  // 펌프 노즐 끝 (거품이 나오는 곳)
    fingerPx: 75,         // 사진 속 검지 굵기
    scale: 0.17,          // 검지 굵기 = 도구 길이 × 이 값
    tilt: 0               // 사진을 더 기울이고 싶으면 (라디안)
  };
  let foamShadowCv = null;
  function foamShadow() {
    if (foamShadowCv) return foamShadowCv;
    const f = fadedImg('foamHand'), D = 4;
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(f.width / D);
    cv.height = Math.ceil(f.height / D);
    const g = cv.getContext('2d');
    g.filter = 'blur(4px) brightness(0)';
    g.drawImage(f, 0, 0, cv.width, cv.height);
    foamShadowCv = cv;
    return cv;
  }
  let handShadowCv = null;
  function handShadow() {
    if (handShadowCv) return handShadowCv;
    const f = fadedImg('handFront'), t = fadedImg('handThumb'), D = 4;
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(f.width / D);
    cv.height = Math.ceil(f.height / D);
    const g = cv.getContext('2d');
    g.filter = 'blur(4px) brightness(0)';
    g.drawImage(f, 0, 0, cv.width, cv.height);
    g.drawImage(t, 0, 0, cv.width, cv.height);
    handShadowCv = cv;
    return cv;
  }

  // ---------- 그림 캐시: 무거운 그림(블러 그림자, 깃가지 수백 개)을 한 번만 그려 두고 찍어 씀 ----------
  const spriteCache = new Map();
  function spriteDpr() { return Math.min(2, window.devicePixelRatio || 1); }
  // (ox, oy): 원점이 스프라이트 안에서 놓일 위치, w×h: 스프라이트 크기 (CSS px)
  function makeSprite(key, w, h, ox, oy, draw) {
    let sp = spriteCache.get(key);
    if (sp) return sp;
    const dpr = spriteDpr();
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.ceil(w * dpr));
    cv.height = Math.max(1, Math.ceil(h * dpr));
    const g = cv.getContext('2d');
    g.scale(dpr, dpr);
    g.translate(ox, oy);
    const main = ctx;
    ctx = g;
    try { draw(g); } finally { ctx = main; }
    sp = { cv, w, h, ox, oy };
    if (spriteCache.size > 80) spriteCache.clear();
    spriteCache.set(key, sp);
    return sp;
  }
  function blitSprite(sp, k = 1) {
    ctx.drawImage(sp.cv, -sp.ox * k, -sp.oy * k, sp.w * k, sp.h * k);
  }
  // 도구 길이 L 을 8px 단위로 묶어 캐시 (조금 크게 그린 뒤 축소해서 찍음)
  function toolSprite(tool, L, v) {
    const Lq = Math.max(16, Math.ceil(L / 8) * 8);
    const ready = tool !== 'guasha' || !!guashaImage();
    const key = 'tool:' + tool + ':' + Lq + (v === undefined ? '' : ':v' + v) + (ready ? '' : ':tmp');
    const bw = Lq * 1.3, bh = Lq * 1.7, ox = bw / 2, oy = Lq * 0.3;
    const body = makeSprite(key, bw, bh, ox, oy, () => drawSpaTool(tool, Lq, v));
    const pad = 14;
    const shadow = makeSprite(key + ':sh', bw + pad * 2, bh + pad * 2, ox + pad, oy + pad, g => {
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.filter = 'blur(' + Math.round(5 * spriteDpr()) + 'px) brightness(0)';
      g.drawImage(body.cv, pad * spriteDpr(), pad * spriteDpr());
      g.restore();
    });
    if (!ready) { spriteCache.delete(key); spriteCache.delete(key + ':sh'); }
    return { body, shadow, k: L / Lq };
  }
  function fingerSprite(tipX, tipY, dirX, dirY, len, wd, nailSide) {
    const lq = Math.ceil(len / 4) * 4, wq = Math.ceil(wd / 2) * 2;
    const m = 16;
    const sp = makeSprite('finger:' + lq + ':' + wq + ':' + nailSide, lq + wq + m * 2, wq * 1.2 + m * 2, wq * 0.5 + m, wq * 0.6 + m,
      () => drawFinger(0, 0, 1, 0, lq, wq, nailSide));
    ctx.save();
    ctx.translate(tipX, tipY);
    ctx.rotate(Math.atan2(dirY, dirX));
    blitSprite(sp, len / lq);
    ctx.restore();
  }

  // ---------- 파우치 ----------
  function drawPouch(rect) {
    pouchOpen += (pouchTarget - pouchOpen) * 0.32;
    if (Math.abs(pouchTarget - pouchOpen) < 0.004) pouchOpen = pouchTarget;
    const openNow = pouchTarget > 0.5;
    if (openNow !== pouchBodyOpen) { pouchBodyOpen = openNow; document.body.classList.toggle('pouch-open', openNow); }
    const P = pouchLayout(rect);
    // 가죽 본체·도구들은 한 번 그려 둔 그림을 찍음 (매 프레임 다시 그리면 모바일에서 버벅임)
    const PAD = 30;
    const body = makeSprite('pouchBody:' + Math.round(P.w) + ':' + Math.round(P.h), P.w + PAD * 2, P.h + 30 + PAD * 2, PAD, PAD,
      () => drawPouchBody({ x: 0, y: 0, w: P.w, h: P.h }));
    ctx.save();
    ctx.translate(P.x, P.y);
    blitSprite(body);
    ctx.restore();
    ctx.save();
    ctx.fillStyle = 'rgba(70, 35, 5, 0.85)';
    ctx.font = '600 13px Pretendard, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(pouchOpen < 0.5 ? '▲ 도구 파우치 열기' : '도구를 터치해서 집어 드세요', P.x + P.w / 2, P.y + 22);
    if (pouchOpen > 0.15) {
      const hidden = relaxHeld || (pickAnim && pickAnim.lifted ? pickAnim.tool : '');
      const ready = !!guashaImage();
      const ck = 'pouchIn:' + Math.round(P.w) + ':' + Math.round(P.h) + ':' + (hidden || '-') + ':' + (relaxHeld || '-') + ':' + tingleTool + (ready ? '' : ':tmp');
      const content = makeSprite(ck, P.w, P.h + 30, 0, 0, () => drawPouchContents(P, hidden));
      if (!ready) spriteCache.delete(ck);
      ctx.globalAlpha = Math.min(1, (pouchOpen - 0.15) / 0.5);
      ctx.translate(P.x, P.y);
      blitSprite(content);
    }
    ctx.restore();
    return P;
  }

  function drawPouchBody(P) {
    ctx.save();
    // 가죽 본체
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = -4;
    const rr = 16;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(P.x, P.y, P.w, P.h + 30, rr) : ctx.rect(P.x, P.y, P.w, P.h + 30);
    const lg = ctx.createLinearGradient(0, P.y, 0, P.y + P.h);
    lg.addColorStop(0, '#d9932b');
    lg.addColorStop(0.5, '#c9801f');
    lg.addColorStop(1, '#a8651a');
    ctx.fillStyle = lg;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    // 가죽 결
    ctx.globalAlpha = 0.12;
    for (let i = 0; i < 160; i++) {
      const px = P.x + ((i * 97.3) % P.w), py = P.y + ((i * 53.7) % (P.h + 20));
      ctx.fillStyle = i % 2 ? '#fff3dc' : '#5a3208';
      ctx.fillRect(px, py, 1.4, 1.4);
    }
    ctx.globalAlpha = 1;
    // 스티치
    ctx.setLineDash([6, 5]);
    ctx.strokeStyle = 'rgba(255, 232, 190, 0.8)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(P.x + 7, P.y + 7, P.w - 14, P.h + 30, rr - 6) : ctx.rect(P.x + 7, P.y + 7, P.w - 14, P.h + 30);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // 파우치 안쪽 (안감 + 꽂힌 도구 + 밴드 + 이름표). 좌표는 파우치 왼쪽 위가 (0,0)
  function drawPouchContents(P, hidden) {
    ctx.save();
    ctx.textAlign = 'center';
    const inner = { x: 14, y: 30, w: P.w - 28, h: P.h - 40 };
    ctx.fillStyle = '#5b3614';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(inner.x, inner.y, inner.w, inner.h, 10) : ctx.rect(inner.x, inner.y, inner.w, inner.h);
    ctx.fill();
    P.slots.forEach(s => {
      const cx = s.cx - P.x, top = s.top - P.y;
      const sl = (s.bottom - s.top) * 0.95;
      if (hidden !== s.tool) {
        ctx.save();
        ctx.translate(cx, top + 6);
        const fit = Math.min(1, (s.w * 0.9) / (sl * 0.3));
        ctx.scale(fit, fit);
        ctx.rotate(0.08);
        drawSpaTool(s.tool, sl * 0.82 * (s.tool === 'guasha' ? 0.62 / GUASHA_SIZE : 1));
        ctx.restore();
      }
      // 고정 밴드
      const by = top + sl * 0.55;
      ctx.fillStyle = 'rgba(120, 70, 20, 0.95)';
      ctx.fillRect(cx - s.w * 0.28, by, s.w * 0.56, 10);
      ctx.strokeStyle = 'rgba(255, 220, 170, 0.5)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.strokeRect(cx - s.w * 0.28 + 2, by + 2, s.w * 0.56 - 4, 6);
      ctx.setLineDash([]);
      // 이름표
      ctx.fillStyle = relaxHeld === s.tool ? '#fff2b0' : 'rgba(255, 240, 215, 0.92)';
      ctx.font = '600 ' + (s.w < 60 ? 10 : 12) + 'px Pretendard, sans-serif';
      ctx.fillText(s.name, cx, P.h - 6);
    });
    ctx.restore();
  }

  function pouchHit(rect) {
    const P = pouchLayout(rect);
    if (mouse.y < P.y) return null;
    if (pouchOpen < 0.5) return { tab: true };
    const s = P.slots.find(sl => Math.abs(mouse.x - sl.cx) < sl.w / 2 && mouse.y > P.y + 24);
    return s ? { slot: s } : { tab: true };
  }

  function startPick(slot, rect) {
    const target = relaxHeld ? { x: mouse.x, y: Math.min(mouse.y, rect.height * 0.55) } : { x: rect.width * 0.55, y: rect.height * 0.45 };
    pickAnim = { tool: slot.tool, t0: performance.now(), slot, toX: target.x, toY: target.y, lifted: false, hint: slot.hint };
    relaxHeld = null;
    window.asmrAudio.playActionTick();
  }

  function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  // 매 프레임 (1단계): 파우치, 집어 드는 애니메이션, 들고 있는 도구
  function drawRelaxHands(rect) {
    const L = heldToolLen(rect);
    if (relaxHeld && !pickAnim && mouse.isDown) {
      const P = pouchLayout(rect);
      if (mouse.y < P.y) pouchTarget = 0; // 시술 중에는 파우치를 접어 귀가 잘 보이게
    }
    const P = drawPouch(rect);
    pressAmt += ((mouse.isDown && relaxHeld ? 1 : 0) - pressAmt) * 0.3;

    if (pickAnim) {
      const dur = 520; // 집어 드는 전체 시간 (ms)
      const t = Math.min(1, (performance.now() - pickAnim.t0) / dur);
      const s = pickAnim.slot;
      const sl = (s.bottom - s.top) * 0.95;
      const slotL = sl * 0.82 * Math.min(1, (s.w * 0.9) / (sl * 0.3));
      const small = slotL / L;
      const sx = s.cx, sy = s.top + 6;
      let x, y, sc, ang, open, slide;
      if (t < 0.4) {           // 손가락이 다가옴
        const k = easeInOut(t / 0.4);
        x = sx; y = sy; sc = small; ang = 0.08; open = 1; slide = 1 - k;
      } else if (t < 0.55) {   // 엄지·검지로 집음
        const k = (t - 0.4) / 0.15;
        x = sx; y = sy; sc = small; ang = 0.08; open = 1 - k; slide = 0;
        if (!pickAnim.clicked && k > 0.6) { pickAnim.clicked = true; window.asmrAudio.playPop(1.4); }
      } else {                 // 들어 올려 귀 쪽으로
        pickAnim.lifted = true;
        const k = easeInOut((t - 0.55) / 0.45);
        x = sx + (pickAnim.toX - sx) * k;
        y = sy + (pickAnim.toY - sy) * k - Math.sin(k * Math.PI) * 40;
        sc = small + (1 - small) * k;
        ang = 0.08 + (HELD_ANGLE - 0.08) * k;
        open = 0; slide = 0;
      }
      drawHeldTool(pickAnim.tool, x, y, sc, ang, open, slide, L);
      if (t >= 1) {
        relaxHeld = pickAnim.tool;
        setTool(pickAnim.tool);
        mouse.x = pickAnim.toX;
        mouse.y = pickAnim.toY;
        showDialog(pickAnim.hint);
        pickAnim = null;
        pouchTarget = 0;
      }
      return;
    }
    if (relaxHeld) {
      let jx = 0, jy = 0;
      if (relaxHeld === 'tuning_fork' && mouse.isDown) { jx = (Math.random() - 0.5) * 2; jy = (Math.random() - 0.5) * 2; }
      if (!mouse.isDown) earBrushIn *= 0.85;
      const sink = relaxHeld === 'ear_brush' ? earBrushIn * 0.12 : 0;
      const ap = aimPoint();
      drawHeldTool(relaxHeld, ap.x + jx, ap.y + jy, 1 - pressAmt * 0.04 - sink, HELD_ANGLE + pressAmt * 0.05, 0, 0, L);
    }
  }

  // 1단계에서 누를 때: 파우치/도구 선택을 먼저 처리. true 면 다른 동작 막음
  function handleRelaxPointerDown(rect) {
    if (pickAnim) return true;
    const hit = pouchHit(rect);
    if (hit) {
      // 파우치를 건드리면 들고 있던 도구는 바로 내려놓음 (손 사라짐, 도구는 파우치 자리로)
      if (relaxHeld) {
        relaxHeld = null;
        pouchTarget = 1;
        if (!hit.slot) return true;
      }
      if (hit.slot && pouchOpen > 0.5) startPick(hit.slot, rect);
      else pouchTarget = pouchTarget > 0.5 ? 0 : 1;
      return true;
    }
    if (!relaxHeld) {
      pouchTarget = 1;
      showDialog('아래 도구 파우치에서 도구를 터치해 집어 드세요 🧰');
      return true;
    }
    return false;
  }

  function resetPouch() {
    relaxHeld = null;
    pickAnim = null;
    pouchOpen = 1;
    pouchTarget = 1;
  }

  let relaxPouchPress = false; // 파우치를 누른 손가락으로는 시술 동작을 하지 않음
  function setPouchMode(on) {
    document.body.classList.toggle('pouch-mode', on);
    resizeCanvas();
  }

  // 쌍둥이 연결 귀지의 가닥: 늘어질수록 팽팽해짐
  function drawTwinStrands() {
    const seen = {};
    currentWaxes.forEach(w => {
      if (w.type !== 'twin' || !w.linked || w.isRemoved || seen[w.twinKey]) return;
      const p = twinPartner(w);
      if (!p || !p.linked) return;
      seen[w.twinKey] = true;
      const dx = p.x - w.x, dy = p.y - w.y, d = Math.hypot(dx, dy) || 1;
      if (!w.strandLen) w.strandLen = p.strandLen = d * 1.3;
      const L = w.strandLen;
      const slack = Math.max(0, 1 - d / L);
      const sag = slack * d * 0.4 + 3;
      const mx = (w.x + p.x) / 2 - (dy / d) * sag, my = (w.y + p.y) / 2 + (dx / d) * sag;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(w.x, w.y);
      ctx.quadraticCurveTo(mx, my, p.x, p.y);
      ctx.strokeStyle = 'rgba(55, 32, 12, 0.92)';
      ctx.lineWidth = 3 + 3 * (0.4 + 0.6 * slack);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(238, 198, 124, 0.85)';
      ctx.lineWidth = 1.4 + 1.6 * (0.4 + 0.6 * slack);
      ctx.stroke();
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✂️', mx, my - 6);
      ctx.restore();
    });
  }

  function drawWaxes() {
    drawTwinStrands();
    currentWaxes.forEach((w) => {
      if (w.isRemoved) return;
      if (w.scale > 1.001) w.scale = 1 + (w.scale - 1) * 0.85;

      ctx.save();
      ctx.translate(w.x, w.y);
      ctx.rotate(w.angle);
      ctx.scale(w.scale, w.scale);

      const r = w.size / 2;
      const sh = ensureWaxShape(w);

      // 1. [베트남 이발소] 귓털 엉킴 귀지
      if (w.type === 'hairy_tangle') {
        paintWaxBody(w, r * 0.82, { base: w.color, wet: 0.3, dry: 0.25, sx: 1, sy: 0.86, grain: 1.1, sprite: 'wax_hair', spriteScale: 1.25 });

        if (!w.hairCut) {
          ctx.lineCap = 'round';
          sh.hairs.forEach(h => {
            const sx0 = Math.cos(h.a) * r * 0.5;
            const sy0 = Math.sin(h.a) * r * 0.42;
            const ex = Math.cos(h.a) * r * h.len;
            const ey = Math.sin(h.a) * r * h.len;
            const px = -Math.sin(h.a) * h.bend * r;
            const py = Math.cos(h.a) * h.bend * r;
            ctx.beginPath();
            ctx.moveTo(sx0, sy0);
            ctx.quadraticCurveTo((sx0 + ex) / 2 + px, (sy0 + ey) / 2 + py, ex, ey);
            ctx.lineWidth = h.th;
            ctx.strokeStyle = '#241710';
            ctx.stroke();
            ctx.lineWidth = Math.max(0.4, h.th * 0.35);
            ctx.strokeStyle = 'rgba(255, 220, 170, 0.28)';
            ctx.translate(-0.6, -0.6);
            ctx.stroke();
            ctx.translate(0.6, 0.6);
          });

          ctx.fillStyle = '#ff3d71';
          ctx.font = '10px "JetBrains Mono"';
          ctx.textAlign = 'center';
          ctx.fillText('✂️ 털 자르기 필요', 0, -r - 6);
        } else {
          outlineWaxBlob(w, r * 0.82, '#00e676', 2, 1, 0.86);
        }
      }
      // 2. [이비인후과] 양파껍질 원통형 각질 시트
      else if (w.type === 'onion_peel') {
        // 겹겹 시트: 아래에 겹쳐 있는 시트를 비스듬히 뒤에 깔아 두께를 보여줌
        if ((w.layers || 1) > 1 && !w.detached) {
          for (let k = w.layers - 1; k >= 1; k--) {
            ctx.save();
            ctx.translate(k * 4, k * 5);
            ctx.globalAlpha = 0.6;
            paintOnionSheet(w, { shadow: false });
            onionOutlinePath(w);
            ctx.fillStyle = 'rgba(70, 40, 10, ' + (0.14 * k) + ')';
            ctx.fill();
            ctx.restore();
          }
        }
        // 박리 중이면 벗겨진 부분(모서리 쪽)은 잘라내고, 드러난 벽은 분홍빛으로
        let peelFrame = null;
        if (!w.detached && w.liftTheta !== null) peelFrame = onionLiftFrame(w).local;
        const sheetPath = () => onionOutlinePath(w); // 들쭉날쭉한 실사풍 외곽선
        // 들린 모서리: 접힌 선(P)을 기준으로 귀퉁이가 올라와 있고, 핀셋으로 잡으면 그 귀퉁이가 핀셋 쪽으로 딸려 올라감
        const liftShown = peelFrame && (w.liftProgress > 0 || w.lifted || w.peelProgress > 0 || w === grippedPeel);
        const cutAt = liftShown ? Math.max(onionFoldDepth(w), (w.peelProgress || 0) * 2 * Math.hypot(peelFrame.lx, peelFrame.ly)) : 0;
        if (peelFrame && cutAt > 0) {
          const { lx, ly, nx, ny } = peelFrame;
          const dd = cutAt;
          const fx = lx - nx * dd, fy = ly - ny * dd;
          const tx = -ny, ty = nx, big = r * 4;
          // 껍질이 떨어져 드러난 벽 (분홍빛)
          ctx.save();
          sheetPath();
          ctx.fillStyle = 'rgba(255, 170, 170, 0.3)';
          ctx.fill();
          ctx.restore();
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(fx + tx * big, fy + ty * big);
          ctx.lineTo(fx - tx * big, fy - ty * big);
          ctx.lineTo(fx - tx * big - nx * big, fy - ty * big - ny * big);
          ctx.lineTo(fx + tx * big - nx * big, fy + ty * big - ny * big);
          ctx.closePath();
          ctx.clip();
        }
        // 시트 본체: 반투명 각질 텍스처
        paintOnionSheet(w);
        if (peelFrame && cutAt > 0) ctx.restore();

        // 들린 귀퉁이 그리기: 잘린 귀퉁이(원래 모양 그대로)를 접힌 선 기준으로 옮겨 그림
        //  - 그냥 들린 상태: 종이 모서리 접듯 뒤집혀 올라옴
        //  - 핀셋으로 잡은 상태: 귀퉁이 끝이 핀셋 위치까지 늘어나며 딸려 올라옴
        if (peelFrame && cutAt > 0.5) {
          const { lx, ly, nx, ny } = peelFrame;
          const lp = w.lifted ? 1 : Math.min(1, w.liftProgress);
          const gripped = w === grippedPeel;
          const ux = -ny, uy = nx, big = r * 4;
          const Px = lx - nx * cutAt, Py = ly - ny * cutAt; // 접힌 선 위의 점
          // 귀퉁이 끝이 갈 곳 (시트 좌표)
          let Gx = Px - nx * cutAt, Gy = Py - ny * cutAt;
          if (gripped) {
            const ca = Math.cos(w.angle), sa = Math.sin(w.angle), k = w.scale || 1;
            const mdx = mouse.x - w.x, mdy = mouse.y - w.y;
            Gx = (mdx * ca + mdy * sa) / k;
            Gy = (-mdx * sa + mdy * ca) / k;
          }
          const vx = (Gx - Px) / cutAt, vy = (Gy - Py) / cutAt;
          // 접힌 선에서 바깥쪽(n) 방향은 v 로, 접힌 선 방향(u)은 그대로 두는 변환
          const A00 = vx * nx + ux * ux, A01 = vx * ny + ux * uy;
          const A10 = vy * nx + uy * ux, A11 = vy * ny + uy * uy;
          const e = Px - (A00 * Px + A01 * Py), f2 = Py - (A10 * Px + A11 * Py);
          const flipped = (vx * nx + vy * ny) < 0; // 뒤집혀 보이면 껍질 뒷면
          const lift = gripped ? 1 : lp;
          const cornerClip = () => {
            ctx.beginPath();
            ctx.moveTo(Px + ux * big, Py + uy * big);
            ctx.lineTo(Px - ux * big, Py - uy * big);
            ctx.lineTo(Px - ux * big + nx * big, Py - uy * big + ny * big);
            ctx.lineTo(Px + ux * big + nx * big, Py + uy * big + ny * big);
            ctx.closePath();
            ctx.clip();
          };
          // (1) 들린 귀퉁이 아래 그림자: 높이 들릴수록 멀고 흐림
          ctx.save();
          ctx.translate(1.5 + 3 * lift, 2.5 + 4 * lift);
          ctx.transform(A00, A10, A01, A11, e, f2);
          cornerClip();
          sheetPath();
          ctx.fillStyle = 'rgba(20, 3, 6, ' + (0.22 + 0.25 * lift) + ')';
          ctx.filter = 'blur(' + (2 + 2 * lift) + 'px)';
          ctx.fill();
          ctx.restore();
          // (2) 귀퉁이 본체
          ctx.save();
          ctx.transform(A00, A10, A01, A11, e, f2);
          cornerClip();
          sheetPath();
          // 같은 각질 텍스처가 귀퉁이와 함께 옮겨지고 늘어남
          ctx.save();
          ctx.globalAlpha = 0.95;
          ctx.fillStyle = onionPattern(w);
          ctx.fill();
          ctx.restore();
          // 접힌 선 쪽은 그늘, 끝으로 갈수록 빛을 받음 / 뒤집혔으면 뒷면이라 더 하얗고 매끈
          const bg = ctx.createLinearGradient(Px, Py, lx, ly);
          if (flipped) {
            bg.addColorStop(0, 'rgba(120, 85, 55, 0.35)');
            bg.addColorStop(0.35, 'rgba(255, 250, 238, 0.35)');
            bg.addColorStop(1, 'rgba(255, 253, 246, 0.5)');
          } else {
            bg.addColorStop(0, 'rgba(90, 60, 35, 0.3)');
            bg.addColorStop(0.5, 'rgba(255, 248, 230, 0.08)');
            bg.addColorStop(1, 'rgba(255, 252, 240, 0.3)');
          }
          ctx.fillStyle = bg;
          ctx.fill();
          if (gripped && w.peelTension > PEEL_TUNING.onion_peel.warnTension) {
            ctx.fillStyle = 'rgba(255, 70, 80, ' + Math.min(0.45, (w.peelTension - PEEL_TUNING.onion_peel.warnTension) * 1.5) + ')';
            ctx.fill();
          }
          ctx.strokeStyle = 'rgba(255, 255, 250, 0.9)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.restore();
          // (3) 접힌 선(아직 붙어 있는 경계) 주름
          ctx.save();
          sheetPath();
          ctx.clip();
          ctx.beginPath();
          ctx.moveTo(Px + ux * big, Py + uy * big);
          ctx.lineTo(Px - ux * big, Py - uy * big);
          ctx.strokeStyle = 'rgba(120, 85, 55, 0.6)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.restore();
          if (w.lifted && !gripped) {
            // 들린 귀퉁이 끝에서 반짝임 → 여기를 핀셋으로 집기
            const pulse = 0.5 + 0.5 * Math.sin(performance.now() / 180);
            ctx.beginPath();
            ctx.arc(Gx, Gy, r * (0.16 + 0.04 * pulse), 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(255, 230, 0, ' + (0.45 + 0.45 * pulse) + ')';
            ctx.lineWidth = 2;
            ctx.stroke();
          }
        }
      }
      // [귀지 결석] 단단한 돌 같은 귀지: 연화제 → 소리굽쇠 진동으로 균열 → 뽑기
      // 젤리 물귀지 / 터진 방울: 반투명 번들번들한 덩어리
      else if (w.type === 'jelly' || w.type === 'jelly_drop') {
        if (IMG.wax_jelly) {
          drawWaxSprite(w, r * 0.95, { sprite: 'wax_jelly', spriteScale: 1.3 });
        } else {
        const wob = 1 + Math.sin(Date.now() / 260 + w.x * 0.05) * 0.03;
        const g = ctx.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.05, 0, 0, r * 1.1);
        g.addColorStop(0, 'rgba(215, 255, 245, 0.92)');
        g.addColorStop(0.6, 'rgba(120, 205, 190, 0.8)');
        g.addColorStop(1, 'rgba(70, 150, 150, 0.75)');
        traceBlob(sh.pts, r * wob, r * 0.84 / wob);
        ctx.fillStyle = g;
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = 'rgba(225, 255, 250, 0.85)';
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(-r * 0.28, -r * 0.3, r * 0.26, r * 0.12, -0.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.fill();
        }
        if (w.type === 'jelly' && w.detached) outlineWaxBlob(w, r, '#00e676', 2, 1, 0.84);
      }
      // 이물 품은 귀지 마개: 갈라질수록 균열이 커지고, 열리면 속이 보임
      else if (w.type === 'plug') {
        paintWaxBody(w, r, { base: w.color, wet: 0.25, dry: 0.6, sx: 1, sy: 0.88, grain: 1.4, sprite: 'wax_big', spriteScale: 1.1 });
        const prog = w.opened ? 1 : 1 - Math.max(0, Math.min(1, w.hp / (w.maxHp || 1)));
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(15, 8, 3, 0.9)';
        ctx.lineWidth = 1 + prog * 2.2;
        sh.cracks.slice(0, 1 + Math.round(prog * 3)).forEach(line => {
          ctx.beginPath();
          line.forEach(([x, y], i) => (i ? ctx.lineTo(x * r * 0.9, y * r * 0.8) : ctx.moveTo(x * r * 0.9, y * r * 0.8)));
          ctx.stroke();
        });
        if (w.opened) {
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 0.42, r * 0.16, 0.5, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(25, 12, 5, 0.85)';
          ctx.fill();
          outlineWaxBlob(w, r, '#00e676', 2, 1, 0.88);
        } else {
          ctx.fillStyle = 'rgba(255, 233, 150, 0.95)';
          ctx.strokeStyle = 'rgba(40, 20, 4, 0.9)';
          ctx.lineWidth = 3;
          ctx.font = 'bold ' + Math.round(r * 0.7) + 'px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.strokeText('❓', 0, 0);
          ctx.fillText('❓', 0, 0);
          ctx.textBaseline = 'alphabetic';
        }
      }
      // 마개 속에서 나온 이물
      else if (w.type === 'trinket') {
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.05, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 250, 235, 0.9)';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#00e676';
        ctx.stroke();
        ctx.font = Math.round(r * 1.4) + 'px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(w.emoji || '❔', 0, 1);
        ctx.textBaseline = 'alphabetic';
      }
      // 부스러기 군집: 사진 한 장 (쓸어 담을수록 옅어짐)
      else if (w.type === 'crumb_pile') {
        const left = w.grainMax ? Math.max(0, w.grains / w.grainMax) : 1;
        ctx.globalAlpha = 0.25 + 0.75 * left;
        if (IMG.wax_crumbs) drawWaxSprite(w, r, { sprite: 'wax_crumbs', spriteScale: 1.7 });
        else sh.speck.slice(0, 40).forEach(pt => { ctx.beginPath(); ctx.arc(pt.x * r, pt.y * r * 0.6, Math.max(1.2, pt.s * r * 0.9), 0, Math.PI * 2); ctx.fillStyle = 'rgba(222, 200, 150, 0.9)'; ctx.fill(); });
        ctx.globalAlpha = 1;
      }
      // 쌍둥이 연결 귀지의 한쪽 덩어리
      else if (w.type === 'twin') {
        paintWaxBody(w, r, { base: w.color, wet: 0.9, dry: 0, sx: 1, sy: 0.82, grain: 0.8, sprite: 'wax_sticky', spriteScale: 1.25 });
        if (!w.linked) outlineWaxBlob(w, r, '#00e676', 2, 1, 0.82);
      }
      // 딱지 귀지: 불리기 전엔 딱 붙어 있고 가장자리에 핏기
      else if (w.type === 'scab') {
        paintWaxBody(w, r * 0.95, { base: '#6e4426', wet: 0.1, dry: 1, sx: 1, sy: 0.82, grain: 1.6, sprite: 'wax_scab', spriteScale: 1.15 });
        sh.speck.slice(0, 7).forEach(pt => {
          ctx.beginPath();
          ctx.arc(pt.x * r * 0.85, pt.y * r * 0.7, Math.max(1.2, r * 0.07), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(150, 30, 28, ${0.35 + 0.4 * pt.a})`;
          ctx.fill();
        });
        if (w.loose) {
          outlineWaxBlob(w, r * 0.95, '#00e676', 2, 1, 0.82);
        } else {
          ctx.restore();
          ctx.save();
          ctx.translate(w.x, w.y - r - 18);
          const pct = Math.min(1, (w.softness || 0) / SCAB_SOFT_MIN);
          ctx.fillStyle = 'rgba(0,0,0,0.75)';
          ctx.fillRect(-45, -8, 90, 16);
          ctx.fillStyle = '#00d2ff';
          ctx.fillRect(-43, -6, 86 * pct, 12);
          ctx.fillStyle = '#fff';
          ctx.font = '10px "JetBrains Mono"';
          ctx.textAlign = 'center';
          ctx.fillText(`💧 불리기 ${Math.round(pct * 100)}%`, 0, 2);
          ctx.restore();
          return;
        }
      }
      else if (w.type === 'stone') {
        const vb = w.vibe || 0;
        if (w.vibing) ctx.translate((Math.random() - 0.5) * 2.6, (Math.random() - 0.5) * 2.6);
        paintWaxBody(w, r * 0.9, { base: '#4a3220', wet: 0.08, dry: 1, sx: 0.95, sy: 0.9, grain: 1.7, sprite: 'wax_chunk', spriteScale: 1.25 });
        outlineWaxBlob(w, r * 0.9, 'rgba(18, 9, 3, 0.9)', 2, 1, 0.9);
        // 균열: 진동으로 쌓인 만큼 길어짐
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        const seeds = [0.3, 1.5, 2.6, 3.7, 4.8, 5.7];
        seeds.forEach((a0, i) => {
          const len = Math.max(0, Math.min(1, vb * 1.25 - i * 0.1));
          if (len <= 0) return;
          ctx.beginPath();
          let px = Math.cos(a0) * r * 0.08, py = Math.sin(a0) * r * 0.08;
          ctx.moveTo(px, py);
          for (let k = 1; k <= 5; k++) {
            const t = k / 5;
            if (t > len) break;
            const a = a0 + (k % 2 ? 0.28 : -0.26);
            px = Math.cos(a) * r * 0.8 * t;
            py = Math.sin(a) * r * 0.75 * t;
            ctx.lineTo(px, py);
          }
          ctx.strokeStyle = 'rgba(12, 5, 1, 0.92)';
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.strokeStyle = 'rgba(255, 238, 205, 0.7)';
          ctx.lineWidth = 1;
          ctx.stroke();
        });
        if (w.loose) {
          outlineWaxBlob(w, r * 0.9, '#00e676', 2, 1, 0.9);
        } else {
          // 연화 정도 / 진동 정도 표시 (화면 좌표로)
          ctx.restore();
          ctx.save();
          ctx.translate(w.x, w.y - r - 20);
          const soft = w.softness || 0;
          const ready = soft >= STONE_TUNING.softMin;
          ctx.fillStyle = 'rgba(0,0,0,0.75)';
          ctx.fillRect(-45, -8, 90, 16);
          ctx.fillStyle = ready ? '#ffb347' : '#00d2ff';
          ctx.fillRect(-43, -6, 86 * (ready ? vb : Math.min(1, soft / STONE_TUNING.softMin)), 12);
          ctx.fillStyle = '#fff';
          ctx.font = '10px "JetBrains Mono"';
          ctx.textAlign = 'center';
          ctx.fillText(ready ? `🔔 진동 ${Math.round(vb * 100)}%` : `💧 연화 ${Math.round(soft)}%`, 0, 2);
          ctx.restore();
          return;
        }
      }
      // 3. [충격 이비인후과] 귓구멍 모형 원통형 주형 대왕귀지
      else if (w.type === 'ear_cast') {
        paintWaxBody(w, r * 0.95, { base: '#5a2f12', wet: 0.12, dry: 1, sx: 0.88, sy: 1.0, grain: 1.5, sprite: 'wax_big', spriteScale: 1.3 });

        // 지층처럼 굳은 띠 (사진 에셋이 없을 때만)
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.84, r * 0.95, 0, 0, Math.PI * 2);
        ctx.clip();
        for (let i = -3; !IMG.wax_big && i <= 3; i++) {
          ctx.beginPath();
          ctx.moveTo(-r, i * r * 0.28);
          ctx.bezierCurveTo(-r * 0.3, i * r * 0.28 - 4, r * 0.3, i * r * 0.28 + 4, r, i * r * 0.28);
          ctx.strokeStyle = 'rgba(20, 8, 2, 0.28)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        ctx.restore();

        // 단단한 암석 표면 크랙(타격 시)
        if (w.crackHp < 100) {
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(-r * 0.4, -r * 0.3);
          ctx.lineTo(-r * 0.1, -r * 0.05);
          ctx.lineTo(r * 0.12, r * 0.02);
          ctx.lineTo(r * 0.3, r * 0.2);
          ctx.strokeStyle = 'rgba(15, 5, 1, 0.9)';
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.strokeStyle = 'rgba(255, 240, 210, 0.85)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        if (w.softness < 100) {
          ctx.restore();
          ctx.save();
          ctx.translate(w.x, w.y - r - 20);
          ctx.fillStyle = 'rgba(0,0,0,0.75)';
          ctx.fillRect(-45, -8, 90, 16);
          ctx.fillStyle = '#00d2ff';
          ctx.fillRect(-43, -6, 86 * (w.softness / 100), 12);
          ctx.fillStyle = '#fff';
          ctx.font = '10px "JetBrains Mono"';
          ctx.textAlign = 'center';
          ctx.fillText(`둘레 연화 ${Math.round(w.softness)}%`, 0, 2);
          ctx.restore();
          return;
        }
      }
      // 4. [고난도] 고막 밀착형 얇은 낙엽 귀지
      else if (w.type === 'eardrum_flake') {
        ctx.globalAlpha = 0.9;
        paintWaxBody(w, r, { base: '#b8823d', wet: 0.45, dry: 0.3, sx: 1, sy: 0.55, grain: 0.8 });
        ctx.globalAlpha = 1;
        const warn = 0.55 + Math.sin(Date.now() * 0.006) * 0.35;
        outlineWaxBlob(w, r, `rgba(255, 61, 113, ${warn})`, 1.6, 1, 0.55);

        ctx.fillStyle = '#ff708f';
        ctx.font = '9.5px "JetBrains Mono"';
        ctx.textAlign = 'center';
        ctx.fillText('⚠️ 고막 밀착 주의', 0, -r - 4);
      }
      // 5. [메디컬 낭종] 화농성 피지 낭종 (염증으로 붉게 부은 융기)
      else if (w.type === 'cyst') {
        // 주변 부은 피부
        const swell = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 1.45);
        swell.addColorStop(0, 'rgba(230, 90, 100, 0.55)');
        swell.addColorStop(1, 'rgba(180, 40, 60, 0)');
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
        ctx.fillStyle = swell;
        ctx.fill();

        // 접촉 그림자
        ctx.save();
        ctx.shadowColor = 'rgba(40, 0, 10, 0.7)';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(r * 0.1, r * 0.16, r * 0.97, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(60, 5, 15, 0.5)';
        ctx.fill();
        ctx.restore();

        // 본체
        const cg = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.05, 0, 0, r);
        cg.addColorStop(0, '#f7b3b0');
        cg.addColorStop(0.35, '#dd6670');
        cg.addColorStop(0.8, '#9b2a45');
        cg.addColorStop(1, '#561325');
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fillStyle = cg;
        ctx.fill();

        // 방사형 혈관
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.clip();
        ctx.lineCap = 'round';
        const veinAng = [0.5, 1.7, 2.9, 4.3, 5.4];
        veinAng.forEach((a, i) => {
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45);
          ctx.quadraticCurveTo(Math.cos(a + 0.5 - i * 0.2) * r * 0.75, Math.sin(a + 0.5 - i * 0.2) * r * 0.75, Math.cos(a + 0.15 * (i % 2 ? 1 : -1)) * r, Math.sin(a + 0.15 * (i % 2 ? 1 : -1)) * r);
          ctx.strokeStyle = 'rgba(100, 15, 35, 0.35)';
          ctx.lineWidth = 0.9;
          ctx.stroke();
        });
        ctx.restore();

        // 고름 머리(화농): 가장자리가 부드럽게 번지는 노란 농
        const pg = ctx.createRadialGradient(-r * 0.05, -r * 0.08, 1, 0, 0, r * 0.38);
        pg.addColorStop(0, 'rgba(255, 252, 215, 0.95)');
        pg.addColorStop(0.55, 'rgba(245, 220, 120, 0.9)');
        pg.addColorStop(1, 'rgba(215, 169, 58, 0)');
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.38, 0, Math.PI * 2);
        ctx.fillStyle = pg;
        ctx.fill();

        // 젖은 광택
        ctx.beginPath();
        ctx.ellipse(-r * 0.4, -r * 0.45, r * 0.26, r * 0.13, -0.6, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(r * 0.42, r * 0.38, r * 0.06, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.fill();

        if (w.sebumLength > 0) {
          const sc = ctx.createLinearGradient(-r * 0.5, 0, r * 0.5, 0);
          sc.addColorStop(0, '#d9b95a');
          sc.addColorStop(0.4, '#fff6b8');
          sc.addColorStop(1, '#c9a443');
          ctx.beginPath();
          ctx.ellipse(0, -w.sebumLength * 0.6, r * 0.5, Math.max(1, w.sebumLength * 0.7), 0, 0, Math.PI * 2);
          ctx.fillStyle = sc;
          ctx.fill();
        }
      }
      // 6. [이진균증] 흑색 곰팡이 포자 군락 (융단처럼 퍼진 곰팡이)
      else if (w.type === 'fungi_spore') {
        const halo = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.2);
        halo.addColorStop(0, 'rgba(25, 28, 34, 0.75)');
        halo.addColorStop(0.7, 'rgba(45, 50, 55, 0.35)');
        halo.addColorStop(1, 'rgba(45, 50, 55, 0)');
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.2, 0, Math.PI * 2);
        ctx.fillStyle = halo;
        ctx.fill();

        // 균사(실처럼 뻗은 곰팡이 실)
        ctx.lineCap = 'round';
        sh.hairs.forEach(h => {
          ctx.beginPath();
          ctx.moveTo(Math.cos(h.a) * r * 0.3, Math.sin(h.a) * r * 0.3);
          ctx.quadraticCurveTo(
            Math.cos(h.a + h.bend * 0.4) * r * 0.75, Math.sin(h.a + h.bend * 0.4) * r * 0.75,
            Math.cos(h.a + h.bend * 0.2) * r * (0.9 + h.len * 0.2), Math.sin(h.a + h.bend * 0.2) * r * (0.9 + h.len * 0.2)
          );
          ctx.strokeStyle = 'rgba(95, 105, 92, 0.55)';
          ctx.lineWidth = 0.9;
          ctx.stroke();
        });

        // 포자 알갱이
        sh.speck.forEach(p => {
          ctx.beginPath();
          ctx.arc(p.x * r * 0.95, p.y * r * 0.95, Math.max(0.8, p.s * r * 1.5), 0, Math.PI * 2);
          ctx.fillStyle = p.dark ? `rgba(10, 11, 15, ${0.5 + p.a * 0.4})` : `rgba(100, 112, 98, ${p.a * 0.7})`;
          ctx.fill();
        });

        // 벨벳 중심부
        const vg = ctx.createRadialGradient(-r * 0.15, -r * 0.15, 1, 0, 0, r * 0.55);
        vg.addColorStop(0, '#454a52');
        vg.addColorStop(0.6, '#1d2026');
        vg.addColorStop(1, 'rgba(12, 13, 17, 0.9)');
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2);
        ctx.fillStyle = vg;
        ctx.fill();

        ctx.beginPath();
        ctx.ellipse(-r * 0.2, -r * 0.24, r * 0.16, r * 0.08, -0.6, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(190, 200, 205, 0.3)';
        ctx.fill();
      }
      // 7. 일반 귀지 / 파편 (건조한 조각 ~ 끈적한 젖은 귀지 ~ 피지)
      else {
        let look;
        switch (w.type) {
          case 'flake':
            look = { base: shade(w.color, 0.08), wet: 0.12, dry: 0.7, sx: 1, sy: 0.7, grain: 1.2, sprite: w.spriteKey || 'wax_dry', spriteScale: 1.15 };
            break;
          case 'crumb':
            look = { base: w.color, wet: 0.05, dry: 0.95, sx: 1, sy: 0.85, grain: 1.7, sprite: w.spriteKey || 'wax_dry', spriteScale: 1.05 };
            break;
          case 'sticky':
            look = { base: w.color, wet: 0.95, dry: 0, sx: 1, sy: 0.8, grain: 0.8, sprite: w.spriteKey || 'wax_sticky', spriteScale: 1.25 };
            break;
          case 'sebum':
            look = { base: w.color, wet: 0.85, dry: 0, sx: 1, sy: 0.82, grain: 0.7 };
            break;
          default:
            look = { base: w.color, wet: 0.35, dry: 0.3, sx: 1, sy: 0.8, grain: 1, sprite: 'wax_wet', spriteScale: 1.2 };
        }
        paintWaxBody(w, r, look);

        // 끈적한 귀지: 늘어진 실 가닥 (사진 에셋에는 이미 포함)
        if (w.type === 'sticky' && !IMG.wax_sticky) {
          ctx.lineCap = 'round';
          for (let i = 0; i < 3; i++) {
            const a = 0.9 + i * 0.9;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.6);
            ctx.quadraticCurveTo(Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.0, Math.cos(a + 0.2) * r * 1.35, Math.sin(a + 0.2) * r * 1.2);
            ctx.strokeStyle = shade(w.color, -0.1);
            ctx.lineWidth = 1.6;
            ctx.stroke();
          }
        }

        if (w.detached && !(look.sprite && IMG[look.sprite])) {
          outlineWaxBlob(w, r, '#00e676', 2, 1, look.sy);
        }
      }

      // 겹겹 시트: 남은 겹 수 표시
      if (w.type === 'onion_peel' && (w.layers || 1) > 1 && !w.detached) {
        ctx.fillStyle = 'rgba(255, 233, 150, 0.95)';
        ctx.strokeStyle = 'rgba(40, 20, 4, 0.9)';
        ctx.lineWidth = 3;
        ctx.font = 'bold 12px "JetBrains Mono"';
        ctx.textAlign = 'center';
        ctx.strokeText('🧅 ×' + w.layers, 0, -r * 0.62 - 8);
        ctx.fillText('🧅 ×' + w.layers, 0, -r * 0.62 - 8);
      }
      // 미끄러운 귀지: 붙이기 전엔 도망감
      if (w.type === 'slick' && !w.stuck && !w.detached) {
        ctx.fillStyle = 'rgba(190, 235, 255, 0.95)';
        ctx.strokeStyle = 'rgba(8, 22, 40, 0.9)';
        ctx.lineWidth = 3;
        ctx.font = 'bold 12px "JetBrains Mono"';
        ctx.textAlign = 'center';
        ctx.strokeText('💦 미끌', 0, -r * 0.9 - 8);
        ctx.fillText('💦 미끌', 0, -r * 0.9 - 8);
      }
      // 번지는 곰팡이: 단계 표시
      if (w.creep && !w.detached) {
        const need = 1 + (w.level || 0);
        const tag = '🦠 ' + (w.wipes || 0) + '/' + need + (w.level >= MOLD_TUNING.maxLevel ? '' : ' ↗');
        ctx.fillStyle = 'rgba(190, 235, 120, 0.95)';
        ctx.strokeStyle = 'rgba(15, 25, 5, 0.9)';
        ctx.lineWidth = 3;
        ctx.font = 'bold 12px "JetBrains Mono"';
        ctx.textAlign = 'center';
        ctx.strokeText(tag, 0, -r * 1.25 - 6);
        ctx.fillText(tag, 0, -r * 1.25 - 6);
      }

      ctx.restore();
    });
  }

  // --- 도구 커서 렌더링 ---
  function drawToolCursor() {
    if (gamePhase === 'relax' || gamePhase === 'closeup') return; // 1단계·클로즈업은 손가락으로 든 큰 도구를 따로 그림
    if (!mouse.isInside) return;

    ctx.save();
    ctx.translate(mouse.x, mouse.y);

    switch (activeTool) {
      case 'cloud_knife': // 🪒 구름칼 면도
        ctx.rotate(-Math.PI / 4);
        ctx.fillStyle = '#adb5bd';
        ctx.fillRect(-2, 10, 4, 75);
        ctx.beginPath();
        ctx.moveTo(-12, 10);
        ctx.lineTo(12, 10);
        ctx.lineTo(8, -12);
        ctx.lineTo(-8, -12);
        ctx.closePath();
        ctx.fillStyle = '#e9ecef';
        ctx.shadowColor = 'rgba(255,255,255,0.7)';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        break;

      case 'roller': // 🪵 편백나무 롤러 마사지봉
        ctx.fillStyle = '#b08968';
        ctx.fillRect(-3, 10, 6, 70);
        ctx.beginPath();
        ctx.ellipse(0, -6, 15, 8, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#ddb892';
        ctx.fill();
        ctx.strokeStyle = '#7f5539';
        ctx.lineWidth = 2;
        ctx.stroke();
        break;

      case 'foam_brush': // 🫧 대만식 버블 폼 브러시
        ctx.rotate(-Math.PI / 6);
        ctx.fillStyle = '#d4a373';
        ctx.fillRect(-3, 15, 6, 65);
        ctx.fillStyle = '#e9ecef';
        ctx.fillRect(-5, 5, 10, 12);
        ctx.beginPath();
        ctx.ellipse(0, -6, 12, 16, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = 'rgba(255,255,255,0.8)';
        ctx.shadowBlur = 10;
        ctx.fill();
        break;

      case 'guasha': // 🪨 옥 괄사 스톤
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(0, -25);
        ctx.bezierCurveTo(20, -20, 26, 15, 0, 28);
        ctx.bezierCurveTo(-15, 18, -18, -15, 0, -25);
        ctx.closePath();
        const jadeGrad = ctx.createLinearGradient(-15, -25, 25, 25);
        jadeGrad.addColorStop(0, '#52b788');
        jadeGrad.addColorStop(0.5, '#74c69d');
        jadeGrad.addColorStop(1, '#2d6a4f');
        ctx.fillStyle = jadeGrad;
        ctx.fill();
        ctx.strokeStyle = '#b7e4c7';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        break;

      case 'feather': // 🪶 채이르 공작새 깃털
        ctx.rotate(Math.PI / 6);
        ctx.beginPath();
        ctx.ellipse(0, 0, 14, 28, 0, 0, Math.PI * 2);
        const featherGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 25);
        featherGrad.addColorStop(0, '#f8f9fa');
        featherGrad.addColorStop(0.7, '#d0ebff');
        featherGrad.addColorStop(1, 'rgba(165, 216, 255, 0.2)');
        ctx.fillStyle = featherGrad;
        ctx.fill();
        ctx.strokeStyle = '#adb5bd';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -25);
        ctx.lineTo(0, 60);
        ctx.stroke();
        break;

      case 'scissors': // ✂️ 미세 의료 가위
        ctx.strokeStyle = '#ced4da';
        ctx.lineWidth = 2.5;
        const sAngle = mouse.isDown ? 0.05 : 0.25;
        ctx.beginPath();
        ctx.moveTo(-15, 45);
        ctx.lineTo(0, 10);
        ctx.lineTo(Math.sin(sAngle) * 25, -25);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(15, 45);
        ctx.lineTo(0, 10);
        ctx.lineTo(Math.sin(-sAngle) * 25, -25);
        ctx.stroke();
        break;

      case 'pick': // 🥄 귀이개
        ctx.rotate(-Math.PI / 4);
        ctx.fillStyle = '#d0d7de';
        ctx.fillRect(-3, 0, 6, 90);
        ctx.beginPath();
        ctx.ellipse(0, 0, 7, 12, 0, 0, Math.PI);
        ctx.fillStyle = '#b0b8c0';
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        break;

      case 'extractor': // 🔘 피지/낭종 압출기
        ctx.fillStyle = '#c5d0db';
        ctx.fillRect(-2, 10, 4, 80);
        ctx.beginPath();
        ctx.arc(0, 0, 9, 0, Math.PI * 2);
        ctx.strokeStyle = mouse.isDown ? '#ff3d71' : '#00d2ff';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        break;

      case 'tweezers': // 🤏 악어 핀셋
        const isGripping = !!grippedWax;
        const spread = isGripping ? 3 : 8;
        ctx.strokeStyle = '#c5d0db';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-spread, 0);
        ctx.lineTo(-spread * 2.2, 70);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(spread, 0);
        ctx.lineTo(spread * 2.2, 70);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 3, 0, Math.PI * 2);
        ctx.fillStyle = isGripping ? '#00e676' : '#00d2ff';
        ctx.fill();
        break;

      case 'drops': // 💧 연화제 스포이트
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-8, 35);
        ctx.lineTo(8, 35);
        ctx.closePath();
        ctx.fillStyle = remainingDropsAmmo > 0 ? 'rgba(0, 210, 255, 0.6)' : 'rgba(255, 61, 113, 0.4)';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -3, 4, 0, Math.PI * 2);
        ctx.fillStyle = remainingDropsAmmo > 0 ? '#00d2ff' : '#ff3d71';
        ctx.fill();
        break;

      case 'suction': // 💨 석션 진공관
        ctx.beginPath();
        ctx.ellipse(0, 0, 10, 6, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#343a40';
        ctx.fill();
        ctx.strokeStyle = mouse.isDown ? '#00d2ff' : '#adb5bd';
        ctx.lineWidth = 2;
        ctx.stroke();
        break;

      case 'cotton': { // 🧻 소독솜 (핀셋으로 집은 알코올 솜뭉치)
        ctx.rotate(-Math.PI / 5);
        ctx.strokeStyle = '#c9ced4';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-3, 10); ctx.lineTo(-6, 85);
        ctx.moveTo(3, 10); ctx.lineTo(6, 85);
        ctx.stroke();
        const cg = ctx.createRadialGradient(-4, -6, 2, 0, 0, 18);
        cg.addColorStop(0, '#ffffff');
        cg.addColorStop(0.7, '#f1f3f5');
        cg.addColorStop(1, '#d6dde4');
        ctx.fillStyle = cg;
        ctx.shadowColor = 'rgba(255,255,255,0.6)';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        for (let k = 0; k < 7; k++) {
          const a = (k / 7) * Math.PI * 2;
          ctx.moveTo(Math.cos(a) * 9 + 8, Math.sin(a) * 9);
          ctx.arc(Math.cos(a) * 9, Math.sin(a) * 9, 8, 0, Math.PI * 2);
        }
        ctx.fill();
        break;
      }

      case 'swab': // 🥢 소독 미스트 & 대형 면봉
        ctx.rotate(-Math.PI / 4);
        ctx.fillStyle = '#f8f9fa';
        ctx.fillRect(-2, 12, 4, 80);
        ctx.beginPath();
        ctx.ellipse(0, 0, 9, 14, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = 'rgba(255,255,255,0.8)';
        ctx.shadowBlur = 8;
        ctx.fill();
        break;

      case 'tuning_fork': // 🔔 소리굽쇠 진동침
        ctx.fillStyle = '#ced4da';
        ctx.fillRect(-1.5, 0, 3, 70);
        ctx.strokeStyle = '#e9ecef';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-10, -25);
        ctx.lineTo(-10, -5);
        ctx.bezierCurveTo(-10, 5, 10, 5, 10, -5);
        ctx.lineTo(10, -25);
        ctx.stroke();
        break;
    }

    ctx.restore();
  }

  // --- 파티클 갱신 ---
  function updateAndDrawParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.15;
      p.alpha -= 0.02;
      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      b.y -= b.speed;
      b.alpha -= 0.025;
      b.size += 0.1;
      if (b.alpha <= 0) {
        bubbles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = b.alpha;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.fillStyle = 'rgba(0, 210, 255, 0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    for (let i = blings.length - 1; i >= 0; i--) {
      const bl = blings[i];
      bl.scale += 0.05;
      bl.alpha -= 0.025;
      if (bl.alpha <= 0) {
        blings.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = bl.alpha;
      ctx.fillStyle = '#ffffff';
      ctx.translate(bl.x, bl.y);
      ctx.scale(bl.scale, bl.scale);
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(2, -2);
      ctx.lineTo(8, 0);
      ctx.lineTo(2, 2);
      ctx.lineTo(0, 8);
      ctx.lineTo(-2, 2);
      ctx.lineTo(-8, 0);
      ctx.lineTo(-2, -2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 소리굽쇠 공명 파문
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += 1.6;
      rp.a -= 0.012;
      if (rp.a <= 0) {
        ripples.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.strokeStyle = `rgba(170, 220, 255, ${rp.a})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = tingles.length - 1; i >= 0; i--) {
      const t = tingles[i];
      t.x += t.vx;
      t.y += t.vy;
      t.vx *= 0.95;
      t.vy *= 0.95;
      t.alpha -= 0.015;
      if (t.alpha <= 0) {
        tingles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = t.alpha;
      ctx.fillStyle = t.color;
      ctx.beginPath();
      const s = t.size;
      ctx.moveTo(t.x, t.y - s);
      ctx.lineTo(t.x + s * 0.6, t.y);
      ctx.lineTo(t.x, t.y + s);
      ctx.lineTo(t.x - s * 0.6, t.y);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  // --- 도구 물리 상호작용 루프 ---
  // 귀지 결석: 연화제로 살짝 녹인 뒤 소리굽쇠를 꾹 대고 있으면 균열이 자라 갈라짐 (손을 떼면 서서히 식음)
  const STONE_TUNING = { softMin: 30, vibeMs: 2400, decayMs: 7000 };
  let lastStoneT = 0;

  // 번지는 곰팡이: 가만히 두면 단계가 올라 커지고, 닦아야 하는 횟수(획)가 늘어남
  const MOLD_TUNING = { growMs: 9000, maxLevel: 2, growK: 0.28 };
  let lastMoldT = 0, swabStroke = 0;
  const SCAB_SOFT_MIN = 70;   // 딱지: 이만큼 불려야 떼어낼 수 있음 (연화제 2방울)

  function distToSeg(px, py, a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / l2));
    return Math.hypot(px - (a.x + dx * t), py - (a.y + dy * t));
  }
  function twinPartner(w) {
    return w.twinKey ? currentWaxes.find(x => x !== w && x.twinKey === w.twinKey && !x.isRemoved) : null;
  }
  // 이어진 쌍둥이 한쪽을 끌면 짝이 가닥 길이만큼만 끌려옴
  function dragTwinPartner(g) {
    const p = twinPartner(g);
    if (!p || !p.linked) return;
    const L = g.strandLen || p.strandLen;
    if (!L) return;
    const d = Math.hypot(g.x - p.x, g.y - p.y);
    if (d > L) { const k = (d - L) / d; p.x += (g.x - p.x) * k; p.y += (g.y - p.y) * k; }
  }
  // 이어진 채로 한쪽을 뽑아 내면 짝이 뜯겨서 부스러기로 흩어짐
  function twinYank(w) {
    if (!w || w.type !== 'twin' || !w.linked) return;
    const p = twinPartner(w);
    w.linked = false;
    if (!p || !p.linked) return;
    p.linked = false;
    p.isRemoved = true;
    for (let i = 0; i < 3; i++) {
      const a = Math.random() * Math.PI * 2;
      spawnPiece(p, { type: 'crumb', x: p.x + Math.cos(a) * 14, y: p.y + Math.sin(a) * 14, size: 20, color: '#a9784a', hp: 0, maxHp: 0,
        weight: Math.round((p.weight / 3) * 100) / 100, twinKey: undefined, linked: false });
    }
    pain = Math.min(100, pain + 18);
    updatePainUI();
    window.asmrAudio.playPeelTear();
    window.asmrAudio.playOuch();
    buzz([40, 30, 40]);
    peelBurst(p.x, p.y, 'rgba(120, 80, 40, 0.9)', 8, 4);
    showFloatingFeedback('가닥이 당겨져 짝이 부서졌다! 💢', p.x, p.y - 25, '#ff3d71');
    showDialog('이어진 채로 뽑으면 짝이 뜯겨 부스러기가 돼요! 다음엔 ✂️ 가위로 가닥을 먼저 자르세요. 💨 부스러기는 흡입기로', 4200);
    updateCleanProgress();
  }
  function updateMolds(now) {
    const dt = lastMoldT ? Math.min(100, now - lastMoldT) : 16;
    lastMoldT = now;
    const M = MOLD_TUNING;
    currentWaxes.forEach(w => {
      if (!w.creep || w.type !== 'fungi_spore' || w.isRemoved || w.detached) return;
      if ((w.level || 0) < M.maxLevel) {
        w.creepT = (w.creepT || 0) + dt;
        if (w.creepT >= M.growMs) {
          w.creepT = 0;
          w.level = (w.level || 0) + 1;
          showFloatingFeedback('🦠 곰팡이가 번졌어요! 더 닦아야 해요', w.x, w.y - w.size * 0.7, '#9bc53d');
          buzz([30]);
        }
      }
      const target = w.baseSize * (1 + M.growK * (w.level || 0));
      w.size += (target - w.size) * 0.08;
    });
  }

  // 새 조각(젤리 방울·이물)을 만들어 귀지 목록에 추가
  function spawnPiece(from, over) {
    const piece = Object.assign({}, from, { _shape: undefined, id: 'piece-' + Date.now() + '-' + Math.floor(Math.random() * 1e5),
      isRemoved: false, extracted: false, detached: true, scale: 1.3, angle: 0 }, over);
    currentWaxes.push(piece);
    totalItemsCount++;
    return piece;
  }

  // 젤리 물귀지를 핀셋으로 집으면 터져서 작은 방울로 흩어짐 (방울마다 따로 빨아들여야 함)
  function burstJelly(w) {
    const n = 3;
    w.isRemoved = true;
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n + Math.random() * 0.8;
      const d = w.size * 0.45 + Math.random() * 12;
      spawnPiece(w, { type: 'jelly_drop', x: w.x + Math.cos(a) * d, y: w.y + Math.sin(a) * d, size: 17, hp: 0, maxHp: 0,
        weight: Math.round((w.weight / n) * 100) / 100 });
    }
    window.asmrAudio.playPop(1.1);
    buzz([30]);
    peelBurst(w.x, w.y, 'rgba(150, 225, 205, 0.9)', 10, 4);
    showFloatingFeedback('찍! 젤리가 터졌다 💦', w.x, w.y - 25, '#7fe0c8');
    showDialog('젤리가 터져 방울로 흩어졌어요! 💨 흡입기로 방울마다 빨아들이세요 (다음엔 🥄로 떠서 통째로 흡입!)', 4200);
    updateCleanProgress();
  }

  // 이물 품은 귀지 마개가 갈라지면 속에서 작은 물건이 나옴
  function openPlug(w) {
    const t = TRINKETS[Math.floor(Math.random() * TRINKETS.length)];
    w.opened = true;
    w.detached = true;
    spawnPiece(w, { type: 'trinket', emoji: t.e, trinketName: t.name, x: w.x + w.size * 0.3, y: w.y - w.size * 0.25,
      size: 30, hp: 0, maxHp: 0, weight: PLUG_TRINKET_WEIGHT });
    window.asmrAudio.playPop(1.3);
    buzz([40, 25, 40]);
    peelBurst(w.x, w.y, 'rgba(90, 60, 30, 0.9)', 10, 4);
    showFloatingFeedback(`쩍! 속에서 ${t.e} ${t.name}이(가) 나왔다!`, w.x, w.y - 35, '#ffe600');
    showDialog(`귀지 마개 속에 ${t.e} ${t.name}이(가) 들어 있었어요! 🤏 마개와 이물을 각각 뽑아내세요`, 4200);
    updateCleanProgress();
  }
  function updateStones(now) {
    const dt = lastStoneT ? Math.min(100, now - lastStoneT) : 16;
    lastStoneT = now;
    const S = STONE_TUNING;
    currentWaxes.forEach(w => {
      if (w.type !== 'stone' || w.isRemoved || w.detached) return;
      w.vibing = false;
      if (w.loose) return;
      const on = activeTool === 'tuning_fork' && mouse.isDown && Math.hypot(mouse.x - w.x, mouse.y - w.y) < w.size * 0.9;
      if (on) {
        if ((w.softness || 0) < S.softMin) {
          if (now - (w.hintAt || 0) > 2600) { w.hintAt = now; showDialog('아직 너무 단단해서 진동이 안 먹혀요! 💧 연화제를 먼저 1방울 떨어뜨려 주세요'); }
          return;
        }
        if (!w.vibeMoved) { if (!consumeMove()) return; w.vibeMoved = true; }
        w.vibing = true;
        w.vibe = Math.min(1, (w.vibe || 0) + dt / S.vibeMs);
        if (now - (w.crackAt || 0) > 420) { w.crackAt = now; window.asmrAudio.playCrack(); }
        if (Math.random() < 0.5) peelBurst(w.x + (Math.random() - 0.5) * w.size * 0.6, w.y + (Math.random() - 0.5) * w.size * 0.6, 'rgba(90, 60, 30, 0.9)', 1, 2);
        if (w.vibe >= 1) {
          w.loose = true;
          w.castProgress = 0;
          w.homeX = w.x;
          w.homeY = w.y;
          const t = performance.now();
          shakeUntil = t + 260; shakeAmp = 3;
          buzz([40, 30, 40]);
          showFloatingFeedback('쩍! 균열이 갈라졌다 🪨 핀셋으로 잡고 천천히 뽑으세요', w.x, w.y - 40, '#00e676');
        }
      } else if ((w.vibe || 0) > 0) {
        w.vibe = Math.max(0, w.vibe - dt / S.decayMs);
      }
    });
  }

  function handleToolInteraction() {
    const now = Date.now();
    const rect = canvas.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;

    if (gamePhase === 'closeup') { updateCloseup(rect); return; }

    // ==========================================
    // 1단계: 외이(Outer Ear) 마사지 스파 페이즈
    // ==========================================
    if (gamePhase === 'relax') {
      // 피부 눌림 추적 & 홍조 서서히 가라앉음
      const earPt = mouseToEar(rect);
      skinPress.x += (earPt.x - skinPress.x) * 0.5;
      skinPress.y += (earPt.y - skinPress.y) * 0.5;
      const pressTarget = (mouse.isDown && mouse.isInside && activeTool !== 'tuning_fork' && activeTool !== 'tweezers' && inEar(earPt.x, earPt.y)) ? 1 : 0;
      // [핀셋] 굵은 털 뽑는 중
      if (grippedHair) updateHairPull(earPt);
      else updateHairLatch(earPt);
      skinPress.depth += (pressTarget - skinPress.depth) * 0.25;
      for (let i = skinFlush.length - 1; i >= 0; i--) {
        skinFlush[i].a -= 0.0003;
        if (skinFlush[i].a <= 0.015) skinFlush.splice(i, 1);
      }
      // 도구를 손에 들기 전이거나, 파우치를 만지는 중이면 시술 동작 없음
      if (!relaxHeld || pickAnim || relaxPouchPress) { skinPress.depth *= 0.75; return; }

      // 7. [소리굽쇠 진동침] 🔔 꾹 누르고 있으면 공명 진동 (이동 불필요)
      if (mouse.isDown && activeTool === 'tuning_fork') {
        if (now - lastForkTick > 110) {
          lastForkTick = now;
          progressMission('tuning_fork', 1);
          if (inEar(earPt.x, earPt.y)) addFlush(earPt.x, earPt.y, 0.03);
          if (Math.random() < 0.4) {
            tingles.push({
              x: mouse.x + (Math.random() - 0.5) * 25,
              y: mouse.y + (Math.random() - 0.5) * 25,
              vx: (Math.random() - 0.5) * 3,
              vy: -1 - Math.random() * 2,
              size: 3 + Math.random() * 4,
              alpha: 1.0,
              color: ['#00d2ff', '#c084fc', '#ffffff'][Math.floor(Math.random() * 3)]
            });
          }
        }
        if (now - lastForkSound > 2200) {
          lastForkSound = now;
          window.asmrAudio.playVibrationNeedle();
        }
        if (ripples.length < 6 && (!ripples.length || ripples[ripples.length - 1].r > 22)) {
          ripples.push({ x: mouse.x, y: mouse.y, r: 8, a: 0.6 });
        }
      }

      if (mouse.isDown) {
        const moveDist = Math.hypot(mouse.x - mouse.prevX, mouse.y - mouse.prevY);
        if (moveDist > 1.8) {
          // 1. [구름칼 면도] 🪒
          if (activeTool === 'cloud_knife') {
            progressMission('cloud_knife', 1);
            // 귓구멍 안에서는 칼을 빙글빙글 돌리며 털을 깎음
            if (Math.hypot(earPt.x - EAR_CANAL.x, earPt.y - EAR_CANAL.y) < EAR_CANAL.r) {
              knifeSpin += moveDist * 0.12;
              shaveCanalHairs(earPt);
            }

            if (now - lastRazorSoundTime > 95) {
              window.asmrAudio.playCloudKnifeShave();
              lastRazorSoundTime = now;
            }

            if (Math.random() < 0.4) {
              particles.push({
                x: mouse.x + (Math.random() - 0.5) * 10,
                y: mouse.y + (Math.random() - 0.5) * 10,
                vx: (Math.random() - 0.5) * 2,
                vy: 1 + Math.random() * 2,
                size: 1 + Math.random() * 2,
                color: 'rgba(255, 240, 230, 0.8)',
                alpha: 0.9
              });
            }

            if (Math.random() < 0.03) {
              showDialog('구름칼로 귓바퀴를 밀어주니 사각사각 소름 돋게 시원해요.. 🪒');
            }
          }
          // 2. [편백 롤러] 🪵
          else if (activeTool === 'roller') {
            progressMission('roller', 1);

            if (now - lastRollerSoundTime > 115) {
              window.asmrAudio.playRollerRoll();
              lastRollerSoundTime = now;
            }

            if (Math.random() < 0.03) {
              showDialog('편백나무 롤러로 드르륵 굴리니 림프가 확 풀려요.. 🪵');
            }
          }
          // 3. [버블 폼 브러시] 🫧
          else if (activeTool === 'foam_brush') {
            progressMission('foam_brush', 1);

            if (now - lastFoamSoundTime > 110) {
              window.asmrAudio.playBubbleFoam();
              lastFoamSoundTime = now;
            }

            const earScale = Math.min(rect.width, rect.height) / 460;
            const ex = (mouse.x - cx) / earScale;
            const ey = (mouse.y - cy) / earScale;
            if (foamLather.length < 90) {
              foamLather.push({
                x: ex + (Math.random() - 0.5) * 14,
                y: ey + (Math.random() - 0.5) * 14,
                size: 6 + Math.random() * 8,
                alpha: 0.9
              });
            }

            // 거품 도포가 끝나면 소독솜으로 닦으라고 안내
            const foamM = currentMissions.find(m => m.id === 'm_foam');
            if (!foamWipeHinted && foamM && foamM.done && currentMissions.some(m => m.id === 'm_wipe')) {
              foamWipeHinted = true;
              showDialog('거품이 충분히 올라갔어요! 이제 🧻 소독솜으로 거품을 깨끗이 닦아주세요.');
            }
            updateWipeMission();
          }
          // 3-1. [소독솜] 🧻 버블 폼 거품 닦아내기
          else if (activeTool === 'cotton') {
            let touched = false;
            for (let i = foamLather.length - 1; i >= 0; i--) {
              const f = foamLather[i];
              if (Math.hypot(f.x - earPt.x, f.y - earPt.y) < 24 + f.size) {
                touched = true;
                f.alpha -= 0.3;
                if (f.alpha <= 0.08) {
                  foamLather.splice(i, 1);
                  foamWiped++;
                }
              }
            }
            if (touched && now - lastFoamSoundTime > 140) {
              window.asmrAudio.playSwabRub();
              lastFoamSoundTime = now;
            }
            if (!foamLather.length && !foamWiped && Math.random() < 0.02) {
              showDialog('닦을 거품이 없어요. 먼저 🫧 버블 폼 브러시로 거품을 올려주세요.');
            }
            updateWipeMission();
          }
          // 4. [옥 괄사 스톤] 🪨
          else if (activeTool === 'guasha') {
            progressMission('guasha', 1);

            if (now - lastGuaShaSoundTime > 140) {
              window.asmrAudio.playGuaShaScrape();
              lastGuaShaSoundTime = now;
            }
          }
          // 5. [공작새 깃털] 🪶
          else if (activeTool === 'feather') {
            progressMission('feather', 1);

            if (now - lastFeatherSoundTime > 130) {
              window.asmrAudio.playFeatherRustle();
              lastFeatherSoundTime = now;
            }
          }

          // 6. [말총 귀솔] 🌾 귓구멍에 넣고 빙글빙글 → 귓속 이완 + 각질 털어내기
          else if (activeTool === 'ear_brush') {
            const dCanal = Math.hypot(earPt.x - EAR_CANAL.x, earPt.y - EAR_CANAL.y);
            earBrushSpin += moveDist * 0.09;
            if (dCanal < EAR_CANAL.r) {
              earBrushIn = Math.min(1, earBrushIn + 0.15);
              progressMission('ear_brush', 1);
              tension = Math.max(0, tension - 0.04);
              if (now - lastFeatherSoundTime > 120) {
                window.asmrAudio.playFeatherRustle();
                lastFeatherSoundTime = now;
              }
              // 귓속에서 털려 나오는 고운 각질 가루
              if (Math.random() < 0.35) {
                particles.push({
                  x: mouse.x + (Math.random() - 0.5) * 16, y: mouse.y + (Math.random() - 0.5) * 16,
                  vx: (Math.random() - 0.5) * 2.2, vy: -0.4 + Math.random() * 1.4,
                  size: 0.8 + Math.random() * 1.4, color: 'rgba(250, 238, 215, 0.95)', alpha: 0.9
                });
              }
              shedFlakes(earPt, 30);
              if (Math.random() < 0.025) showDialog('귓속을 말총으로 빙글빙글~ 사르르 풀리면서 졸음이 와요.. 🌾');
            } else if (Math.random() < 0.02) {
              showDialog('말총 귀솔은 귓구멍 안쪽에 살짝 넣고 빙글빙글 돌려 주세요 🌾');
            }
          }

          // 문지른 자리 홍조 + 솜털/각질 제거
          if (inEar(earPt.x, earPt.y)) {
            addFlush(earPt.x, earPt.y, FLUSH_STRENGTH[activeTool] || 0.03);
            if (activeTool === 'cloud_knife') shaveVellus(earPt);
            if (activeTool === 'cloud_knife' || activeTool === 'guasha') shedFlakes(earPt);
          }

          if (tension <= 0) {
            startZoomTransition();
          }
        }
      }
      return;
    }

    if (gamePhase !== 'procedure') return;

    // ==========================================
    // 2단계: 정밀 시술 페이즈 (7대 특수 케이스)
    // ==========================================
    const canalRadius = Math.min(cx, cy) * 0.82;
    const distFromCenter = Math.hypot(mouse.x - cx, mouse.y - cy);

    updateStones(now);
    updateMolds(now);

    // 고막 밀착 케이스의 경우 고막(중앙) 과도 자극 시 통증
    if (distFromCenter < 25 && activeTool === 'pick') {
      pain = Math.min(100, pain + 0.8);
      updatePainUI();
      if (now - lastScrapeSoundTime > 200) {
        window.asmrAudio.playOuch();
        lastScrapeSoundTime = now;
      }
    }

    if (mouse.isDown && distFromCenter > canalRadius * 0.94 && activeTool !== 'swab' && activeTool !== 'tuning_fork') {
      pain = Math.min(100, pain + 0.35);
      updatePainUI();
      if (now - lastScrapeSoundTime > 250) {
        window.asmrAudio.playOuch();
        lastScrapeSoundTime = now;
      }
    }

    if (pain > 0) {
      pain = Math.max(0, pain - 0.03);
      updatePainUI();
    }

    // 1. [미세 의료 가위] ✂️ 귓털 자르기
    if (activeTool === 'scissors' && mouse.isDown) {
      currentWaxes.forEach(w => {
        if (w.isRemoved || w.type !== 'hairy_tangle' || w.hairCut) return;
        const dist = Math.hypot(mouse.x - w.x, mouse.y - w.y);
        if (dist < w.size * 1.1) {
          if (!consumeMove()) return;
          w.hairCut = true;
          w.detached = true; // 털이 잘리면 분리 가능!
          window.asmrAudio.playScissorSnip();
          showFloatingFeedback('싹둑! 엉킨 귓털 절단 ✂️', w.x, w.y - 25, '#00e676');
          showDialog('엉킨 털을 잘라냈습니다! 이제 악어 핀셋으로 집어내세요.');
        }
      });
    }

    // 1b. [미세 의료 가위] 쌍둥이 연결 귀지의 가닥 자르기
    if (activeTool === 'scissors' && mouse.isDown) {
      const doneKeys = {};
      currentWaxes.forEach(w => {
        if (w.type !== 'twin' || !w.linked || w.isRemoved || doneKeys[w.twinKey]) return;
        const pr = twinPartner(w);
        if (!pr || !pr.linked) return;
        doneKeys[w.twinKey] = true;
        if (distToSeg(mouse.x, mouse.y, w, pr) < 20) {
          if (!consumeMove()) return;
          w.linked = false;
          pr.linked = false;
          window.asmrAudio.playScissorSnip();
          showFloatingFeedback('싹둑! 가닥을 잘랐다 ✂️', mouse.x, mouse.y - 25, '#00e676');
          showDialog('가닥이 끊어졌어요! 이제 🤏 핀셋으로 하나씩 뽑아내세요.');
        }
      });
    }

    // 2. [귀이개] 🥄
    if (activeTool === 'pick' && mouse.isDown) {
      const moveDist = Math.hypot(mouse.x - mouse.prevX, mouse.y - mouse.prevY);
      if (moveDist > 1.2) {
        currentWaxes.forEach(w => {
          if (w.isRemoved || w.detached) return;

          if (w.type === 'stone') {
            if (Math.hypot(mouse.x - w.x, mouse.y - w.y) < w.size * 0.85 && now - (w.hintAt || 0) > 2600) {
              w.hintAt = now;
              showDialog('돌처럼 단단해서 귀이개로는 안 긁혀요! 💧 연화제 1방울 → 🔔 소리굽쇠로 진동을 주세요');
            }
            return;
          }

          if (w.type === 'slick' && !w.stuck) {
            if (Math.hypot(mouse.x - w.x, mouse.y - w.y) < w.size * 0.85 && now - (w.slideAt || 0) > 450) {
              w.slideAt = now;
              const ang = Math.atan2(w.y - mouse.y, w.x - mouse.x);
              let nx = w.x + Math.cos(ang) * 42, ny = w.y + Math.sin(ang) * 42;
              const dc = Math.hypot(nx - cx, ny - cy), lim = canalRadius * 0.78;
              if (dc > lim) { nx = cx + (nx - cx) * lim / dc; ny = cy + (ny - cy) * lim / dc; }
              w.x = nx; w.y = ny;
              window.asmrAudio.playScrape(0.6, true);
              buzz([12]);
              if (now - (w.hintAt || 0) > 2600) { w.hintAt = now; showDialog('미끌! 미끄러워서 도망가요 💧 연화제를 먼저 떨어뜨려 붙여 두세요'); }
            }
            return;
          }
          if (w.type === 'scab') {
            if (Math.hypot(mouse.x - w.x, mouse.y - w.y) < w.size * 0.85 && now - (w.hintAt || 0) > 2600) {
              w.hintAt = now;
              showDialog('딱지가 딱 붙어서 귀이개로는 안 떨어져요! 💧 연화제로 불려 주세요');
            }
            return;
          }

          const dist = Math.hypot(mouse.x - w.x, mouse.y - w.y);
          if (dist < w.size * 0.85) {
            if (!hasMadeActionThisStroke) {
              if (!consumeMove()) return;
              hasMadeActionThisStroke = true;
            }

            // 양파껍질 각질 시트: 가장자리를 따라 긁어야 모서리가 들림
            if (w.type === 'onion_peel') {
              scrapeOnionEdge(w, moveDist, now);
              return;
            }

            // 원통형 주형 대왕귀지 균열
            if (w.type === 'ear_cast') {
              if (w.loose) {
                if (Math.random() < 0.03) showDialog('이미 들떴어요! 🤏 핀셋으로 꽉 잡고 천천히 당겨 통째로 뽑으세요.');
                return;
              }
              if (w.softness < 70) {
                pain = Math.min(100, pain + 2);
                updatePainUI();
                showDialog('외이도 모형 그대로 굳어있습니다! 연화제(💧)로 둘레를 먼저 녹여주세요!');
                return;
              }

              w.crackHp = Math.max(0, w.crackHp - 1.8);
              if (now - lastScrapeSoundTime > 80) {
                window.asmrAudio.playCrack();
                lastScrapeSoundTime = now;
              }
              showFloatingFeedback(`타각! 주형 분리 ${Math.round(100 - w.crackHp)}%`, w.x, w.y - 25, '#ffaa00');
              if (w.crackHp <= 0) {
                // 바로 떨어지지 않고 '들뜬' 상태 → 핀셋으로 당겨서 통째로 뽑아야 함
                w.loose = true;
                w.castProgress = 0;
                w.homeX = w.x;
                w.homeY = w.y;
                showFloatingFeedback('주형이 들떴다! 핀셋으로 잡고 천천히 뽑으세요 🤏', w.x, w.y - 35, '#00e676');
              }
              return;
            }

            w.hp -= 2.2;
            if (now - lastScrapeSoundTime > 60) {
              window.asmrAudio.playScrape(1.0, w.type === 'sticky');
              lastScrapeSoundTime = now;
            }

            if (w.hp <= 0) {
              if (w.type === 'plug') { openPlug(w); return; }
              w.detached = true;
              window.asmrAudio.playPop(1.2);
              if (w.type === 'jelly') showFloatingFeedback('쑥! 젤리를 통째로 떴다 💨 흡입기로!', w.x, w.y - 20, '#7fe0c8');
              else showFloatingFeedback('탈락! 떼어냄 👏', w.x, w.y - 20, '#00e676');
            }
          }
        });
      }
    }

    // 3. [피지/낭종 압출기] 🔘
    if (activeTool === 'extractor' && mouse.isDown) {
      // 낭종(Cyst) 압출
      currentWaxes.forEach(w => {
        if (w.isRemoved || w.type !== 'cyst' || w.popped) return;
        const dist = Math.hypot(mouse.x - w.x, mouse.y - w.y);
        if (dist < w.size * 1.2) {
          w.sebumLength += 2.0;
          if (w.sebumLength >= 35) {
            w.popped = true;
            if (!consumeMove()) return;
            window.asmrAudio.playPimplePop();
            showFloatingFeedback('💥 뿌직! 거대 낭종 피지 대폭발! 💥', w.x, w.y - 30, '#ffe600');
            showDialog('속 시원하게 피지 기둥이 솟구쳤습니다! 석션기로 깨끗하게 흡입하세요.');
            w.detached = true;
          }
        }
      });

      // 일반 블랙헤드
      currentBlackheads.forEach(b => {
        if (b.isRemoved || b.popped) return;
        const dist = Math.hypot(mouse.x - b.x, mouse.y - b.y);
        if (dist < b.size * 1.3) {
          b.sebumLength += 1.4;
          if (b.sebumLength >= 26) {
            b.popped = true;
            if (!consumeMove()) return;
            window.asmrAudio.playPimplePop();
            showFloatingFeedback('뿌직! 뽁! 피지 압출 성공 💥', b.x, b.y - 25, '#ffe600');

            currentWaxes.push({
              id: `sebum-${Date.now()}`,
              type: 'sebum',
              x: b.x,
              y: b.y - 18,
              size: 22,
              color: '#ffea79',
              hp: 0,
              maxHp: 1,
              weight: b.weight,
              detached: true,
              angle: 0.2,
              scale: 1.0,
              isRemoved: false
            });
            b.isRemoved = true;
            updateCleanProgress();
          }
        }
      });
    }

    // 4-0. [악어 핀셋] 양파껍질 박리 중 (장력·찢어짐·해방)
    if (grippedPeel) {
      updatePeelPull(now);
    }
    // 4-0b. [악어 핀셋] 대왕귀지 통째로 뽑는 중
    if (grippedCast) {
      updateCastPull(now);
    }

    // 4. [악어 핀셋] 🤏
    if (activeTool === 'tweezers' && grippedWax) {
      grippedWax.x = mouse.x;
      grippedWax.y = mouse.y;
      if (grippedWax.type === 'twin' && grippedWax.linked) dragTwinPartner(grippedWax);

      // 주황 식신 몬스터의 현재 입 위치 (자유 유영 monsterPos 기준)
      // 이미지 내 입 중심 오프셋 (monsterPos 중심 기준 약간 위/중앙 y - 8)
      const mouthCenterX = monsterPos.x;
      const mouthCenterY = monsterPos.y - 8;
      const mouthDist = Math.hypot(mouse.x - mouthCenterX, mouse.y - mouthCenterY);

      // 입안 구강 영역 콜라이더 반경 52px
      const isNearMouthCollider = mouthDist < 52;

      // 약한 인력(자석 효과): 입안 85px 이내로 다가가면 귀지가 몬스터 입으로 쏙 끌려들어감
      if (mouthDist < 85 && mouthDist > 12 && monsterState !== 'CLOSED') {
        const pullAngle = Math.atan2(mouthCenterY - mouse.y, mouthCenterX - mouse.x);
        grippedWax.x += Math.cos(pullAngle) * 4.5;
        grippedWax.y += Math.sin(pullAngle) * 4.5;
      }

      // 몬스터 입에 쏙 집어넣었거나 화면 바깥으로 빼낸 경우
      if (isNearMouthCollider) {
        if (!consumeMove()) return;

        // 상태 판정: 입이 닫혀있으면 앙탈 거부/튕겨냄! 열려있으면 냠냠 포식!
        if (monsterState === 'CLOSED') {
          rejectFeeding(grippedWax);
          grippedWax = null;
        } else {
          twinYank(grippedWax);
          grippedWax.isRemoved = true;
          feedGiant(grippedWax);
          grippedWax = null;
          updateCleanProgress();
        }
      } else if (mouse.y > rect.height - 35 || distFromCenter > canalRadius * 1.25) {
        // 화면 외곽으로 빼내는 경우
        if (!consumeMove()) return;
        twinYank(grippedWax);
        grippedWax.isRemoved = true;
        feedGiant(grippedWax);
        grippedWax = null;
        updateCleanProgress();
      }
    }

    // 5-0. [석션기] 부스러기 군집: 누른 채 쓸면 한 번에 여러 알갱이를 빨아들임 (한 번 쓸 때 이동 1회)
    if (activeTool === 'suction' && mouse.isDown && Math.hypot(mouse.x - mouse.prevX, mouse.y - mouse.prevY) > 1.2) {
      currentWaxes.forEach(w => {
        if (w.type !== 'crumb_pile' || w.isRemoved) return;
        if (Math.hypot(mouse.x - w.x, mouse.y - w.y) > w.size * 0.6) return;
        if (!hasMadeActionThisStroke) {
          if (!consumeMove()) return;
          hasMadeActionThisStroke = true;
        }
        w.grains = Math.max(0, w.grains - 1.1);
        if (Math.random() < 0.4) peelBurst(w.x + (Math.random() - 0.5) * w.size * 0.6, w.y + (Math.random() - 0.5) * w.size * 0.4, 'rgba(235, 215, 170, 0.9)', 1, 2);
        if (w.grains <= 0) {
          w.isRemoved = true;
          addSpecimenToTray(w);
          buzz([25]);
          window.asmrAudio.playPop(1.4);
          showFloatingFeedback('스윽! 부스러기를 싹 쓸어 담았다 💨', w.x, w.y - 20, '#00d2ff');
          updateCleanProgress();
        }
      });
    }

    // 5. [석션기] 💨
    if (activeTool === 'suction' && mouse.isDown) {
      currentWaxes.forEach(w => {
        if (w.isRemoved) return;
        const dist = Math.hypot(mouse.x - w.x, mouse.y - w.y);
        if ((w.type === 'crumb' || w.type === 'sebum' || (w.type === 'cyst' && w.popped) || (w.type === 'fungi_spore' && w.detached) || (w.type === 'jelly' && w.detached) || (w.detached && w.size <= 32 && w.type !== 'trinket')) && dist < 45) {
          if (!consumeMove()) return;
          w.isRemoved = true;
          addSpecimenToTray(w);
          showFloatingFeedback('쏙! 석션 흡입 💨', mouse.x, mouse.y - 15, '#00d2ff');
          updateCleanProgress();
        }
      });

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        if (Math.hypot(mouse.x - p.x, mouse.y - p.y) < 60) {
          particles.splice(i, 1);
        }
      }
    }

    // 6. [소독약 & 회전면봉] 🥢
    if (activeTool === 'swab' && mouse.isDown) {
      const moveDist = Math.hypot(mouse.x - mouse.prevX, mouse.y - mouse.prevY);
      if (moveDist > 1.8) {
        if (!hasMadeActionThisStroke) {
          if (!consumeMove()) return;
          hasMadeActionThisStroke = true;
        }

        pain = 0;
        updatePainUI();

        // 곰팡이 포자 닦아내기
        currentWaxes.forEach(w => {
          if (w.type === 'fungi_spore' && !w.isRemoved) {
            if (Math.hypot(mouse.x - w.x, mouse.y - w.y) < w.size * 0.9 && !w.detached) {
              if (w.creep) {
                if (w.lastWipe !== swabStroke) {
                  w.lastWipe = swabStroke;
                  w.wipes = (w.wipes || 0) + 1;
                  const need = 1 + (w.level || 0);
                  if (w.wipes >= need) {
                    w.detached = true;
                    showFloatingFeedback('깨끗이 닦아냈다 ✨ 💨 흡입기로!', w.x, w.y - 25, '#00e676');
                  } else {
                    showFloatingFeedback(`🦠 번져서 아직 남았어요! (${w.wipes}/${need}) 다시 문질러요`, w.x, w.y - 25, '#9bc53d');
                  }
                }
              } else {
                w.detached = true;
              }
            }
          }
        });

        if (now - lastSwabSoundTime > 130) {
          window.asmrAudio.playSwabRub();
          lastSwabSoundTime = now;
        }

        if (Math.random() < 0.45) {
          blings.push({
            x: mouse.x + (Math.random() - 0.5) * 20,
            y: mouse.y + (Math.random() - 0.5) * 20,
            scale: 0.5,
            alpha: 1.0
          });
        }
      }
    }

    // 7. [소리굽쇠 진동침] 🔔
    if (activeTool === 'tuning_fork' && mouse.isDown) {
      pain = 0;
      updatePainUI();

      if (Math.random() < 0.35) {
        tingles.push({
          x: mouse.x + (Math.random() - 0.5) * 25,
          y: mouse.y + (Math.random() - 0.5) * 25,
          vx: (Math.random() - 0.5) * 3,
          vy: -1 - Math.random() * 2,
          size: 4 + Math.random() * 4,
          color: '#ffe600',
          alpha: 0.95
        });
      }
    }
  }

  // --- 이벤트 설정 ---
  function setupEvents() {
    document.querySelectorAll('.tool-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.classList.contains('disabled')) return;
        setTool(btn.dataset.tool);

        if (activeTool === 'cloud_knife') {
          showDialog('구름칼로 귓바퀴를 밀어주면 사각사각 소름 돋는 면도 쾌감이 납니다 🪒');
        } else if (activeTool === 'roller') {
          showDialog('편백 롤러로 귓바퀴 림프선을 드르륵 굴려 근육을 풀어주세요 🪵');
        } else if (activeTool === 'scissors') {
          showDialog('미세 가위로 엉킨 귓털을 싹둑싹둑 잘라내세요 ✂️');
        } else if (activeTool === 'drops') {
          if (remainingDropsAmmo <= 0) {
            showDialog('연화제 약물이 모두 소진되었습니다! 💧');
          } else {
            showDialog(`연화제 잔여: ${remainingDropsAmmo}방울! 왕귀지 등 꼭 필요한 곳에 떨어뜨리세요 💧`);
          }
        } else if (activeTool === 'tweezers' && gamePhase === 'relax') {
          showDialog('귓바퀴의 굵은 털을 핀셋으로 집고 천천히 당기면 모근째 쏙 뽑혀요 🤏 휙 당기면 끊어져요!');
        } else if (activeTool === 'tuning_fork') {
          window.asmrAudio.playVibrationNeedle();
          showFloatingFeedback('🔔 432Hz 뇌 녹는 공명 진동 침 🔔', mouse.x || 200, mouse.y || 200, '#ffe600');
        }
      });
    });

    function updatePos(e) {
      // 터치 직후 브라우저가 덧붙여 보내는 호환용 마우스 이벤트는 무시 (안 그러면 터치 상태가 꺼지고 좌표가 튐)
      if (e.touches && e.touches.length > 0) mouse.lastTouchAt = performance.now();
      else if (performance.now() - (mouse.lastTouchAt || 0) < 900) return;
      const rect = canvas.getBoundingClientRect();
      mouse.prevX = mouse.x;
      mouse.prevY = mouse.y;
      if (e.touches && e.touches.length > 0) {
        mouse.x = e.touches[0].clientX - rect.left;
        // 클로즈업: 손가락이 가장자리를 가리므로 도구 끝을 손가락보다 위에 둠 (마사지 단계 핀셋과 같은 설정)
        mouse.y = Math.max(0, e.touches[0].clientY - rect.top - (gamePhase === 'closeup' ? getAimUp() : 0));
        mouse.isTouch = true;
      } else {
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
        mouse.isTouch = false;
      }
    }

    function onPointerDown(e) {
      window.asmrAudio.ensureContext();
      updatePos(e);
      // 새로 누른 지점에서 시작 (이전 터치 위치에서 순간이동한 것으로 계산되지 않게)
      mouse.prevX = mouse.x;
      mouse.prevY = mouse.y;
      mouse.isDown = true;
      mouse.isInside = true;
      hasMadeActionThisStroke = false;

      if (gamePhase === 'relax') {
        // 도구 파우치: 도구 집어 들기 / 파우치 열고 닫기
        relaxPouchPress = handleRelaxPointerDown(canvas.getBoundingClientRect());
        if (relaxPouchPress) return;
        if (activeTool === 'cloud_knife') window.asmrAudio.playCloudKnifeShave();
        else if (activeTool === 'roller') window.asmrAudio.playRollerRoll();
        else if (activeTool === 'foam_brush') window.asmrAudio.playBubbleFoam();
        else if (activeTool === 'guasha') window.asmrAudio.playGuaShaScrape();
        else if (activeTool === 'tweezers') {
          const rect = canvas.getBoundingClientRect();
          if (!tryGripHair(mouseToEar(rect))) {
            if (!mouse.isTouch) showDialog('굵은 털 바로 위를 집어야 해요 🤏 (털 뿌리 쪽을 집으면 잘 잡혀요)');
            else if (!hairAimHinted) { hairAimHinted = true; showDialog('핀셋 끝은 손가락 위쪽에 있어요 🤏 누른 채로 끌어서 링이 초록색이 되면 털이 잡혀요', 4200); }
          }
        }
        return;
      }

      if (gamePhase === 'closeup') { closeupPointerDown(); return; }
      if (gamePhase !== 'procedure') return;
      swabStroke++;

      if (activeTool === 'tuning_fork') {
        window.asmrAudio.playVibrationNeedle();
        showFloatingFeedback('우우우웅~~~ 힐링 진동 🔔', mouse.x, mouse.y - 25, '#ffe600');
      }

      // 악어 핀셋 집기 판정
      if (activeTool === 'tweezers' && !grippedWax && (tryGripOnion() || tryGripCast())) {
        // 양파껍질의 들린 모서리를 집음 → 박리(당기기) 시작
      } else if (activeTool === 'tweezers') {
        let found = null;
        // 겹쳐 있어도, 바로 집을 수 있는 귀지가 손끝에 있으면 그것을 먼저 집음 (아직 못 떼는 귀지가 가로막지 않게)
        const grabNear = currentWaxes.some(o => !o.isRemoved && (o.detached || o.type === 'eardrum_flake') && o.type !== 'crumb_pile' && Math.hypot(mouse.x - o.x, mouse.y - o.y) < o.size * 0.9);
        for (let i = currentWaxes.length - 1; i >= 0; i--) {
          const w = currentWaxes[i];
          if (w.isRemoved) continue;

          const dist = Math.hypot(mouse.x - w.x, mouse.y - w.y);
          if (dist < w.size * 0.9) {
            // 귓털 엉킴 귀지는 털을 먼저 잘라야 함!
            if (w.type === 'hairy_tangle' && !w.hairCut && !grabNear) {
              pain = Math.min(100, pain + 15);
              updatePainUI();
              window.asmrAudio.playOuch();
              showDialog('털이 팽팽하게 당겨져서 너무 아파요! 먼저 ✂️ 가위로 털을 잘라주세요!');
              return;
            }

            // 고막 밀착 귀지 섬세 조작
            if (w.type === 'eardrum_flake' && !w.detached) {
              w.detached = true;
              showFloatingFeedback('살포시 고막에서 떼어냄 👏', mouse.x, mouse.y - 25, '#00e676');
              found = w;
              break;
            }

            if (w.type === 'crumb_pile') {
              if (Date.now() - (w.hintAt || 0) > 2200) { w.hintAt = Date.now(); showDialog('가루 알갱이라 핀셋으로는 못 집어요! 💨 흡입기를 누른 채 쓸어 담으세요'); }
              continue;
            }
            if (w.type === 'scab' && !w.loose && !grabNear) {
              pain = Math.min(100, pain + 14);
              updatePainUI();
              window.asmrAudio.playOuch();
              peelBurst(w.x, w.y, 'rgba(170, 30, 30, 0.9)', 6, 3);
              showFloatingFeedback('아야! 피가 비쳐요 🩸', w.x, w.y - 25, '#ff3d71');
              showDialog('딱지가 딱 붙어서 억지로 떼면 피가 나요! 💧 연화제로 먼저 불려 주세요', 3200);
              return;
            }
            if (w.type === 'jelly' && w.detached) { burstJelly(w); break; }

            if (w.detached) {
              found = w;
              break;
            } else {
              showDialog('귀이개나 도구로 먼저 살살 긁어서 틈을 벌려야 합니다!');
            }
          }
        }

        if (found) {
          grippedWax = found;
          window.asmrAudio.playPop(0.9);
          showFloatingFeedback('꽉 잡음! 트레이로 끌어내세요 🤏', mouse.x, mouse.y - 25, '#00e676');
        }
      }

      // 연화제 방울 투하
      if (activeTool === 'drops') {
        if (remainingDropsAmmo <= 0) {
          window.asmrAudio.playEmptyDryClick();
          showFloatingFeedback('⚠️ 약물 소진! (0방울)', mouse.x, mouse.y - 25, '#ff3d71');
          showDialog('연화제 약물이 바닥났습니다! 다른 도구를 활용하세요 💧');
          return;
        }

        if (!consumeMove()) return;

        remainingDropsAmmo--;
        updateDropsAmmoUI();
        window.asmrAudio.playDrop();

        for (let i = 0; i < 8; i++) {
          bubbles.push({
            x: mouse.x + (Math.random() - 0.5) * 20,
            y: mouse.y + (Math.random() - 0.5) * 20,
            speed: 0.5 + Math.random() * 1.5,
            size: 2 + Math.random() * 4,
            alpha: 0.9
          });
        }

        currentWaxes.forEach(w => {
          if (w.isRemoved) return;
          const dist = Math.hypot(mouse.x - w.x, mouse.y - w.y);
          if (dist < w.size * 1.1) {
            if (w.softness !== undefined) {
              w.softness = Math.min(100, w.softness + 35);
              window.asmrAudio.playFizz();
              showFloatingFeedback(`연화 중.. 뽀글뽀글 ${Math.round(w.softness)}% (남은약: ${remainingDropsAmmo}방울)`, w.x, w.y - 20, '#00d2ff');
              if (w.type === 'slick' && w.softness >= 35 && !w.stuck) {
                w.stuck = true;
                buzz([20]);
                showFloatingFeedback('끈적하게 붙었다! 🥄 이제 긁어서 떼세요', w.x, w.y - 30, '#00e676');
              }
              if (w.type === 'scab' && w.softness >= SCAB_SOFT_MIN && !w.loose) {
                w.loose = true;
                w.castProgress = 0;
                w.homeX = w.x;
                w.homeY = w.y;
                buzz([20]);
                showFloatingFeedback('딱지가 불었다! 🤏 천천히 당겨 떼세요', w.x, w.y - 35, '#00e676');
              }
              if (w.softness >= 100 && w.type !== 'ear_cast' && w.type !== 'stone' && w.type !== 'scab') {
                w.detached = true;
                showFloatingFeedback('연화 완료! 핀셋으로 뽑으세요', w.x, w.y - 35, '#00e676');
              }
            }
          }
        });
      }

      if (activeTool === 'suction') {
        window.asmrAudio.startSuction();
      }
    }

    function onPointerMove(e) {
      updatePos(e);
      mouse.isInside = true;
    }

    function onPointerUp() {
      mouse.isDown = false;
      relaxPouchPress = false;
      hasMadeActionThisStroke = false;
      if (activeTool === 'suction') {
        window.asmrAudio.stopSuction();
      }
    }

    canvas.addEventListener('mousedown', onPointerDown);
    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);

    canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      onPointerDown(e);
    }, { passive: false });
    window.addEventListener('touchmove', onPointerMove, { passive: true });
    window.addEventListener('touchend', () => {
      mouse.lastTouchAt = performance.now();
      onPointerUp();
      mouse.isInside = false; // 손가락을 떼면 도구 커서 숨김
    });
    window.addEventListener('touchcancel', () => {
      onPointerUp();
      mouse.isInside = false;
    });

    document.querySelectorAll('#closeup-tools .ctool-btn').forEach(b => {
      b.addEventListener('click', () => setCloseupTool(b.dataset.ctool));
    });

    btnSoundToggle.addEventListener('click', () => {
      const isUnmuted = window.asmrAudio.toggleMute();
      btnSoundToggle.textContent = isUnmuted ? '🔊' : '🔇';
    });

    btnRestart.addEventListener('click', () => {
      initStage(currentStageIndex);
    });

    btnStageSelect.addEventListener('click', () => {
      buildStageSelectList();
      modalStageSelect.classList.remove('hidden');
    });

    btnCloseStageSelect.addEventListener('click', () => {
      modalStageSelect.classList.add('hidden');
    });

    btnGameStart.addEventListener('click', () => {
      window.asmrAudio.init();
      window.asmrAudio.ensureContext(); // 휴대폰 브라우저: 첫 터치 때 소리 잠금 해제
      modalStart.classList.add('hidden');
      initStage(0);
    });

    if (btnContinue) btnContinue.addEventListener('click', () => {
      window.asmrAudio.init();
      window.asmrAudio.ensureContext();
      modalStart.classList.add('hidden');
      const r = getResume();
      if (!r) { initStage(0); return; }
      if (r.r) startRandomStage(); else initStage(r.i);
    });

    // 기록 지우기: 실수로 누르지 않게 두 번 눌러야 지워짐 (첫 번째 누름 뒤 3.5초 안에 한 번 더)
    if (btnResetSave) {
      let armed = false, armTimer = null;
      const disarm = () => { armed = false; clearTimeout(armTimer); btnResetSave.textContent = '기록 지우기'; };
      btnResetSave.addEventListener('click', () => {
        if (armed) {
          disarm();
          clearSave();
          buildStageSelectList();
          refreshContinueUI();
        } else {
          armed = true;
          btnResetSave.textContent = '정말 지울까요? 한 번 더 누르세요';
          armTimer = setTimeout(disarm, 3500);
        }
      });
    }

    if (btnRandomStart) btnRandomStart.addEventListener('click', () => {
      window.asmrAudio.init();
      window.asmrAudio.ensureContext();
      modalStart.classList.add('hidden');
      startRandomStage();
    });

    btnNextStage.addEventListener('click', () => {
      modalClear.classList.add('hidden');
      modalClear.classList.remove('active');
      if (currentStageIndex >= CAMPAIGN_COUNT) { startRandomStage(); return; } // 랜덤 진료는 계속 새 조합
      const nextIdx = (currentStageIndex + 1) % CAMPAIGN_COUNT;
      initStage(nextIdx);
    });

    btnReplayStage.addEventListener('click', () => {
      modalClear.classList.add('hidden');
      modalClear.classList.remove('active');
      initStage(currentStageIndex);
    });

    // 실패 후: 기본은 내시경부터 바로 다시, 원하면 마사지부터 처음부터
    btnRetryFail.addEventListener('click', retryProcedure);
    if (btnRestartFail) btnRestartFail.addEventListener('click', () => {
      modalFail.classList.add('hidden');
      initStage(currentStageIndex);
    });
  }

  // ============================================================
  // 귓구멍 클로즈업: 마사지가 끝나면 귓구멍을 크게 보고, 벽에 둘러 붙은 황금빛 귀지 막을
  // 구름칼로 테두리부터 긁어 가운데로 말아 넣은 뒤, 핀셋으로 구겨진 관째 뽑아냄
  // 수치는 여기 CLOSEUP 만 바꾸면 됩니다. (길이 단위 R = 화면의 귓구멍 반지름)
  // ============================================================
  // 귓구멍 단계 귀지의 모양(어디에 어떻게 붙었나)과 색(질감). 매번 하나씩 무작위로 골라 조합함 (w = 뽑힐 비중)
  const CLOSEUP_KINDS = {
    ring:     { w: 0.18, name: '고리 막',     hint: '귓구멍 벽에 귀지 막이 빙 둘러 붙어 있어요!' },
    crescent: { w: 0.14, name: '반달 막',     hint: '귓구멍 한쪽에만 반달 모양 귀지 막이 붙어 있어요!' },
    patches:  { w: 0.16, name: '조각 막',     hint: '귀지 막이 여러 조각으로 나뉘어 붙어 있어요! 조각마다 따로 떼어 내야 해요' },
    plug:     { w: 0.10, name: '귀지 마개',   hint: '귓구멍이 두툼한 귀지 마개로 거의 막혀 있어요!' },
    thin:     { w: 0.10, name: '얇은 띠',     hint: '귓구멍 둘레에 얇은 띠 모양 귀지가 붙어 있어요!' },
    scatter:  { w: 0.16, name: '흩어진 조각', hint: '작은 귀지 조각들이 띄엄띄엄 흩어져 붙어 있어요! 하나씩 떼어 내세요' },
    pair:     { w: 0.16, name: '쌍둥이 반달', hint: '반대편 두 곳에 반달 모양 귀지가 붙어 있어요! 한쪽씩 따로 떼어 내세요' }
  };
  // 떼는 느낌이 달라지는 성질 (모양·색과 따로 섞임). roll = 긁어 말리는 속도, tear = 끊어지는 속도 기준, lift = 핀셋으로 들 때 필요한 거리, crumbs = 남는 가루
  const CLOSEUP_TRAITS = {
    none:    { w: 0.46 },
    fragile: { w: 0.18, name: '바삭한', hint: '바삭하게 말라서 조금만 세게 당겨도 부서져요. 아주 천천히 당기세요!', tear: 0.55, crumbs: 2 },
    clingy:  { w: 0.18, name: '끈적한', hint: '끈적하게 달라붙어 잘 안 들려요. 오래 긁어서 들어올리세요!', roll: 0.5, lift: 1.5, tear: 1.5 },
    layered: { w: 0.18, name: '겹겹', hint: '한 겹을 떼면 아래에 또 한 겹이 나와요!', layers: 2 }
  };
  const CLOSEUP_PALS = {
    gold:  { w: 0.38, name: '황금빛', mem: ['rgba(120, 82, 14, 0.78)', 'rgba(188, 140, 26, 0.72)', 'rgba(236, 196, 60, 0.66)', 'rgba(252, 232, 120, 0.55)'],
      fold: '110, 62, 8', foldHi: '255, 244, 190', gloss: '255, 250, 220', speckHi: 'rgba(255, 250, 225, 0.8)', speckLo: 'rgba(80, 45, 10, 0.45)',
      edge: 'rgb(158, 108, 16)', body: 'rgb(238, 196, 58)', hi: 'rgba(255, 236, 156, 0.92)', groove: 'rgba(84, 48, 6, 0.65)', gapEdge: 'rgba(255, 230, 150, 0.35)',
      strip: ['rgba(110, 70, 16, 0.9)', 'rgba(205, 158, 50, 0.86)', 'rgba(245, 222, 140, 0.82)'], stripLine: '100, 58, 10', stripHi: '255, 244, 190', stripSpeck: 'rgba(255, 250, 228, 0.8)',
      lipDark: 'rgba(120, 75, 12, 0.85)', lipHi: 'rgba(255, 236, 160, 0.85)', side: 'rgba(255, 236, 170, 0.55)', glow: '255, 244, 170' },
    pale:  { w: 0.22, name: '우윳빛 마른 각질', mem: ['rgba(150, 140, 118, 0.8)', 'rgba(206, 196, 172, 0.74)', 'rgba(236, 228, 206, 0.7)', 'rgba(252, 248, 236, 0.6)'],
      fold: '116, 104, 82', foldHi: '255, 255, 248', gloss: '255, 255, 250', speckHi: 'rgba(255, 255, 250, 0.85)', speckLo: 'rgba(96, 84, 62, 0.4)',
      edge: 'rgb(146, 134, 108)', body: 'rgb(236, 228, 204)', hi: 'rgba(255, 255, 246, 0.92)', groove: 'rgba(86, 74, 54, 0.6)', gapEdge: 'rgba(255, 252, 235, 0.4)',
      strip: ['rgba(120, 108, 84, 0.9)', 'rgba(214, 204, 178, 0.86)', 'rgba(250, 246, 232, 0.82)'], stripLine: '110, 98, 74', stripHi: '255, 255, 246', stripSpeck: 'rgba(255, 255, 250, 0.85)',
      lipDark: 'rgba(110, 98, 74, 0.85)', lipHi: 'rgba(255, 255, 244, 0.88)', side: 'rgba(255, 255, 240, 0.55)', glow: '255, 255, 235' },
    amber: { w: 0.20, name: '오래된 갈색', mem: ['rgba(64, 34, 10, 0.9)', 'rgba(108, 62, 20, 0.85)', 'rgba(158, 98, 38, 0.78)', 'rgba(196, 140, 70, 0.66)'],
      fold: '40, 20, 4', foldHi: '226, 182, 116', gloss: '236, 200, 150', speckHi: 'rgba(226, 190, 130, 0.75)', speckLo: 'rgba(30, 14, 2, 0.5)',
      edge: 'rgb(60, 32, 8)', body: 'rgb(150, 96, 38)', hi: 'rgba(226, 178, 112, 0.85)', groove: 'rgba(30, 14, 2, 0.7)', gapEdge: 'rgba(224, 178, 110, 0.35)',
      strip: ['rgba(50, 26, 6, 0.92)', 'rgba(124, 76, 26, 0.88)', 'rgba(190, 134, 64, 0.84)'], stripLine: '36, 18, 4', stripHi: '226, 182, 116', stripSpeck: 'rgba(226, 190, 130, 0.75)',
      lipDark: 'rgba(44, 22, 4, 0.88)', lipHi: 'rgba(224, 178, 110, 0.85)', side: 'rgba(224, 178, 110, 0.5)', glow: '240, 200, 140' },
    honey: { w: 0.20, name: '끈적한 꿀빛', mem: ['rgba(140, 70, 10, 0.8)', 'rgba(214, 120, 24, 0.74)', 'rgba(244, 166, 46, 0.68)', 'rgba(255, 206, 100, 0.58)'],
      fold: '120, 56, 4', foldHi: '255, 226, 150', gloss: '255, 240, 190', speckHi: 'rgba(255, 238, 180, 0.8)', speckLo: 'rgba(100, 44, 4, 0.45)',
      edge: 'rgb(150, 76, 10)', body: 'rgb(246, 168, 40)', hi: 'rgba(255, 232, 150, 0.95)', groove: 'rgba(100, 44, 4, 0.65)', gapEdge: 'rgba(255, 214, 130, 0.4)',
      strip: ['rgba(130, 62, 8, 0.9)', 'rgba(230, 136, 30, 0.86)', 'rgba(255, 204, 100, 0.82)'], stripLine: '120, 56, 4', stripHi: '255, 226, 150', stripSpeck: 'rgba(255, 238, 180, 0.8)',
      lipDark: 'rgba(130, 60, 6, 0.88)', lipHi: 'rgba(255, 226, 150, 0.9)', side: 'rgba(255, 224, 150, 0.55)', glow: '255, 232, 150' }
  };
  let closeupForce = null;   // 테스트용: {kind, pal} 을 넣으면 그 조합으로 시작 (게임 중에는 쓰지 않음)
  function pickWeighted(table, rnd) {
    let r = rnd() * Object.values(table).reduce((a, v) => a + v.w, 0);
    for (const k of Object.keys(table)) { r -= table[k].w; if (r <= 0) return k; }
    return Object.keys(table)[0];
  }

  const CLOSEUP = {
    holeX: 0.48,         // 클로즈업 사진에서 귓구멍 중심의 가로 위치 (0=왼쪽, 1=오른쪽)
    holeY: 0.52,         // 세로 위치 (0=위, 1=아래)
    holeR: 0.2,          // 귓구멍 반지름 (사진 짧은 변 대비 비율)
    holeTilt: 0,         // 귓구멍 타원 기울기 (라디안)
    holeSquash: 0.93,    // 귓구멍 타원 세로/가로 비
    segments: 12,        // 막 둘레를 나눈 구역 수 (구역마다 따로 말림. 다 말린 뒤 핀셋으로는 통째로 뺌)
    gapRx: 0.2,          // 가운데 갈라진 틈의 가로 반지름 (R배)
    gapRy: 0.5,          // 틈의 세로 반지름
    gapTilt: 0.35,       // 틈 기울기
    rollPerPx: 0.008,    // 테두리를 1px 긁을 때 그 구역이 말려 들어가는 정도 (1이면 다 말림)
    rollSpread: 0.45,    // 옆 구역도 이 비율만큼 같이 말림
    rollIn: 0.62,        // 다 말렸을 때 테두리가 가운데로 들어오는 정도
    rollDone: 0.85,      // 구역이 이만큼 말리면 그 올을 핀셋으로 집을 수 있음
    stripGrip: 0.3,      // 말린 입술(반짝 점)에서 이 거리(R배) 안을 핀셋으로 집어야 함
    stripLen: 1.15,      // (예전 한 올 방식에서 쓰던 값. 지금은 wholeLen 사용)
    wholeLen: 0.55,      // 막 전체를 한꺼번에 빼려면 핀셋으로 당겨야 하는 거리 (R배). 짧을수록 쑥 빨리 빠짐
    wholeMinReady: 0.5,  // 전체 올 중 이 비율 이상이 말려 올라와야 핀셋으로 막을 집을 수 있음 (0이면 한 곳만 말아도 가능)
    tearSpeed: 0.08,     // 이 속도(R배/프레임)보다 휙 당기면 올이 끊어짐
    tearAfter: 0.15,     // 이만큼 당긴 뒤부터 끊어짐 판정
    tearUnroll: 0.3,     // 끊어지면 그 구역이 이만큼 다시 펴짐 (다시 긁어야 함)
    curlWidth: 0.075,    // 완전히 말렸을 때 말린 가장자리(롤)의 두께 (R배)
    gripBand: 0.17,      // 말린 가장자리에서 이만큼(R배) 안쪽/바깥쪽까지 핀셋으로 집힘 (손가락이 굵으니 넉넉하게)
    stripScore: 40,      // 막 전체를 뺄 때, 남아 있던 올 하나당 점수
    pullFollowMin: 0.3,  // 집은 직후 막이 손을 따라오는 비율 (작을수록 처음엔 뻑뻑하다가, 다 당기면 1이 되어 쑥 따라옴)
    crumbsOnRemove: 4,   // 막이 통째로 빠진 뒤 벽에 남는 가루 수 (흡입기로 빨아들임)
    crumbsOnTear: 2,     // 막이 끊어졌을 때 남는 가루 수
    crumbScore: 20,      // 가루 하나 빨아들일 때 점수
    suctionRadius: 0.2,  // 흡입기가 가루를 빨아들이는 반경 (R배)
    doneScore: 300,      // 전부 뺐을 때 보너스
    maxZoom: 1.3,        // 넓은 화면에서 사진을 화면 높이 맞춤보다 최대 몇 배까지 키울지
    fadeInMs: 700,       // 들어올 때 어둠이 걷히는 시간
    outMs: 1100,         // 끝나고 내시경으로 넘어가는 줌 시간
    liftLen: 0.4,        // 핀셋으로 가장자리를 집어 안쪽으로 이만큼(R배) 당기면 그 구역이 끝까지 말려 올라옴
    liftSpread: [1, 0.9, 0.5], // 집은 구역과 양옆 1칸·2칸이 같이 말리는 비율
    liftSlip: 1.3,       // 가장자리를 집어 당길 때 이 배수(× 끊어짐 속도)보다 휙 당기면 미끄러짐
    gooCount: [2, 4],    // 막 위에 놓이는 끈적한 귀지 덩어리 수
    gooSize: 0.075,      // 덩어리 반지름 (R배)
    gooScore: 40         // 덩어리를 퍼내 벽 밖으로 끌어냈을 때 점수
  };
  let closeup = null;

  function enterCloseupPhase() {
    gamePhase = 'closeup';
    transitionProgress = 1;
    const C = CLOSEUP;
    const rnd = mulberry32(hashStr('closeup' + currentStageIndex + '#' + stageSeed));
    const N = 96;
    const rimJag = [], gapJag = [];
    for (let i = 0; i < N; i++) { rimJag.push(0.94 + (rnd() - 0.5) * 0.13); gapJag.push(1 + (rnd() - 0.5) * 0.35); }
    // 이웃과 섞어 부드럽게
    const smooth = arr => arr.map((v, i) => (arr[(i + N - 1) % N] + v * 2 + arr[(i + 1) % N]) / 4);
    const speck = [], folds = [], cracks = [];
    for (let k = 0; k < 90; k++) speck.push({ a: rnd() * Math.PI * 2, t: 0.05 + rnd() * 0.9, s: 0.5 + rnd() * 1.5, l: rnd() });
    for (let k = 0; k < 26; k++) folds.push({ a: rnd() * Math.PI * 2, t0: 0.05 + rnd() * 0.3, t1: 0.55 + rnd() * 0.4, bend: (rnd() - 0.5) * 0.25 });
    for (let k = 0; k < 3; k++) cracks.push(rnd() * Math.PI * 2);
    // 모양·색 고르기 (매번 달라지도록 시드와 별개로 무작위)
    const kind = (closeupForce && closeupForce.kind) || pickWeighted(CLOSEUP_KINDS, Math.random);
    const palKey = (closeupForce && closeupForce.pal) || pickWeighted(CLOSEUP_PALS, Math.random);
    let traitKey = (closeupForce && closeupForce.trait) || pickWeighted(CLOSEUP_TRAITS, Math.random);
    if (!closeupForce && kind === 'scatter' && traitKey === 'layered') traitKey = 'none';   // 조각이 많은데 겹까지 있으면 너무 지루함
    const trait = CLOSEUP_TRAITS[traitKey];
    // 가운데 갈라진 틈의 모양도 매번 조금씩 다르게 (마개는 거의 막힘, 얇은 띠는 크게 뚫림)
    const gp = { rx: C.gapRx * (0.85 + rnd() * 0.35), ry: C.gapRy * (0.85 + rnd() * 0.3), tilt: C.gapTilt + (rnd() - 0.5) * 1.4 };
    if (kind === 'plug') { gp.rx = 0.05; gp.ry = 0.08; }
    if (kind === 'thin') { gp.rx = 0.36; gp.ry = 0.62; }
    // 어느 구역에 막이 있나: 반달 = 이어진 5~7칸, 조각 = 서로 떨어진 2~3덩이
    const nSeg = C.segments, goneInit = new Array(nSeg).fill(false);
    if (kind === 'crescent') {
      const len = 5 + Math.floor(rnd() * 3), st = Math.floor(rnd() * nSeg);
      for (let i = 0; i < nSeg; i++) goneInit[i] = ((i - st + nSeg) % nSeg) >= len;
    } else if (kind === 'scatter') {
      goneInit.fill(true);
      const off = Math.floor(rnd() * 2), cand = [];
      for (let i = 0; i < nSeg; i++) if ((i + off) % 2 === 0) cand.push(i);   // 서로 이웃하지 않는 구역만
      for (let k = cand.length - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [cand[k], cand[j]] = [cand[j], cand[k]]; }
      cand.slice(0, 4 + Math.floor(rnd() * 3)).forEach(i => { goneInit[i] = false; });
    } else if (kind === 'pair') {
      const len = 3 + Math.floor(rnd() * 2), st = Math.floor(rnd() * nSeg);
      goneInit.fill(true);
      for (let k = 0; k < len; k++) { goneInit[(st + k) % nSeg] = false; goneInit[(st + 6 + k) % nSeg] = false; }
    } else if (kind === 'patches') {
      const cnt = rnd() < 0.5 ? 2 : 3;
      const lens = cnt === 2 ? [3 + Math.floor(rnd() * 2), 3] : [2, 2, 2 + Math.floor(rnd() * 2)];
      const gaps = lens.map(() => 1);
      for (let free = nSeg - lens.reduce((a, b) => a + b, 0) - cnt; free > 0; free--) gaps[Math.floor(rnd() * cnt)]++;
      goneInit.fill(true);
      let pos = Math.floor(rnd() * nSeg);
      lens.forEach((L, j) => { for (let k = 0; k < L; k++) goneInit[(pos + k) % nSeg] = false; pos = (pos + L + gaps[j]) % nSeg; });
    }
    closeup = {
      gp, N, rimJag: smooth(rimJag), gapJag: smooth(smooth(gapJag)), speck, folds, cracks,
      roll: new Array(C.segments).fill(0),
      t0: performance.now(), outT0: 0,
      gone: goneInit,
      absent: goneInit.slice(),   // 처음부터 막이 없던 구역 (뜯어낸 자국을 그리지 않음)
      kind, pal: CLOSEUP_PALS[palKey], palKey, traitKey, tr: trait, layersLeft: (trait.layers || 1) - 1,
      flip: closeupForce && closeupForce.flip !== undefined ? closeupForce.flip : Math.random() < 0.5,   // 배경 귀 사진 좌우 뒤집기
      grip: null, held: null, falling: [], crumbs: [], sucking: false, hook: null, goo: [],
      tool: 'pick', lastSound: 0, doneAt: 0, tearShake: 0, readySaid: false
    };
    // 끈적한 덩어리: 막이 붙은 구역 위에 (꿀빛은 하나 더)
    {
      const n = Math.min(5, C.gooCount[0] + Math.floor(rnd() * (C.gooCount[1] - C.gooCount[0] + 1)) + (palKey === 'honey' ? 1 : 0));
      const live = []; for (let i = 0; i < nSeg; i++) if (!goneInit[i]) live.push(i);
      for (let k = 0; k < n; k++) {
        const seg = live[Math.floor(rnd() * live.length)], [a0, a1] = cuSegRange(seg), a = a0 + (a1 - a0) * (0.2 + rnd() * 0.6);
        const r = cuGap(a) + (cuRim(a) - cuGap(a)) * (0.3 + rnd() * 0.4);
        closeup.goo.push({ a, r, a0: a, r0: r, s: C.gooSize * (0.85 + rnd() * 0.4) });
      }
    }

    phaseBadgeEl.textContent = '귀지 막 벗기기';
    meterLabelEl.textContent = 'TENSION / 긴장도';
    setPouchMode(false);
    if (toolsRelaxEl) toolsRelaxEl.classList.add('hidden');
    resizeCanvas(); // 도구 줄이 사라져 캔버스가 커졌으니 그림 크기도 다시 맞춤
    setTool('cloud_knife');
    showCloseupTools(true);
    setTimeout(() => showDialog('오늘의 귀지: ' + (closeup.traitKey !== 'none' ? closeup.tr.name + ' ' : '') + closeup.pal.name + ' ' + CLOSEUP_KINDS[kind].name + ' — ' + CLOSEUP_KINDS[kind].hint + (closeup.traitKey !== 'none' ? ' ' + closeup.tr.hint : '') + ' 🤏 핀셋으로 가장자리를 집어 안쪽으로 당기거나 🥄 귀이개로 긁어 들어올린 뒤 잡아당기면 쑥 빠져요. 끈적한 덩어리는 🥄 귀이개로 걸어 밖으로 퍼내세요', 6500), 500);
  }

  // 화면 위의 귓구멍 위치와 사진 배치
  function closeupGeom(rect) {
    const W = rect.width, H = rect.height;
    const im = IMG.closeup || IMG.closeupPng;
    if (im) {
      // 세로 사진이 넓은 화면에서 너무 확대되지 않게: 높이에 맞추되 최대 maxZoom 배까지만 더 키움 (남는 양옆은 흐린 배경)
      const kh = H / im.height;
      const k = Math.max(kh, Math.min(W / im.width, kh * CLOSEUP.maxZoom));
      const iw = im.width * k, ih = im.height * k;
      // 사진이 화면보다 작으면 가운데, 크면 귓구멍이 가운데 오되 화면 밖으로 안 나가게
      const clampPos = (v, room) => room >= 0 ? room / 2 : Math.min(0, Math.max(room, v));
      const flip = !!(closeup && closeup.flip);                  // 사진을 좌우로 뒤집은 판: 귓구멍 가로 위치도 반대로
      const holeX = flip ? 1 - CLOSEUP.holeX : CLOSEUP.holeX;
      const ix = clampPos(W / 2 - holeX * iw, W - iw);
      const iy = clampPos(H * 0.46 - CLOSEUP.holeY * ih, H - ih);
      return { im, ix, iy, iw, ih, flip, hx: ix + holeX * iw, hy: iy + CLOSEUP.holeY * ih, R: CLOSEUP.holeR * Math.min(iw, ih) };
    }
    return { im: null, hx: W / 2, hy: H * 0.46, R: Math.min(W, H) * 0.26 };
  }

  // 사진 양옆을 채우는 흐리고 어두운 배경 (크기별로 한 번만 만듦)
  let closeupBackdropCache = null;
  function closeupBackdrop(rect, im) {
    const c = closeupBackdropCache;
    if (c && c.w === rect.width && c.h === rect.height && c.im === im) return c.cv;
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(rect.width / 2));
    cv.height = Math.max(1, Math.round(rect.height / 2));
    const g = cv.getContext('2d');
    const k = Math.max(cv.width / im.width, cv.height / im.height);
    g.filter = 'blur(14px) brightness(0.55)';
    g.drawImage(im, (cv.width - im.width * k) / 2, (cv.height - im.height * k) / 2, im.width * k, im.height * k);
    closeupBackdropCache = { w: rect.width, h: rect.height, im, cv };
    return cv;
  }

  // 사진이 없을 때 쓰는 임시 배경 (살결 + 깊은 귓구멍)
  function drawCloseupFallback(rect, G) {
    const W = rect.width, H = rect.height;
    let g = ctx.createRadialGradient(G.hx - G.R * 0.8, G.hy - G.R * 1.2, G.R * 0.3, G.hx, G.hy, Math.max(W, H));
    g.addColorStop(0, '#f2c9b4');
    g.addColorStop(0.4, '#e3a990');
    g.addColorStop(1, '#a8644f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // 이주(오른쪽 위 불룩한 연골)
    g = ctx.createRadialGradient(G.hx + G.R * 1.3, G.hy - G.R * 1.1, 4, G.hx + G.R * 1.3, G.hy - G.R * 1.1, G.R * 1.4);
    g.addColorStop(0, 'rgba(255, 228, 214, 0.75)');
    g.addColorStop(1, 'rgba(255, 228, 214, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.translate(G.hx, G.hy);
    ctx.rotate(CLOSEUP.holeTilt);
    ctx.scale(1, CLOSEUP.holeSquash);
    g = ctx.createRadialGradient(G.R * 0.15, G.R * 0.25, 0, 0, 0, G.R * 1.25);
    g.addColorStop(0, '#080203');
    g.addColorStop(0.3, '#2a0b0c');
    g.addColorStop(0.62, '#8a3c38');
    g.addColorStop(0.82, '#c77b68');
    g.addColorStop(1, 'rgba(214, 150, 128, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, G.R * 1.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 귓구멍 기준 (각도, R배 반지름) → 화면 좌표
  function cuPt(G, a, r) {
    const x = Math.cos(a) * r * G.R, y = Math.sin(a) * r * G.R * CLOSEUP.holeSquash;
    const ct = Math.cos(CLOSEUP.holeTilt), st = Math.sin(CLOSEUP.holeTilt);
    return { x: G.hx + x * ct - y * st, y: G.hy + x * st + y * ct };
  }
  // 화면 좌표 → 귓구멍 기준 극좌표 (r 은 R 배수, 타원 보정)
  function closeupPolar(G, x, y) {
    const dx = x - G.hx, dy = y - G.hy;
    const ct = Math.cos(-CLOSEUP.holeTilt), st = Math.sin(-CLOSEUP.holeTilt);
    const lx = dx * ct - dy * st, ly = (dx * st + dy * ct) / CLOSEUP.holeSquash;
    return { a: Math.atan2(ly, lx), r: Math.hypot(lx, ly) / G.R };
  }
  function cuIdx(a, n) { const T = Math.PI * 2; return (((a % T) + T) % T) / T * n; }
  function cuSample(arr, a) { const n = arr.length, f = cuIdx(a, n), i = Math.floor(f) % n, t = f - Math.floor(f); return arr[i] * (1 - t) + arr[(i + 1) % n] * t; }
  // 각도별 테두리(벽) 반지름, 가운데 틈 반지름, 말린 정도
  function cuRim(a) { return cuSample(closeup.rimJag, a); }
  function cuGap(a) {
    const C = CLOSEUP, gp = closeup.gp || { rx: C.gapRx, ry: C.gapRy, tilt: C.gapTilt }, b = a - gp.tilt;
    const e = 1 / Math.sqrt((Math.cos(b) / gp.rx) ** 2 + (Math.sin(b) / gp.ry) ** 2);
    return e * cuSample(closeup.gapJag, a);
  }
  function cuRoll(a) {
    // 구역 가운데 사이를 부드럽게 이음
    const n = closeup.roll.length, f = cuIdx(a, n) - 0.5;
    const i = Math.floor(f), t = f - i;
    const r0 = closeup.roll[(i % n + n) % n], r1 = closeup.roll[((i + 1) % n + n) % n];
    return r0 * (1 - t) + r1 * t;
  }
  // 막 바깥 테두리 반지름 (말린 만큼 가운데로, 당기는 중이면 더 오므라듦)
  function cuOuter(a) {
    const g = cuGap(a), rim = cuRim(a);
    const k = Math.min(1, cuRoll(a) * CLOSEUP.rollIn);
    return Math.max(g + 0.07, rim - (rim - g) * k);
  }

  function drawWaxRing(G, alpha) {
    const N = closeup.N;
    const outer = [], gap = [], rim = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      outer.push(cuPt(G, a, cuOuter(a)));
      gap.push(cuPt(G, a, cuGap(a)));
      rim.push(cuPt(G, a, cuRim(a)));
    }
    const loop = pts => { pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); };
    ctx.save();
    ctx.globalAlpha = alpha;
    // 1) 막이 말려 나간 자리: 분홍보랏빛 맨살 벽
    ctx.beginPath(); loop(rim); loop(outer.slice().reverse());
    let g = ctx.createRadialGradient(G.hx, G.hy, G.R * 0.25, G.hx, G.hy, G.R * 1.02);
    g.addColorStop(0, 'rgba(105, 40, 70, 0.75)');
    g.addColorStop(0.5, 'rgba(150, 72, 104, 0.55)');
    g.addColorStop(0.85, 'rgba(190, 110, 130, 0.25)');
    g.addColorStop(1, 'rgba(200, 130, 140, 0)');
    ctx.fillStyle = g;
    ctx.fill('evenodd');
    // 촉촉한 맨살 광택
    ctx.strokeStyle = 'rgba(255, 220, 230, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = Math.floor(N * 0.55); i < Math.floor(N * 0.8); i++) { const a = (i / N) * Math.PI * 2; const p = cuPt(G, a, (cuOuter(a) + cuRim(a)) / 2); i === Math.floor(N * 0.55) ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y); }
    ctx.stroke();

    // 2) 가운데 틈: 깊은 곳의 어두운 갈색 귀지
    ctx.beginPath(); loop(gap);
    g = ctx.createRadialGradient(G.hx, G.hy, 0, G.hx, G.hy, G.R * 0.5);
    g.addColorStop(0, 'rgba(25, 12, 6, 0.85)');
    g.addColorStop(1, 'rgba(70, 40, 18, 0.75)');
    ctx.fillStyle = g;
    if (!['crescent', 'patches', 'scatter', 'pair'].includes(closeup.kind)) ctx.fill();   // 막이 일부만 있으면 가운데 갈색 덩어리는 그리지 않음 (둥둥 떠 보여서)

    // 뜯겨 나간 올 자리: 틈까지 맨살 벽이 드러남
    const nSeg = closeup.roll.length, offSeg = [], onSeg = [];
    for (let i = 0; i < nSeg; i++) { if (closeup.absent && closeup.absent[i]) continue; (closeup.gone[i] || cuStripBusy(i) ? offSeg : onSeg).push(i); }
    if (offSeg.length) {
      ctx.save();
      cuWedges(G, offSeg);
      ctx.clip();
      ctx.beginPath(); loop(outer); loop(gap.slice().reverse());
      const bg = ctx.createRadialGradient(G.hx, G.hy, G.R * 0.15, G.hx, G.hy, G.R * 0.8);
      bg.addColorStop(0, 'rgba(90, 30, 55, 0.6)');
      bg.addColorStop(1, 'rgba(170, 95, 120, 0.3)');
      ctx.fillStyle = bg;
      ctx.fill('evenodd');
      ctx.restore();
    }
    ctx.save();
    cuWedges(G, onSeg);
    ctx.clip();
    // 3) 황금빛 반투명 막 (틈과 바깥 테두리 사이 고리)
    ctx.beginPath(); loop(outer); loop(gap.slice().reverse());
    g = ctx.createRadialGradient(G.hx, G.hy, G.R * 0.1, G.hx, G.hy, G.R * 1.0);
    const PL = closeup.pal;
    g.addColorStop(0, PL.mem[0]);
    g.addColorStop(0.35, PL.mem[1]);
    g.addColorStop(0.7, PL.mem[2]);
    g.addColorStop(1, PL.mem[3]);
    ctx.fillStyle = g;
    ctx.fill('evenodd');
    ctx.save();
    ctx.clip('evenodd');
    ctx.lineCap = 'round';
    // 주름 (말릴수록 촘촘하고 진해짐)
    closeup.folds.forEach(f => {
      const ro = cuOuter(f.a), rg = cuGap(f.a), k = cuRoll(f.a);
      const p0 = cuPt(G, f.a, rg + (ro - rg) * f.t0), p1 = cuPt(G, f.a + f.bend, rg + (ro - rg) * f.t1);
      ctx.strokeStyle = 'rgba(' + PL.fold + ', ' + (0.3 + k * 0.35) + ')';
      ctx.lineWidth = 2 + k * 1.5;
      ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
      ctx.strokeStyle = 'rgba(' + PL.foldHi + ', ' + (0.35 + k * 0.2) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(p0.x - 1.5, p0.y - 1.5); ctx.lineTo(p1.x - 1.5, p1.y - 1.5); ctx.stroke();
    });
    // 번들거리는 광택
    [[3.6, 4.3, 0.62, 0.5], [3.9, 4.6, 0.8, 0.35], [0.4, 0.9, 0.7, 0.25]].forEach(([a0, a1, t, al]) => {
      ctx.strokeStyle = 'rgba(' + PL.gloss + ', ' + al + ')';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let k = 0; k <= 10; k++) { const a = a0 + (a1 - a0) * k / 10, rg = cuGap(a); const p = cuPt(G, a, rg + (cuOuter(a) - rg) * t); k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }
      ctx.stroke();
    });
    // 갈라진 금
    closeup.cracks.forEach(a => {
      const p0 = cuPt(G, a, cuGap(a)), p1 = cuPt(G, a + 0.05, cuOuter(a + 0.05));
      ctx.strokeStyle = 'rgba(40, 20, 6, 0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
    });
    // 하얀 각질 가루 / 어두운 얼룩 (말린 쪽으로 같이 몰림)
    closeup.speck.forEach(q => {
      const rg = cuGap(q.a), ro = cuOuter(q.a);
      const p = cuPt(G, q.a, rg + (ro - rg) * q.t);
      ctx.fillStyle = q.l > 0.4 ? PL.speckHi : PL.speckLo;
      ctx.beginPath(); ctx.arc(p.x, p.y, q.s, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();

    // 4) 말린 테두리: 말릴수록 가장자리가 안쪽으로 돌돌 말려 올라온 두루마리처럼 두툼해짐
    //    (조각조각 겹쳐 그리면 구슬처럼 끊겨 보이므로, 폭이 변하는 하나의 띠로 채움)
    const lipW = k => G.R * (0.008 + Math.pow(k, 0.8) * CLOSEUP.curlWidth);
    const nrm = (p) => { const dx = p.x - G.hx, dy = p.y - G.hy, l = Math.hypot(dx, dy) || 1; return { x: dx / l, y: dy / l }; };
    // wf(k,w): 띠 폭 / sf(k,w): 바깥(+)·안쪽(-)으로 밀어내는 정도 / (dx,dy): 고정 이동
    const band = (wf, sf, dx, dy, color) => {
      const Lp = [], Rp = [];
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2, k = cuRoll(a), w = lipW(k), n = nrm(outer[i]);
        const half = wf(k, w) / 2, sh = sf(k, w);
        const cx = outer[i].x + n.x * sh + dx, cy = outer[i].y + n.y * sh + dy;
        Lp.push({ x: cx + n.x * half, y: cy + n.y * half });
        Rp.push({ x: cx - n.x * half, y: cy - n.y * half });
      }
      ctx.beginPath(); loop(Lp); loop(Rp.slice().reverse());
      ctx.fillStyle = color;
      ctx.fill('evenodd');
    };
    band((k, w) => w * 1.25, (k, w) => w * 0.75, 1.5, 2.5, 'rgba(45, 18, 8, 0.28)');           // 벽에 드리운 그림자
    band((k, w) => w,        () => 0,            0, 0,   PL.edge);                   // 어두운 바깥 가장자리
    band((k, w) => w * 0.78, (k, w) => -w * 0.04, 0, 0,  PL.body);                  // 몸통
    band((k, w) => w * 0.4,  (k, w) => -w * 0.14, -0.5, 0, PL.hi);         // 말려 올라온 윗면 하이라이트
    band((k, w) => Math.max(1, w * 0.1), (k, w) => -w * 0.34, 0, 0, PL.groove);   // 안쪽으로 말려 들어가는 골
    ctx.restore(); // 남은 올 클립 끝
    // 틈 가장자리
    ctx.beginPath(); loop(gap);
    ctx.strokeStyle = PL.gapEdge;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }

  // 띠(한 올) 구역 i 의 각도 범위
  function cuSegRange(i) { const n = closeup.roll.length; return [(i / n) * Math.PI * 2, ((i + 1) / n) * Math.PI * 2]; }
  // 지금 핀셋에 잡혀 있거나 들려 있는 띠
  // ---- 오른쪽 도구 모음 (귀이개 / 핀셋 / 흡입기) ----
  function showCloseupTools(on) {
    const el = document.getElementById('closeup-tools');
    if (el) el.classList.toggle('hidden', !on);
    if (on) syncCloseupToolButtons();
  }
  function syncCloseupToolButtons() {
    document.querySelectorAll('#closeup-tools .ctool-btn').forEach(b => {
      b.classList.toggle('active', !!closeup && b.dataset.ctool === closeup.tool);
    });
  }
  function stopCloseupSuction() {
    if (closeup && closeup.sucking) { closeup.sucking = false; window.asmrAudio.stopSuction(); }
  }
  function setCloseupTool(name) {
    if (!closeup || closeup.outT0 || closeup.grip || closeup.held) return; // 집거나 든 동안엔 바꾸지 않음
    if (name === closeup.tool) return;
    stopCloseupSuction();
    closeup.tool = name;
    syncCloseupToolButtons();
    window.asmrAudio.playPop(1.4);
  }
  // 막이 빠지거나 끊어진 자리에 남는 가루 (벽 위 극좌표로 저장)
  function spawnCrumbs(segs, n) {
    for (let k = 0; k < n; k++) {
      const seg = segs[Math.floor(Math.random() * segs.length)];
      const [a0, a1] = cuSegRange(seg);
      const a = a0 + (a1 - a0) * (0.15 + Math.random() * 0.7);
      const gap = cuGap(a), ro = cuOuter(a);
      closeup.crumbs.push({ a, r: gap + (ro - gap) * (0.3 + Math.random() * 0.7), s: 0.055 + Math.random() * 0.035 });
    }
  }

  // 핀셋으로 막이 벽에서 떨어지며 딸려오는 동안(조금 당긴 뒤부터)은 올 전체를 직접 그림
  function cuStripBusy(i) { return !!((closeup.held && closeup.held.segs.includes(i)) || (closeup.grip && closeup.grip.peel > 0.06 && closeup.grip.comp && closeup.grip.comp.includes(i))); }
  // 구역 i 가 속한 '이어진 덩이'의 구역 번호들 (막이 여러 조각이면 조각마다 따로 떼므로)
  function cuComp(i) {
    const n = closeup.roll.length;
    if (closeup.gone[i]) return [];
    const set = new Set([i]);
    let j = (i + 1) % n;
    while (!closeup.gone[j] && !set.has(j)) { set.add(j); j = (j + 1) % n; }
    j = (i + n - 1) % n;
    while (!closeup.gone[j] && !set.has(j)) { set.add(j); j = (j + n - 1) % n; }
    return [...set];
  }
  // 그 덩이가 충분히 말려서 핀셋으로 집을 수 있는가 (wholeMinReady 비율 이상)
  function cuCompReady(comp) {
    let ready = 0;
    comp.forEach(i => { if (closeup.roll[i] >= CLOSEUP.rollDone) ready++; });
    return comp.length > 0 && ready >= Math.max(1, Math.ceil(comp.length * CLOSEUP.wholeMinReady));
  }
  // 집을 수 있는 덩이가 하나라도 있는가
  function cuWholeReady() {
    for (let i = 0; i < closeup.roll.length; i++) { if (!closeup.gone[i] && cuCompReady(cuComp(i))) return true; }
    return false;
  }
  // 여러 구역의 부채꼴을 한 경로로 (클립용)
  function cuWedges(G, idx) {
    ctx.beginPath();
    idx.forEach(i => {
      const [a0, a1] = cuSegRange(i);
      ctx.moveTo(G.hx, G.hy);
      for (let k = 0; k <= 6; k++) { const p = cuPt(G, a0 + (a1 - a0) * k / 6, 1.5); ctx.lineTo(p.x, p.y); }
      ctx.closePath();
    });
  }
  // 띠 구역의 말린 입술(잡는 곳) 위치
  function cuLip(G, i) { const [a0, a1] = cuSegRange(i), a = (a0 + a1) / 2; return cuPt(G, a, cuOuter(a)); }
  function cuSegReady(i) { return !closeup.gone[i] && closeup.roll[i] >= CLOSEUP.rollDone; }

  // 띠 하나 그리기. off = 핀셋이 끌고 간 거리, peel = 뿌리(틈 쪽)까지 떨어진 정도 (1이면 통째로 따라옴)
  function drawWaxStrip(G, i, off, peel, alpha) {
    const [a0, a1] = cuSegRange(i);
    const K = 6, T = 4;
    // 격자: 각도 k, 반지름 단계 t (0=틈, 1=말린 입술)
    const grid = [];
    for (let k = 0; k <= K; k++) {
      const a = a0 + (a1 - a0) * k / K, rg = cuGap(a), ro = cuOuter(a);
      const col = [];
      for (let t = 0; t <= T; t++) {
        const u = t / T, p = cuPt(G, a, rg + (ro - rg) * u);
        const w0 = Math.pow(u, 1.3), w = w0 + (1 - w0) * peel;
        // 끌려가며 가운데로 오므라듦 (띠처럼 가늘어짐)
        col.push({ x: p.x + off.x * w, y: p.y + off.y * w });
      }
      grid.push(col);
    }
    // 오므라듦 반영: 각 행을 가운데 열 쪽으로 당김
    for (let t = 0; t <= T; t++) {
      const mid = grid[K / 2][t];
      const s = Math.min(0.75, (Math.pow(t / T, 1.3) + peel) * 0.18 * Math.min(1, Math.hypot(off.x, off.y) / (G.R * 0.8)));
      for (let k = 0; k <= K; k++) { const p = grid[k][t]; p.x += (mid.x - p.x) * s; p.y += (mid.y - p.y) * s; }
    }
    const path = () => {
      ctx.beginPath();
      for (let k = 0; k <= K; k++) { const p = grid[k][0]; k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }
      for (let t = 1; t <= T; t++) { const p = grid[K][t]; ctx.lineTo(p.x, p.y); }
      for (let k = K - 1; k >= 0; k--) { const p = grid[k][T]; ctx.lineTo(p.x, p.y); }
      for (let t = T - 1; t >= 1; t--) { const p = grid[0][t]; ctx.lineTo(p.x, p.y); }
      ctx.closePath();
    };
    const lifted = Math.min(1, Math.hypot(off.x, off.y) / (G.R * 0.4));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.save(); ctx.translate(3 + lifted * 5, 4 + lifted * 7); path(); ctx.fillStyle = 'rgba(30, 10, 5, ' + (0.2 + lifted * 0.15) + ')'; ctx.fill(); ctx.restore();
    path();
    const tip = grid[K / 2][T], root = grid[K / 2][0];
    const g = ctx.createLinearGradient(root.x, root.y, tip.x, tip.y);
    const SP = closeup.pal;
    g.addColorStop(0, SP.strip[0]);
    g.addColorStop(0.5, SP.strip[1]);
    g.addColorStop(1, SP.strip[2]);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.lineCap = 'round';
    // 길이 방향 결(올) + 하얀 각질 가루
    for (let k = 1; k < K; k++) {
      ctx.strokeStyle = k % 2 ? 'rgba(' + SP.stripLine + ', 0.4)' : 'rgba(' + SP.stripHi + ', 0.45)';
      ctx.lineWidth = k % 2 ? 1.6 : 1;
      ctx.beginPath();
      for (let t = 0; t <= T; t++) { const p = grid[k][t]; t ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }
      ctx.stroke();
    }
    for (let k = 0; k < K; k++) for (let t = 1; t < T; t++) {
      if ((k * 7 + t * 3 + i) % 4) continue;
      const p = grid[k][t], q = grid[k + 1][t];
      ctx.fillStyle = SP.stripSpeck;
      ctx.beginPath(); ctx.arc((p.x + q.x) / 2, (p.y + q.y) / 2, 1.3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    // 말린 입술 + 찢어진 옆선
    ctx.lineCap = 'round';
    ctx.strokeStyle = SP.lipDark;
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let k = 0; k <= K; k++) { const p = grid[k][T]; k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }
    ctx.stroke();
    ctx.strokeStyle = SP.lipHi;
    ctx.lineWidth = 2;
    ctx.stroke();
    path();
    ctx.strokeStyle = SP.side;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  function drawCloseup(rect) {
    const G = closeupGeom(rect);
    const now = performance.now();
    const C = CLOSEUP;
    ctx.save();
    if (closeup.outT0) {
      const k = Math.min(1, (now - closeup.outT0) / C.outMs);
      const z = 1 + k * k * 3;
      ctx.translate(G.hx, G.hy);
      ctx.scale(z, z);
      ctx.translate(-G.hx, -G.hy);
    }
    if (now < closeup.tearShake) ctx.translate((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4);
    if (G.im) {
      if (G.iw < rect.width - 1 || G.ih < rect.height - 1) ctx.drawImage(closeupBackdrop(rect, G.im), 0, 0, rect.width, rect.height);
      if (G.flip) {
        ctx.save();
        ctx.translate(G.ix + G.iw, G.iy);
        ctx.scale(-1, 1);
        ctx.drawImage(G.im, 0, 0, G.iw, G.ih);
        ctx.restore();
      } else ctx.drawImage(G.im, G.ix, G.iy, G.iw, G.ih);
      // 사진 가장자리를 배경에 녹임
      if (G.ix > 0) {
        [[G.ix, G.ix + 40], [G.ix + G.iw, G.ix + G.iw - 40]].forEach(([x0, x1]) => {
          const lg = ctx.createLinearGradient(x0, 0, x1, 0);
          lg.addColorStop(0, 'rgba(20, 10, 10, 0.55)');
          lg.addColorStop(1, 'rgba(20, 10, 10, 0)');
          ctx.fillStyle = lg;
          ctx.fillRect(Math.min(x0, x1), 0, 40, rect.height);
        });
      }
    } else drawCloseupFallback(rect, G);

    if (!closeup.gone.every(Boolean)) drawWaxRing(G, 1);

    // 잡을 수 있게 말려 올라온 가장자리: 롤 전체가 은은하게 반짝임 (핀셋을 골랐을 땐 더 또렷하게)
    const g = closeup.grip;
    const pulse = 0.5 + 0.5 * Math.sin(now * 0.006);
    const canGrab = cuWholeReady();
    if (canGrab && !closeup.grip && !closeup.held) {
      const strong = closeup.tool === 'tweezers';
      ctx.lineCap = 'butt';   // 이음새가 겹쳐 뭉치지 않도록
      ctx.lineJoin = 'round';
      for (let i = 0; i < closeup.roll.length; i++) {
        if (!cuSegReady(i) || !cuCompReady(cuComp(i))) continue;
        const [a0, a1] = cuSegRange(i);
        const w = G.R * (0.008 + Math.pow(closeup.roll[i], 0.8) * C.curlWidth);
        ctx.beginPath();
        for (let k = 0; k <= 8; k++) { const a = a0 + (a1 - a0) * k / 8, p = cuPt(G, a, cuOuter(a)); k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }
        ctx.strokeStyle = 'rgba(' + closeup.pal.glow + ', ' + ((strong ? 0.12 : 0.06) + pulse * (strong ? 0.2 : 0.09)) + ')';
        ctx.lineWidth = w * 1.6 + 3 + pulse * 2;
        ctx.stroke();
      }
    }
    // 핀셋에 잡혀 딸려 나오는 막 전체 / 통째로 빠져 손에 든 막
    if (g && g.peel > 0.06) {
      const kf = C.pullFollowMin + (1 - C.pullFollowMin) * g.peel;
      const goff = { x: (mouse.x - g.sx) * kf, y: (mouse.y - g.sy) * kf };
      (g.comp || []).forEach(i => { if (!closeup.gone[i]) drawWaxStrip(G, i, goff, 1, 1); });
    }
    if (closeup.held) closeup.held.segs.forEach(i => drawWaxStrip(G, i, { x: mouse.x - closeup.held.sx, y: mouse.y - closeup.held.sy }, 1, 1));
    // 떨어지는 띠 / 끊어진 조각
    for (let k = closeup.falling.length - 1; k >= 0; k--) {
      const f = closeup.falling[k];
      f.vy += 0.35; f.ox += f.vx; f.oy += f.vy; f.alpha -= 0.012;
      if (f.alpha <= 0 || f.oy > rect.height * 1.6) { closeup.falling.splice(k, 1); continue; }
      drawWaxStrip(G, f.seg, { x: f.ox, y: f.oy }, f.peel, Math.max(0, f.alpha) * (f.part ? 0.8 : 1));
    }

    // 막 위의 끈적한 귀지 덩어리 (귀이개로 걸어 퍼냄)
    closeup.goo.forEach(b => {
      const p = cuPt(G, b.a, b.r), rad = b.s * G.R;
      if (closeup.hook === b) {
        const p0 = cuPt(G, b.a0, b.r0);
        ctx.strokeStyle = 'rgba(232, 150, 30, 0.7)'; ctx.lineWidth = Math.max(2, rad * 0.5); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p.x, p.y); ctx.stroke();
      }
      const gg = ctx.createRadialGradient(p.x - rad * 0.35, p.y - rad * 0.4, rad * 0.1, p.x, p.y, rad * 1.1);
      gg.addColorStop(0, 'rgba(255, 214, 90, 0.97)');
      gg.addColorStop(0.55, 'rgba(235, 150, 28, 0.95)');
      gg.addColorStop(1, 'rgba(170, 85, 10, 0.92)');
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, rad * 1.15, rad * 0.9, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 236, 170, 0.6)'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 240, 0.85)';
      ctx.beginPath(); ctx.ellipse(p.x - rad * 0.35, p.y - rad * 0.4, rad * 0.32, rad * 0.16, -0.5, 0, Math.PI * 2); ctx.fill();
    });

    // 벽에 남은 가루 (흡입기로 빨아들임)
    closeup.crumbs.forEach(c => {
      const p = cuPt(G, c.a, c.r), rad = c.s * G.R;
      const cg = ctx.createRadialGradient(p.x - rad * 0.3, p.y - rad * 0.3, rad * 0.1, p.x, p.y, rad);
      cg.addColorStop(0, 'rgba(250, 232, 170, 0.98)');
      cg.addColorStop(1, 'rgba(170, 125, 40, 0.95)');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 245, 205, 0.7)'; ctx.lineWidth = 1; ctx.stroke();
    });

    // 핀셋으로 집어 올리는 중인 가장자리: 집은 구역의 막이 핀셋 끝을 따라 삼각으로 들림
    if (g && g.lift) {
      const [a0, a1] = cuSegRange(g.seg);
      const pa = cuPt(G, a0, cuOuter(a0)), pb = cuPt(G, a1, cuOuter(a1));
      ctx.save();
      ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(mouse.x, mouse.y - 2); ctx.lineTo(pb.x, pb.y); ctx.closePath();
      ctx.fillStyle = 'rgba(250, 222, 100, 0.55)'; ctx.fill();
      ctx.strokeStyle = 'rgba(255, 244, 180, 0.85)'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.restore();
    }

    // 당기는 힘 게이지
    if (g) {
      const t = Math.min(1.2, g.tension);
      const bw = 70, bx = mouse.x - bw / 2, by = mouse.y - 64;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.fillRect(bx - 2, by - 2, bw + 4, 10);
      ctx.fillStyle = t < 0.7 ? '#00e676' : (t < 1 ? '#ffb300' : '#ff3d71');
      ctx.fillRect(bx, by, bw * Math.min(1, t), 6);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.fillRect(bx, by + 7, bw * g.peel, 2);
    }
    ctx.restore();

    // 들어올 때 어둠이 걷힘 / 나갈 때 어두워짐
    let dark = Math.max(0, 1 - (now - closeup.t0) / C.fadeInMs);
    if (closeup.outT0) dark = Math.max(dark, Math.min(1, (now - closeup.outT0) / C.outMs) ** 2);
    if (dark > 0) {
      ctx.fillStyle = 'rgba(0, 0, 0, ' + dark + ')';
      ctx.fillRect(0, 0, rect.width, rect.height);
    }
  }

  // 손에 든 도구 (마사지 때와 같은 손 사진)
  function drawCloseupHand(rect) {
    if (!closeup || closeup.outT0 || mouse.x === undefined) return;
    const L = heldToolLen(rect);
    drawHeldTool(closeup.tool, mouse.x, mouse.y, mouse.isDown ? 0.96 : 1, HELD_ANGLE, 0, 0, L);
  }

  // 핀셋 끝이 '충분히 말려 올라온 가장자리' 위에 있는가: 있으면 그 구역 번호, 없으면 -1
  // (말린 가장자리를 따라 어디든 집을 수 있음)
  function cuReadyNear(G, x, y, mul) {
    const P = closeupPolar(G, x, y);
    const n = closeup.roll.length;
    const i = Math.floor(cuIdx(P.a, n)) % n;
    if (!cuSegReady(i) || !cuCompReady(cuComp(i))) return -1;
    const ro = cuOuter(P.a), band = CLOSEUP.gripBand * mul;
    return (P.r >= ro - band && P.r <= ro + band * 0.75) ? i : -1;
  }

  function closeupPointerDown() {
    if (!closeup || closeup.outT0 || closeup.held) return;
    if (closeup.tool !== 'tweezers') return; // 핀셋을 골랐을 때만 집음
    const rect = canvas.getBoundingClientRect();
    const G = closeupGeom(rect);
    const i = cuReadyNear(G, mouse.x, mouse.y, mouse.isTouch ? 1.6 : 1); // 손가락은 마우스보다 덜 정확하니 터치는 넉넉하게
    // 아직 안 말린 가장자리라도 핀셋으로 바로 집어 안쪽으로 당기면 접히며 들림
    if (i < 0 && !closeup.gone.every(Boolean)) {
      const P = closeupPolar(G, mouse.x, mouse.y), n = closeup.roll.length, seg = Math.floor(cuIdx(P.a, n)) % n;
      const ro = cuOuter(P.a), band = CLOSEUP.gripBand * (mouse.isTouch ? 1.6 : 1);
      if (!closeup.gone[seg] && P.r >= ro - band && P.r <= ro + band * 0.75) {
        closeup.grip = { lift: true, seg, sx: mouse.x, sy: mouse.y, px: mouse.x, py: mouse.y, speed: 0, tension: 0, peel: 0 };
        window.asmrAudio.playPop(1.4);
        window.asmrAudio.startPeelPull(0.9);
        showFloatingFeedback('모서리를 집었다! 안쪽으로 천천히 당겨 들어올리세요 🤏', mouse.x, mouse.y - 30, '#00e676');
        return;
      }
      showDialog(cuWholeReady() ? '말려 올라온 가장자리를 집어야 해요 🤏 반짝이는 두툼한 부분을 노려보세요' : '막의 가장자리를 집어 안쪽으로 당기거나, 🥄 귀이개로 테두리를 긁어 들어올리세요');
    }
    if (i >= 0) {
      closeup.grip = { seg: i, comp: cuComp(i), sx: mouse.x, sy: mouse.y, px: mouse.x, py: mouse.y, speed: 0, tension: 0, peel: 0 };
      window.asmrAudio.playPop(1.6);
      window.asmrAudio.startPeelPull(1.2);
      showFloatingFeedback('집었다! 천천히 당기면 통째로 쑥 빠져요 🤏', mouse.x, mouse.y - 30, '#00e676');
    }
  }

  function releaseCloseupGrip() {
    if (!closeup.grip) return;
    closeup.grip = null;
    window.asmrAudio.stopPeelPull();
  }

  function updateCloseup(rect) {
    if (!closeup) return;
    const now = performance.now();
    const C = CLOSEUP;
    if (closeup.outT0) {
      stopCloseupSuction();
      if (now - closeup.outT0 >= C.outMs) { closeup = null; enterProcedurePhase(); }
      return;
    }
    const G = closeupGeom(rect);

    // 뜯어낸 띠를 든 채 손을 떼면 떨어뜨림
    if (closeup.held && !mouse.isDown) {
      const h = closeup.held;
      h.segs.forEach(seg => closeup.falling.push({ seg, ox: mouse.x - h.sx, oy: mouse.y - h.sy, vx: (Math.random() - 0.5) * 3, vy: -2, alpha: 1, peel: 1 }));
      closeup.held = null;
      if (closeup.crumbs.length) showDialog('벽에 가루가 남았어요! 오른쪽에서 💨 흡입기를 골라 빨아들이세요', 3600);
    }
    // 막이 다 빠지고 가루까지 치우면 마무리
    if (closeup.layersLeft > 0 && closeup.gone.every(Boolean) && !closeup.held && !closeup.grip && !closeup.doneAt) {
      closeup.layersLeft--;
      for (let i = 0; i < closeup.gone.length; i++) { if (!closeup.absent[i]) { closeup.gone[i] = false; closeup.roll[i] = 0; } }
      closeup.pal = CLOSEUP_PALS[closeup.palKey === 'pale' ? 'gold' : 'pale'];   // 아래 겹은 색이 다름
      closeup.readySaid = false;
      const nGoo = 1 + Math.floor(Math.random() * 2), liveSegs = [];
      for (let i = 0; i < closeup.gone.length; i++) if (!closeup.absent[i]) liveSegs.push(i);
      for (let k = 0; k < nGoo; k++) {
        const seg = liveSegs[Math.floor(Math.random() * liveSegs.length)], [a0, a1] = cuSegRange(seg), a = a0 + (a1 - a0) * (0.2 + Math.random() * 0.6);
        const r = cuGap(a) + (cuRim(a) - cuGap(a)) * (0.3 + Math.random() * 0.4);
        closeup.goo.push({ a, r, a0: a, r0: r, s: C.gooSize * (0.85 + Math.random() * 0.4) });
      }
      window.asmrAudio.playPop(1.3);
      buzz([30, 20, 30]);
      showFloatingFeedback('아래에 또 한 겹이 있어요! 🧅', rect.width / 2, rect.height * 0.3, '#ffe600');
      showDialog('한 겹을 떼어 냈더니 아래에 또 한 겹이 나왔어요! 같은 방법으로 한 번 더 떼어 내세요', 3200);
    }
    if (!closeup.doneAt && closeup.gone.every(Boolean) && closeup.layersLeft <= 0 && !closeup.held && !closeup.grip && closeup.crumbs.length === 0 && closeup.goo.length === 0) {
      closeup.doneAt = now;
      score += C.doneScore;
      updateScoreUI();
      window.asmrAudio.playMissionDing();
      showFloatingFeedback('귀지 막 완전 제거! +' + C.doneScore + ' ✨', rect.width / 2, rect.height * 0.3, '#ffe600');
      showDialog('귓구멍이 반짝반짝 깨끗해졌어요! 이제 내시경으로 더 깊이 들어가 볼게요 🔦', 3000);
    }
    if (closeup.doneAt && now - closeup.doneAt > 2200) {
      closeup.outT0 = now;
      showCloseupTools(false);
      window.asmrAudio.playTransitionWhoosh();
      return;
    }

    // 💨 흡입기: 벽에 남은 가루를 누른 채로 쓸어 빨아들임
    const sucking = closeup.tool === 'suction' && mouse.isDown && !closeup.held && !closeup.grip;
    if (sucking && !closeup.sucking) { closeup.sucking = true; window.asmrAudio.startSuction(); }
    if (!sucking) stopCloseupSuction();
    if (sucking) {
      for (let k = closeup.crumbs.length - 1; k >= 0; k--) {
        const c = closeup.crumbs[k], p = cuPt(G, c.a, c.r);
        if (Math.hypot(mouse.x - p.x, mouse.y - p.y) < C.suctionRadius * G.R) {
          closeup.crumbs.splice(k, 1);
          score += C.crumbScore;
          updateScoreUI();
          window.asmrAudio.playPop(1.8);
          showFloatingFeedback('쏙! 가루 흡입 💨 +' + C.crumbScore, p.x, p.y - 18, '#00d2ff');
        }
      }
    }

    // 핀셋으로 막 전체를 당기는 중
    const g = closeup.grip;
    if (g && g.lift) {
      if (!mouse.isDown) { releaseCloseupGrip(); return; }
      const fm = Math.hypot(mouse.x - g.px, mouse.y - g.py);
      g.px = mouse.x; g.py = mouse.y;
      g.speed = g.speed * 0.6 + fm * 0.4;
      g.tension = g.speed / (C.tearSpeed * (closeup.tr.tear || 1) * G.R);
      const P0 = closeupPolar(G, g.sx, g.sy), P1 = closeupPolar(G, mouse.x, mouse.y);
      const lifted = Math.min(1, Math.max(0, P0.r - P1.r) / (C.liftLen * (closeup.tr.lift || 1)));
      window.asmrAudio.setPeelTension(lifted, g.speed);
      if (g.tension > C.liftSlip && lifted > 0.08) {
        // 휙 당기면 미끄러져 놓침
        const n = closeup.roll.length;
        for (let d = -2; d <= 2; d++) { const j = (g.seg + d + n * 2) % n; if (!closeup.gone[j]) closeup.roll[j] = Math.max(0, closeup.roll[j] - C.tearUnroll * 0.5); }
        releaseCloseupGrip();
        closeup.tearShake = now + 160;
        tension = Math.min(100, tension + 4);
        updateTensionUI();
        window.asmrAudio.playPeelTear();
        showFloatingFeedback('미끌! 너무 휙 당겼어요 😣', mouse.x, mouse.y - 30, '#ff3d71');
        return;
      }
      const n = closeup.roll.length;
      C.liftSpread.forEach((k, d) => {
        [d, -d].forEach((dd, ix) => {
          if (ix && !d) return;
          const j = (g.seg + dd + n * 2) % n;
          if (closeup.gone[j]) return;
          const before = closeup.roll[j];
          closeup.roll[j] = Math.max(before, Math.min(1, lifted * k));
          if (before < C.rollDone && closeup.roll[j] >= C.rollDone) { window.asmrAudio.playPop(1.1); buzz([18]); }
        });
      });
      if (!closeup.readySaid && cuWholeReady()) {
        closeup.readySaid = true;
        showDialog('가장자리가 충분히 들렸어요! 말려 올라온 두툼한 부분을 집어 천천히 당기면 통째로 쑥 빠져요 🤏', 4200);
      }
      return;
    }
    if (g) {
      if (!mouse.isDown) { releaseCloseupGrip(); return; }
      const fm = Math.hypot(mouse.x - g.px, mouse.y - g.py);
      g.px = mouse.x; g.py = mouse.y;
      g.speed = g.speed * 0.6 + fm * 0.4;
      g.tension = g.speed / (C.tearSpeed * (closeup.tr.tear || 1) * G.R);
      g.peel = Math.min(1, Math.hypot(mouse.x - g.sx, mouse.y - g.sy) / (C.wholeLen * G.R));
      window.asmrAudio.setPeelTension(g.peel, g.speed);
      if (g.tension > 1 && g.peel > C.tearAfter) {
        // 휙 당겨서 중간에 툭 끊어짐: 끝 조각만 떨어지고 나머지는 다시 붙음
        const seg = g.seg, peel = g.peel;
        closeup.falling.push({ seg, ox: mouse.x - g.sx, oy: mouse.y - g.sy, vx: (Math.random() - 0.5) * 2, vy: 0, alpha: 0.9, peel: peel * 0.3, part: true });
        releaseCloseupGrip();
        closeup.roll[seg] = Math.max(0, closeup.roll[seg] - C.tearUnroll);
        spawnCrumbs([seg], C.crumbsOnTear);
        closeup.tearShake = now + 200;
        tension = Math.min(100, tension + 6);
        updateTensionUI();
        window.asmrAudio.playPeelTear();
        buzz(30);
        showFloatingFeedback('툭! 막이 끊어졌어요 😣', mouse.x, mouse.y - 30, '#ff3d71');
        showDialog('너무 휙 당기면 막이 끊어져요. 🥄 귀이개로 그 자리를 다시 들어올린 뒤 천천히 당기세요. 떨어진 가루는 💨 흡입기로!', 3600);
        return;
      }
      if (g.peel >= 1) {
        // 막 전체가 한꺼번에 쑥 빠짐
        const segs = [];
        (g.comp || []).forEach(i => { if (!closeup.gone[i]) { segs.push(i); closeup.gone[i] = true; } });
        closeup.held = { segs, sx: g.sx, sy: g.sy };
        spawnCrumbs(segs, Math.round(C.crumbsOnRemove * (closeup.tr.crumbs || 1)));
        releaseCloseupGrip();
        window.asmrAudio.playPeelSnap();
        buzz(35);
        hitStopUntil = now + 120;
        closeup.tearShake = now + 220;
        score += C.stripScore * segs.length;
        updateScoreUI();
        showFloatingFeedback('쑥! 귀지 막이 통째로 빠졌다 +' + (C.stripScore * segs.length), mouse.x, mouse.y - 34, '#00e676');
      }
      return;
    }

    // 🥄 귀이개로 테두리를 따라 긁기 → 그 구역이 가운데로 말려 올라옴
    if (closeup.hook && (!mouse.isDown || closeup.tool !== 'pick')) closeup.hook = null;
    if (mouse.isDown && !closeup.held && closeup.tool === 'pick') {
      // 끈적한 덩어리를 귀이개로 걸어 벽 밖으로 끌어내면 퍼낸 것
      if (!closeup.hook) {
        for (const b of closeup.goo) {
          const bp = cuPt(G, b.a, b.r);
          if (Math.hypot(mouse.x - bp.x, mouse.y - bp.y) < b.s * G.R * 1.4) {
            closeup.hook = b;
            window.asmrAudio.playPop(0.9);
            buzz([15]);
            showFloatingFeedback('덩어리를 걸었다! 벽 밖으로 천천히 끌어내세요 🥄', mouse.x, mouse.y - 30, '#ffb300');
            break;
          }
        }
      }
      if (closeup.hook) {
        const b = closeup.hook, P = closeupPolar(G, mouse.x, mouse.y);
        b.a = P.a; b.r = Math.min(P.r, 1.4);
        if (now - closeup.lastSound > 110) { window.asmrAudio.playScrape(0.5, true); closeup.lastSound = now; }
        if (b.r > cuRim(b.a) + 0.16) {
          closeup.goo.splice(closeup.goo.indexOf(b), 1);
          closeup.hook = null;
          buzz([30, 20, 30]);
          score += C.gooScore;
          updateScoreUI();
          window.asmrAudio.playPop(1.6);
          showFloatingFeedback('쏙! 끈적한 덩어리를 퍼냈다 +' + C.gooScore, mouse.x, mouse.y - 30, '#00e676');
          if (!closeup.goo.length) showDialog('덩어리를 다 퍼냈어요!', 2200);
        }
        return;
      }
      const moveDist = Math.hypot(mouse.x - mouse.prevX, mouse.y - mouse.prevY);
      if (moveDist < 0.8) return;
      const P = closeupPolar(G, mouse.x, mouse.y);
      const ro = cuOuter(P.a);
      if (P.r > ro - 0.2 && P.r < cuRim(P.a) + 0.3) {
        const n = closeup.roll.length;
        const i = Math.floor(cuIdx(P.a, n)) % n;
        if (closeup.gone[i]) return;
        const before = closeup.roll[i];
        const add = moveDist * C.rollPerPx * (closeup.tr.roll || 1);
        closeup.roll[i] = Math.min(1, closeup.roll[i] + add);
        [(i + 1) % n, (i + n - 1) % n].forEach(j => { if (!closeup.gone[j]) closeup.roll[j] = Math.min(1, closeup.roll[j] + add * C.rollSpread); });
        if (now - closeup.lastSound > 90) { window.asmrAudio.playScrape(0.8, false); closeup.lastSound = now; }
        if (Math.random() < 0.35) {
          particles.push({
            x: mouse.x + (Math.random() - 0.5) * 12, y: mouse.y + (Math.random() - 0.5) * 12,
            vx: (Math.random() - 0.5) * 2, vy: 0.5 + Math.random() * 1.5,
            size: 1 + Math.random() * 1.6, color: Math.random() < 0.5 ? 'rgba(240, 200, 110, 0.95)' : 'rgba(255, 248, 228, 0.95)', alpha: 0.95
          });
        }
        if (before < C.rollDone && closeup.roll[i] >= C.rollDone) {
          window.asmrAudio.playPop(1.2);
          if (!closeup.readySaid && cuWholeReady()) {
            closeup.readySaid = true;
            showDialog('가장자리가 말려 올라왔어요! 오른쪽에서 🤏 핀셋을 고르고, 말린 부분을 집어 천천히 당기면 통째로 쑥 빠져요', 4200);
          }
        }
      } else if (P.r < ro - 0.25 && Math.random() < 0.02) {
        showDialog('막 가운데를 긁으면 안 들려요. 벽과 닿은 가장자리를 따라 긁어 주세요 🥄');
      }
    }
  }

  // 핀셋 끝 위치 조절 버튼: 터치로 핀셋을 들고 있는 1단계에서만 표시
  let aimCtlEl = null, aimCtlShown = false;
  function setupAimControl() {
    const wrap = document.getElementById('viewport-wrapper');
    if (!wrap || aimCtlEl) return;
    aimCtlEl = document.createElement('div');
    aimCtlEl.id = 'aim-ctl';
    aimCtlEl.innerHTML = '<span class="aim-title">핀셋 끝 위치</span>' +
      '<button type="button" data-d="-1">▼ 가깝게</button><b id="aim-val"></b><button type="button" data-d="1">▲ 멀게</button>';
    wrap.appendChild(aimCtlEl);
    const val = aimCtlEl.querySelector('#aim-val');
    const refresh = () => { val.textContent = getAimUp(); };
    refresh();
    aimCtlEl.querySelectorAll('button').forEach(b => {
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        setAimUp(getAimUp() + (+b.dataset.d) * HAIR_TUNING.touchAimStep);
        refresh();
      });
    });
  }
  function updateAimControl() {
    if (!aimCtlEl) return;
    const show = mouse.isTouch && ((gamePhase === 'relax' && relaxHeld === 'tweezers' && !pickAnim) || (gamePhase === 'closeup' && closeup && !closeup.outT0));
    if (show !== aimCtlShown) { aimCtlShown = show; aimCtlEl.classList.toggle('show', show); }
  }

  function gameLoop() {
    const rect = canvas.getBoundingClientRect();
    updateAimControl();

    if (gamePhase === 'relax') {
      drawOuterEar(rect);
    } else if (gamePhase === 'transition') {
      ctx.save();
      const zoom = 1 + transitionProgress * 3;
      ctx.translate(rect.width / 2, rect.height / 2);
      ctx.scale(zoom, zoom);
      ctx.translate(-rect.width / 2, -rect.height / 2);
      drawOuterEar(rect);
      ctx.restore();

      ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(1, transitionProgress * 1.2)})`;
      ctx.fillRect(0, 0, rect.width, rect.height);
    } else if (gamePhase === 'closeup') {
      if (closeup) drawCloseup(rect);
    } else {
      // 양파껍질이 쑥 빠지는 순간의 짧은 화면 흔들림
      const nowT = performance.now();
      const shaking = nowT < shakeUntil;
      if (shaking) {
        ctx.save();
        ctx.translate((Math.random() - 0.5) * 2 * shakeAmp, (Math.random() - 0.5) * 2 * shakeAmp);
      }
      drawEarCanal(rect);
      drawPeelScars();
      drawBlackheads();
      drawCastPull('gap');
      drawWaxes();
      drawOnionFlaps();
      drawCastPull('gauge');
      drawCastFlash(rect);
      if (shaking) ctx.restore();
      updateCastMuffle();
    }

    // 해방 직후 아주 잠깐 입력 처리를 멈춰 '툭' 끊기는 느낌(히트스톱)
    if (performance.now() >= hitStopUntil) handleToolInteraction();
    updateAndDrawParticles();
    drawLooseHairs();
    drawHairAim();
    if (gamePhase === 'relax') drawRelaxHands(rect);
    if (gamePhase === 'closeup') drawCloseupHand(rect);
    drawToolCursor();

    // 살점 구강 괴물 렌더링 & 상태 머신 업데이트
    updateAndDrawMonster(0.016);

    animationFrameId = requestAnimationFrame(gameLoop);
  }

  function start() {
    refreshContinueUI();
    setupAimControl();
    loadImages();
    resizeCanvas();
    // 레이아웃이 바뀌어 캔버스 표시 크기와 그림 크기가 어긋나면(그림이 늘어나 터치와 어긋남) 자동으로 다시 맞춤
    if (window.ResizeObserver) {
      new ResizeObserver(() => {
        const r = canvas.getBoundingClientRect();
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        if (Math.abs(canvas.width - r.width * dpr) > 2 || Math.abs(canvas.height - r.height * dpr) > 2) { resizeCanvas(); drawPetriDish(); }
      }).observe(canvas);
    }
    setupEvents();
    drawPetriDish();
    gameLoop();
  }

  window.addEventListener('DOMContentLoaded', start);
})();
