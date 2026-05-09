const cells = document.querySelectorAll('.cell');
const statusText = document.getElementById('status-text');
const restartBtn = document.getElementById('restart-btn');
const btnX = document.getElementById('btn-x');
const btnO = document.getElementById('btn-o');

let board = ['', '', '', '', '', '', '', '', ''];
let humanPlayer = 'X';
let aiPlayer = 'O';
let currentPlayer = humanPlayer;
let gameActive = true;

const winConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
];

// Initialize Game
function initGame() {
    cells.forEach(cell => {
        cell.addEventListener('click', handleCellClick);
        cell.textContent = '';
        cell.classList.remove('x', 'o', 'pop');
    });
    
    btnX.addEventListener('click', () => setPlayerSelection('X'));
    btnO.addEventListener('click', () => setPlayerSelection('O'));
    restartBtn.addEventListener('click', restartGame);
    
    statusText.textContent = "Your Turn!";
    statusText.className = '';
    restartBtn.classList.remove('visible');
    
    // If AI goes first
    if (aiPlayer === 'X') {
        currentPlayer = aiPlayer;
        statusText.textContent = "AI is thinking...";
        setTimeout(makeAIMove, 500);
    }
}

function setPlayerSelection(player) {
    if (!gameActive || board.some(cell => cell !== '')) return; // Can't change after game starts
    
    humanPlayer = player;
    aiPlayer = player === 'X' ? 'O' : 'X';
    
    if (player === 'X') {
        btnX.classList.add('active');
        btnO.classList.remove('active');
        currentPlayer = humanPlayer;
        statusText.textContent = "Your Turn!";
    } else {
        btnO.classList.add('active');
        btnX.classList.remove('active');
        currentPlayer = aiPlayer;
        statusText.textContent = "AI is thinking...";
        setTimeout(makeAIMove, 500);
    }
}

function handleCellClick(e) {
    const cell = e.target;
    const index = cell.getAttribute('data-index');

    if (board[index] !== '' || !gameActive || currentPlayer !== humanPlayer) {
        return;
    }

    updateCell(cell, index, humanPlayer);
    checkResult();

    if (gameActive) {
        currentPlayer = aiPlayer;
        statusText.textContent = "AI is thinking...";
        setTimeout(makeAIMove, 50); // slight delay for better UX
    }
}

function updateCell(cell, index, player) {
    board[index] = player;
    cell.textContent = player;
    cell.classList.add(player.toLowerCase(), 'pop');
}

function makeAIMove() {
    if (!gameActive) return;

    let bestScore = -Infinity;
    let bestMove = -1;

    // Optional: add a tiny delay or randomness for first move if AI starts, to add variety
    // But minimax is deterministic. 
    // To make it play perfectly, we use Minimax.
    // If board is completely empty, pick a corner or center to save computation time
    if (board.every(cell => cell === '')) {
        const firstMoves = [0, 2, 4, 6, 8];
        bestMove = firstMoves[Math.floor(Math.random() * firstMoves.length)];
    } else {
        for (let i = 0; i < board.length; i++) {
            if (board[i] === '') {
                board[i] = aiPlayer;
                let score = minimax(board, 0, false, -Infinity, Infinity);
                board[i] = '';
                if (score > bestScore) {
                    bestScore = score;
                    bestMove = i;
                }
            }
        }
    }

    if (bestMove !== -1) {
        const cell = document.querySelector(`.cell[data-index="${bestMove}"]`);
        updateCell(cell, bestMove, aiPlayer);
        checkResult();
        
        if (gameActive) {
            currentPlayer = humanPlayer;
            statusText.textContent = "Your Turn!";
        }
    }
}

const scores = {
    X: 10,
    O: -10,
    TIE: 0
};

function checkWinnerMinimax(boardState) {
    for (let i = 0; i < winConditions.length; i++) {
        const [a, b, c] = winConditions[i];
        if (boardState[a] && boardState[a] === boardState[b] && boardState[a] === boardState[c]) {
            return boardState[a];
        }
    }
    if (!boardState.includes('')) {
        return 'TIE';
    }
    return null;
}

// Minimax with Alpha-Beta Pruning
function minimax(boardState, depth, isMaximizing, alpha, beta) {
    let result = checkWinnerMinimax(boardState);
    if (result !== null) {
        if (result === aiPlayer) return 10 - depth;
        if (result === humanPlayer) return -10 + depth;
        return 0;
    }

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < boardState.length; i++) {
            if (boardState[i] === '') {
                boardState[i] = aiPlayer;
                let score = minimax(boardState, depth + 1, false, alpha, beta);
                boardState[i] = '';
                bestScore = Math.max(score, bestScore);
                alpha = Math.max(alpha, score);
                if (beta <= alpha) break; // Pruning
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < boardState.length; i++) {
            if (boardState[i] === '') {
                boardState[i] = humanPlayer;
                let score = minimax(boardState, depth + 1, true, alpha, beta);
                boardState[i] = '';
                bestScore = Math.min(score, bestScore);
                beta = Math.min(beta, score);
                if (beta <= alpha) break; // Pruning
            }
        }
        return bestScore;
    }
}

function checkResult() {
    let roundWon = false;
    let winningPlayer = '';

    for (let i = 0; i < winConditions.length; i++) {
        const [a, b, c] = winConditions[i];
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            roundWon = true;
            winningPlayer = board[a];
            break;
        }
    }

    if (roundWon) {
        statusText.textContent = winningPlayer === humanPlayer ? "You Win!" : "AI Wins!";
        statusText.className = `win-${winningPlayer.toLowerCase()}`;
        gameActive = false;
        restartBtn.classList.add('visible');
        return;
    }

    if (!board.includes('')) {
        statusText.textContent = "It's a Draw!";
        statusText.className = 'draw';
        gameActive = false;
        restartBtn.classList.add('visible');
    }
}

function restartGame() {
    board = ['', '', '', '', '', '', '', '', ''];
    gameActive = true;
    currentPlayer = humanPlayer;
    
    cells.forEach(cell => {
        cell.textContent = '';
        cell.classList.remove('x', 'o', 'pop');
    });
    
    statusText.textContent = currentPlayer === humanPlayer ? "Your Turn!" : "AI is thinking...";
    statusText.className = '';
    restartBtn.classList.remove('visible');
    
    if (currentPlayer === aiPlayer) {
        setTimeout(makeAIMove, 500);
    }
}

initGame();
