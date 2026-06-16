const ROWS = 20, COLS = 40;

const gridEl         = document.getElementById('grid');
const runBtn         = document.getElementById('runBtn');
const statVisited    = document.getElementById('statVisited');
const statPath       = document.getElementById('statPath');
const statTime       = document.getElementById('statTime');
const statStatus     = document.getElementById('statStatus');
const algoSelect     = document.getElementById('algo');
const complexityNote = document.getElementById('complexityNote');

gridEl.style.gridTemplateColumns = `repeat(${COLS}, 1fr)`;
gridEl.style.gridTemplateRows    = `repeat(${ROWS}, 1fr)`;

// ── State ─────────────────────────────────────────────────────────────────────
let start    = { r: 10, c: 5 };
let end      = { r: 10, c: 34 };
let walls    = new Set();
let cells    = [];
let mode     = 'wall';   // 'wall' | 'erase' | 'start' | 'end'
let painting = false;
let running  = false;

// ── Complexity descriptions ───────────────────────────────────────────────────
const COMPLEXITY = {
  bfs: {
    note: 'BFS explores nodes level by level using a queue (FIFO). It visits all nodes at distance d before any node at distance d+1. On an unweighted grid, this guarantees the shortest path. V = total cells (800), E = edges between cells (~1600 for a 20×40 grid). Space is O(V) for the visited set and queue.'
  },
  dfs: {
    note: 'DFS dives deep into one branch using a stack (LIFO) before backtracking. It does NOT guarantee the shortest path — it finds a path, not the best one. Same time complexity as BFS but in practice explores more cells in complex mazes. Recursion depth can reach O(V) in the worst case.'
  },
  dijkstra: {
    note: "Dijkstra expands the node with the lowest cumulative cost using a min-heap priority queue. The log V factor comes from heap operations. On this unweighted grid, every edge has cost 1, so Dijkstra behaves like BFS but with extra overhead. It guarantees the shortest path. Space O(V) for dist[], prev[], and the priority queue."
  },
  astar: {
    note: 'A* improves Dijkstra with a heuristic h(n) = Manhattan distance to goal. It evaluates f(n) = g(n) + h(n) where g(n) is actual cost from start and h(n) estimates remaining cost. A* explores significantly fewer nodes than Dijkstra while still guaranteeing the shortest path, since Manhattan distance is admissible — it never overestimates the true cost.'
  }
};

// ── Grid ──────────────────────────────────────────────────────────────────────
function key(r, c) { return `${r},${c}`; }

function buildGrid() {
  gridEl.innerHTML = '';
  cells = [];
  for (let r = 0; r < ROWS; r++) {
    const row = [];
    for (let c = 0; c < COLS; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.r = r;
      cell.dataset.c = c;

      cell.addEventListener('mousedown', (e) => {
        e.preventDefault();
        painting = true;
        applyMode(r, c);
      });
      cell.addEventListener('mouseenter', () => {
        if (painting) applyMode(r, c);
      });
      cell.addEventListener('touchstart', (e) => {
        e.preventDefault();
        painting = true;
        applyMode(r, c);
      }, { passive: false });
      cell.addEventListener('touchmove', (e) => {
        e.preventDefault();
        const t = e.touches[0];
        const el = document.elementFromPoint(t.clientX, t.clientY);
        if (el && el.dataset && el.dataset.r !== undefined)
          applyMode(parseInt(el.dataset.r), parseInt(el.dataset.c));
      }, { passive: false });

      row.push(cell);
      gridEl.appendChild(cell);
    }
    cells.push(row);
  }
  document.addEventListener('mouseup',  () => painting = false);
  document.addEventListener('touchend', () => painting = false);
  render();
}

// ── Mode logic ────────────────────────────────────────────────────────────────
function applyMode(r, c) {
  if (running) return;
  const k = key(r, c);

  if (mode === 'start') {
    if ((r === end.r && c === end.c) || walls.has(k)) return;
    start = { r, c };
    render();
    return;
  }

  if (mode === 'end') {
    if ((r === start.r && c === start.c) || walls.has(k)) return;
    end = { r, c };
    render();
    return;
  }

  if ((r === start.r && c === start.c) || (r === end.r && c === end.c)) return;

  if (mode === 'wall')  walls.add(k);
  if (mode === 'erase') walls.delete(k);
  render();
}

