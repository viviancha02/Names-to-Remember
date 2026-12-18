// ============================================
//  Names to Remember
//  이름을 입력하면 작은 노란색 직사각형 입자가 되어
//  검은 화면 위를 천천히 떠다닙니다.
//
//  - 입자 A : 100개 목록에 있는 이름 (가운데로 끌려감, 잡을 수 없음)
//  - 입자 B : 그 밖의 이름 (다른 입자를 밀어냄, 잡을 수 있음)
//  - 어떤 입자끼리도 서로 겹치지 않습니다.
// ============================================

let particles = [];   // 화면을 떠다니는 입자들
let nameInput;        // 상단 가운데 입력창 (검정 바탕에 흰 밑줄)
let held = null;      // 유저가 마우스로 잡고 있는 입자 B (없으면 null)
let grabOffsetX = 0;  // 잡은 위치와 마우스 위치의 차이
let grabOffsetY = 0;
let nextId = 1;       // 입자마다 붙이는 번호

// 입자 모양 비율 (노란색 직사각형)
const RECT_W = 1.35;  // 가로
const RECT_H = 0.82;  // 세로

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

  textFont("'Helvetica Neue', 'Apple SD Gothic Neo', sans-serif");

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
    size: 16,
    targetSize: random(24, 32),

    // 입자 A가 가운데를 도는 데 쓰는 값들
    angle: random(TWO_PI),
    orbitRadius: random(100, 210),
    spin: random(0.0008, 0.0025) * (random() < 0.5 ? -1 : 1),
    hoverCount: 0,
    wasOver: false,

    // 입자 B의 상태
    faded: false,          // 다른 입자와 부딪히면 true (반투명)
    lastTouches: [],       // 잡고 있을 때 이미 닿았던 상대들의 번호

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
//  움직임과 충돌
// --------------------------------------------

function updateParticles() {
  let touches = []; // 잡고 있는 입자가 지금 닿아 있는 상대들의 번호

  // 1) 입자끼리 밀어내기 / 잡고 있으면 끌어당기기, 그리고 충돌 확인
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const a = particles[i];
      const b = particles[j];

      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = max(0.001, sqrt(dx * dx + dy * dy));

      applyForce(a, b, d, dx, dy);

      // 두 입자가 닿았는지
      const touchDist = a.size * 0.7 + b.size * 0.7 + 3;
      if (d < touchDist) {
        // 입자 B는 무언가와 부딪히면 반투명 색이 됨
        if (!a.isKnown && a !== held) a.faded = true;
        if (!b.isKnown && b !== held) b.faded = true;

        // 잡고 있는 입자가 누구와 닿았는지 기록
        if (held === a) touches.push(b.id);
        if (held === b) touches.push(a.id);
      }
    }
  }

  // 2) 잡고 있는 동안 새로 닿은 상대가 있으면 조금씩 커짐
  if (held) {
    for (let i = 0; i < touches.length; i++) {
      if (!held.lastTouches.includes(touches[i])) {
        held.targetSize = min(held.targetSize + 5, 100);
      }
    }
    held.lastTouches = touches;
  }

  // 3) 각자 움직이기 (뒤에서부터 지워야 배열이 안 꼬여요)
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];

    if (p === held) {
      // 유저가 잡고 있는 입자 B는 마우스를 따라옴
      moveHeld(p);
    } else if (p.isKnown) {
      // 입자 A: 가운데로 끌려가며 돎
      moveKnown(p);
    } else {
      // 입자 B: 그냥 떠다니다가 벽에 닿으면 사라짐
      moveUnknown(p);
      if (isOutsideWall(p)) particles.splice(i, 1);
    }
  }

  // 4) 어떤 입자끼리도 겹치지 않도록 서로 밀어내어 자리를 비켜줌
  for (let k = 0; k < 2; k++) {
    separateParticles();
    clampParticles();
  }

  // 밀려서 벽 밖으로 나간 입자 B는 사라짐
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    if (!p.isKnown && p !== held && isOutsideWall(p)) particles.splice(i, 1);
  }
}

