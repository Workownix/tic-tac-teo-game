<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Tic Tac Toe - Modern Game</title>
    <link rel="stylesheet" href="style.css">
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap" rel="stylesheet">
</head>
<body>
    <div class="background-shapes">
        <div class="shape shape-1"></div>
        <div class="shape shape-2"></div>
        <div class="shape shape-3"></div>
    </div>

    <div class="container">
        <header>
            <h1>
                <span class="title-x">X</span>
                <span class="title-o">O</span>
                Tic Tac Toe
            </h1>
            <p class="subtitle">Classic Game - Modern Design</p>
        </header>

        <div class="scoreboard">
            <div class="score-box player-x-score">
                <span class="player-icon">X</span>
                <span class="score-label">Player X</span>
                <span class="score-value" id="score-x">0</span>
            </div>
            <div class="score-box draws">
                <span class="score-label">Draws</span>
                <span class="score-value" id="score-draw">0</span>
            </div>
            <div class="score-box player-o-score">
                <span class="player-icon">O</span>
                <span class="score-label">Player O</span>
                <span class="score-value" id="score-o">0</span>
            </div>
        </div>

        <div class="status-container">
            <div id="status" class="status">
                <span class="status-icon">🎮</span>
                <span class="status-text">Player X's Turn</span>
            </div>
        </div>

        <div class="board-container">
            <div class="board">
                <div class="cell" data-index="0">
                    <span class="cell-content"></span>
                </div>
                <div class="cell" data-index="1">
                    <span class="cell-content"></span>
                </div>
                <div class="cell" data-index="2">
                    <span class="cell-content"></span>
                </div>
                <div class="cell" data-index="3">
                    <span class="cell-content"></span>
                </div>
                <div class="cell" data-index="4">
                    <span class="cell-content"></span>
                </div>
                <div class="cell" data-index="5">
                    <span class="cell-content"></span>
                </div>
                <div class="cell" data-index="6">
                    <span class="cell-content"></span>
                </div>
                <div class="cell" data-index="7">
                    <span class="cell-content"></span>
                </div>
                <div class="cell" data-index="8">
                    <span class="cell-content"></span>
                </div>
            </div>
        </div>

        <div class="controls">
            <button id="restart" class="btn-restart">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M23 4v6h-6M1 20v-6h6"/>
                    <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>
                </svg>
                Restart Game
            </button>
            <button id="reset-scores" class="btn-reset">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="3 6 5 6 21 6"/>
                    <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                </svg>
                Reset Scores
            </button>
        </div>
    </div>

    <div id="modal" class="modal">
        <div class="modal-content">
            <div class="modal-icon" id="modal-icon">🎉</div>
            <h2 id="modal-title">Player X Wins!</h2>
            <p id="modal-message">Congratulations on your victory!</p>
            <button id="modal-restart" class="btn-play-again">
                Play Again
            </button>
        </div>
    </div>

    <script src="javascript.js"></script>
</body>// DOM Elements
const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");
const restartBtn = document.getElementById("restart");
const resetScoresBtn = document.getElementById("reset-scores");
const modal = document.getElementById("modal");
const modalIcon = document.getElementById("modal-icon");
const modalTitle = document.getElementById("modal-title");
const modalMessage = document.getElementById("modal-message");
const modalRestartBtn = document.getElementById("modal-restart");
const scoreXEl = document.getElementById("score-x");
const scoreOEl = document.getElementById("score-o");
const scoreDrawEl = document.getElementById("score-draw");

// Game State
let currentPlayer = "X";
let gameActive = true;
let board = ["", "", "", "", "", "", "", "", ""];
let scores = { X: 0, O: 0, draw: 0 };

// Winning Patterns
const winPatterns = [
    [0, 1, 2], // Top row
    [3, 4, 5], // Middle row
    [6, 7, 8], // Bottom row
    [0, 3, 6], // Left column
    [1, 4, 7], // Middle column
    [2, 5, 8], // Right column
    [0, 4, 8], // Diagonal
    [2, 4, 6]  // Anti-diagonal
];

