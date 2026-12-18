// ============================================
//  Names to Remember
//  이름을 입력하면 작은 노란색 직사각형 입자가 되어
//  검은 화면 위를 천천히 떠다닙니다.
//
//  - 입자 A : 100개 목록에 있는 이름 (가운데로 끌려감, 잡을 수 없음)
//  - 입자 B : 그 밖의 이름
//      · 처음엔 반투명, 다른 입자와 부딪히면 불투명해짐
//      · 3번 부딪히면 투명해지면서 사라짐
//      · 마우스로 꾹 누르고 3초를 버티면, 그동안 0.1초마다 무작위 색으로
//        바뀌며 주위 입자를 5000배의 힘으로 끌어당김
//        → 닿은 입자들은 A, B 모두 반투명해지며 사라짐
//        → 이름은 왼쪽 위에 세로로 남고, 3초 뒤 입자도 사라짐
//        (중간에 떼면 아무 일도 없음)
//  - 어떤 입자끼리도 서로 겹치지 않습니다.
// ============================================

let particles = [];   // 화면을 떠다니는 입자들
let nameInput;        // 상단 가운데 입력창 (흰 밑줄)
let held = null;      // 유저가 마우스로 누르고 있는 입자 B (없으면 null)
let grabOffsetX = 0;  // 잡은 위치와 마우스 위치의 차이
let grabOffsetY = 0;
let nextId = 1;       // 입자마다 붙이는 번호

// 왼쪽 위에 세로쓰기로 남는 이름들 (3초 동안 붙잡은 입자 B의 이름)
let remembered = [];

// 입자 모양 비율 (세로로 긴 노란색 직사각형)
const RECT_W = 0.82;  // 가로
const RECT_H = 1.28;  // 세로

// 입자 B가 3번 부딪히면 사라지기까지의 값들
const HIT_LIMIT = 3;
const HIT_COOLDOWN = 12;   // 연속으로 붙어 있을 때 중복으로 세지 않기 위한 대기(프레임)
const FADE_DURATION = 700; // 투명해지면서 사라지는 시간 (ms)

// 입자 B를 누르고 있을 때의 값들
const CAPTURE_DURATION = 3000;   // 3초 동안 누르고 있어야 이름이 남음
const ATTRACT_BASE = 0.018;      // 평소 끌어당김 힘의 기준값
const CAPTURE_ATTRACT_MULT = 5000; // 누르고 있는 동안 주위 입자를 끌어당기는 힘 5000배
const COLOR_INTERVAL = 100;      // 0.1초마다 무작위 색으로 바뀜

// 왼쪽 위 세로 이름들의 위치와 간격
const REM_LEFT = 32;
const REM_TOP = 44;
const REM_LINE_H = 22;
const REM_SPACE_H = 16; // 세로쓰기에서 띄어쓰기 한 칸의 높이
const REM_GAP = 22;
const REM_BOTTOM_MARGIN = 40;

// 이름 표시 글꼴
const UI_FONT = "'Helvetica Neue', 'Apple SD Gothic Neo', sans-serif";
const SERIF_FONT = "'AppleMyungjo', 'Nanum Myeongjo', 'Noto Serif KR', 'Batang', serif";

// 5초마다 왼쪽에서 새로운 입자 A가 들어옴
const SPAWN_INTERVAL = 5000;
let lastSpawnTime = 0;