// 가까운 두 입자 사이의 힘
function applyForce(a, b, d, dx, dy) {
  const range = a.size * 0.7 + b.size * 0.7 + 34;
  if (d >= range) return;

  const ux = dx / d; // a에서 b로 향하는 단위 벡터
  const uy = dy / d;

  // 잡고 있는 입자는 밀어내는 대신 상대를 자기 쪽으로 끌어당김
  if (held && (a === held || b === held)) {
    const other = a === held ? b : a;
    const sign = a === held ? -1 : 1;
    const force = (range - d) * 0.018;

    other.x += ux * force * sign;
    other.y += uy * force * sign;
    return;
  }

  // 둘 다 입자 A면 서로 밀지 않음
  if (a.isKnown && b.isKnown) return;

  // 입자 B는 다른 입자들을 밀어냄
  const force = (range - d) * 0.012;

  if (!a.isKnown) {
    a.x -= ux * force;
    a.y -= uy * force;
  }
  if (!b.isKnown) {
    b.x += ux * force;
    b.y += uy * force;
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

// 입자 A와 잡고 있는 입자는 화면 안에 머무르게 함
function clampParticles() {
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    if (!p.isKnown && p !== held) continue;

    const r = p.size * 0.7;
    p.x = constrain(p.x, 24 + r, width - 24 - r);
    p.y = constrain(p.y, 24 + r, height - 24 - r);
  }
}

// 잡고 있는 입자 B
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

// 입자 B: 그냥 떠다니다가 벽에 닿으면 사라집니다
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
      p.revealUntil = millis() + 400; // 커서가 위에 있는 동안 이름 표시
    }

    p.wasOver = over;
  }

  cursor(onParticle || held ? HAND : ARROW);
}

// 입자를 "누르고 있는 동안" 잡는 것
//  - 입자 B: 누르면 반투명 색을 되찾고 잡힘 (손을 떼면 놓임)
//  - 입자 A: 잡을 수 없음
function mousePressed() {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];

    if (dist(mouseX, mouseY, p.x, p.y) < p.size * 0.62 + 3) {
      if (!p.isKnown) {
        p.faded = false;
        p.revealUntil = millis() + 400;
        p.lastTouches = [];
        grabOffsetX = p.x - mouseX;
        grabOffsetY = p.y - mouseY;
        held = p;
      }
      break;
    }
  }
}

// 마우스 버튼을 떼면 놓음 → 더 이상 마우스를 따라가지 않음
function mouseReleased() {
  if (held) {
    held.vx = random(-0.08, 0.08);
    held.vy = random(0.06, 0.14);
    held.lastTouches = [];
    held = null;
  }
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

function drawParticle(p) {
  const bob = sin(frameCount * 0.02 + p.phase) * 1.2;
  const x = p.x;
  const y = p.y + bob;

  const w = p.size * RECT_W;
  const h = p.size * RECT_H;

  // 반투명(입자 B가 부딪혔을 때)이면 alpha를 낮춤
  const alpha = p.faded ? 80 : 255;

  rectMode(CENTER);

  // 작은 노란색 직사각형
  noStroke();
  fill(250, 208, 72, alpha);
  rect(x, y, w, h, 2);

  rectMode(CORNER);

  // 마우스를 올리면 전체 이름이 "오른편에 세로쓰기"로 보였다가 사라짐
  if (p.revealUntil > millis()) {
    const left = p.revealUntil - millis();
    const textAlpha = constrain(left / 400, 0, 1) * 255;

    const chars = Array.from(p.name).filter((c) => c !== " ");
    const lineH = 15;
    const totalH = chars.length * lineH;

    fill(235, 232, 224, textAlpha);
    textAlign(CENTER, CENTER);
    textSize(13);

    const tx = min(x + w / 2 + 12, width - 10);

    for (let i = 0; i < chars.length; i++) {
      const ty = y - totalH / 2 + lineH / 2 + i * lineH;
      text(chars[i], tx, ty);
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