// ── Render ────────────────────────────────────────────────────────────────────
function render(visited, frontier, path) {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const k = key(r, c);
      let cls = 'cell';
      if (walls.has(k))                   cls += ' wall';
      if (visited  && visited.has(k))     cls += ' visited';
      if (frontier && frontier.has(k))    cls += ' frontier';
      if (path     && path.has(k))        cls += ' path';
      if (r === start.r && c === start.c) cls += ' start';
      if (r === end.r   && c === end.c)   cls += ' end';
      cells[r][c].className = cls;
    }
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function neighbors(r, c) {
  return [[-1,0],[1,0],[0,-1],[0,1]]
    .map(([dr, dc]) => ({ r: r+dr, c: c+dc }))
    .filter(n =>
      n.r >= 0 && n.r < ROWS &&
      n.c >= 0 && n.c < COLS &&
      !walls.has(key(n.r, n.c))
    );
}

function heuristic(a, b) {
  return Math.abs(a.r - b.r) + Math.abs(a.c - b.c);
}

function reconstructPath(prev, endKey, startKey) {
  const path = new Set();
  let cur = endKey;
  while (cur && prev.has(cur)) { path.add(cur); cur = prev.get(cur); }
  path.add(startKey);
  return path;
}

function getDelay() { return parseInt(document.getElementById('speed').value); }
function sleep(ms)  { return new Promise(res => setTimeout(res, ms)); }

async function step(visited, frontier) {
  render(visited, frontier);
  statVisited.textContent = visited.size;
  const d = getDelay();
  if (d > 0) await sleep(d);
}

// ── Algorithms ────────────────────────────────────────────────────────────────
async function bfs() {
  const visited = new Set(), prev = new Map();
  const startKey = key(start.r, start.c);
  const endKey   = key(end.r,   end.c);
  const queue = [startKey];
  visited.add(startKey);

  while (queue.length) {
    const cur = queue.shift();
    const [r, c] = cur.split(',').map(Number);
    if (cur === endKey) return { visited, prev, found: true };
    for (const n of neighbors(r, c)) {
      const nk = key(n.r, n.c);
      if (!visited.has(nk)) {
        visited.add(nk);
        prev.set(nk, cur);
        queue.push(nk);
      }
    }
    await step(visited, new Set(queue));
  }
  return { visited, prev, found: false };
}

async function dfs() {
  const visited = new Set(), prev = new Map();
  const startKey = key(start.r, start.c);
  const endKey   = key(end.r,   end.c);
  const stack = [startKey];

  while (stack.length) {
    const cur = stack.pop();
    if (visited.has(cur)) continue;
    visited.add(cur);
    const [r, c] = cur.split(',').map(Number);
    if (cur === endKey) return { visited, prev, found: true };
    for (const n of neighbors(r, c)) {
      const nk = key(n.r, n.c);
      if (!visited.has(nk)) {
        if (!prev.has(nk)) prev.set(nk, cur);
        stack.push(nk);
      }
    }
    await step(visited, new Set(stack));
  }
  return { visited, prev, found: false };
}

async function dijkstraOrAStar(useHeuristic) {
  const visited = new Set(), prev = new Map(), dist = new Map();
  const startKey = key(start.r, start.c);
  const endKey   = key(end.r,   end.c);
  dist.set(startKey, 0);
  const pq = [{ k: startKey, f: useHeuristic ? heuristic(start, end) : 0 }];

  while (pq.length) {
    pq.sort((a, b) => a.f - b.f);
    const { k: cur } = pq.shift();
    if (visited.has(cur)) continue;
    visited.add(cur);
    const [r, c] = cur.split(',').map(Number);
    if (cur === endKey) return { visited, prev, found: true };
    for (const n of neighbors(r, c)) {
      const nk = key(n.r, n.c);
      const nd = dist.get(cur) + 1;
      if (!dist.has(nk) || nd < dist.get(nk)) {
        dist.set(nk, nd);
        prev.set(nk, cur);
        pq.push({ k: nk, f: nd + (useHeuristic ? heuristic(n, end) : 0) });
      }
    }
    await step(visited, new Set(pq.map(x => x.k)));
  }
  return { visited, prev, found: false };
}

