// ============================================================
// Ear Cleaning Master (v3.0) - Clinical Variety & Diverse Tools
// 꿀꿀선아 구름칼·편백롤러 + 이비인후과 양파껍질·원통형 주형·귓털 엉킴 귀지
// ============================================================

(function () {
  'use strict';

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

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
  const modalClear = document.getElementById('modal-clear');
  const btnNextStage = document.getElementById('btn-next-stage');
  const btnReplayStage = document.getElementById('btn-replay-stage');
  const statCleanEl = document.getElementById('stat-clean');
  const statWeightEl = document.getElementById('stat-weight');
  const statRemainingMovesEl = document.getElementById('stat-remaining-moves');

  const modalFail = document.getElementById('modal-fail');
  const failCleanEl = document.getElementById('fail-clean');
  const btnRetryFail = document.getElementById('btn-retry-fail');

  const modalStageSelect = document.getElementById('modal-stage-select');
  const stageCaseListEl = document.getElementById('stage-case-list');
  const btnCloseStageSelect = document.getElementById('btn-close-stage-select');

  // --- 게임 상태 변수 ---
  let currentStageIndex = 0;
  let gamePhase = 'relax'; // 'relax' | 'transition' | 'procedure'
  let activeTool = 'cloud_knife';
  let mouse = { x: 0, y: 0, prevX: 0, prevY: 0, isDown: false, isInside: false };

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
  let lastScrapeSoundTime = 0;
  let lastFoamSoundTime = 0;
  let lastGuaShaSoundTime = 0;
  let lastFeatherSoundTime = 0;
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

  function mouseToEar(rect) {
    const s = Math.min(rect.width, rect.height) / 460;
    return { x: (mouse.x - rect.width / 2) / s, y: (mouse.y - rect.height / 2) / s };
  }

  function seedSkin() {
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

  function shedFlakes(pt) {
    keratinFlakes.forEach(f => {
      if (!f.shed && Math.hypot(f.x - pt.x, f.y - pt.y) < 22) {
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
      { id: 'm_feather', tool: 'feather', name: '채이르 깃털 팅글 자극', current: 0, target: 15, unit: '회', done: false }
    ],
    // Case 2: 양파껍질 각질
    [
      { id: 'm_guasha', tool: 'guasha', name: '옥 괄사 귓바퀴 림프 긁기', current: 0, target: 18, unit: '회', done: false },
      { id: 'm_roller', tool: 'roller', name: '편백 롤러 혈액순환 롤링', current: 0, target: 16, unit: '회', done: false },
      { id: 'm_knife', tool: 'cloud_knife', name: '구름칼 귓가 각질 박리', current: 0, target: 12, unit: '회', done: false }
    ],
    // Case 3: 귓구멍 모형 석고 대왕귀지
    [
      { id: 'm_roller', tool: 'roller', name: '편백 롤러 귀 근육 이완', current: 0, target: 20, unit: '회', done: false },
      { id: 'm_guasha', tool: 'guasha', name: '옥 괄사 이륜 지압', current: 0, target: 15, unit: '회', done: false },
      { id: 'm_foam', tool: 'foam_brush', name: '탄산 버블 귓바퀴 소독', current: 0, target: 14, unit: '점', done: false },
      { id: 'm_wipe', tool: 'cotton', name: '소독솜으로 남은 거품 닦아내기', current: 0, target: 100, unit: '%', done: false }
    ],
    // Case 4: 고막 밀착 얇은 귀지
    [
      { id: 'm_feather', tool: 'feather', name: '공작 깃털 심신 이완 팅글', current: 0, target: 22, unit: '회', done: false },
      { id: 'm_knife', tool: 'cloud_knife', name: '구름칼 귓바퀴 미세 면도', current: 0, target: 12, unit: '회', done: false },
      { id: 'm_roller', tool: 'roller', name: '편백 롤러 귓볼 마사지', current: 0, target: 14, unit: '회', done: false },
      { id: 'm_fork', tool: 'tuning_fork', name: '소리굽쇠 432Hz 공명 진동 유도 (꾹 누르기)', current: 0, target: 18, unit: '회', done: false }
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
      { id: 'm_roller', tool: 'roller', name: '편백 롤러 림프 배농 마사지', current: 0, target: 18, unit: '회', done: false },
      { id: 'm_feather', tool: 'feather', name: '채이르 깃털 팅글 신경 안정', current: 0, target: 15, unit: '회', done: false },
      { id: 'm_fork', tool: 'tuning_fork', name: '소리굽쇠 432Hz 공명 진동 유도 (꾹 누르기)', current: 0, target: 18, unit: '회', done: false }
    ],
    // Case 7: 채이르 명품 코스 (5대 도구 풀세트 미션!)
    [
      { id: 'm_knife', tool: 'cloud_knife', name: '구름칼 명품 잔털 면도', current: 0, target: 12, unit: '회', done: false },
      { id: 'm_roller', tool: 'roller', name: '편백 롤러 림프선 롤링', current: 0, target: 14, unit: '회', done: false },
      { id: 'm_foam', tool: 'foam_brush', name: '대만식 탄산 버블 스파', current: 0, target: 12, unit: '점', done: false },
      { id: 'm_wipe', tool: 'cotton', name: '소독솜으로 남은 거품 닦아내기', current: 0, target: 100, unit: '%', done: false },
      { id: 'm_guasha', tool: 'guasha', name: '천연 옥 괄사 기혈 지압', current: 0, target: 12, unit: '회', done: false },
      { id: 'm_feather', tool: 'feather', name: '공작 깃털 극락 팅글', current: 0, target: 14, unit: '회', done: false },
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
  const STAGES = [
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
      maxMoves: 18,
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

  let currentWaxes = [];
  let currentBlackheads = [];
  let totalItemsCount = 0;

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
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
          id: `w-${idx}`,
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
          weight: w.weight || 0.1,
          detached: w.detached,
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
        if (cw && !cw.isRemoved && !cw.detached && cw !== grippedWax) {
          cw.x = cx + (w.x - 0.5) * (radius * 1.8);
          cw.y = cy + (w.y - 0.5) * (radius * 1.8);
          cw.size = w.size * sizeK;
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
  function buildStageSelectList() {
    stageCaseListEl.innerHTML = '';
    STAGES.forEach((st, idx) => {
      const item = document.createElement('div');
      item.className = `stage-case-item ${idx === currentStageIndex ? 'active' : ''}`;
      item.innerHTML = `
        <div class="case-info">
          <span class="case-title">${st.title}</span>
          <span class="case-desc">${st.description}</span>
        </div>
        <div class="case-badges">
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

  // --- 스테이지 초기화 ---
  function initStage(index) {
    currentStageIndex = index;
    const stage = STAGES[index];

    gamePhase = 'relax';
    tension = 100;
    pain = 0;
    maxMoves = stage.maxMoves;
    remainingMoves = stage.maxMoves;
    maxDropsAmmo = stage.dropsAmmo || 3;
    remainingDropsAmmo = stage.dropsAmmo || 3;

    // 1단계 외이 처방전 미션 초기화
    const templateMissions = STAGE_MISSIONS[index % STAGE_MISSIONS.length];
    currentMissions = templateMissions.map(m => ({ ...m, current: 0, done: false }));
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

    currentWaxes = [];
    currentBlackheads = [];
    recalcWaxPositions();

    totalItemsCount = currentWaxes.length + currentBlackheads.length;
    updateCleanProgress();
    showDialog(stage.description, 4500);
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
    score += 500;
    updateScoreUI();
    relaxGuideBanner.classList.add('hidden');
    if (spaMissionsContainerEl) spaMissionsContainerEl.classList.add('hidden');
    window.asmrAudio.playRelaxDing();

    showFloatingFeedback('🧘‍♀️ 뇌가 녹는 스파 완료! 🧘‍♀️', canvas.width / (2 * (window.devicePixelRatio||1)), 180, '#00e676');
    showDialog('환자가 깊은 릴랙스 상태에 들어갔습니다. 내시경 진입!');

    setTimeout(() => {
      window.asmrAudio.playTransitionWhoosh();
    }, 400);

    const zoomInterval = setInterval(() => {
      transitionProgress += 0.035;
      if (transitionProgress >= 1) {
        clearInterval(zoomInterval);
        enterProcedurePhase();
      }
    }, 16);
  }

  function enterProcedurePhase() {
    gamePhase = 'procedure';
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

    // 스테이지 유형에 따른 기본 도구 세팅
    const stage = STAGES[currentStageIndex];
    if (stage.id === 1) {
      setTool('scissors'); // 베트남 이발소 털 자르기
    } else if (stage.id === 5) {
      setTool('extractor'); // 피지 낭종
    } else {
      setTool('pick');
    }

    showFloatingFeedback('🎯 내시경 진입 완료! 도구 횟수와 한정된 연화제를 활용하세요', canvas.width / (2 * (window.devicePixelRatio||1)), 160, '#00d2ff');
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

      // 활동 구역: 화면 우측 하단 모서리 (귀지가 모인 중앙을 가리지 않음)
      const zoneL = Math.max(cx + 60, rect.width - 380);
      const zoneR = rect.width - 100;
      const zoneT = Math.max(cy + 20, rect.height - 230);
      const zoneB = rect.height - 110;

      // 핀셋으로 귀지를 집고 있으면 구역 안에서 귀지 쪽으로 살짝 다가옴
      if (grippedWax && monsterState !== 'CLOSED') {
        const toWaxX = grippedWax.x - monsterPos.x;
        const toWaxY = (grippedWax.y - 40) - monsterPos.y;
        const dist = Math.hypot(toWaxX, toWaxY);
        if (dist > 80) {
          monsterPos.x += (toWaxX / dist) * 1.2;
          monsterPos.y += (toWaxY / dist) * 1.2;
        }
      } else {
        // 평상시: 구역 안에서 좌우로 천천히 왔다갔다 (위아래는 살짝만)
        const time = Date.now() * 0.001;
        const targetX = zoneL + (zoneR - zoneL) * (0.5 + 0.5 * Math.sin(time * 0.35));
        const targetY = zoneT + (zoneB - zoneT) * (0.5 + 0.5 * Math.sin(time * 0.6 + 1));

        monsterPos.x += (targetX - monsterPos.x) * 0.03;
        monsterPos.y += (targetY - monsterPos.y) * 0.03;
      }
      monsterPos.x = Math.max(zoneL, Math.min(zoneR, monsterPos.x));
      monsterPos.y = Math.max(zoneT, Math.min(zoneB, monsterPos.y));

      // 귀지 위에 겹치면 반투명하게 (핀셋으로 먹이 주는 중에는 선명하게)
      let nearWax = false;
      if (!grippedWax) {
        for (const wx of currentWaxes) {
          if (wx.isRemoved) continue;
          if (Math.hypot(wx.x - monsterPos.x, wx.y - monsterPos.y) < 90 + (wx.size || 40) * 0.8) { nearWax = true; break; }
        }
      }
      if (giantMouthTargetEl) giantMouthTargetEl.style.opacity = nearWax ? '0.28' : '1';

      // 화면 이탈 방지
      monsterPos.x = Math.max(90, Math.min(rect.width - 90, monsterPos.x));
      monsterPos.y = Math.max(90, Math.min(rect.height - 110, monsterPos.y));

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
    showDialog('식신 몬스터가 입을 다물었을 때 넣자 귀지를 귓속으로 퉤 뱉어버렸습니다! 😮', 3000);
  }

  // 거인의 입맛: 종류/크기에 따라 반응이 다름
  function getGiantTaste(item) {
    const type = item.type || 'wax';
    if (type === 'fungi_spore') {
      return { mood: 'yuck', mult: 0.5, hearts: 0, bonus: 0, color: '#9bc53d',
        lines: ['으웩! 곰팡이 맛이야... 퉤퉤! 🤢', '윽, 쿰쿰해! 이건 상한 맛! 😖', '이거 먹으면 배탈 나겠다... 우웩! 🤮'] };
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
    if (statScoreEl) statScoreEl.textContent = `${total}점 (미션 ${missionBonusCount}개 ✔)`;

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

    // 혈관 (문지를수록 선명해지고 맥박처럼 미세하게 일렁임)
    const flushTotal = Math.min(1, skinFlush.reduce((sum, f) => sum + f.a, 0) / 6);
    const veinA = 0.13 + flushTotal * 0.3 + Math.sin(Date.now() * 0.003) * 0.02;
    EAR_VEINS.forEach(v => {
      ctx.beginPath();
      ctx.moveTo(v[0], v[1]);
      ctx.bezierCurveTo(v[2], v[3], v[4], v[5], v[6], v[7]);
      ctx.strokeStyle = `rgba(105, 70, 145, ${veinA})`;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.strokeStyle = `rgba(200, 70, 85, ${veinA * 0.7})`;
      ctx.lineWidth = 0.7;
      ctx.stroke();
    });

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

    // 9. 귓구멍 입구 펄스 가이드링
    const ringPulse = Math.sin(Date.now() * 0.005) * 4;
    ctx.strokeStyle = 'rgba(0, 210, 255, 0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(8, 10, 42 + ringPulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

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
    canal_a: 'assets/processed/canal_wall_a.jpg',
    canal_b: 'assets/processed/canal_wall_b.jpg',
    ear: 'assets/processed/ear_outer.jpg'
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

  function buildCanalBg(rect, wallKey) {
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
      const k = Math.max(W / img.width, H / img.height) * 1.05;
      const dw = img.width * k;
      const dh = img.height * k;
      c.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);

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

    const wallKey = (IMG.canal_a && IMG.canal_b) ? ((currentStageIndex % 2) ? 'canal_b' : 'canal_a') : 'proc';
    if (!canalBg || canalBg.w !== rect.width || canalBg.h !== rect.height || canalBg.key !== wallKey) {
      canalBg = buildCanalBg(rect, wallKey);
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
  function drawWaxes() {
    currentWaxes.forEach((w) => {
      if (w.isRemoved) return;

      ctx.save();
      ctx.translate(w.x, w.y);
      ctx.rotate(w.angle);
      ctx.scale(w.scale, w.scale);

      const r = w.size / 2;
      const sh = ensureWaxShape(w);

      // 1. [베트남 이발소] 귓털 엉킴 귀지
      if (w.type === 'hairy_tangle') {
        paintWaxBody(w, r * 0.82, { base: w.color, wet: 0.3, dry: 0.25, sx: 1, sy: 0.86, grain: 1.1, sprite: 'wax_wet', spriteScale: 1.3 });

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
        const sheet = (ox, oy, alpha, withShadow) => {
          ctx.save();
          ctx.translate(ox, oy);
          ctx.beginPath();
          ctx.moveTo(-r, -r * 0.4);
          ctx.bezierCurveTo(-r * 0.5, -r * 0.8, r * 0.5, -r * 0.3, r, -r * 0.5);
          ctx.bezierCurveTo(r * 0.8, r * 0.5, -r * 0.3, r * 0.7, -r, r * 0.4);
          ctx.closePath();
          const sg = ctx.createLinearGradient(-r, -r * 0.5, r, r * 0.5);
          if (w.peeled) {
            sg.addColorStop(0, '#fffdf6');
            sg.addColorStop(1, '#efe3cd');
          } else {
            sg.addColorStop(0, shade(w.color, 0.35));
            sg.addColorStop(0.5, shade(w.color, 0.05));
            sg.addColorStop(1, shade(w.color, -0.3));
          }
          ctx.globalAlpha = alpha;
          ctx.fillStyle = sg;
          if (withShadow) {
            ctx.shadowColor = 'rgba(25, 4, 8, 0.6)';
            ctx.shadowBlur = 9;
          }
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.globalAlpha = 1;
          ctx.strokeStyle = w.peeled ? '#00e676' : 'rgba(255, 252, 240, 0.8)';
          ctx.lineWidth = w.peeled ? 2 : 1.2;
          ctx.stroke();
          ctx.restore();
        };
        sheet(2.5, 2.5, 0.55, true);
        sheet(1.2, 1.2, 0.7, false);
        sheet(0, 0, 0.92, false);

        // 겹겹이 말린 주름
        ctx.lineCap = 'round';
        for (let i = 0; i < 6; i++) {
          const yy = -r * 0.3 + i * r * 0.13;
          const amp = r * (0.08 + ((i * 37) % 11) * 0.012);
          const dir = i % 2 ? 1 : -1;
          ctx.beginPath();
          ctx.moveTo(-r * (0.55 + (i % 3) * 0.08), yy);
          ctx.bezierCurveTo(-r * 0.3, yy - amp * dir, r * 0.2, yy + amp * dir * 1.4, r * (0.5 + ((i + 1) % 3) * 0.1), yy - amp * 0.3);
          ctx.strokeStyle = 'rgba(140, 105, 70, 0.22)';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.strokeStyle = 'rgba(255, 255, 250, 0.3)';
          ctx.translate(0, 1.2);
          ctx.stroke();
          ctx.translate(0, -1.2);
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
            look = { base: shade(w.color, 0.08), wet: 0.12, dry: 0.7, sx: 1, sy: 0.7, grain: 1.2, sprite: 'wax_dry', spriteScale: 1.15 };
            break;
          case 'crumb':
            look = { base: w.color, wet: 0.05, dry: 0.95, sx: 1, sy: 0.85, grain: 1.7, sprite: 'wax_dry', spriteScale: 1.05 };
            break;
          case 'sticky':
            look = { base: w.color, wet: 0.95, dry: 0, sx: 1, sy: 0.8, grain: 0.8, sprite: 'wax_sticky', spriteScale: 1.25 };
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

      ctx.restore();
    });
  }

  // --- 도구 커서 렌더링 ---
  function drawToolCursor() {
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

      case 'feather': // 🪶 채이르 공작 깃털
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
  function handleToolInteraction() {
    const now = Date.now();
    const rect = canvas.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;

    // ==========================================
    // 1단계: 외이(Outer Ear) 마사지 스파 페이즈
    // ==========================================
    if (gamePhase === 'relax') {
      // 피부 눌림 추적 & 홍조 서서히 가라앉음
      const earPt = mouseToEar(rect);
      skinPress.x += (earPt.x - skinPress.x) * 0.5;
      skinPress.y += (earPt.y - skinPress.y) * 0.5;
      const pressTarget = (mouse.isDown && mouse.isInside && activeTool !== 'tuning_fork' && inEar(earPt.x, earPt.y)) ? 1 : 0;
      skinPress.depth += (pressTarget - skinPress.depth) * 0.25;
      for (let i = skinFlush.length - 1; i >= 0; i--) {
        skinFlush[i].a -= 0.0003;
        if (skinFlush[i].a <= 0.015) skinFlush.splice(i, 1);
      }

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
          // 5. [채이르 깃털] 🪶
          else if (activeTool === 'feather') {
            progressMission('feather', 1);

            if (now - lastFeatherSoundTime > 130) {
              window.asmrAudio.playFeatherRustle();
              lastFeatherSoundTime = now;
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

    // 2. [귀이개] 🥄
    if (activeTool === 'pick' && mouse.isDown) {
      const moveDist = Math.hypot(mouse.x - mouse.prevX, mouse.y - mouse.prevY);
      if (moveDist > 1.2) {
        currentWaxes.forEach(w => {
          if (w.isRemoved || w.detached) return;

          const dist = Math.hypot(mouse.x - w.x, mouse.y - w.y);
          if (dist < w.size * 0.85) {
            if (!hasMadeActionThisStroke) {
              if (!consumeMove()) return;
              hasMadeActionThisStroke = true;
            }

            // 양파껍질 각질 시트 들추기
            if (w.type === 'onion_peel') {
              w.peeled = true;
              w.detached = true;
              window.asmrAudio.playPeeling();
              showFloatingFeedback('스르륵! 각질 시트 분리 🧅', w.x, w.y - 25, '#ffe600');
              showDialog('양파껍질 각질의 틈이 들렸습니다! 핀셋으로 잡고 당기세요.');
              return;
            }

            // 원통형 주형 대왕귀지 균열
            if (w.type === 'ear_cast') {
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
                w.detached = true;
                showFloatingFeedback('외이도 주형 완전 탈락! 핀셋으로 뽑으세요 🤏', w.x, w.y - 35, '#00e676');
              }
              return;
            }

            w.hp -= 2.2;
            if (now - lastScrapeSoundTime > 60) {
              window.asmrAudio.playScrape(1.0, w.type === 'sticky');
              lastScrapeSoundTime = now;
            }

            if (w.hp <= 0) {
              w.detached = true;
              window.asmrAudio.playPop(1.2);
              showFloatingFeedback('탈락! 떼어냄 👏', w.x, w.y - 20, '#00e676');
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

    // 4. [악어 핀셋] 🤏
    if (activeTool === 'tweezers' && grippedWax) {
      grippedWax.x = mouse.x;
      grippedWax.y = mouse.y;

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
          grippedWax.isRemoved = true;
          feedGiant(grippedWax);
          grippedWax = null;
          updateCleanProgress();
        }
      } else if (mouse.y > rect.height - 35 || distFromCenter > canalRadius * 1.25) {
        // 화면 외곽으로 빼내는 경우
        if (!consumeMove()) return;
        grippedWax.isRemoved = true;
        feedGiant(grippedWax);
        grippedWax = null;
        updateCleanProgress();
      }
    }

    // 5. [석션기] 💨
    if (activeTool === 'suction' && mouse.isDown) {
      currentWaxes.forEach(w => {
        if (w.isRemoved) return;
        const dist = Math.hypot(mouse.x - w.x, mouse.y - w.y);
        if ((w.type === 'crumb' || w.type === 'sebum' || (w.type === 'cyst' && w.popped) || (w.type === 'fungi_spore' && w.detached) || (w.detached && w.size <= 32)) && dist < 45) {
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
            if (Math.hypot(mouse.x - w.x, mouse.y - w.y) < w.size * 0.9) {
              w.detached = true;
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
        } else if (activeTool === 'tuning_fork') {
          window.asmrAudio.playVibrationNeedle();
          showFloatingFeedback('🔔 432Hz 뇌 녹는 공명 진동 침 🔔', mouse.x || 200, mouse.y || 200, '#ffe600');
        }
      });
    });

    function updatePos(e) {
      const rect = canvas.getBoundingClientRect();
      mouse.prevX = mouse.x;
      mouse.prevY = mouse.y;
      if (e.touches && e.touches.length > 0) {
        mouse.x = e.touches[0].clientX - rect.left;
        mouse.y = e.touches[0].clientY - rect.top;
      } else {
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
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
        if (activeTool === 'cloud_knife') window.asmrAudio.playCloudKnifeShave();
        else if (activeTool === 'roller') window.asmrAudio.playRollerRoll();
        else if (activeTool === 'foam_brush') window.asmrAudio.playBubbleFoam();
        else if (activeTool === 'guasha') window.asmrAudio.playGuaShaScrape();
        return;
      }

      if (gamePhase !== 'procedure') return;

      if (activeTool === 'tuning_fork') {
        window.asmrAudio.playVibrationNeedle();
        showFloatingFeedback('우우우웅~~~ 힐링 진동 🔔', mouse.x, mouse.y - 25, '#ffe600');
      }

      // 악어 핀셋 집기 판정
      if (activeTool === 'tweezers') {
        let found = null;
        for (let i = currentWaxes.length - 1; i >= 0; i--) {
          const w = currentWaxes[i];
          if (w.isRemoved) continue;

          const dist = Math.hypot(mouse.x - w.x, mouse.y - w.y);
          if (dist < w.size * 0.9) {
            // 귓털 엉킴 귀지는 털을 먼저 잘라야 함!
            if (w.type === 'hairy_tangle' && !w.hairCut) {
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
              if (w.softness >= 100 && w.type !== 'ear_cast') {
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
      onPointerUp();
      mouse.isInside = false; // 손가락을 떼면 도구 커서 숨김
    });
    window.addEventListener('touchcancel', () => {
      onPointerUp();
      mouse.isInside = false;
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

    btnNextStage.addEventListener('click', () => {
      modalClear.classList.add('hidden');
      modalClear.classList.remove('active');
      const nextIdx = (currentStageIndex + 1) % STAGES.length;
      initStage(nextIdx);
    });

    btnReplayStage.addEventListener('click', () => {
      modalClear.classList.add('hidden');
      modalClear.classList.remove('active');
      initStage(currentStageIndex);
    });

    btnRetryFail.addEventListener('click', () => {
      modalFail.classList.add('hidden');
      initStage(currentStageIndex);
    });
  }

  function gameLoop() {
    const rect = canvas.getBoundingClientRect();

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
    } else {
      drawEarCanal(rect);
      drawBlackheads();
      drawWaxes();
    }

    handleToolInteraction();
    updateAndDrawParticles();
    drawToolCursor();

    // 살점 구강 괴물 렌더링 & 상태 머신 업데이트
    updateAndDrawMonster(0.016);

    animationFrameId = requestAnimationFrame(gameLoop);
  }

  function start() {
    loadImages();
    resizeCanvas();
    setupEvents();
    drawPetriDish();
    gameLoop();
  }

  window.addEventListener('DOMContentLoaded', start);
})();