// 100개의 "기억할 이름" 목록 (이 이름들이 입자 A)
const KNOWN_NAMES = [
  "레오나르도 다빈치", "미켈란젤로", "빈센트 반 고흐", "파블로 피카소",
  "클로드 모네", "살바도르 달리", "앤디 워홀", "마르셀 뒤샹",
  "프리다 칼로", "구스타프 클림트", "에드바르 뭉크", "오귀스트 로댕",
  "안토니 가우디", "백남준", "김환기", "이중섭",
  "박수근", "신윤복", "김홍도", "신사임당",
  "요한 세바스티안 바흐", "볼프강 아마데우스 모차르트", "루트비히 판 베토벤",
  "프레데리크 쇼팽", "프란츠 슈베르트", "표트르 차이콥스키", "안토니오 비발디",
  "클로드 드뷔시", "프란츠 리스트", "세르게이 라흐마니노프", "루치아노 파바로티",
  "마리아 칼라스", "윤이상", "조수미", "안익태",
  "마이클 잭슨", "엘비스 프레슬리", "존 레논", "폴 매카트니",
  "프레디 머큐리", "밥 딜런", "데이비드 보위", "마돈나",
  "휘트니 휴스턴", "스티비 원더", "스테비 원더", "루이 암스트롱", "밥 말리",
  "조용필", "서태지", "김광석", "신해철",
  "김현식", "유재하", "나훈아", "김민기",
  "윌리엄 셰익스피어", "요한 볼프강 폰 괴테", "레프 톨스토이", "표도르 도스토옙스키",
  "빅토르 위고", "프란츠 카프카", "헤르만 헤세", "어니스트 헤밍웨이",
  "조지 오웰", "제인 오스틴", "알베르 카뮈", "앙투안 드 생텍쥐페리",
  "한스 크리스티안 안데르센", "단테 알리기에리", "미겔 데 세르반테스", "윤동주",
  "이상", "김소월", "한용운", "박경리",
  "황순원", "김유정", "이육사", "한강",
  "정지용", "찰리 채플린", "앨프리드 히치콕", "스탠리 큐브릭",
  "스티븐 스필버그", "마틴 스코세이지", "제임스 카메론", "크리스토퍼 놀란",
  "구로사와 아키라", "미야자키 하야오", "월트 디즈니", "봉준호",
  "박찬욱", "임권택", "이창동", "오드리 헵번",
  "마릴린 먼로", "이소룡", "송강호", "마사 그레이엄",
  "피나 바우쉬",
];

function setup() {
  createCanvas(windowWidth, windowHeight);
  describe("검은 배경 위로 작은 노란색 직사각형 입자들이 떠다니는 화면입니다.");

  textFont(UI_FONT);

  // HTML 입력창을 가져와서 엔터키를 감지
  nameInput = select("#nameInput");
  nameInput.elt.addEventListener("keydown", onKeyDown);

  // 처음 화면을 켜면 100개 이름 중 랜덤한 10개가 이미 떠다니고 있음
  const picks = shuffle(KNOWN_NAMES.slice());
  for (let i = 0; i < 10; i++) {
    addInitialParticle(picks[i]);
  }

  lastSpawnTime = millis();
}

function draw() {
  background(8);

  // 5초마다 100개 이름 중 하나가 왼쪽에서 들어옴
  if (millis() - lastSpawnTime >= SPAWN_INTERVAL) {
    lastSpawnTime = millis();
    spawnKnownFromLeft();
  }

  checkHover();
  updateParticles();
  drawParticles();
  drawRemembered(); // 왼쪽 위에 세로로 남는 이름들 (또는 안내 문구)
}

// --------------------------------------------
//  입력창
// --------------------------------------------

function onKeyDown(event) {
  if (event.key !== "Enter" || event.isComposing) return;

  event.preventDefault();

  const name = nameInput.value().trim();
  if (name === "") return;

  addParticle(name);
  nameInput.value(""); // 입력창에서 이름이 사라짐
}

// 100개의 이름 목록에 있는지 확인 (띄어쓰기는 무시)
function isKnownName(name) {
  const key = name.replace(/\s/g, "");

  for (let i = 0; i < KNOWN_NAMES.length; i++) {
    if (KNOWN_NAMES[i].replace(/\s/g, "") === key) return true;
  }

  return false;
}

// --------------------------------------------
//  입자 만들기
// --------------------------------------------

