/*
  Dot grid background: a calm grid of small dots that swell near the cursor.

  Usage: add before </body> on every page:
    <script src="bg-animation.js"></script>

  The canvas is transparent, so your page's own background colour shows through.
  Edit CONFIG below to change colour, dot size and spacing.
*/
(function () {
  const CONFIG = {
    color: "#45888d",     // dot colour (hex), use your brand colour
    gap: 28,              // spacing between dots (px) on desktop
    gapMobile: 22,        // spacing on screens under 700px wide
    radius: 0.6,          // resting dot size
    hoverGrow: 1.7,       // how much dots grow near the cursor
    waveGrow: 0.3,        // size of the slow ripple passing through the grid
    baseOpacity: 0.12,    // resting opacity
    waveOpacity: 0.18,    // extra opacity from the ripple
    hoverOpacity: 0.7,    // extra opacity near the cursor
    mouseRadius: 130,     // reach of the cursor effect (px)
    speed: 0.8,           // ripple speed
    zIndex: 0
  };

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "fixed", top: "0", left: "0", width: "100%", height: "100%",
    zIndex: String(CONFIG.zIndex), pointerEvents: "none"
  });
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");

  const n = parseInt(CONFIG.color.slice(1), 16);
  const rgb = ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255);

  let w, h, dpr;
  const m = { x: 0, y: 0, tx: 0, ty: 0, a: 0, on: false };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!m.a) { m.x = m.tx = w * 0.65; m.y = m.ty = h * 0.45; }
    if (reduced) draw(10);
  }

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    const gap = w < 700 ? CONFIG.gapMobile : CONFIG.gap;
    const s2 = 2 * CONFIG.mouseRadius * CONFIG.mouseRadius;
    for (let y = gap / 2; y < h; y += gap) {
      for (let x = gap / 2; x < w; x += gap) {
        const dx = x - m.x, dy = y - m.y;
        const k = Math.exp(-(dx * dx + dy * dy) / s2) * m.a;
        const wave = 0.5 + 0.5 * Math.sin((x + y) * 0.008 - t * CONFIG.speed);
        const a = CONFIG.baseOpacity + CONFIG.waveOpacity * wave + CONFIG.hoverOpacity * k;
        ctx.fillStyle = "rgba(" + rgb + "," + a + ")";
        ctx.beginPath();
        ctx.arc(x, y, CONFIG.radius + CONFIG.hoverGrow * k + CONFIG.waveGrow * wave, 0, 6.2832);
        ctx.fill();
      }
    }
  }

  let clock = 10, last = performance.now();
  function loop(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    clock += dt;
    m.x += (m.tx - m.x) * 0.1;
    m.y += (m.ty - m.y) * 0.1;
    m.a += ((m.on ? 1 : 0) - m.a) * 0.06;
    draw(clock);
    requestAnimationFrame(loop);
  }

  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", function (e) {
    m.tx = e.clientX; m.ty = e.clientY; m.on = true;
  }, { passive: true });
  document.addEventListener("pointerleave", function () { m.on = false; });

  resize();
  if (!reduced) requestAnimationFrame(loop);
})();
