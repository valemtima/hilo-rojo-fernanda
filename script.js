// 1. Decoraciones del fondo: corazones y pequeños destellos.
const heartsLayer = document.querySelector(".edge-hearts");
const particlesLayer = document.querySelector(".particles");

for (let i = 0; i < 24; i++) {
  const heart = document.createElement("span");
  heart.className = "heart";
  heart.textContent = "♥";
  heart.style.left = `${Math.random() * 100}%`;
  heart.style.top = `${Math.random() * 100}%`;
  heart.style.setProperty("--size", `${10 + Math.random() * 19}px`);
  heart.style.setProperty("--duration", `${3 + Math.random() * 5}s`);
  heart.style.animationDelay = `${Math.random() * -5}s`;
  heartsLayer.appendChild(heart);
}
for (let i = 0; i < 55; i++) {
  const spark = document.createElement("i");
  spark.className = "spark";
  spark.style.left = `${Math.random() * 100}%`;
  spark.style.top = `${Math.random() * 100}%`;
  spark.style.setProperty("--duration", `${1.5 + Math.random() * 4}s`);
  spark.style.animationDelay = `${Math.random() * -5}s`;
  particlesLayer.appendChild(spark);
}

// 2. Dibujar el hilo en un canvas. Se anima un trazo SVG-like usando curvas Bezier.
const canvas = document.getElementById("threadCanvas");
const ctx = canvas.getContext("2d");
let width = 0, height = 0, startTime = 0;
const duration = 9000;

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = rect.width; height = rect.height;
  canvas.width = width * dpr; canvas.height = height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// Puntos de control normalizados: las curvas forman vueltas y cruces del hilo.
function getPoint(t) {
  const w = width, h = height;
  const points = [
    [-.08,.72], [.18,.08], [.82,.16], [.88,.82],
    [.16,.88], [.12,.28], [.76,.25], [.70,.78],
    [.30,.72], [.34,.36], [.62,.40], [.52,.64],
    [.43,.48], [.60,.18], [1.08,.60]
  ];
  const scaled = points.map(([x,y]) => [x*w, y*h]);
  const total = scaled.length - 1;
  const p = Math.min(t * total, total - 0.0001);
  const i = Math.floor(p), local = p - i;
  const a = scaled[Math.max(0, i - 1)];
  const b = scaled[i], c = scaled[i + 1];
  const d = scaled[Math.min(scaled.length - 1, i + 2)];
  // Catmull-Rom: crea una curva suave entre los puntos.
  const smooth = (v0,v1,v2,v3,t) =>
    .5 * ((2*v1) + (-v0+v2)*t + (2*v0-5*v1+4*v2-v3)*t*t + (-v0+3*v1-3*v2+v3)*t*t*t);
  return [smooth(a[0],b[0],c[0],d[0],local), smooth(a[1],b[1],c[1],d[1],local)];
}

function drawThread(progress, time) {
  ctx.clearRect(0, 0, width, height);
  if (progress <= 0) return;

  const steps = Math.max(2, Math.floor(progress * 900));
  const points = [];
  for (let i = 0; i <= steps; i++) points.push(getPoint((i / 900) * 1));
  // Resplandor exterior.
  ctx.beginPath();
  points.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p));
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.strokeStyle = "rgba(255, 20, 65, .24)";
  ctx.lineWidth = 13; ctx.shadowColor = "#ff174e"; ctx.shadowBlur = 25; ctx.stroke();
  // Núcleo luminoso del hilo.
  ctx.beginPath();
  points.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p));
  ctx.strokeStyle = "#ff4566"; ctx.lineWidth = 3.2; ctx.shadowBlur = 13; ctx.stroke();
  ctx.beginPath();
  points.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p));
  ctx.strokeStyle = "rgba(255,220,218,.82)"; ctx.lineWidth = .8; ctx.shadowBlur = 5; ctx.stroke();
  ctx.shadowBlur = 0;

  // Un destello recorre la parte ya dibujada.
  const head = getPoint(Math.min(progress, 1));
  const pulse = 0.65 + Math.sin(time / 130) * .25;
  const glow = ctx.createRadialGradient(head[0], head[1], 0, head[0], head[1], 22);
  glow.addColorStop(0, `rgba(255,240,225,${pulse})`);
  glow.addColorStop(.25, "rgba(255,55,90,.65)");
  glow.addColorStop(1, "rgba(255,35,80,0)");
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(head[0], head[1], 22, 0, Math.PI * 2); ctx.fill();
}

const introCopy = document.getElementById("introCopy");
const giftSection = document.getElementById("giftSection");
const tapHint = document.getElementById("tapHint");
const scrollWrap = document.getElementById("scrollWrap");
let animationFrame;

function animate(time) {
  if (!startTime) startTime = time;
  const elapsed = time - startTime;
  const progress = Math.min(elapsed / duration, 1);
  // El hilo se dibuja y luego queda brillando unos segundos.
  drawThread(progress, time);

  if (elapsed > 7200) introCopy.classList.add("visible");
  if (elapsed > 11800) giftSection.classList.add("visible");
  if (elapsed > 15800 && !scrollOpened) openScroll();
  if (elapsed < 16000) animationFrame = requestAnimationFrame(animate);
}
animationFrame = requestAnimationFrame(animate);

// 3. Desatar el lazo de forma natural y luego abrir el pergamino.
let scrollOpened = false;
function openScroll() {
  if (scrollOpened) return;
  scrollOpened = true;
  tapHint.textContent = "Desatando el lazo...";
  scrollWrap.classList.add("untying");

  setTimeout(() => {
    scrollWrap.classList.add("open");
    tapHint.textContent = "Una carta escrita especialmente para ti";
  }, 720);
}
scrollWrap.addEventListener("click", openScroll);
scrollWrap.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    openScroll();
  }
});

// 4. Música: vinculada a fernanda.mp3
const music = document.getElementById("backgroundMusic");
const musicButton = document.getElementById("musicButton");
const musicLabel = document.getElementById("musicLabel");

musicButton.addEventListener("click", async () => {
  if (music.paused) {
    try {
      await music.play();
      musicLabel.textContent = "Pausar música";
      musicButton.setAttribute("aria-pressed", "true");
    } catch (error) {
      musicLabel.textContent = "Reemplaza fernanda.mp3";
      console.warn("No se pudo reproducir el audio:", error);
    }
  } else {
    music.pause();
    musicLabel.textContent = "Reproducir música";
    musicButton.setAttribute("aria-pressed", "false");
  }
});