function addParticle(name) {
  const isKnown = isKnownName(name);

  // 아주 느리게 움직이도록 작은 속도를 줌
  // 입자 B는 아래쪽으로 천천히 떠 내려가듯 시작
  const vx = isKnown ? random(-0.05, 0.05) : random(-0.08, 0.08);
  const vy = isKnown ? random(-0.03, 0.03) : random(0.07, 0.16);

  // 입력창 바로 아래에서 태어나서 아래로 내려옴
  const startX = width / 2 + random(-24, 24);
  const startY = 92;

  particles.push({
    id: nextId,
    name: name,
    isKnown: isKnown,      // true면 입자 A, false면 입자 B

    // 위치와 움직임
    x: startX,
    y: startY,
    vx: vx,
    vy: vy,

    // 크기
    size: 14,
    targetSize: random(20, 28),

    // 입자 A가 가운데를 도는 데 쓰는 값들
    angle: random(TWO_PI),
    orbitRadius: random(100, 210),
    spin: random(0.0008, 0.0025) * (random() < 0.5 ? -1 : 1),
    hoverCount: 0,
    wasOver: false,

    // 입자 B의 충돌 상태
    hits: 0,               // 다른 입자와 새로 부딪힌 횟수
    hitCooldown: 0,        // 연속 충돌을 한 번으로 세기 위한 대기
    hitFlashUntil: 0,      // 부딪힌 직후 잠깐 강조하는 시간
    fading: false,         // 3번 부딪혀 투명해지며 사라지는 중
    fadeStart: 0,
    touching: [],          // 이전 프레임에 닿아 있던 상대들의 번호
    nowTouching: [],       // 이번 프레임에 닿은 상대들의 번호

    // 누르고 있는 동안의 상태 (3초 캡처)
    capturing: false,
    captureStart: 0,
    flashColor: null,      // 0.1초마다 바뀌는 무작위 색
    colorChangedAt: 0,

    // 이름을 보여주는 시간 (마우스를 올리면 갱신됨)
    revealUntil: 0,

    phase: random(TWO_PI),
  });

  nextId++;
}

// 처음 화면에 이미 떠 있는 입자 (100개 이름 중 랜덤 10개)
function addInitialParticle(name) {
  addParticle(name);
  const p = particles[particles.length - 1];

  p.x = random(90, max(100, width - 90));
  p.y = random(130, max(150, height - 160));
  p.size = p.targetSize; // 처음부터 다 자란 크기로
}

// 5초마다 화면 왼쪽에서 들어오는 입자 A
function spawnKnownFromLeft() {
  const name = KNOWN_NAMES[floor(random(KNOWN_NAMES.length))];
  addParticle(name);
  const p = particles[particles.length - 1];

  p.x = 60;
  p.y = random(130, max(150, height - 160));
  p.size = p.targetSize;
}

// --------------------------------------------
//  왼쪽 위에 남는 이름 (세로쓰기, 명조체)
// --------------------------------------------

// 왼쪽 위 칸에 들어갈 수 있는 세로 길이
function rememberedSpace() {
  return height - REM_TOP - REM_BOTTOM_MARGIN;
}

// 이름 하나가 차지하는 세로 길이 (띄어쓰기는 빈칸 높이만큼)
function rememberedHeight(item) {
  let h = 0;

  for (let i = 0; i < item.chars.length; i++) {
    const ch = item.chars[i];
    h += ch === " " ? REM_SPACE_H : REM_LINE_H;
  }

  return max(REM_LINE_H, h);
}

// 이름 전체를 세로로 이었을 때의 길이
function rememberedTotalHeight(list) {
  let total = 0;

  for (let i = 0; i < list.length; i++) {
    total += rememberedHeight(list[i]);
    if (i < list.length - 1) total += REM_GAP;
  }

  return total;
}

function makeRememberedItem(name) {
  return {
    name: name,
    chars: Array.from(name.trim().replace(/\s+/g, " ")), // 띄어쓰기도 글자로 보관
    born: millis(),
    x: REM_LEFT,
    y: REM_TOP,
  };
}

// 세로 칸에 이름을 추가
//  - 자리가 남으면 맨 아래에 추가
//  - 세로 한 칸이 꽉 찼으면 기존 이름 하나를 무작위로 지우고 그 자리에 새 이름을 넣음
function rememberName(name) {
  const item = makeRememberedItem(name);

  if (remembered.length === 0) {
    remembered.push(item);
    layoutRemembered();
    return;
  }

  const needed = rememberedTotalHeight(remembered) + REM_GAP + rememberedHeight(item);

  if (needed <= rememberedSpace()) {
    remembered.push(item);
  } else {
    // 꽉 찼음: 기존 이름 하나를 무작위로 골라 그 자리에 새 이름을 넣음
    const index = floor(random(remembered.length));
    remembered[index] = item;

    // 새 이름이 길어서 아래로 넘치면, 새 이름은 남기고 아래쪽 기존 이름부터 정리
    trimRemembered(item);
  }

  layoutRemembered();
}

// 세로 칸을 넘치는 이름들을 아래쪽부터 덜어냄 (keep은 남김)
function trimRemembered(keep) {
  while (remembered.length > 1 && rememberedTotalHeight(remembered) > rememberedSpace()) {
    let removeAt = -1;

    for (let i = remembered.length - 1; i >= 0; i--) {
      if (remembered[i] !== keep) {
        removeAt = i;
        break;
      }
    }

    if (removeAt === -1) break;
    remembered.splice(removeAt, 1);
  }
}

