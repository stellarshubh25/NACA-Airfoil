function thickness(x, t) {
  return 5 * t * (0.2969 * Math.sqrt(x) - 0.1260 * x
    - 0.3516 * x ** 2 + 0.2843 * x ** 3 - 0.1036 * x ** 4);
}

function camber(x, m, p) {
  if (m === 0 || p === 0) return { yc: 0, slope: 0 };
  if (x < p) {
    return { yc: (m / p ** 2) * (2 * p * x - x ** 2),
             slope: (2 * m / p ** 2) * (p - x) };
  }
  return { yc: (m / (1 - p) ** 2) * (1 - 2 * p + 2 * p * x - x ** 2),
           slope: (2 * m / (1 - p) ** 2) * (p - x) };
}

function airfoil(code, chord) {
  const m = Number(code[0]) / 100;
  const p = Number(code[1]) / 10;
  const t = Number(code.slice(2)) / 100;
  const upper = [], lower = [];

  for (let i = 0; i <= 100; i++) {
    const x = (1 - Math.cos(Math.PI * i / 100)) / 2;
    const yt = thickness(x, t);
    const { yc, slope } = camber(x, m, p);
    const a = Math.atan(slope);
    upper.push([(x - yt * Math.sin(a)) * chord, (yc + yt * Math.cos(a)) * chord]);
    lower.push([(x + yt * Math.sin(a)) * chord, (yc - yt * Math.cos(a)) * chord]);
  }
  return { upper, lower };
}

function readInputs() {
  const code = document.getElementById('code').value.trim();
  const chord = Number(document.getElementById('chord').value);
  if (!/^\d{4}$/.test(code) || code.slice(2) === '00' || chord <= 0) {
    alert('Enter a valid 4-digit code and a positive chord.');
    return null;
  }
  return { code, chord };
}

function draw() {
  const input = readInputs();
  if (!input) return;
  const { upper, lower } = airfoil(input.code, input.chord);
  const trace = (pts, name) => ({
    x: pts.map(q => q[0]), y: pts.map(q => q[1]), mode: 'lines', name
  });
  Plotly.newPlot('plot', [trace(upper, 'Upper'), trace(lower, 'Lower')],
    { yaxis: { scaleanchor: 'x' } });
}

function exportPoints() {
  const input = readInputs();
  if (!input) return;
  const { upper, lower } = airfoil(input.code, input.chord);
  // trailing edge -> nose along the top, then back along the bottom
  const loop = [...upper].reverse().concat(lower.slice(1));
  const text = loop.map(([x, y]) => `${x.toFixed(4)}\t${y.toFixed(4)}\t0`).join('\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
  link.download = `naca${input.code}.txt`;
  link.click();
}

document.getElementById('draw').addEventListener('click', draw);
document.getElementById('export').addEventListener('click', exportPoints);
draw();