// Sound Effects (using Web Audio API)
const audioContext = new (window.AudioContext || window.webkitAudioContext)();

function playSound(type) {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    if (type === 'move') {
        oscillator.frequency.value = 400;
        oscillator.type = 'sine';
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    } else if (type === 'win') {
        oscillator.frequency.value = 600;
        oscillator.type = 'sine';
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        
        // Play a victory melody
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, index) => {
            const osc = audioContext.createOscillator();
            const gain = audioContext.createGain();
            osc.connect(gain);
            gain.connect(audioContext.destination);
            osc.frequency.value = freq;
            osc.type = 'sine';
            gain.gain.setValueAtTime(0.2, audioContext.currentTime + index * 0.15);
            gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + index * 0.15 + 0.2);
            osc.start(audioContext.currentTime + index * 0.15);
            osc.stop(audioContext.currentTime + index * 0.15 + 0.2);
        });
    } else if (type === 'draw') {
        oscillator.frequency.value = 300;
        oscillator.type = 'sine';
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.3);
    }
}

// Initialize Game
function init() {
    cells.forEach(cell => {
        cell.addEventListener("click", handleCellClick);
    });
    restartBtn.addEventListener("click", restartGame);
    resetScoresBtn.addEventListener("click", resetScores);
    modalRestartBtn.addEventListener("click", () => {
        closeModal();
        restartGame();
    });
}

// Handle Cell Click
function handleCellClick(e) {
    const cell = e.currentTarget;
    const index = cell.dataset.index;

    if (board[index] !== "" || !gameActive) {
        return;
    }

    // Update board state
    board[index] = currentPlayer;
    
    // Update cell display with animation
    const cellContent = cell.querySelector(".cell-content");
    cellContent.textContent = currentPlayer;
    cellContent.classList.add("show", currentPlayer.toLowerCase());
    cell.classList.add("taken");

    // Play move sound
    playSound('move');

    // Check for winner or draw
    checkResult();
}

// Check Game Result
function checkResult() {
    let roundWon = false;
    let winningPattern = [];

    for (let pattern of winPatterns) {
        const [a, b, c] = pattern;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            roundWon = true;
            winningPattern = pattern;
            break;
        }
    }

    if (roundWon) {
        endGame(true, winningPattern);
        return;
    }

    if (!board.includes("")) {
        endGame(false);
        return;
    }

    // Switch player
    currentPlayer = currentPlayer === "X" ? "O" : "X";
    updateStatus();
}

// End Game
function endGame(isWin, winningPattern = []) {
    gameActive = false;

    if (isWin) {
        // Update score
        scores[currentPlayer]++;
        updateScoreboard();

        // Highlight winning cells
        highlightWinningCells(winningPattern);

        // Update status
        statusText.innerHTML = `
            <span class="status-icon">🏆</span>
            <span class="status-text">Player ${currentPlayer} Wins!</span>
        `;
        statusText.classList.add(currentPlayer === "X" ? "winner-x" : "winner-o");

        // Play win sound
        playSound('win');

        // Show modal after delay
        setTimeout(() => {
            showModal("winner", currentPlayer);
        }, 800);
    } else {
        // Draw
        scores.draw++;
        updateScoreboard();

        statusText.innerHTML = `
            <span class="status-icon">🤝</span>
            <span class="status-text">It's a Draw!</span>
        `;

        // Play draw sound
        playSound('draw');

        // Show modal after delay
        setTimeout(() => {
            showModal("draw");
        }, 800);
    }
}

// Highlight Winning Cells
function highlightWinningCells(pattern) {
    pattern.forEach(index => {
        const cell = cells[index];
        const cellContent = cell.querySelector(".cell-content");
        cell.classList.add("winning", currentPlayer === "X" ? "x-winner" : "o-winner");
    });
}

// Update Status Display
function updateStatus() {
    const icon = currentPlayer === "X" ? "🎮" : "🎯";
    statusText.innerHTML = `
        <span class="status-icon">${icon}</span>
        <span class="status-text">Player ${currentPlayer}'s Turn</span>
    `;
    
    // Remove winner classes
    statusText.classList.remove("winner-x", "winner-o");
}

