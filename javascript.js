// DOM Elements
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
