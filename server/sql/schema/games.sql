CREATE TABLE IF NOT EXISTS games (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER,  -- Nullable for demo games
    isDemo BOOLEAN NOT NULL DEFAULT 0,  -- Flag to identify demo games
    startedAt TEXT NOT NULL,
    finishedAt TEXT,
    outcome TEXT CHECK(outcome IN ('win', 'loss', 'abandoned')),
    state TEXT CHECK(state IN ('waiting-for-round', 'in-round', 'finished')) NOT NULL,
    currentRound INTEGER DEFAULT 0,
    currentCardId INTEGER REFERENCES cards(id),
    FOREIGN KEY(userId) REFERENCES users(id)
);
