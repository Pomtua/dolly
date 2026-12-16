import './style.css';

const canvas = document.querySelector<HTMLCanvasElement>("#screen")!;
const ctx = canvas.getContext('2d')!;
const VIDEO_WIDTH = 1080;
const VIDEO_HEIGHT = 1920;
const song = new Audio("/media/song.opus");
const OFFSET_SONG = 29;
song.currentTime = OFFSET_SONG;

canvas.width = VIDEO_WIDTH;
canvas.height = VIDEO_HEIGHT;

type Point2 = {
  x: number;
  y: number;
};
type Vec3 = {
  x: number;
  y: number;
  z: number;
};
const F = 500;

function project(p: Vec3): Point2 {
  return { x: F * p.x / p.z + VIDEO_WIDTH / 2, y: F * p.y / p.z + VIDEO_HEIGHT / 2 };
}

function rotateZ(p: Vec3, deg: number): Vec3 {
  const rad: number = deg * Math.PI / 180;
  const newX: number = p.x * Math.cos(rad) - p.y * Math.sin(rad);
  const newY: number = p.x * Math.sin(rad) + p.y * Math.cos(rad);
  return { x: newX, y: newY, z: p.z };
}

function addLine3(a: Vec3, b: Vec3) {
  const startPoint = project({ x: a.x, y: a.y, z: a.z });
  const endPoint = project({ x: b.x, y: b.y, z: b.z });
  ctx.moveTo(startPoint.x, startPoint.y);
  ctx.lineTo(endPoint.x, endPoint.y);
}

function drawCode(lines: string[], t: number, deg: number, camX: number, camY: number): Point2 {
  const TEXT_Z = 5;
  const TEXT_HEIGHT = 0.2;
  const fontRad = deg * Math.PI / 180;
  const size = F * TEXT_HEIGHT / TEXT_Z;
  const OFFSET_Y = -1;
  const CHAR_WIDTH = 0.11;
  const LINE_HEIGHT = 0.3;
  const limit = Math.floor(t * 15);
  ctx.font = (`${size}px monospace`);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff';

  function charWorldX(col: number): number {
    return -1 + col * CHAR_WIDTH;
  }

  function charWorldY(row: number): number {
    return (row - (lines.length - 1) / 2) * LINE_HEIGHT + OFFSET_Y;
  }

  function charPoint(row: number, col: number): Point2 {
    const start: Vec3 = { x: charWorldX(col) - camX, y: charWorldY(row) - camY, z: TEXT_Z };
    const point: Point2 = project(rotateZ(start, deg));
    return point;
  }

  function drawAtChar(row: number, col: number, drawFn: () => void) {
    const point = charPoint(row, col);
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.rotate(fontRad);
    drawFn();
    ctx.restore();
  }

  function drawCursor() {
    const w = F * CHAR_WIDTH / TEXT_Z / 1.5;
    const h = F * TEXT_HEIGHT / TEXT_Z;
    const on = Math.floor(t * 3) % 2 === 0;
    if (on) {
      ctx.fillRect(-w / 2, -h / 2, w, h);
    }
  }

  let count = 0;

  for (let row = 0; row < lines.length; row++) {
    const line = lines[row];
    for (let col = 0; col < line.length; col++) {
      if (count >= limit) {
        drawAtChar(row, col, drawCursor);
        return { x: charWorldX(col), y: charWorldY(row) };
      }
      drawAtChar(row, col, () => ctx.fillText(line[col], 0, 0));
      count++;
    }
  }
  drawAtChar(lines.length - 1, lines[lines.length - 1].length, drawCursor);
  return { x: charWorldX(lines[lines.length - 1].length), y: charWorldY(lines.length - 1) };
}

function draw(camX: number, camY: number, camZ: number, deg: number, t: number): Point2 {
  ctx.resetTransform();

  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, VIDEO_WIDTH, VIDEO_HEIGHT);

  ctx.strokeStyle = '#fff';
  ctx.beginPath();
  for (let i = -5; i <= 5; i++) {
    const start: Vec3 = { x: i - camX, y: 1 - camY, z: 1 };
    const end: Vec3 = { x: i - camX, y: 1 - camY, z: 20 };
    addLine3(rotateZ(start, deg), rotateZ(end, deg));
  }

  for (let i = 1; i <= 20; i++) {
    const start: Vec3 = { x: -5 - camX, y: 1 - camY, z: (1 - camZ % 1) + i };
    const end: Vec3 = { x: 5 - camX, y: 1 - camY, z: (1 - camZ % 1) + i };
    addLine3(rotateZ(start, deg), rotateZ(end, deg));
  }
  ctx.stroke();

  const lines: string[] = [
    "function tick(now) {",
    "  camZ += 2 * dt;",
    "  draw(camX, camZ);",
    "  requestAnimationFrame(tick);",
    "}",
  ];
  const char: Point2 = drawCode(lines, t, deg, camX, camY);
  return char;
}

let camX: number = 0;
let camY: number = 0;
let targetX: number = 0;
let targetY: number = 0;
let camZ: number = 0;
let last: number = 0;

function tick(_now: number) {
  const songTime = song.currentTime - OFFSET_SONG;
  const dt = songTime - last;
  last = songTime;
  camZ += 2 * dt;
  const K = 1;
  const move = 1 - Math.exp(-K * dt);
  camX += move * (targetX - camX);
  camY += move * (targetY - camY);

  const T = 4;
  const deg = 0 * Math.sin(2 * Math.PI * songTime / T);
  const cursor = draw(camX, camY, camZ, deg, songTime);
  targetX = cursor.x;
  targetY = cursor.y;
  requestAnimationFrame(tick);

}

function togglePlay() {
  if (song.paused) {
    song.play();
  } else {
    song.pause();
  }
}

window.addEventListener('click', () => {
  togglePlay();
});

window.addEventListener('keydown', (e) => {
  if (e.code === "Space") {
    togglePlay();
  }
});

requestAnimationFrame(tick);