// 이름들이 왼쪽 위에서부터 세로로 차례차례 놓이도록 위치 계산
function layoutRemembered() {
  let y = REM_TOP;

  for (let i = 0; i < remembered.length; i++) {
    const item = remembered[i];

    item.x = REM_LEFT;
    item.y = y;
    y += rememberedHeight(item) + REM_GAP;
  }
}

function drawRemembered() {
  const knownCount = remembered.length;

  push();
  textFont(SERIF_FONT);
  textAlign(CENTER, CENTER);
  textSize(19);

  if (knownCount === 0) {
    // 아직 붙잡은 이름이 없을 때: 반투명 안내 문구가 아주 천천히 깜빡임
    const pulse = (sin(millis() * 0.0009) + 1) / 2; // 약 7초 주기
    const alpha = lerp(28, 130, pulse);

    fill(240, 232, 210, alpha);

    const guide = Array.from("이름을 적고, 잡아보세요.");
    let y = REM_TOP;

    for (let j = 0; j < guide.length; j++) {
      if (guide[j] === " ") {
        y += REM_SPACE_H; // 띄어쓰기는 빈칸으로
        continue;
      }

      text(guide[j], REM_LEFT, y + REM_LINE_H / 2);
      y += REM_LINE_H;
    }

    pop();
    textFont(UI_FONT);
    return;
  }

  for (let i = 0; i < remembered.length; i++) {
    const item = remembered[i];

    // 0.8초 동안 부드럽게 나타남
    const alpha = constrain((millis() - item.born) / 800, 0, 1) * 235;

    fill(240, 232, 210, alpha);

    let y = item.y;

    for (let j = 0; j < item.chars.length; j++) {
      if (item.chars[j] === " ") {
        y += REM_SPACE_H; // 띄어쓰기는 빈칸으로
        continue;
      }

      text(item.chars[j], item.x, y + REM_LINE_H / 2);
      y += REM_LINE_H;
    }
  }

  pop();
  textFont(UI_FONT);
}

// --------------------------------------------
//  움직임과 충돌
// --------------------------------------------

function updateParticles() {
  // 0) 준비: 이번 프레임 충돌 기록 비우기, 누르고 있는 입자의 색 바꾸기
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];

    p.nowTouching = [];
    if (p.hitCooldown > 0) p.hitCooldown--;

    // 0.1초마다 무작위 색으로 바뀜
    if (p.capturing && millis() - p.colorChangedAt >= COLOR_INTERVAL) {
      p.flashColor = randomRectColor();
      p.colorChangedAt = millis();
    }
  }

  // 1) 입자끼리 밀어내기와 충돌 확인
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const a = particles[i];
      const b = particles[j];

      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = max(0.001, sqrt(dx * dx + dy * dy));

      applyForce(a, b, d, dx, dy);

      // 두 입자가 닿았는지
      // (겹침 방지 거리 separateParticles의 minDist = 0.7*(a+b)+4 보다 살짝 커야
      //  서로 밀어내며 스칠 때도 "닿음"으로 감지됩니다)
      const touchDist = (a.size + b.size) * 0.7 + 6;
      if (d < touchDist) {
        if (held && (a === held || b === held)) {
          // 누르고 있는 입자와 닿은 입자는 A, B 모두 반투명해지며 사라짐
          startFading(a === held ? b : a);
        } else {
          registerTouch(a, b);
          registerTouch(b, a);
        }
      }
    }
  }

  // 지금 닿아 있는 상대를 다음 프레임 비교용으로 저장
  for (let i = 0; i < particles.length; i++) {
    particles[i].touching = particles[i].nowTouching;
  }

  // 2) 각자 움직이기
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];

    if (p === held) {
      // 유저가 누르고 있는 입자 B는 마우스를 따라옴
      moveHeld(p);
    } else if (p.isKnown) {
      // 입자 A: 가운데로 끌려가며 돎
      moveKnown(p);
    } else {
      // 입자 B: 그냥 떠다님 (벽 밖으로 나가면 아래 4)에서 사라짐)
      moveUnknown(p);
    }
  }

  // 3) 어떤 입자끼리도 겹치지 않도록 서로 밀어내어 자리를 비켜줌
  for (let k = 0; k < 2; k++) {
    separateParticles();
    clampParticles();
  }

  // 4) 사라질 입자 정리, 3초를 버틴 입자는 이름을 남기고 사라짐
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];

    if (p.capturing && millis() - p.captureStart >= CAPTURE_DURATION) {
      // 누르고 있던 지 3초가 지나면: 왼쪽 위에 이름이 적히고 입자는 사라짐
      rememberName(p.name);
      if (p === held) held = null;
      particles.splice(i, 1);
    } else if (p.fading && millis() - p.fadeStart >= FADE_DURATION) {
      // 3번 부딪힌 입자 B, 또는 누르고 있는 입자에 닿은 입자: 투명해진 뒤 사라짐
      if (p === held) held = null;
      particles.splice(i, 1);
    } else if (!p.isKnown && !p.capturing && !p.fading && p !== held && isOutsideWall(p)) {
      // 벽 밖으로 나간 입자 B는 사라짐
      particles.splice(i, 1);
    }
  }
}

