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

// Odds / weights (relative chance).
// Edit the `defaultWeights` array below directly in this file to tweak chances.
// The array corresponds to `symbols` by index, e.g. defaultWeights[0] -> '🍒'.
const defaultWeights = [16, 16, 16, 16, 16, 20];
// If you want to change odds, edit `weights` below (or change defaultWeights then reload):
let weights = defaultWeights.slice();

// Anti-match bias (0.0 - 1.0): higher values reduce chance of the same symbol
// appearing again on subsequent reels, lowering obvious wins.
// Set to 0 for no bias (original behavior). Increase toward 1 to make matches rarer.
// Edit this value here in the file to tweak overall win frequency.
const antiMatchFactor = 0.6;

function getWeightedIndex(weightsArray) {
    const total = weightsArray.reduce((a, b) => a + b, 0);
    if (!total || total <= 0) return Math.floor(Math.random() * symbols.length);
    let r = Math.random() * total;
    let cum = 0;
    for (let i = 0; i < weightsArray.length; i++) {
        cum += weightsArray[i];
        if (r < cum) return i;
    }
    return weightsArray.length - 1;
}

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
const resultMessage = document.getElementById('result');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    // Odds UI removed; weights are set in `weights` above.
    updateDisplay();
});

function setupEventListeners() {
    spinBtn.addEventListener('click', spin);
    increaseBetBtn.addEventListener('click', increaseBet);
    decreaseBetBtn.addEventListener('click', decreaseBet);
    // Accept bet automatically when the player presses Enter, changes the value, or leaves the field.
    betInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') setBet();
    });
    betInput.addEventListener('change', () => setBet());
    betInput.addEventListener('blur', () => setBet());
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
    // setBet button removed; input itself is disabled below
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
        // Invalid bet; silently ignore and clear the field without alert
        betInput.value = '';
        return;
    }
    
    // Valid bet; accept it
    gameState.currentBet = parseFloat(newBet.toFixed(2));
    betInput.value = '';
    updateDisplay();
}

// Returns an index chosen from `weights` (or `overrideWeights` if provided).
function getRandomSymbol(overrideWeights) {
    const w = Array.isArray(overrideWeights) ? overrideWeights : weights;
    return getWeightedIndex(w);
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

    // Choose final symbols for each reel with anti-match bias applied to reduce wins.
    const final1 = getRandomSymbol();

    // Make a shallow copy of weights and reduce weight of final1 by antiMatchFactor
    const w2 = weights.slice();
    if (antiMatchFactor > 0) {
        w2[final1] = Math.max(0, w2[final1] * (1 - antiMatchFactor));
    }
    const final2 = getRandomSymbol(w2);

    // For the third reel, reduce weights of final1 and final2
    const w3 = weights.slice();
    if (antiMatchFactor > 0) {
        w3[final1] = Math.max(0, w3[final1] * (1 - antiMatchFactor));
        w3[final2] = Math.max(0, w3[final2] * (1 - antiMatchFactor));
    }
    const final3 = getRandomSymbol(w3);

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
        // All three match - triple win (reduced payout)
        winnings = gameState.currentBet * 10; // lower than before to reduce RTP
        winMessage = `🎉 THREE OF A KIND! Won $${winnings.toFixed(2)}!`;
    } else if (symbol1 === symbol2 || symbol2 === symbol3 || symbol1 === symbol3) {
        // Two match - double win (reduced payout)
        winnings = gameState.currentBet * 3; // lower multiplier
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