// Update Scoreboard
function updateScoreboard() {
    scoreXEl.textContent = scores.X;
    scoreOEl.textContent = scores.O;
    scoreDrawEl.textContent = scores.draw;
}

// Show Modal
function showModal(resultType, winner = null) {
    if (resultType === "winner") {
        modalIcon.textContent = "🏆";
        modalTitle.textContent = `Player ${winner} Wins!`;
        modalTitle.style.background = winner === "X" 
            ? "var(--gradient-x)" 
            : "var(--gradient-o)";
        modalTitle.style.webkitBackgroundClip = "text";
        modalTitle.style.webkitTextFillColor = "transparent";
        modalTitle.style.backgroundClip = "text";
        modalMessage.textContent = "Congratulations on your victory!";
    } else {
        modalIcon.textContent = "🤝";
        modalTitle.textContent = "It's a Draw!";
        modalTitle.style.background = "var(--text-secondary)";
        modalTitle.style.webkitBackgroundClip = "text";
        modalTitle.style.webkitTextFillColor = "transparent";
        modalTitle.style.backgroundClip = "text";
        modalMessage.textContent = "Great game! Try again?";
    }
    
    modal.classList.add("show");
}

// Close Modal
function closeModal() {
    modal.classList.remove("show");
}

// Restart Game
function restartGame() {
    currentPlayer = "X";
    gameActive = true;
    board = ["", "", "", "", "", "", "", "", ""];

    // Reset cells
    cells.forEach(cell => {
        const cellContent = cell.querySelector(".cell-content");
        cellContent.textContent = "";
        cellContent.classList.remove("show", "x", "o");
        cell.classList.remove("taken", "winning", "x-winner", "o-winner");
    });

    // Reset status
    updateStatus();
}

// Reset Scores
function resetScores() {
    scores = { X: 0, O: 0, draw: 0 };
    updateScoreboard();
    restartGame();
}

// Initialize the game when DOM is loaded
document.addEventListener("DOMContentLoaded", init);
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

