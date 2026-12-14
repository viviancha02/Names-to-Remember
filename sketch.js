// ============================================
//  Names to Remember
//  이름을 입력하면 가운데 글자의 초성이
//  어두운 네이비 원(파티클)이 되어 떠다닙니다.
// ============================================

let backgroundLayer;  // 배경(빛무리)을 미리 그려둔 그림
let particles = [];   // 화면을 떠다니는 파티클들
let nameInput;        // 세로로 된 입력창

// 100개의 "기억할 이름" 목록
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
  "휘트니 휴스턴", "스티비 원더", "루이 암스트롱", "밥 말리",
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
  describe("어두운 배경 위로 네이비 원형 파티클들이 떠다니는 화면입니다.");

  textFont("'Helvetica Neue', 'Apple SD Gothic Neo', sans-serif");

  makeBackground();

  // HTML 입력창을 가져와서 엔터키를 감지
  nameInput = select("#nameInput");
  nameInput.elt.addEventListener("keydown", onKeyDown);
}

function draw() {
  image(backgroundLayer, 0, 0);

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

// 한글 글자 하나에서 초성만 꺼냅니다 (한글이 아니면 그대로)
function getInitial(char) {
  const code = char.charCodeAt(0);

  if (code < 0xac00 || code > 0xd7a3) return char;

  const chosung = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
  const index = Math.floor((code - 0xac00) / 588);
  return chosung[index];
}

// --------------------------------------------
//  파티클 만들기
// --------------------------------------------

function addParticle(name) {
  // 이름에서 띄어쓰기를 뺀 뒤 가운데 글자를 고름
  const letters = Array.from(name).filter((c) => c !== " ");
  const middle = letters[Math.floor(letters.length / 2)];

  const isKnown = isKnownName(name);
  const angle = random(TWO_PI);
  const speed = random(0.15, 0.4);

  particles.push({
    name: name,
    initial: getInitial(middle),
    isKnown: isKnown,

    // 위치와 움직임
    x: random(100, width - 100),
    y: random(100, height - 100),
    vx: cos(angle) * speed,
    vy: sin(angle) * speed,

    // 크기
    size: 0,
    targetSize: random(34, 46),

    // 100개의 이름이 가운데를 도는 데 쓰는 값들
    angle: random(TWO_PI),
    orbitRadius: random(90, 200),
    spin: random(0.002, 0.006) * (random() < 0.5 ? -1 : 1),
    hoverCount: 0,
    wasOver: false,

    // 이름을 잠깐 보여주는 시간
    revealUntil: 0,

    phase: random(TWO_PI),
  });
}

// --------------------------------------------
//  움직임
// --------------------------------------------

function updateParticles() {
  // 1) 100개 목록에 없는 이름은 다른 원들을 밀어냅니다
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      pushApart(particles[i], particles[j]);
    }
  }

  // 2) 각자 움직이고, 벽을 확인합니다
  //    (뒤에서부터 지워야 배열이 안 꼬여요)
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];

    if (p.isKnown) {
      moveKnown(p);
    } else {
      moveUnknown(p);
      if (isOutsideWall(p)) particles.splice(i, 1);
    }
  }
}

// 100개의 이름: 가운데로 끌려가며 그 주위를 천천히 돕니다
function moveKnown(p) {
  const cx = width / 2;
  const cy = height / 2;

  // 커서를 여러 번 갖다 댈수록 힘이 세짐 (최대 10단계)
  const strength = min(p.hoverCount, 10);

  p.angle += p.spin;

  // 힘이 세질수록 가운데에 더 가까이 돕니다
  const radius = p.orbitRadius / (1 + strength * 0.13);

  const targetX = cx + cos(p.angle) * radius;
  const targetY = cy + sin(p.angle) * radius;

  // 목표 지점으로 끌려가는 힘
  const pull = 0.012 + strength * 0.008;
  p.x = lerp(p.x, targetX, pull);
  p.y = lerp(p.y, targetY, pull);

  p.size = lerp(p.size, p.targetSize, 0.08);

  // 벽에 부딪히면 안쪽으로 돌아옵니다
  const r = p.size / 2;
  p.x = constrain(p.x, 60 + r, width - 60 - r);
  p.y = constrain(p.y, 60 + r, height - 60 - r);
}

// 100개의 이름이 아닌 경우: 그냥 떠다니다가 벽에 닿으면 사라집니다
function moveUnknown(p) {
  p.x += p.vx;
  p.y += p.vy;
  p.size = lerp(p.size, p.targetSize, 0.08);
}

