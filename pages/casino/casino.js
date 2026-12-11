const levelCount = 8;
const laneCount = 4;
const board = document.querySelector("#lane-board");
const statusMessage = document.querySelector("#game-status");
const levelCounter = document.querySelector("#level-counter");
const startButton = document.querySelector("#start-game");

let game = {
    level: -1,
    bombs: [],
    choices: [],
    finished: false
};

function renderBoard() {
    board.replaceChildren();

    for (let level = levelCount - 1; level >= 0; level -= 1) {
        for (let lane = 0; lane < laneCount; lane += 1) {
            const tile = document.createElement("button");
            const choice = game.choices[level];
            const isCurrentLevel = level === game.level;
            const isFinishedLevel = choice !== undefined;
            const isRevealedLevel = isFinishedLevel || (game.finished && isCurrentLevel);

            tile.type = "button";
            tile.className = "lane-tile";
            tile.dataset.level = String(level);
            tile.dataset.lane = String(lane);
            tile.setAttribute("aria-label", `Рівень ${level + 1}, доріжка ${lane + 1}`);

            if (isRevealedLevel && game.bombs[level] === lane) {
                tile.classList.add("is-bomb");
                tile.textContent = "✹";
                tile.setAttribute("aria-label", `Рівень ${level + 1}, доріжка ${lane + 1}: бомба`);
            } else if (isFinishedLevel && choice === lane) {
                tile.classList.add("is-safe");
                tile.textContent = "✓";
                tile.setAttribute("aria-label", `Рівень ${level + 1}, доріжка ${lane + 1}: безпечно`);
            } else if (isCurrentLevel && !game.finished) {
                tile.classList.add("is-selectable");
                tile.textContent = "＋";
            } else {
                tile.disabled = true;
                tile.textContent = level < game.level ? "·" : "";
                tile.classList.add(level < game.level ? "is-cleared" : "is-locked");
            }

            tile.disabled ||= !isCurrentLevel || game.finished;
            board.append(tile);
        }
    }
}

function startGame() {
    game = {
        level: 0,
        bombs: Array.from({ length: levelCount }, () => Math.floor(Math.random() * laneCount)),
        choices: [],
        finished: false
    };
    statusMessage.textContent = "Обери одну з чотирьох доріжок на першому рівні.";
    levelCounter.textContent = `0 / ${levelCount}`;
    startButton.textContent = "Почати заново";
    renderBoard();
}

function chooseLane(lane) {
    if (game.level < 0 || game.finished) return;

    if (game.bombs[game.level] === lane) {
        game.finished = true;
        statusMessage.textContent = `Бомба! Ти дійшов до рівня ${game.level + 1}. Спробуй ще раз.`;
    } else {
        game.choices[game.level] = lane;
        game.level += 1;

        if (game.level === levelCount) {
            game.finished = true;
            statusMessage.textContent = "Фініш! Ти пройшов усі рівні CashDash.";
        } else {
            statusMessage.textContent = `Безпечно! Обери доріжку на рівні ${game.level + 1}.`;
        }
    }

    levelCounter.textContent = `${game.choices.length} / ${levelCount}`;
    renderBoard();
}

startButton.addEventListener("click", startGame);
board.addEventListener("click", (event) => {
    const tile = event.target.closest(".lane-tile.is-selectable");
    if (tile) chooseLane(Number(tile.dataset.lane));
});

renderBoard();

