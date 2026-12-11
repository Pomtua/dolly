import './style.css';

const canvas = document.querySelector<HTMLCanvasElement>("#screen")!;
const ctx = canvas.getContext('2d')!;


function calculateSize() {
  const dpr = window.devicePixelRatio;
  canvas.width = canvas.clientWidth * dpr;
  canvas.height = canvas.clientHeight * dpr;
}


type Point2 = { x: number, y: number };
type Vec3 = { x: number, y: number, z: number };
const F = 500

function project(p: Vec3): Point2 {
  return { x: F * p.x / p.z + canvas.clientWidth / 2, y: F * p.y / p.z + canvas.clientHeight / 2 }
}

function addLine3(a: Vec3, b: Vec3) {
  const startPoint = project(a);
  const endPoint = project(b);
  ctx.moveTo(startPoint.x, startPoint.y);
  ctx.lineTo(endPoint.x, endPoint.y);
}

function draw() {
  const dpr = window.devicePixelRatio;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight);

  ctx.strokeStyle = '#fff';
  ctx.beginPath();
  for (let i = -5; i <= 5; i++) {
    const start: Vec3 = { x: i, y: 1, z: 1 };
    const end: Vec3 = { x: i, y: 1, z: 20 };
    addLine3(start, end);
  }

  for (let i = 1; i <= 20; i++) {
    const start: Vec3 = { x: -5, y: 1, z: i };
    const end: Vec3 = { x: 5, y: 1, z: i };
    addLine3(start, end);
  }
  ctx.stroke();

}

window.addEventListener('resize', () => { calculateSize(); draw() });

calculateSize();
draw();