function isOutsideWall(p) {
  const r = p.size / 2;

  return (
    p.x < 20 + r ||
    p.x > width - 20 - r ||
    p.y < 20 + r ||
    p.y > height - 20 - r
  );
}

// 두 원이 가까우면, 목록에 없는 이름이 다른 원을 밀어냅니다
function pushApart(a, b) {
  if (a.isKnown && b.isKnown) return; // 둘 다 기억할 이름이면 밀지 않음

  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = max(0.001, sqrt(dx * dx + dy * dy));

  const minDist = (a.size + b.size) / 2 + 28;
  if (d >= minDist) return;

  const force = (minDist - d) * 0.02;
  const ux = dx / d;
  const uy = dy / d;

  if (!a.isKnown) {
    a.x -= ux * force;
    a.y -= uy * force;
  }
  if (!b.isKnown) {
    b.x += ux * force;
    b.y += uy * force;
  }
}

// --------------------------------------------
//  마우스
// --------------------------------------------

// 커서가 원 위에 새로 올라올 때마다 끌리는 힘이 +1
function checkHover() {
  let onCircle = false;

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const over = dist(mouseX, mouseY, p.x, p.y) < p.size / 2 + 4;

    if (over && !p.wasOver) p.hoverCount++;
    if (over) onCircle = true;

    p.wasOver = over;
  }

  cursor(onCircle ? HAND : ARROW);
}

// 원을 클릭하면 이름 전체가 잠깐 나타납니다
function mousePressed() {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];

    if (dist(mouseX, mouseY, p.x, p.y) < p.size / 2 + 6) {
      p.revealUntil = millis() + 1800;
      break;
    }
  }
}

// --------------------------------------------
//  그리기
// --------------------------------------------

function drawParticles() {
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];

    const bob = sin(frameCount * 0.02 + p.phase) * 2;
    const x = p.x;
    const y = p.y + bob;

    const glow = min(p.hoverCount, 10);

    noStroke();

    // 은은한 빛무리
    fill(120, 160, 220, 14 + glow * 2);
    circle(x, y, p.size * 1.9);

    // 어두운 네이비 원
    fill(18, 32, 64);
    circle(x, y, p.size);

    // 얇은 테두리
    noFill();
    stroke(160, 190, 235, 70 + glow * 10);
    strokeWeight(1);
    circle(x, y, p.size);
    noStroke();

    // 가운데 초성
    fill(233, 239, 250, 235);
    textStyle(NORMAL);
    textAlign(CENTER, CENTER);
    textSize(p.size * 0.44);
    text(p.initial, x, y);

    // 클릭한 원의 전체 이름 (잠깐 떴다가 사라짐)
    if (p.revealUntil > millis()) {
      const left = p.revealUntil - millis();
      const alpha = constrain(left / 500, 0, 1) * 255;

      fill(233, 239, 250, alpha);
      textSize(13);
      text(p.name, x, y - p.size / 2 - 14);
    }
  }
}

// --------------------------------------------
//  배경 (어두운 톤 + 푸른 빛무리)
// --------------------------------------------

function makeBackground() {
  backgroundLayer = createGraphics(width, height);
  const g = backgroundLayer;

  // 어두운 회색 배경
  g.background(24, 26, 29);

  // 화면 위쪽에 걸치는 커다란 빛의 곡선 (사진 참고)
  g.drawingContext.filter = "blur(40px)";
  g.noFill();
  g.stroke(150, 180, 220, 28);
  g.strokeWeight(130);
  g.ellipse(width * 0.5, height * 1.4, width * 1.7, height * 1.9);

  g.stroke(200, 218, 240, 55);
  g.strokeWeight(20);
  g.ellipse(width * 0.5, height * 1.4, width * 1.7, height * 1.9);
  g.drawingContext.filter = "none";

  // 가장자리를 살짝 어둡게 (비네팅)
  const vignette = g.drawingContext.createRadialGradient(
    width / 2,
    height / 2,
    height * 0.2,
    width / 2,
    height / 2,
    max(width, height) * 0.8
  );
  vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
  vignette.addColorStop(1, "rgba(0, 0, 0, 0.45)");
  g.drawingContext.fillStyle = vignette;
  g.drawingContext.fillRect(0, 0, width, height);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  makeBackground();
}
