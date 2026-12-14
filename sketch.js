// ============================================
//  Names to Remember
//  이름을 입력하면 그 이름의 가운데 글자 초성이
//  파스텔 원형 파티클이 되어 화면을 떠다닙니다.
// ============================================

let clouds;          // 구름 배경을 미리 그려둔 그림
let particles = [];  // 화면을 떠다니는 파티클들
let nameInput;       // 세로로 된 종이 입력창
let colorIndex = 0;  // 노랑 → 보라 → 분홍 순서로 돌아가며 색을 고름

// 파티클 원의 색 (노랑, 보라, 분홍 파스텔)
const COLORS = [
  [255, 231, 125],
  [207, 185, 246],
  [255, 182, 208],
];

function setup() {
  // 창 전체를 캔버스로 사용
  createCanvas(windowWidth, windowHeight);
  describe("하늘색 구름 배경 위로 파스텔 원형 파티클이 천천히 떠다니는 화면입니다.");

  textFont("'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', sans-serif");

  makeClouds();

  // HTML로 만든 세로 입력창을 가져와서 엔터키를 감지
  nameInput = select("#nameInput");
  nameInput.elt.addEventListener("keydown", onKeyDown);
}

function draw() {
  // 매 프레임 구름 배경을 깔고 그 위에 파티클을 그림
  image(clouds, 0, 0);

  for (let i = 0; i < particles.length; i++) {
    moveParticle(particles[i]);
    drawParticle(particles[i]);
  }
}

// --------------------------------------------
//  입력창
// --------------------------------------------

function onKeyDown(event) {
  // 한글 조합 중일 때 누른 엔터는 무시
  if (event.key !== "Enter" || event.isComposing) return;

  event.preventDefault();

  const name = nameInput.value().trim();
  if (name === "") return;

  addParticle(name);
  nameInput.value(""); // 입력창에서 이름이 사라짐
}

// 이름을 가운데 글자의 초성으로 바꿔서 파티클을 만듭니다
function addParticle(name) {
  const letters = Array.from(name);
  const middle = letters[Math.floor(letters.length / 2)];

  particles.push({
    initial: getInitial(middle),
    x: random(playLeft() + 40, playRight() - 40),
    y: random(playTop() + 40, playBottom() - 40),
    vx: random(-0.4, 0.4),   // 아주 느린 속도
    vy: random(-0.25, 0.25),
    size: 0,                 // 0에서 시작해서 서서히 커짐
    targetSize: random(80, 104),
    color: COLORS[colorIndex % COLORS.length].slice(),
    phase: random(TWO_PI),   // 위아래로 살랑이는 시작 위치
  });

  colorIndex++;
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
//  파티클
// --------------------------------------------

function moveParticle(p) {
  p.x += p.vx;
  p.y += p.vy;

  // 서서히 목표 크기로 커짐
  p.size = lerp(p.size, p.targetSize, 0.05);

  // 입력창을 피해서 화면 안쪽에서만 부드럽게 튕김
  const r = p.size / 2;

  if (p.x < playLeft() + r) {
    p.x = playLeft() + r;
    p.vx *= -1;
  }
  if (p.x > playRight() - r) {
    p.x = playRight() - r;
    p.vx *= -1;
  }
  if (p.y < playTop() + r) {
    p.y = playTop() + r;
    p.vy *= -1;
  }
  if (p.y > playBottom() - r) {
    p.y = playBottom() - r;
    p.vy *= -1;
  }
}

function drawParticle(p) {
  // 아주 천천히 위아래로 떠다니는 느낌
  const bob = sin(frameCount * 0.02 + p.phase) * 4;
  const x = p.x;
  const y = p.y + bob;
  const r = p.size / 2;

  noStroke();

  // 아래에 깔리는 부드러운 그림자 원
  fill(p.color[0], p.color[1], p.color[2], 70);
  circle(x, y + 6, p.size + 10);

  // 파스텔 원
  fill(p.color[0], p.color[1], p.color[2]);
  circle(x, y, p.size);

  // 원 가장자리를 살짝 밝게
  noFill();
  stroke(255, 255, 255, 130);
  strokeWeight(1.5);
  circle(x, y, p.size);
  noStroke();

  // 작은 하이라이트
  fill(255, 255, 255, 95);
  circle(x - r * 0.35, y - r * 0.35, p.size * 0.32);

  // 가운데 초성
  fill(90, 74, 110);
  textStyle(BOLD);
  textAlign(CENTER, CENTER);
  textSize(p.size * 0.52);
  text(p.initial, x, y);
}

// 파티클이 돌아다닐 수 있는 영역 (입력창 오른쪽)
function playLeft() {
  return nameInput.elt.offsetLeft + nameInput.elt.offsetWidth + 60;
}
function playRight() {
  return max(playLeft() + 200, width - 70);
}
function playTop() {
  return 80;
}
function playBottom() {
  return height - 80;
}

// --------------------------------------------
//  배경 (파스텔 하늘 + 구름)
// --------------------------------------------

function makeClouds() {
  clouds = createGraphics(width, height);
  const g = clouds;

  // 하늘색 그라데이션
  const sky = g.drawingContext.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#b9ddf3");
  sky.addColorStop(1, "#eaf6fd");
  g.drawingContext.fillStyle = sky;
  g.drawingContext.fillRect(0, 0, width, height);

  // 1) 아주 흐릿하고 큰 구름으로 하늘의 분위기를 만듭니다
  g.drawingContext.filter = "blur(50px)";
  g.noStroke();
  for (let i = 0; i < 10; i++) {
    g.fill(255, 255, 255, 160);
    g.ellipse(
      random(width),
      random(height),
      random(300, 600),
      random(160, 300)
    );
  }

  // 2) 조금 더 또렷한 구름 덩어리 (작은 원들을 겹쳐서 폭신하게)
  g.drawingContext.filter = "blur(10px)";
  for (let i = 0; i < 6; i++) {
    const cx = random(width);
    const cy = random(height);

    for (let j = 0; j < 5; j++) {
      g.fill(255, 255, 255, 110);
      g.ellipse(
        cx + random(-110, 110),
        cy + random(-35, 35),
        random(110, 220),
        random(70, 130)
      );
    }
  }

  // 3) 아주 연한 보라, 분홍 구름으로 파스텔 느낌을 더합니다
  g.drawingContext.filter = "blur(45px)";
  for (let i = 0; i < 6; i++) {
    g.fill(226, 214, 248, 80);
    g.ellipse(random(width), random(height), random(200, 380), random(100, 180));
  }
  for (let i = 0; i < 6; i++) {
    g.fill(255, 222, 236, 70);
    g.ellipse(random(width), random(height), random(200, 380), random(100, 180));
  }

  g.drawingContext.filter = "none";
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  makeClouds();
}