const slotColumns = 5;
const slotRows = 3;
const slotSymbols = [
    { icon: "🍋", name: "Лимон", value: 2, weight: 228 },
    { icon: "🍒", name: "Вишні", value: 2, weight: 228 },
    { icon: "🍀", name: "Конюшина", value: 3, weight: 175 },
    { icon: "💎", name: "Діамант", value: 5, weight: 140 },
    { icon: "", name: "Скриня", value: 5, weight: 140 },
    { icon: "7", name: "Сімка", value: 7, weight: 88 }
];
const slotPatterns = [
    { id: "hor", name: "HOR", multiplier: 1, cells: [5, 6, 7, 8, 9] },
    { id: "vert", name: "VERT", multiplier: 1, cells: [1, 6, 11, 2, 7, 12, 3, 8, 13] },
    { id: "diag", name: "DIAG", multiplier: 1, cells: [0, 4, 6, 8, 10, 14] },
    { id: "hor-l", name: "HOR-L", multiplier: 2, cells: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] },
    { id: "hor-xl", name: "HOR-XL", multiplier: 3, cells: [1, 2, 3, 5, 6, 7, 8, 11, 12, 13] },
    { id: "zig", name: "ZIG", multiplier: 4, cells: [0, 6, 12, 8, 4] },
    { id: "zag", name: "ZAG", multiplier: 4, cells: [10, 6, 2, 8, 14] },
    { id: "above", name: "ABOVE", multiplier: 7, cells: [2, 6, 7, 8, 10, 11, 12, 13, 14] },
    { id: "below", name: "BELOW", multiplier: 7, cells: [0, 1, 2, 3, 4, 6, 7, 8, 12] },
    { id: "eye", name: "EYE", multiplier: 8, cells: [2, 5, 6, 7, 8, 12] },
    { id: "jackpot", name: "JACKPOT", multiplier: 20, cells: Array.from({ length: 15 }, (_, index) => index) }
];
const slotBoard = document.querySelector("#slot-reels");
const slotCells = [];
const slotCredits = document.querySelector("#slot-credits");
const slotBet = document.querySelector("#slot-bet");
const slotResult = document.querySelector("#slot-result");
const spinButton = document.querySelector("#spin-slots");
const comboPatternList = document.querySelector("#combo-pattern-list");
const currentUser = window.CashDashAccount?.currentUser();
const isBetaTester = currentUser?.name?.trim().toLocaleLowerCase("uk") === "g54wyh45";
comboPatternList.innerHTML = slotPatterns.map((pattern) => {
    const activeCells = new Set(pattern.cells);
    const cells = Array.from({ length: slotColumns * slotRows }, (_, index) => `<span${activeCells.has(index) ? ' class="is-active"' : ""}></span>`).join("");
    return `<article class="combo-pattern">
        <div class="combo-pattern-heading"><strong>${pattern.name}</strong><span>×${pattern.multiplier}</span></div>
        <div class="combo-pattern-preview" role="img" aria-label="Патерн ${pattern.name} на полі 5 на 3">${cells}</div>
        <button class="beta-combo-button" type="button" data-beta-combo="${pattern.id}"${isBetaTester ? "" : " hidden"}>Тест</button>
    </article>`;
}).join("");
const betaComboButtons = comboPatternList.querySelectorAll("[data-beta-combo]");
let credits = 500;
let bet = 10;
let spinning = false;
let currentBoard = [];

function renderSlotBoard(highlighted = new Set()) {
    slotBoard.replaceChildren();
    slotCells.length = 0;

    currentBoard.forEach((symbol, index) => {
        const cell = document.createElement("span");
        cell.className = "slot-cell";
        cell.dataset.column = String(index % slotColumns);
        setSlotCellSymbol(cell, symbol);
        if (highlighted.has(index)) cell.classList.add("is-winning");
        slotBoard.append(cell);
        slotCells.push(cell);
    });
}

function setSlotCellSymbol(cell, symbol) {
    let symbolElement = cell.firstElementChild;
    if (!symbolElement) {
        symbolElement = document.createElement("span");
        symbolElement.className = "slot-symbol";
        cell.append(symbolElement);
    }
    cell.classList.toggle("is-seven", symbol.name === "Сімка");
    cell.classList.toggle("is-chest", symbol.name === "Скриня");
    symbolElement.textContent = symbol.icon || (symbol.name === "Скриня" && cell.classList.contains("is-reeling") ? "🎁" : "");
    cell.setAttribute("aria-label", symbol.name);
}

function randomSymbol() {
    const target = Math.random() * 999;
    let cumulativeWeight = 0;

    for (const symbol of slotSymbols) {
        cumulativeWeight += symbol.weight;
        if (target < cumulativeWeight) return symbol;
    }

    return slotSymbols[slotSymbols.length - 1];
}

