const study = document.querySelector('[data-surface-study]');
const canvas = study.querySelector('canvas');
const context = canvas.getContext('2d');
const controls = study.querySelector('.surface-switch');
const buttons = [...controls.querySelectorAll('button')];
const colors = getComputedStyle(study);
const extent = 2.65;
const paths = {};
let mode = 'surface';

function height(x, y) {
  return 1.75 * Math.exp(-((x + 0.9) ** 2 + (y + 0.45) ** 2) / 1.4)
    - 1.2 * Math.exp(-((x - 1.05) ** 2 + (y - 0.2) ** 2) / 1.15)
    + 0.42 * Math.exp(-((x - 0.9) ** 2 + (y - 1.85) ** 2) / 0.6);
}

function project(x, y, z = height(x, y)) {
  return [400 + 66 * (x - y), 221 + 25 * (x + y) - 82 * z];
}

function coordinate(step, divisions) {
  return -extent + (2 * extent * step) / divisions;
}

function gridPath(divisions, segments, z) {
  const path = new Path2D();
  for (let line = 0; line <= divisions; line += 1) {
    const fixed = coordinate(line, divisions);
    for (const swap of [false, true]) {
      for (let step = 0; step <= segments; step += 1) {
        const variable = coordinate(step, segments);
        const point = swap ? project(variable, fixed, z) : project(fixed, variable, z);
        if (step === 0) path.moveTo(...point);
        else path.lineTo(...point);
      }
    }
  }
  return path;
}

function samplePath() {
  const path = new Path2D();
  for (let row = 0; row <= 14; row += 1) {
    for (let column = 0; column <= 14; column += 1) {
      const [x, y] = project(coordinate(row, 14), coordinate(column, 14));
      path.moveTo(x + 3.2, y);
      path.arc(x, y, 3.2, 0, Math.PI * 2);
    }
  }
  return path;
}

function draw() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = colors.color;
  context.globalAlpha = 0.18;
  context.lineWidth = 1.2;
  paths.grid ??= gridPath(8, 1, -1.27);
  context.stroke(paths.grid);

  if (mode === 'surface') {
    context.globalAlpha = 0.72;
    context.lineWidth = 1.35;
    paths.surface ??= gridPath(27, 60);
    context.stroke(paths.surface);
  } else {
    context.fillStyle = colors.color;
    context.globalAlpha = 0.85;
    paths.samples ??= samplePath();
    context.fill(paths.samples);
  }

  canvas.setAttribute('aria-label', mode === 'surface'
    ? 'Wireframe of a continuous surface with a peak and a trough above a reference grid'
    : '225 points sampled from the same surface on a regular grid');
  buttons.forEach((button) => button.setAttribute('aria-pressed', button.dataset.surfaceMode === mode));
}

if (context) {
  buttons.forEach((button) => button.addEventListener('click', () => {
    mode = button.dataset.surfaceMode;
    draw();
  }));
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', draw);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      draw();
      controls.hidden = false;
    });
  });
}
