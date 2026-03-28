
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('high-score');

// 1. Settings & State
const GRID = 17;
let TILE, snake, food, dir, nextDir, score, gameLoop;
let highScore = localStorage.getItem('snake_hi') || 0;

// 2. Utils: Audio
function beep(f, d) {
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.frequency.value = f;
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + d);
    o.connect(g); g.connect(ac.destination);
    o.start(); o.stop(ac.currentTime + d);
}

// 3. Core Logic
function init() {
    TILE = canvas.clientWidth / GRID;
    canvas.width = canvas.height = canvas.clientWidth;
    snake = [{x:8, y:8}, {x:7, y:8}, {x:6, y:8}];
    food = {x: 12, y: 8};
    dir = nextDir = 'right';
    score = 0;
    updateStats();
}

function update() {
    dir = nextDir;
    let head = {...snake[0]};
    if (dir === 'up') head.y--;
    if (dir === 'down') head.y++;
    if (dir === 'left') head.x--;
    if (dir === 'right') head.x++;

    // Collision
    if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID || snake.some(s => s.x === head.x && s.y === head.y)) {
        clearInterval(gameLoop);
        beep(200, 0.3);
        showScreen('overlay-gameover');
        return;
    }

    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
        score++;
        beep(600, 0.1);
        spawnFood();
        updateStats();
    } else snake.pop();

    draw();
}

function spawnFood() {
    food = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) };
    if (snake.some(s => s.x === food.x && s.y === food.y)) spawnFood();
}

function draw() {
    // Background (Checkerboard)
    for (let r = 0; r < GRID; r++) {
        for (let c = 0; c < GRID; c++) {
            ctx.fillStyle = (r+c)%2 ? '#97c95c' : '#a8d96f';
            ctx.fillRect(c*TILE, r*TILE, TILE, TILE);
        }
    }
    // Apple
    ctx.fillStyle = '#ff3b30';
    ctx.beginPath(); ctx.arc(food.x*TILE + TILE/2, food.y*TILE + TILE/2, TILE/2-2, 0, 7); ctx.fill();
    // Snake
    snake.forEach((s, i) => {
        ctx.fillStyle = '#4a79ff';
        ctx.beginPath();
        ctx.roundRect(s.x*TILE+1, s.y*TILE+1, TILE-2, TILE-2, i ? 4 : 10);
        ctx.fill();
        if (i === 0) { // Eyes
            ctx.fillStyle = 'white';
            ctx.beginPath(); ctx.arc(s.x*TILE+TILE*0.3, s.y*TILE+TILE*0.3, 2, 0, 7); ctx.fill();
            ctx.beginPath(); ctx.arc(s.x*TILE+TILE*0.7, s.y*TILE+TILE*0.3, 2, 0, 7); ctx.fill();
        }
    });
}

// 4. Input & UI
window.onkeydown = e => {
    const k = e.key.replace('Arrow', '').toLowerCase();
    if (['up','down','left','right'].includes(k)) {
        const opp = {up:'down', down:'up', left:'right', right:'left'};
        if (k !== opp[dir]) nextDir = k;
    }
};

function showScreen(id) {
    document.querySelectorAll('.overlay').forEach(o => o.classList.remove('active'));
    if (id) document.getElementById(id).classList.add('active');
}

function updateStats() {
    scoreEl.innerText = score;
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snake_hi', highScore);
    }
    highScoreEl.innerText = highScore;
    document.getElementById('val-final').innerText = score;
}

function start() {
    init();
    showScreen(null);
    gameLoop = setInterval(update, 120);
}

// Button Handlers
document.getElementById('btn-play').onclick = start;
document.getElementById('btn-restart').onclick = start;
document.getElementById('btn-settings-toggle').onclick = () => showScreen('overlay-settings');
document.getElementById('btn-settings-back').onclick = () => showScreen('overlay-menu');
document.querySelectorAll('.toggle-group button').forEach(b => b.onclick = () => {
    b.parentElement.querySelectorAll('button').forEach(x => x.classList.remove('active'));
    b.classList.add('active');
});

init(); draw();