:root {
    --primary-x: #00d9ff;
    --primary-o: #ff6b6b;
    --bg-dark: #0f0f1a;
    --bg-card: #1a1a2e;
    --bg-cell: #16213e;
    --bg-cell-hover: #1f3460;
    --text-primary: #ffffff;
    --text-secondary: #a0a0b0;
    --accent: #7b2cbf;
    --success: #00c853;
    --warning: #ffc107;
    --gradient-x: linear-gradient(135deg, #00d9ff, #0099cc);
    --gradient-o: linear-gradient(135deg, #ff6b6b, #ee5a5a);
    --gradient-bg: linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 50%, #16213e 100%);
    --shadow-glow-x: 0 0 30px rgba(0, 217, 255, 0.5);
    --shadow-glow-o: 0 0 30px rgba(255, 107, 107, 0.5);
}

body {
    font-family: 'Poppins', sans-serif;
    background: var(--gradient-bg);
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    color: var(--text-primary);
    overflow-x: hidden;
    position: relative;
}

.background-shapes {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    overflow: hidden;
    z-index: 0;
}

.shape {
    position: absolute;
    border-radius: 50%;
    opacity: 0.1;
    animation: float 20s infinite ease-in-out;
}

.shape-1 {
    width: 400px;
    height: 400px;
    background: var(--primary-x);
    top: -100px;
    right: -100px;
    animation-delay: 0s;
}

.shape-2 {
    width: 300px;
    height: 300px;
    background: var(--primary-o);
    bottom: -50px;
    left: -50px;
    animation-delay: 7s;
}

.shape-3 {
    width: 200px;
    height: 200px;
    background: var(--accent);
    top: 50%;
    left: 50%;
    animation-delay: 14s;
}

@keyframes float {
    0%, 100% {
        transform: translate(0, 0) scale(1);
    }
    25% {
        transform: translate(30px, -30px) scale(1.1);
    }
    50% {
        transform: translate(-20px, 20px) scale(0.9);
    }
    75% {
        transform: translate(20px, 30px) scale(1.05);
    }
}

.container {
    position: relative;
    z-index: 1;
    text-align: center;
    padding: 30px;
    max-width: 500px;
    width: 100%;
}

header h1 {
    font-size: 2.5rem;
    font-weight: 700;
    margin-bottom: 5px;
    text-shadow: 0 0 20px rgba(255, 255, 255, 0.3);
}

.title-x {
    background: var(--gradient-x);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}

.title-o {
    background: var(--gradient-o);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}

.subtitle {
    color: var(--text-secondary);
    font-size: 0.9rem;
    margin-bottom: 25px;
}

.scoreboard {
    display: flex;
    justify-content: center;
    gap: 15px;
    margin-bottom: 25px;
    flex-wrap: wrap;
}

.score-box {
    background: var(--bg-card);
    border-radius: 15px;
    padding: 15px 20px;
    min-width: 100px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 5px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
    border: 1px solid rgba(255, 255, 255, 0.1);
    transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.score-box:hover {
    transform: translateY(-3px);
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.4);
}

.player-x-score {
    border-bottom: 3px solid var(--primary-x);
}

.player-o-score {
    border-bottom: 3px solid var(--primary-o);
}

.draws {
    border-bottom: 3px solid var(--text-secondary);
}

.player-icon {
    font-size: 1.5rem;
    font-weight: 700;
}

.player-x-score .player-icon {
    background: var(--gradient-x);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}

.player-o-score .player-icon {
    background: var(--gradient-o);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}

.score-label {
    font-size: 0.75rem;
    color: var(--text-secondary);
    text-transform: uppercase;
    letter-spacing: 1px;
}

.score-value {
    font-size: 1.8rem;
    font-weight: 700;
}

.status-container {
    margin-bottom: 25px;
}

.status {
    background: var(--bg-card);
    border-radius: 50px;
    padding: 12px 30px;
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font-size: 1.1rem;
    font-weight: 600;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
    border: 1px solid rgba(255, 255, 255, 0.1);
    animation: pulse 2s infinite;
}

@keyframes pulse {
    0%, 100% {
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
    }
    50% {
        box-shadow: 0 8px 40px rgba(0, 217, 255, 0.2);
    }
}

.status.winner-x {
    animation: glowX 1s infinite alternate;
}

.status.winner-o {
    animation: glowO 1s infinite alternate;
}

@keyframes glowX {
    from {
        box-shadow: 0 0 20px rgba(0, 217, 255, 0.3);
    }
    to {
        box-shadow: 0 0 40px rgba(0, 217, 255, 0.6);
    }
}

@keyframes glowO {
    from {
        box-shadow: 0 0 20px rgba(255, 107, 107, 0.3);
    }
    to {
        box-shadow: 0 0 40px rgba(255, 107, 107, 0.6);
    }
}

.board-container {
    margin-bottom: 30px;
    display: flex;
    justify-content: center;
}

.board {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    background: var(--bg-card);
    padding: 20px;
    border-radius: 20px;
    box-shadow: 0 15px 50px rgba(0, 0, 0, 0.4);
    border: 1px solid rgba(255, 255, 255, 0.1);
}

.cell {
    width: 90px;
    height: 90px;
    background: var(--bg-cell);
    border-radius: 15px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;
    border: 2px solid transparent;
}

.cell::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(135deg, rgba(255,255,255,0.1), transparent);
    border-radius: 15px;
    opacity: 0;
    transition: opacity 0.3s ease;
}

.cell:hover::before {
    opacity: 1;
}

.cell:hover {
    background: var(--bg-cell-hover);
    transform: scale(1.05);
    border-color: rgba(255, 255, 255, 0.2);
}

.cell.taken {
    cursor: not-allowed;
}

.cell.winning {
    animation: winPulse 0.6s ease-in-out infinite;
}

@keyframes winPulse {
    0%, 100% {
        transform: scale(1);
    }
    50% {
        transform: scale(1.1);
    }
}

.cell.x-winner {
    background: rgba(0, 217, 255, 0.2);
    border-color: var(--primary-x);
    box-shadow: inset 0 0 30px rgba(0, 217, 255, 0.3);
}

.cell.o-winner {
    background: rgba(255, 107, 107, 0.2);
    border-color: var(--primary-o);
    box-shadow: inset 0 0 30px rgba(255, 107, 107, 0.3);
}

.cell-content {
    font-size: 3rem;
    font-weight: 700;
    opacity: 0;
    transform: scale(0.5) rotate(-180deg);
    transition: all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

.cell-content.show {
    opacity: 1;
    transform: scale(1) rotate(0deg);
}

.cell-content.x {
    background: var(--gradient-x);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    text-shadow: var(--shadow-glow-x);
}

.cell-content.o {
    background: var(--gradient-o);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    text-shadow: var(--shadow-glow-o);
}

.controls {
    display: flex;
    justify-content: center;
    gap: 15px;
    flex-wrap: wrap;
}

button {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 14px 28px;
    font-size: 1rem;
    font-weight: 600;
    font-family: 'Poppins', sans-serif;
    border: none;
    border-radius: 50px;
    cursor: pointer;
    transition: all 0.3s ease;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.btn-restart {
    background: var(--gradient-x);
    color: var(--bg-dark);
    box-shadow: 0 8px 25px rgba(0, 217, 255, 0.3);
}

.btn-restart:hover {
    transform: translateY(-3px);
    box-shadow: 0 12px 35px rgba(0, 217, 255, 0.5);
}

.btn-reset {
    background: transparent;
    color: var(--text-secondary);
    border: 2px solid rgba(255, 255, 255, 0.2);
}

.btn-reset:hover {
    border-color: var(--text-secondary);
    color: var(--text-primary);
    transform: translateY(-3px);
}

/* Modal Styles */
.modal {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.8);
    display: none;
    justify-content: center;
    align-items: center;
    z-index: 1000;
    backdrop-filter: blur(5px);
    animation: fadeIn 0.3s ease;
}

.modal.show {
    display: flex;
}

@keyframes fadeIn {
    from {
        opacity: 0;
    }
    to {
        opacity: 1;
    }
}

.modal-content {
    background: var(--bg-card);
    border-radius: 25px;
    padding: 40px;
    text-align: center;
    max-width: 400px;
    width: 90%;
    box-shadow: 0 25px 80px rgba(0, 0, 0, 0.5);
    border: 1px solid rgba(255, 255, 255, 0.1);
    animation: slideUp 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

@keyframes slideUp {
    from {
        transform: translateY(50px);
        opacity: 0;
    }
    to {
        transform: translateY(0);
        opacity: 1;
    }
}

.modal-icon {
    font-size: 4rem;
    margin-bottom: 15px;
    animation: bounce 1s infinite;
}

@keyframes bounce {
    0%, 100% {
        transform: translateY(0);
    }
    50% {
        transform: translateY(-15px);
    }
}

.modal-content h2 {
    font-size: 1.8rem;
    margin-bottom: 10px;
}

.modal-content p {
    color: var(--text-secondary);
    margin-bottom: 25px;
}

.btn-play-again {
    background: var(--gradient-x);
    color: var(--bg-dark);
    padding: 16px 40px;
    font-size: 1.1rem;
    box-shadow: 0 8px 25px rgba(0, 217, 255, 0.3);
}

.btn-play-again:hover {
    transform: translateY(-3px) scale(1.05);
    box-shadow: 0 12px 35px rgba(0, 217, 255, 0.5);
}

/* Responsive Design */
@media (max-width: 480px) {
    header h1 {
        font-size: 1.8rem;
    }

    .cell {
        width: 75px;
        height: 75px;
    }

    .cell-content {
        font-size: 2.5rem;
    }

    .scoreboard {
        gap: 10px;
    }

    .score-box {
        padding: 12px 15px;
        min-width: 80px;
    }

    .controls {
        flex-direction: column;
        align-items: center;
    }

    button {
        width: 100%;
        max-width: 250px;
        justify-content: center;
    }
}

</html>