// 0.1초마다 바뀌는 무작위 색
function randomRectColor() {
  return color(random(80, 255), random(80, 255), random(80, 255));
}

// 입자 B가 다른 입자와 "새로" 부딪혔을 때
function registerTouch(p, other) {
  p.nowTouching.push(other.id);

  // 입자 A, 누르고 있는 입자, 이미 사라지는 중인 입자는 세지 않음
  if (p.isKnown || p === held || p.capturing || p.fading) return;

  // 이미 붙어 있던 상대라면 새 충돌이 아님
  if (p.touching.includes(other.id)) return;

  // 방금 부딪힌 직후에는 연속으로 세지 않음
  if (p.hitCooldown > 0) return;

  p.hits++;
  p.hitCooldown = HIT_COOLDOWN;
  p.hitFlashUntil = millis() + 220;

  // 3번 부딪히면 투명해지면서 사라짐
  if (p.hits >= HIT_LIMIT) startFading(p);
}

// 입자가 반투명해지며 사라지기 시작
function startFading(p) {
  if (p.fading || p === held) return;

  p.fading = true;
  p.fadeStart = millis();
  p.revealUntil = 0;
}

// 가까운 두 입자 사이의 힘
function applyForce(a, b, d, dx, dy) {
  const range = a.size * 0.7 + b.size * 0.7 + 34;
  if (d >= range) return;

  const ux = dx / d; // a에서 b로 향하는 단위 벡터
  const uy = dy / d;

  // 누르고 있는 입자 B는 주위 입자를 끌어당김
  // (3초 캡처 동안 끌어당기는 힘이 5000배)
  if (held && (a === held || b === held)) {
    const other = a === held ? b : a;
    const sign = a === held ? -1 : 1; // other가 held 쪽으로 움직이는 방향

    let pull = (range - d) * ATTRACT_BASE * CAPTURE_ATTRACT_MULT;

    // 너무 세서 한 프레임에 held를 지나쳐 버리지 않도록, 닿기 직전까지만 당김
    pull = min(pull, d * 0.95);

    other.x += ux * pull * sign;
    other.y += uy * pull * sign;
    return;
  }

  // 둘 다 입자 A면 서로 밀지 않음
  if (a.isKnown && b.isKnown) return;

  // 입자 B는 다른 입자들을 밀어냄 (누르고 있을 때의 밀기 강화는 없음)
  const force = (range - d) * 0.012;

  if (!a.isKnown) {
    b.x += ux * force;
    b.y += uy * force;

    // 상대가 A면 B 자신도 반작용으로 뒤로 물러남
    if (b.isKnown) {
      a.x -= ux * force;
      a.y -= uy * force;
    }
  }

  if (!b.isKnown) {
    a.x -= ux * force;
    a.y -= uy * force;

    // 상대가 A면 B 자신도 반작용으로 뒤로 물러남
    if (a.isKnown) {
      b.x += ux * force;
      b.y += uy * force;
    }
  }
}

