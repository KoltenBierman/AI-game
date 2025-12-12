// Solitaire Game
document.addEventListener('DOMContentLoaded', () => {
    // Game state
    const state = {
        stock: [],
        waste: [],
        foundations: {
            hearts: [],
            diamonds: [],
            clubs: [],
            spades: []
        },
        tableau: [[], [], [], [], [], [], []],
        score: 0,
        moves: 0,
        selectedCard: null,
        selectedPile: null,
        gameWon: false,
        moveHistory: []
    };

    // DOM Elements
    const stockEl = document.getElementById('stock');
    const wasteEl = document.getElementById('waste');
    const foundationsEl = document.getElementById('foundations');
    const tableauEl = document.getElementById('tableau');
    const scoreEl = document.getElementById('score');
    const movesEl = document.getElementById('moves');
    const newGameBtn = document.getElementById('newGameBtn');
    const undoBtn = document.getElementById('undoBtn');
    const gameOverEl = document.getElementById('gameOver');
    const finalScoreEl = document.getElementById('finalScore');
    const finalMovesEl = document.getElementById('finalMoves');
    const playAgainBtn = document.getElementById('playAgainBtn');

    // Card suits and values
    const SUITS = ['hearts', 'diamonds', 'clubs', 'spades'];
    const VALUES = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    const SUIT_SYMBOLS = {
        hearts: '♥',
        diamonds: '♦',
        clubs: '♣',
        spades: '♠'
    };

    // Initialize the game
    function init() {
        // Reset game state
        state.stock = [];
        state.waste = [];
        state.foundations = {
            hearts: [],
            diamonds: [],
            clubs: [],
            spades: []
        };
        state.tableau = [[], [], [], [], [], [], []];
        state.score = 0;
        state.moves = 0;
        state.selectedCard = null;
        state.selectedPile = null;
        state.gameWon = false;
        state.moveHistory = [];

        // Update UI
        updateScore();
        updateMoves();
        renderGame();
        
        // Create and shuffle a new deck
        const deck = createDeck();
        const shuffledDeck = shuffleDeck(deck);
        
        // Deal cards to tableau
        dealCards(shuffledDeck);
        
        // Add remaining cards to stock
        state.stock = shuffledDeck;
        
        // Render the initial game state
        renderGame();
        
        // Add event listeners
        addEventListeners();
    }

    // Create a standard deck of 52 cards
    function createDeck() {
        const deck = [];
        
        SUITS.forEach(suit => {
            VALUES.forEach((value, index) => {
                const isRed = suit === 'hearts' || suit === 'diamonds';
                deck.push({
                    suit,
                    value,
                    rank: index + 1,
                    color: isRed ? 'red' : 'black',
                    faceUp: false,
                    element: null
                });
            });
        });
        
        return deck;
    }

    // Shuffle the deck using Fisher-Yates algorithm
    function shuffleDeck(deck) {
        for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
        }
        return deck;
    }

    // Deal cards to the tableau
    function dealCards(deck) {
        // Deal cards to each pile in the tableau
        for (let i = 0; i < 7; i++) {
            for (let j = i; j < 7; j++) {
                const card = deck.pop();
                // Only the last card in each pile is face up
                card.faceUp = (j === i);
                state.tableau[j].push(card);
            }
        }
    }

    // Render the game
    function renderGame() {
        // Clear the board
        stockEl.innerHTML = '<div class="card hidden"></div>';
        wasteEl.innerHTML = '';
        
        // Render stock
        if (state.stock.length > 0) {
            stockEl.innerHTML = '<div class="card">🂠</div>';
        }
        
        // Render waste
        if (state.waste.length > 0) {
            const topCard = state.waste[state.waste.length - 1];
            renderCard(wasteEl, topCard);
        }
        
        // Render foundations
        SUITS.forEach(suit => {
            const foundationEl = document.querySelector(`.foundation[data-suit="${suit}"]`);
            foundationEl.innerHTML = `<div class="foundation-suit">${SUIT_SYMBOLS[suit]}</div>`;
            
            const foundation = state.foundations[suit];
            if (foundation.length > 0) {
                const topCard = foundation[foundation.length - 1];
                renderCard(foundationEl, topCard);
            }
        });
        
        // Render tableau
        const piles = tableauEl.querySelectorAll('.pile');
        state.tableau.forEach((pile, pileIndex) => {
            const pileEl = piles[pileIndex];
            pileEl.innerHTML = '';
            
            if (pile.length === 0) {
                // Empty pile
                return;
            }
            
            // Render each card in the pile
            pile.forEach((card, cardIndex) => {
                if (card.faceUp) {
                    renderCard(pileEl, card);
                } else {
                    // Create a placeholder for face-down cards
                    const cardEl = document.createElement('div');
                    cardEl.className = 'card hidden';
                    cardEl.dataset.pileIndex = pileIndex;
                    cardEl.dataset.cardIndex = cardIndex;
                    pileEl.appendChild(cardEl);
                }
            });
        });
        
        // Update undo button state
        undoBtn.disabled = state.moveHistory.length === 0;
    }

    // Render a card element
    function renderCard(container, card) {
        if (!card) return;
        
        const cardEl = document.createElement('div');
        cardEl.className = `card ${card.color}`;
        cardEl.dataset.suit = card.suit;
        cardEl.dataset.value = card.value;
        cardEl.dataset.rank = card.rank;
        
        // Store reference to the DOM element on the card object
        card.element = cardEl;
        
        // Create card content
        cardEl.innerHTML = `
            <div class="card-value">${card.value}</div>
            <div class="card-suit">${SUIT_SYMBOLS[card.suit]}</div>
            <div class="card-value bottom">${card.value}</div>
        `;
        
        container.appendChild(cardEl);
        return cardEl;
    }

    // Add event listeners
    function addEventListeners() {
        // Stock click
        stockEl.addEventListener('click', handleStockClick);
        
        // Waste click
        wasteEl.addEventListener('click', handleWasteClick);
        
        // Foundation clicks
        document.querySelectorAll('.foundation').forEach(foundationEl => {
            foundationEl.addEventListener('click', () => {
                const suit = foundationEl.dataset.suit;
                handleFoundationClick(suit);
            });
        });
        
        // Tableau pile clicks
        document.querySelectorAll('.pile').forEach((pileEl, pileIndex) => {
            pileEl.addEventListener('click', (e) => {
                // Find the topmost face-up card that was clicked
                const cards = Array.from(pileEl.querySelectorAll('.card:not(.hidden)'));
                const clickedCard = e.target.closest('.card');
                
                if (!clickedCard) return;
                
                const cardIndex = cards.indexOf(clickedCard);
                if (cardIndex !== -1) {
                    handleTableauClick(pileIndex, cardIndex);
                } else if (state.selectedCard) {
                    // Try to move selected card to this pile
                    moveSelectedCardToPile(pileIndex);
                }
            });
        });
        
        // New game button
        newGameBtn.addEventListener('click', init);
        
        // Undo button
        undoBtn.addEventListener('click', undoLastMove);
        
        // Play again button
        playAgainBtn.addEventListener('click', () => {
            gameOverEl.style.display = 'none';
            init();
        });
    }

    // Handle stock click
    function handleStockClick() {
        if (state.stock.length === 0) {
            // Reset stock from waste if stock is empty and waste is not empty
            if (state.waste.length > 0) {
                // Move all cards from waste back to stock (face down)
                state.waste.forEach(card => {
                    card.faceUp = false;
                    state.stock.unshift(card);
                });
                state.waste = [];
                addToMoveHistory('reset_stock');
                updateScore(-100); // Penalty for recycling waste
            }
        } else {
            // Draw cards from stock to waste
            const cardsToDraw = Math.min(3, state.stock.length);
            const drawnCards = [];
            
            for (let i = 0; i < cardsToDraw; i++) {
                const card = state.stock.pop();
                card.faceUp = true;
                drawnCards.push(card);
            }
            
            state.waste = state.waste.concat(drawnCards);
            addToMoveHistory('draw_cards', { count: cardsToDraw });
        }
        
        renderGame();
    }

    // Handle waste click
    function handleWasteClick() {
        if (state.waste.length === 0) return;
        
        const card = state.waste[state.waste.length - 1];
        selectCard(card, 'waste');
    }

    // Handle foundation click
    function handleFoundationClick(suit) {
        const foundation = state.foundations[suit];
        
        if (foundation.length === 0) {
            if (state.selectedCard && state.selectedCard.rank === 1 && state.selectedCard.suit === suit) {
                // Move Ace to empty foundation
                moveSelectedCardToFoundation(suit);
            }
            return;
        }
        
        const topCard = foundation[foundation.length - 1];
        
        if (state.selectedCard) {
            // Try to move selected card to this foundation
            if (canMoveToFoundation(state.selectedCard, suit)) {
                moveSelectedCardToFoundation(suit);
            }
        } else {
            // Select the top card of the foundation
            selectCard(topCard, `foundation_${suit}`);
        }
    }

    // Handle tableau click
    function handleTableauClick(pileIndex, cardIndex) {
        const pile = state.tableau[pileIndex];
        
        // Find the topmost face-up card at or below the clicked card
        let topFaceUpIndex = -1;
        for (let i = cardIndex; i >= 0; i--) {
            if (pile[i].faceUp) {
                topFaceUpIndex = i;
                break;
            }
        }
        
        if (topFaceUpIndex === -1) {
            // No face-up cards were clicked, check if we can move cards to this empty pile
            if (state.selectedCard) {
                moveSelectedCardToPile(pileIndex);
            } else if (pile.length === 0 && state.selectedCard) {
                // Move selected card to empty pile (only Kings can be moved to empty piles)
                if (state.selectedCard.rank === 13) {
                    moveSelectedCardToPile(pileIndex);
                }
            }
            return;
        }
        
        const clickedCard = pile[topFaceUpIndex];
        
        if (state.selectedCard) {
            // Try to move selected card(s) to this tableau pile
            if (canStackCards(state.selectedCard, clickedCard)) {
                moveSelectedCardToPile(pileIndex, topFaceUpIndex + 1);
            } else if (state.selectedPile && state.selectedPile.startsWith('tableau_')) {
                // If we're moving within the same pile, deselect
                const sourcePileIndex = parseInt(state.selectedPile.split('_')[1]);
                if (sourcePileIndex === pileIndex) {
                    clearSelection();
                    return;
                }
            }
        } else {
            // Select the clicked card and all cards below it
            selectCard(clickedCard, `tableau_${pileIndex}`, topFaceUpIndex);
        }
    }

    // Select a card
    function selectCard(card, sourcePile, startIndex = -1) {
        // Clear previous selection
        clearSelection();
        
        // Set new selection
        state.selectedCard = card;
        state.selectedPile = sourcePile;
        
        // Highlight the selected card(s)
        if (sourcePile.startsWith('tableau_')) {
            const pileIndex = parseInt(sourcePile.split('_')[1]);
            const pile = state.tableau[pileIndex];
            const cardIndex = startIndex !== -1 ? startIndex : pile.indexOf(card);
            
            // Highlight all cards from startIndex to end of pile
            for (let i = cardIndex; i < pile.length; i++) {
                if (pile[i].faceUp && pile[i].element) {
                    pile[i].element.classList.add('selected');
                }
            }
        } else if (card.element) {
            // Single card selection (waste or foundation)
            card.element.classList.add('selected');
        }
    }

    // Clear the current selection
    function clearSelection() {
        if (state.selectedCard && state.selectedCard.element) {
            state.selectedCard.element.classList.remove('selected');
        }
        
        if (state.selectedPile && state.selectedPile.startsWith('tableau_')) {
            const pileIndex = parseInt(state.selectedPile.split('_')[1]);
            const pile = state.tableau[pileIndex];
            
            if (pile) {
                pile.forEach(card => {
                    if (card.faceUp && card.element) {
                        card.element.classList.remove('selected');
                    }
                });
            }
        }
        
        state.selectedCard = null;
        state.selectedPile = null;
    }

    // Move the selected card to a foundation
    function moveSelectedCardToFoundation(suit) {
        if (!state.selectedCard) return;
        
        const card = state.selectedCard;
        const foundation = state.foundations[suit];
        
        if (canMoveToFoundation(card, suit)) {
            // Remove card from its source
            removeCardFromSource();
            
            // Add to foundation
            foundation.push(card);
            
            // Update score
            updateScore(10);
            
            // Add to move history
            addToMoveHistory('move_to_foundation', { card, suit });
            
            // Check for win
            checkWinCondition();
            
            // Render updated game state
            renderGame();
        }
    }

    // Move the selected card to a tableau pile
    function moveSelectedCardToPile(pileIndex, insertIndex = -1) {
        if (!state.selectedCard) return;
        
        const targetPile = state.tableau[pileIndex];
        
        // If the pile is empty, only allow Kings to be placed
        if (targetPile.length === 0 && state.selectedCard.rank !== 13) {
            return;
        }
        
        // If the pile is not empty, check if the move is valid
        if (targetPile.length > 0) {
            const targetCard = targetPile[targetPile.length - 1];
            
            if (!canStackCards(state.selectedCard, targetCard)) {
                return;
            }
        }
        
        // If we're moving within the same pile and not changing order, deselect
        if (state.selectedPile === `tableau_${pileIndex}`) {
            clearSelection();
            return;
        }
        
        // Move the card(s)
        if (state.selectedPile.startsWith('tableau_')) {
            // Moving from one tableau pile to another
            const sourcePileIndex = parseInt(state.selectedPile.split('_')[1]);
            const sourcePile = state.tableau[sourcePileIndex];
            const cardIndex = sourcePile.indexOf(state.selectedCard);
            
            // Move all cards from the selected card to the end of the pile
            const cardsToMove = sourcePile.splice(cardIndex);
            
            // Add to target pile
            targetPile.push(...cardsToMove);
            
            // Reveal the new top card of the source pile if it exists
            if (sourcePile.length > 0 && !sourcePile[sourcePile.length - 1].faceUp) {
                sourcePile[sourcePile.length - 1].faceUp = true;
                updateScore(5); // Bonus for revealing a card
            }
            
            // Add to move history
            addToMoveHistory('move_tableau', {
                fromPile: sourcePileIndex,
                toPile: pileIndex,
                cardCount: cardsToMove.length
            });
            
            // Update score
            updateScore(5);
        } else {
            // Moving from waste or foundation to tableau
            const card = state.selectedCard;
            
            // Remove card from its source
            removeCardFromSource();
            
            // Add to target pile
            targetPile.push(card);
            
            // Add to move history
            addToMoveHistory('move_to_tableau', {
                from: state.selectedPile,
                toPile: pileIndex,
                card
            });
            
            // Update score
            updateScore(5);
        }
        
        // Clear selection and render
        clearSelection();
        renderGame();
    }

    // Remove the selected card from its source
    function removeCardFromSource() {
        if (!state.selectedCard || !state.selectedPile) return;
        
        const sourceType = state.selectedPile.split('_')[0];
        const card = state.selectedCard;
        
        switch (sourceType) {
            case 'waste':
                state.waste.pop();
                break;
                
            case 'foundation':
                const suit = state.selectedPile.split('_')[1];
                state.foundations[suit].pop();
                break;
                
            case 'tableau':
                const pileIndex = parseInt(state.selectedPile.split('_')[1]);
                const pile = state.tableau[pileIndex];
                const cardIndex = pile.indexOf(card);
                
                if (cardIndex !== -1) {
                    // Remove all cards from cardIndex to end of pile
                    pile.splice(cardIndex);
                    
                    // Reveal the new top card if it exists
                    if (pile.length > 0 && !pile[pile.length - 1].faceUp) {
                        pile[pile.length - 1].faceUp = true;
                        updateScore(5); // Bonus for revealing a card
                    }
                }
                break;
        }
    }

    // Check if a card can be moved to a foundation
    function canMoveToFoundation(card, suit) {
        if (card.suit !== suit) return false;
        
        const foundation = state.foundations[suit];
        
        if (foundation.length === 0) {
            // Only Aces can be placed on empty foundations
            return card.rank === 1;
        } else {
            // Next card must be one rank higher than the top card
            const topCard = foundation[foundation.length - 1];
            return card.rank === topCard.rank + 1;
        }
    }

    // Check if a card can be stacked on top of another card
    function canStackCards(card, targetCard) {
        // Cards must be of opposite colors
        if (card.color === targetCard.color) return false;
        
        // Card must be one rank lower than the target card
        return card.rank === targetCard.rank - 1;
    }

    // Update the score
    function updateScore(points) {
        state.score = Math.max(0, state.score + points);
        scoreEl.textContent = state.score;
    }

    // Update the moves counter
    function updateMoves() {
        movesEl.textContent = state.moves;
    }

    // Add a move to the history
    function addToMoveHistory(type, data = {}) {
        state.moveHistory.push({ type, data, state: JSON.parse(JSON.stringify(state)) });
        state.moves++;
        updateMoves();
    }

    // Undo the last move
    function undoLastMove() {
        if (state.moveHistory.length === 0) return;
        
        const lastMove = state.moveHistory.pop();
        
        // Restore the previous game state
        if (lastMove.state) {
            // Don't include the move history in the restored state
            const currentMoveHistory = state.moveHistory;
            Object.assign(state, lastMove.state);
            state.moveHistory = currentMoveHistory;
            
            // Update UI
            updateScore(0); // Force UI update
            updateMoves();
            renderGame();
        }
    }

    // Check if the game has been won
    function checkWinCondition() {
        // Check if all foundations are complete (Ace to King)
        const allFoundationsComplete = Object.values(state.foundations).every(
            foundation => foundation.length === 13
        );
        
        if (allFoundationsComplete) {
            state.gameWon = true;
            showGameOver(true);
        }
    }

    // Show the game over screen
    function showGameOver(isWin) {
        if (isWin) {
            gameOverEl.querySelector('h2').textContent = 'You Won!';
            gameOverEl.querySelector('p').textContent = 'Congratulations! You\'ve won the game!';
            finalScoreEl.textContent = state.score;
            finalMovesEl.textContent = state.moves;
            gameOverEl.style.display = 'flex';
        }
    }

    // Initialize the game when the page loads
    init();
});
