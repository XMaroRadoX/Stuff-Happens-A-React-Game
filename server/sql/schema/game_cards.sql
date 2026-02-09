
CREATE TABLE game_cards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    gameId INTEGER NOT NULL,
    cardId INTEGER NOT NULL,
    round INTEGER NOT NULL,
    status TEXT NOT NULL CHECK(status IN ('initial', 'correct', 'timeout', 'incorrect')),
    timestamp TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(gameId) REFERENCES games(id),
    FOREIGN KEY(cardId) REFERENCES cards(id),
    UNIQUE(gameId, cardId)  -- prevents duplicate cards in a game
);
