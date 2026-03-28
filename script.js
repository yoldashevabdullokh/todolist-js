const gameGrid = document.getElementById('game-grid');
const timerEl = document.getElementById('timer');
const movesEl = document.getElementById('moves');
const overlay = document.getElementById('overlay-victory');
const btnRestart = document.getElementById('btn-restart');
const btnPlayAgain = document.getElementById('btn-play-again');

const EMOJIS = ['🍎', '🍌', '🍒', '🍇', '🍉', '🍓', '🍍', '🥝'];
let cards = [...EMOJIS, ...EMOJIS];
let flippedCards = [];
let matchedCount = 0;
let moves = 0;
let timer = 0;
let timerInterval;
let isLocked = false;

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

function createBoard() {
    gameGrid.innerHTML = '';
    shuffle(cards);
    cards.forEach((emoji, index) => {
        const card = document.createElement('div');
        card.classList.add('card');
        card.dataset.emoji = emoji;
        card.dataset.index = index;
        card.innerHTML = `
            <div class="card-face card-back"></div>
            <div class="card-face card-front">${emoji}</div>
        `;
        card.addEventListener('click', () => flipCard(card));
        gameGrid.appendChild(card);
    });
}

function flipCard(card) {
    if (isLocked || card.classList.contains('flipped') || card.classList.contains('matched')) return;

    if (!timerInterval) startTimer();

    card.classList.add('flipped');
    flippedCards.push(card);

    if (flippedCards.length === 2) {
        moves++;
        movesEl.innerText = moves;
        checkMatch();
    }
}

function checkMatch() {
    isLocked = true;
    const [c1, c2] = flippedCards;

    if (c1.dataset.emoji === c2.dataset.emoji) {
        c1.classList.add('matched');
        c2.classList.add('matched');
        matchedCount += 2;
        resetFlipped();
        if (matchedCount === cards.length) victory();
    } else {
        setTimeout(() => {
            c1.classList.remove('flipped');
            c2.classList.remove('flipped');
            resetFlipped();
        }, 1000);
    }
}

function resetFlipped() {
    flippedCards = [];
    isLocked = false;
}

function startTimer() {
    timerInterval = setInterval(() => {
        timer++;
        timerEl.innerText = timer;
    }, 1000);
}

function victory() {
    clearInterval(timerInterval);
    document.getElementById('final-time').innerText = timer;
    document.getElementById('final-moves').innerText = moves;
    overlay.classList.add('active');
}

function restart() {
    clearInterval(timerInterval);
    timerInterval = null;
    timer = 0;
    moves = 0;
    matchedCount = 0;
    timerEl.innerText = '0';
    movesEl.innerText = '0';
    overlay.classList.remove('active');
    createBoard();
}

btnRestart.onclick = restart;
btnPlayAgain.onclick = restart;

// Start Game
createBoard();
