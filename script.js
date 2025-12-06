// Game state
let gameState = {
    balance: 100.00,
    currentBet: 0.20,
    isSpinning: false
};

// Symbols for the slot machine
const symbols = ['🍒', '🍋', '🍊', '⭐', '💎', '🍇'];
const symbolValues = {
    '🍒': 5,
    '🍋': 10,
    '🍊': 15,
    '⭐': 25,
    '💎': 50,
    '🍇': 20
};

// DOM Elements
const balanceDisplay = document.getElementById('balance');
const currentBetDisplay = document.getElementById('currentBet');
const betInput = document.getElementById('betInput');
const reel1 = document.getElementById('reel1');
const reel2 = document.getElementById('reel2');
const reel3 = document.getElementById('reel3');
const reel1Symbol = document.getElementById('reel1Symbol');
const reel2Symbol = document.getElementById('reel2Symbol');
const reel3Symbol = document.getElementById('reel3Symbol');
const spinBtn = document.getElementById('spinBtn');
const increaseBetBtn = document.getElementById('increaseBet');
const decreaseBetBtn = document.getElementById('decreaseBet');
const setBetBtn = document.getElementById('setBet');
const resultMessage = document.getElementById('result');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    updateDisplay();
});

function setupEventListeners() {
    spinBtn.addEventListener('click', spin);
    increaseBetBtn.addEventListener('click', increaseBet);
    decreaseBetBtn.addEventListener('click', decreaseBet);
    setBetBtn.addEventListener('click', setBet);
    betInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') setBet();
    });
}

function updateDisplay() {
    balanceDisplay.textContent = gameState.balance.toFixed(2);
    currentBetDisplay.textContent = gameState.currentBet.toFixed(2);
    
    // Disable spin button if not enough balance
    if (gameState.balance < gameState.currentBet) {
        spinBtn.disabled = true;
        spinBtn.textContent = 'INSUFFICIENT BALANCE';
    } else {
        spinBtn.disabled = gameState.isSpinning;
        spinBtn.textContent = 'SPIN';
    }
    
    // Disable bet buttons if spinning
    increaseBetBtn.disabled = gameState.isSpinning;
    decreaseBetBtn.disabled = gameState.isSpinning;
    setBetBtn.disabled = gameState.isSpinning;
    betInput.disabled = gameState.isSpinning;
}

function increaseBet() {
    gameState.currentBet = parseFloat((gameState.currentBet + 0.20).toFixed(2));
    updateDisplay();
}

function decreaseBet() {
    if (gameState.currentBet > 0.20) {
        gameState.currentBet = parseFloat((gameState.currentBet - 0.20).toFixed(2));
    }
    updateDisplay();
}

function setBet() {
    const newBet = parseFloat(betInput.value);
    
    if (isNaN(newBet) || newBet < 0.20) {
        alert('Bet must be at least $0.20');
        betInput.value = '';
        return;
    }
    
    gameState.currentBet = parseFloat(newBet.toFixed(2));
    betInput.value = '';
    updateDisplay();
}

function getRandomSymbol() {
    return Math.floor(Math.random() * symbols.length);
}

function spin() {
    if (gameState.isSpinning || gameState.balance < gameState.currentBet) return;

    // Deduct bet from balance
    gameState.balance = parseFloat((gameState.balance - gameState.currentBet).toFixed(2));
    gameState.isSpinning = true;
    updateDisplay();

    // Clear previous result
    resultMessage.classList.remove('show', 'win', 'lose');
    resultMessage.textContent = '';

    // Choose final symbols for each reel
    const final1 = getRandomSymbol();
    const final2 = getRandomSymbol();
    const final3 = getRandomSymbol();

    // Rolling intervals (change displayed symbol rapidly)
    const intervalMs = 80;
    const rollInterval1 = setInterval(() => {
        reel1Symbol.textContent = symbols[getRandomSymbol()];
    }, intervalMs);
    const rollInterval2 = setInterval(() => {
        reel2Symbol.textContent = symbols[getRandomSymbol()];
    }, intervalMs);
    const rollInterval3 = setInterval(() => {
        reel3Symbol.textContent = symbols[getRandomSymbol()];
    }, intervalMs);

    // Staggered stop times for nicer effect
    const stop1 = 1400;
    const stop2 = 1700;
    const stop3 = 2000;

    setTimeout(() => {
        clearInterval(rollInterval1);
        reel1Symbol.textContent = symbols[final1];
    }, stop1);

    setTimeout(() => {
        clearInterval(rollInterval2);
        reel2Symbol.textContent = symbols[final2];
    }, stop2);

    setTimeout(() => {
        clearInterval(rollInterval3);
        reel3Symbol.textContent = symbols[final3];

        // All reels stopped — evaluate result
        checkWin(final1, final2, final3);
        gameState.isSpinning = false;
        updateDisplay();
    }, stop3);
}


function checkWin(reel1Pos, reel2Pos, reel3Pos) {
    const symbol1 = symbols[reel1Pos];
    const symbol2 = symbols[reel2Pos];
    const symbol3 = symbols[reel3Pos];
    
    let winnings = 0;
    let winMessage = '';
    
    // Check for matching symbols
    if (symbol1 === symbol2 && symbol2 === symbol3) {
        // All three match - triple win
        winnings = gameState.currentBet * 20;
        winMessage = `🎉 THREE OF A KIND! Won $${winnings.toFixed(2)}!`;
    } else if (symbol1 === symbol2 || symbol2 === symbol3 || symbol1 === symbol3) {
        // Two match - double win
        winnings = gameState.currentBet * 5;
        winMessage = `✨ PAIR MATCH! Won $${winnings.toFixed(2)}!`;
    } else {
        winMessage = `Better luck next time!`;
    }
    
    // Add winnings to balance
    gameState.balance = parseFloat((gameState.balance + winnings).toFixed(2));
    
    // Display result
    if (winnings > 0) {
        resultMessage.classList.add('show', 'win');
        resultMessage.textContent = winMessage;
    } else {
        resultMessage.classList.add('show', 'lose');
        resultMessage.textContent = winMessage;
    }
    
    updateDisplay();
}