// 겹친 입자들을 서로 비켜 놓기 (겹침이 완전히 없어질 때까지)
function separateParticles() {
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const a = particles[i];
      const b = particles[j];

      const minDist = a.size * 0.7 + b.size * 0.7 + 4;

      let dx = b.x - a.x;
      let dy = b.y - a.y;
      let d = sqrt(dx * dx + dy * dy);

      if (d >= minDist) continue;

      // 완전히 같은 자리라면 아무 방향으로나 비켜놓기
      if (d < 0.001) {
        const ang = random(TWO_PI);
        dx = cos(ang);
        dy = sin(ang);
        d = 1;
      }

      const ux = dx / d;
      const uy = dy / d;
      const overlap = minDist - d;

      if (a === held) {
        b.x += ux * overlap;
        b.y += uy * overlap;
      } else if (b === held) {
        a.x -= ux * overlap;
        a.y -= uy * overlap;
      } else {
        a.x -= ux * overlap * 0.5;
        a.y -= uy * overlap * 0.5;
        b.x += ux * overlap * 0.5;
        b.y += uy * overlap * 0.5;
      }
    }
  }
}

// 입자 A와 누르고 있는 입자는 화면 안에 머무르게 함
function clampParticles() {
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];

    if (!p.isKnown && p !== held) continue;

    const r = p.size * 0.7;
    p.x = constrain(p.x, 24 + r, width - 24 - r);
    p.y = constrain(p.y, 24 + r, height - 24 - r);
  }
}

// 누르고 있는 입자 B
function moveHeld(p) {
  p.x = lerp(p.x, mouseX + grabOffsetX, 0.2);
  p.y = lerp(p.y, mouseY + grabOffsetY, 0.2);
  p.size = lerp(p.size, p.targetSize, 0.08);

  p.vx = 0;
  p.vy = 0;
}

// 입자 A: 가운데로 끌려가며 그 주위를 천천히 돕니다
function moveKnown(p) {
  const cx = width / 2;
  const cy = height / 2;

  // 커서를 여러 번 갖다 댈수록 힘이 세짐 (최대 10단계)
  const strength = min(p.hoverCount, 10);

  p.angle += p.spin;

  // 힘이 세질수록 가운데에 더 가까이 돕니다
  const radius = p.orbitRadius / (1 + strength * 0.1);

  const targetX = cx + cos(p.angle) * radius;
  const targetY = cy + sin(p.angle) * radius;

  // 입력창 아래에서 시작해 천천히 자리로 끌려갑니다
  const pull = 0.005 + strength * 0.004;
  p.x = lerp(p.x, targetX, pull);
  p.y = lerp(p.y, targetY, pull);

  p.size = lerp(p.size, p.targetSize, 0.06);
}

// 입자 B: 그냥 떠다닙니다
function moveUnknown(p) {
  p.x += p.vx;
  p.y += p.vy;
  p.size = lerp(p.size, p.targetSize, 0.06);
}

function isOutsideWall(p) {
  const r = p.size * 0.7;

  return (
    p.x < 20 + r ||
    p.x > width - 20 - r ||
    p.y < 20 + r ||
    p.y > height - 20 - r
  );
}

// --------------------------------------------
//  마우스
// --------------------------------------------

// 커서가 입자 위에 올라와 있으면 이름을 보여주고,
// 새로 올라올 때마다 끌리는 힘이 +1
function checkHover() {
  let onParticle = false;

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const over = dist(mouseX, mouseY, p.x, p.y) < p.size * 0.62 + 3;

    if (over && !p.wasOver) p.hoverCount++;
    if (over) {
      onParticle = true;
      // 사라지는 중이 아니면 이름 표시 (누르고 있는 동안에도 계속 표시)
      if (!p.fading) p.revealUntil = millis() + 400;
    }

    p.wasOver = over;
  }

  // 색이 바뀌는 동안에도 입자 옆에 이름이 계속 떠 있도록 계속 갱신
  if (held) held.revealUntil = millis() + 400;

  cursor(onParticle || held ? HAND : ARROW);
}

// 입자 B를 누르면 그 순간부터 잡히고, 3초 캡처가 시작됨
//  - 누르고 있는 동안만 마우스를 따라옴
//  - 3초를 채우면 왼쪽 위에 이름이 적히고 입자는 사라짐
//  - 3초 전에 떼면 이름은 적히지 않고 그냥 놓임
//  - 입자 A: 잡을 수 없음
function mousePressed() {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];

    // 사라지는 중이거나 이미 누르고 있는 입자는 잡지 않음
    if (p.fading || p.capturing) continue;

    if (dist(mouseX, mouseY, p.x, p.y) < p.size * 0.62 + 3) {
      if (!p.isKnown) {
        grabOffsetX = p.x - mouseX;
        grabOffsetY = p.y - mouseY;
        held = p;
        startCapturing(p);
      }
      break;
    }
  }
}