function getPatternPlacements(pattern) {
    const points = pattern.cells.map((index) => ({
        column: index % slotColumns,
        row: Math.floor(index / slotColumns)
    }));
    const minColumn = Math.min(...points.map((point) => point.column));
    const maxColumn = Math.max(...points.map((point) => point.column));
    const minRow = Math.min(...points.map((point) => point.row));
    const maxRow = Math.max(...points.map((point) => point.row));
    const width = maxColumn - minColumn + 1;
    const height = maxRow - minRow + 1;
    const placements = [];

    for (let rowOffset = 0; rowOffset <= slotRows - height; rowOffset += 1) {
        for (let columnOffset = 0; columnOffset <= slotColumns - width; columnOffset += 1) {
            placements.push(points.map((point) =>
                (point.row - minRow + rowOffset) * slotColumns + point.column - minColumn + columnOffset
            ));
        }
    }

    return placements;
}

function evaluateSlotBoard(symbols) {
    const wins = [];
    const winningCells = new Set();
    const jackpotPattern = slotPatterns.find((pattern) => pattern.id === "jackpot");
    const matchedPatterns = slotPatterns.flatMap((pattern) => getPatternPlacements(pattern)
        .filter((indices) => indices.every((index) => symbols[index] === symbols[indices[0]]))
        .map((indices) => ({ pattern, indices })));
    const matchedPatternIds = new Set(matchedPatterns.map(({ pattern }) => pattern.id));
    const resolvedPatterns = matchedPatterns.filter(({ pattern }) => {
        if (["zig", "zag"].includes(pattern.id) && matchedPatternIds.has("diag")) return false;
        return true;
    });
    const payingPatterns = resolvedPatterns.some(({ pattern }) => pattern.id === "jackpot")
        ? resolvedPatterns.filter(({ pattern }) => pattern.id === "jackpot")
        : resolvedPatterns;

    payingPatterns.forEach(({ pattern, indices }) => {
        const symbol = symbols[indices[0]];
        wins.push({
            name: `${pattern.name} ×${pattern.multiplier}`,
            payout: symbol.value * bet * pattern.multiplier,
            indices
        });
        indices.forEach((index) => winningCells.add(index));
    });

    if (!payingPatterns.some(({ pattern }) => pattern.id === "jackpot")) {
        const directions = [[1, 0], [0, 1], [1, 1], [-1, 1]];
        directions.forEach(([columnStep, rowStep]) => {
            symbols.forEach((symbol, index) => {
                const column = index % slotColumns;
                const row = Math.floor(index / slotColumns);
                const previousColumn = column - columnStep;
                const previousRow = row - rowStep;
                if (previousColumn >= 0 && previousColumn < slotColumns
                    && previousRow >= 0 && previousRow < slotRows
                    && symbols[previousRow * slotColumns + previousColumn] === symbol) return;

                const indices = [];
                let nextColumn = column;
                let nextRow = row;
                while (nextColumn >= 0 && nextColumn < slotColumns
                    && nextRow >= 0 && nextRow < slotRows
                    && symbols[nextRow * slotColumns + nextColumn] === symbol) {
                    indices.push(nextRow * slotColumns + nextColumn);
                    nextColumn += columnStep;
                    nextRow += rowStep;
                }
                if (indices.length < 3) return;

                wins.push({
                    name: `${symbol.name} ×${indices.length}`,
                    payout: symbol.value * bet * indices.length,
                    indices
                });
                indices.forEach((matchedIndex) => winningCells.add(matchedIndex));
            });
        });
    }

    return {
        wins,
        winningCells,
        payout: wins.reduce((total, win) => total + win.payout, 0),
        jackpot: payingPatterns.some(({ pattern }) => pattern.id === "jackpot")
    };
}

function createBetaComboBoard(combo) {
    const pattern = slotPatterns.find((item) => item.id === combo);
    const symbol = slotSymbols.find((item) => item.name === "Сімка");
    const symbols = Array.from({ length: slotColumns * slotRows }, randomSymbol);
    pattern.cells.forEach((index) => { symbols[index] = symbol; });
    return symbols;
}