// ── Maze generation ───────────────────────────────────────────────────────────
function generateMaze() {
  walls.clear();
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      if (r === 0 || r === ROWS-1 || c === 0 || c === COLS-1)
        walls.add(key(r, c));
  divide(1, 1, COLS-2, ROWS-2);
  walls.delete(key(start.r, start.c));
  walls.delete(key(end.r,   end.c));
  render();
}

function divide(x, y, width, height) {
  if (width < 3 || height < 3) return;
  const horizontal = width < height;
  if (horizontal) {
    const wallY    = y + Math.floor(Math.random() * (height-2)) + 1;
    const passageX = x + Math.floor(Math.random() * width);
    for (let i = x; i < x+width; i++)
      if (i !== passageX) walls.add(key(wallY, i));
    divide(x, y, width, wallY-y);
    divide(x, wallY+1, width, y+height-wallY-1);
  } else {
    const wallX    = x + Math.floor(Math.random() * (width-2)) + 1;
    const passageY = y + Math.floor(Math.random() * height);
    for (let i = y; i < y+height; i++)
      if (i !== passageY) walls.add(key(i, wallX));
    divide(x, y, wallX-x, height);
    divide(wallX+1, y, x+width-wallX-1, height);
  }
}

// ── Complexity panel ──────────────────────────────────────────────────────────
function updateComplexity(algo) {
  ['bfs','dfs','dijkstra','astar'].forEach(a => {
    const row = document.getElementById(`row-${a}`);
    if (row) row.classList.toggle('active-row', a === algo);
  });
  const data = COMPLEXITY[algo];
  if (data) {
    complexityNote.textContent = data.note;
    complexityNote.classList.add('visible');
  }
}

// ── Mode buttons ──────────────────────────────────────────────────────────────
document.querySelectorAll('.mode-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    mode = btn.dataset.mode;
    document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

// ── Run button ────────────────────────────────────────────────────────────────
runBtn.addEventListener('click', async () => {
  if (running) return;
  running = true;
  runBtn.disabled = true;
  statStatus.textContent = 'Running...';
  statPath.textContent = '-';
  render();

  const algo = algoSelect.value;
  const t0 = performance.now();
  let result;

  if      (algo === 'bfs')      result = await bfs();
  else if (algo === 'dfs')      result = await dfs();
  else if (algo === 'dijkstra') result = await dijkstraOrAStar(false);
  else                          result = await dijkstraOrAStar(true);

  statTime.textContent    = `${(performance.now() - t0).toFixed(1)} ms`;
  statVisited.textContent = result.visited.size;

  if (result.found) {
    const path = reconstructPath(result.prev, key(end.r, end.c), key(start.r, start.c));
    render(result.visited, null, path);
    statPath.textContent   = path.size - 1;
    statStatus.textContent = 'Path found ✓';
  } else {
    render(result.visited);
    statStatus.textContent = 'No path found ✗';
  }

  running = false;
  runBtn.disabled = false;
});

// ── Other buttons ─────────────────────────────────────────────────────────────
document.getElementById('clearPathBtn').addEventListener('click', () => {
  if (running) return;
  statVisited.textContent = '0';
  statPath.textContent    = '-';
  statTime.textContent    = '-';
  statStatus.textContent  = 'Ready';
  render();
});

document.getElementById('clearWallsBtn').addEventListener('click', () => {
  if (running) return;
  walls.clear();
  statVisited.textContent = '0';
  statPath.textContent    = '-';
  statTime.textContent    = '-';
  statStatus.textContent  = 'Ready';
  render();
});

document.getElementById('randomWallsBtn').addEventListener('click', () => {
  if (running) return;
  walls.clear();
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      if (!((r===start.r && c===start.c) || (r===end.r && c===end.c)) && Math.random() < 0.28)
        walls.add(key(r, c));
  statStatus.textContent = 'Ready';
  render();
});

document.getElementById('mazeBtn').addEventListener('click', () => {
  if (running) return;
  generateMaze();
  statStatus.textContent = 'Ready';
});

// ── Algorithm dropdown → update complexity ────────────────────────────────────
algoSelect.addEventListener('change', () => updateComplexity(algoSelect.value));

// ── Init ──────────────────────────────────────────────────────────────────────
buildGrid();
updateComplexity('bfs');