// 마우스 버튼을 떼면: 3초를 못 채웠으므로 캡처 취소하고 놓음
function mouseReleased() {
  if (!held) return;

  held.capturing = false;
  held.vx = random(-0.08, 0.08);
  held.vy = random(0.06, 0.14);
  held = null;
}

// 누르고 있는 동안의 캡처 시작 (첫 무작위 색으로 바로 바뀜)
function startCapturing(p) {
  if (p.isKnown || p.capturing || p.fading) return;

  p.capturing = true;
  p.captureStart = millis();
  p.flashColor = randomRectColor();
  p.colorChangedAt = millis();
  p.revealUntil = millis() + 400; // 누르는 순간부터 옆에 이름이 떠 있음
}

// --------------------------------------------
//  그리기
// --------------------------------------------

function drawParticles() {
  for (let i = 0; i < particles.length; i++) {
    if (particles[i] !== held) drawParticle(particles[i]);
  }

  // 잡고 있는 입자는 맨 위에 그립니다
  if (held) drawParticle(held);
}

// 입자의 기본 투명도
function baseAlpha(p) {
  // 누르고 있는 입자와 캡처 중인 입자는 항상 불투명
  if (p === held || p.capturing) return 255;

  if (p.isKnown) return 255;

  // 입자 B: 처음엔 반투명, 한 번이라도 부딪히면 불투명
  return p.hits > 0 ? 255 : 120;
}

// 입자의 현재 투명도
function particleAlpha(p) {
  // 3번 부딪힌 B, 또는 누르고 있는 입자에 닿은 입자는 점점 투명해지며 사라짐
  if (p.fading) {
    const t = constrain((millis() - p.fadeStart) / FADE_DURATION, 0, 1);
    return baseAlpha(p) * (1 - t);
  }

  return baseAlpha(p);
}

function drawParticle(p) {
  const bob = sin(frameCount * 0.02 + p.phase) * 1.2;
  const x = p.x;
  const y = p.y + bob;

  const w = p.size * RECT_W;
  const h = p.size * RECT_H;

  const alpha = particleAlpha(p);

  rectMode(CENTER);

  // 평소엔 노란색, 누르고 있는 동안엔 0.1초마다 바뀌는 무작위 색
  noStroke();
  if (p.capturing && p.flashColor) {
    stroke(255, 255, 255, 70);
    strokeWeight(1);
    fill(red(p.flashColor), green(p.flashColor), blue(p.flashColor), alpha);
  } else {
    fill(250, 208, 72, alpha);
  }
  rect(x, y, w, h, 2);
  noStroke();

  // 부딪힌 직후 잠깐 밝은 테두리로 강조
  if (p.hitFlashUntil > millis() && !p.fading && !p.capturing) {
    noFill();
    stroke(255, 244, 190, 220);
    strokeWeight(1.5);
    rect(x, y, w, h, 2);
    noStroke();
  }

  rectMode(CORNER);

  // 마우스를 올리거나 누르고 있으면 전체 이름이 "오른편에 세로쓰기"로 보임
  if (p.revealUntil > millis() && !p.fading) {
    const left = p.revealUntil - millis();
    const textAlpha = constrain(left / 400, 0, 1) * 255;

    const chars = Array.from(p.name.trim().replace(/\s+/g, " "));
    const lineH = 15;
    const spaceH = 10;

    // 이름 전체 높이 계산 (띄어쓰기는 빈칸 높이만큼)
    let totalH = 0;
    for (let i = 0; i < chars.length; i++) {
      totalH += chars[i] === " " ? spaceH : lineH;
    }

    fill(235, 232, 224, textAlpha);
    textAlign(CENTER, CENTER);
    textSize(13);

    const tx = min(x + w / 2 + 12, width - 10);
    let ty = y - totalH / 2;

    for (let i = 0; i < chars.length; i++) {
      if (chars[i] === " ") {
        ty += spaceH; // 띄어쓰기는 빈칸으로
        continue;
      }

      text(chars[i], tx, ty + lineH / 2);
      ty += lineH;
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  trimRemembered(null);
  layoutRemembered();
}