function updateSlots() {
    slotCredits.textContent = credits.toLocaleString("uk-UA");
    slotBet.textContent = String(bet);
    document.querySelector("#bet-down").disabled = spinning || bet <= 10;
    document.querySelector("#bet-up").disabled = spinning || bet >= 100 || bet + 10 > credits;
    spinButton.disabled = spinning || credits < bet;
    betaComboButtons.forEach((button) => { button.disabled = spinning || credits < bet; });
    document.querySelector("#reset-slots").disabled = spinning;
}

async function spinSlots(betaCombo = null) {
    if (spinning || credits < bet) return;

    spinning = true;
    credits -= bet;
    slotResult.textContent = "Барабани крутяться…";
    document.querySelector("#jackpot-celebration").classList.remove("is-active");
    const finalBoard = betaCombo
        ? createBetaComboBoard(betaCombo)
        : Array.from({ length: slotColumns * slotRows }, randomSymbol);
    const spinningColumns = new Set(Array.from({ length: slotColumns }, (_, column) => column));
    slotCells.forEach((cell) => {
        cell.classList.remove("is-winning");
        cell.classList.add("is-reeling");
    });
    updateSlots();

    const animation = window.setInterval(() => {
        spinningColumns.forEach((column) => {
            for (let row = 0; row < slotRows; row += 1) {
                const index = row * slotColumns + column;
                setSlotCellSymbol(slotCells[index], randomSymbol());
            }
        });
    }, 90);

    await Promise.all(Array.from({ length: slotColumns }, (_, column) => new Promise((resolve) => {
        window.setTimeout(() => {
            spinningColumns.delete(column);
            for (let row = 0; row < slotRows; row += 1) {
                const index = row * slotColumns + column;
                const cell = slotCells[index];
                currentBoard[index] = finalBoard[index];
                cell.classList.remove("is-reeling");
                setSlotCellSymbol(cell, finalBoard[index]);
                cell.classList.add("is-settling");
                cell.style.setProperty("--symbol-delay", `${row * 75}ms`);
            }
            resolve();
        }, 620 + column * 210);
    })));

    window.clearInterval(animation);
    await new Promise((resolve) => window.setTimeout(resolve, 500));
    currentBoard = finalBoard;
    const result = evaluateSlotBoard(currentBoard);
    slotCells.forEach((cell) => {
        cell.classList.remove("is-settling");
        cell.style.removeProperty("--symbol-delay");
    });
    result.winningCells.forEach((index) => slotCells[index].classList.add("is-winning"));
    credits += result.payout;
    spinning = false;

    if (result.wins.length) {
        const combinationNames = [...new Set(result.wins.map((win) => win.name))].join(", ");
        slotResult.textContent = `Виграш ${result.payout} кредитів · ${combinationNames}`;
    } else {
        slotResult.textContent = "Комбінацій немає. Спробуй ще раз.";
    }

    if (result.jackpot) {
        const celebration = document.querySelector("#jackpot-celebration");
        celebration.classList.add("is-active");
        window.setTimeout(() => celebration.classList.remove("is-active"), 3200);
    }

    updateSlots();
}

document.querySelector("#bet-down").addEventListener("click", () => {
    bet = Math.max(10, bet - 10);
    updateSlots();
});

document.querySelector("#bet-up").addEventListener("click", () => {
    bet = Math.min(100, credits, bet + 10);
    updateSlots();
});

document.querySelector("#reset-slots").addEventListener("click", () => {
    credits = 500;
    bet = 10;
    document.querySelector("#jackpot-celebration").classList.remove("is-active");
    slotResult.textContent = "Натисни «Крутити», щоб почати.";
    currentBoard = Array.from({ length: slotColumns * slotRows }, (_, index) => slotSymbols[(index + 2) % slotSymbols.length]);
    renderSlotBoard();
    updateSlots();
});

currentBoard = Array.from({ length: slotColumns * slotRows }, (_, index) => slotSymbols[(index + 2) % slotSymbols.length]);
renderSlotBoard();
spinButton.addEventListener("click", () => spinSlots());
betaComboButtons.forEach((button) => {
    button.addEventListener("click", () => {
        if (isBetaTester) spinSlots(button.dataset.betaCombo);
    });
});
updateSlots();