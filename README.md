# Exam #1: "Stuff Happens"
## Student: s337450 AHMED MARWAN KHALED MOHAMED RADWAN 

## React Client Application Routes

- Route `/`: Landing page with game mode selection (anonymous or registered play)
- Route `/game`: Main game interface where players guess card rankings
- Route `/previous-games`: Shows game history and statistics for logged-in users

## API Server

### Authentication Endpoints
| Method | Endpoint | Request Body | Response | Description |
|--------|----------|--------------|----------|-------------|
| POST | `/api/auth/register` | `{ username: string, password: string }` | `{ id: number, username: string }` | User data after successful registration and auto-login |
| POST | `/api/auth/login` | `{ username: string, password: string }` | `{ id: number, username: string }` | User data and session |
| POST | `/api/auth/logout` | None | `{ message: string }` | Logout confirmation |
| GET | `/api/auth/session/current` | None | `{ id: number, username: string }` or `{ error: string }` | Current authenticated user info or error if not authenticated |

### Game Management Endpoints
| Method | Endpoint | Request Body | Response | Description |
|--------|----------|--------------|----------|-------------|
| POST | `/api/games` | None | `{ gameId: number, initialCards: Array }` | Start new game (auto-detects demo vs normal based on authentication) |
| GET | `/api/games/current` | None | Game state object | Current game state with cards, round info, and statistics |
| POST | `/api/games/current/round` | None | `{ card: Object, round: number, timeout: number }` | New card drawn for the round (without badLuckIndex) |
| POST | `/api/games/current/guess` | `{ position: number }` | `{ result: string, card: Object, message: string, gameState?: Object }` | Submit guess for card position  |
| POST | `/api/games/current/timeout` | None | `{ result: string, message: string, gameState?: Object }` | Handle guess timeout, updates game state |
| POST | `/api/games/current/confirm` | None | `{ status: string }` | Confirmation that user is ready for next round |
| POST | `/api/games/current/end` | None | `{ status: string, message: string }` | End current game |
| GET | `/api/games/history` | None | Array of game objects | Array of completed games with details (Auth Required) |
| GET | `/api/games/{id}` | Path param: `id` | Game object | Detailed game information including cards played (Auth Required) |

### Card Management Endpoints
| Method | Endpoint | Request Body | Response | Description |
|--------|----------|--------------|----------|-------------|
| GET | `/api/cards/demo` | None | Array of 3 card objects | Array of 3 random cards for demo games |
| GET | `/api/cards/{id}` | Path param: `id` | Card object | Complete card information including badLuckIndex |
| GET | `/api/cards/{id}/image` | Path param: `id` | Image file (WebP) | Card illustration image |

## Database Tables

### Table `users` - Contains user account information
| Column | Description |
|--------|-------------|
| `id` | Primary key, auto-increment integer |
| `username` | Unique username string (case-insensitive) |
| `passwordHash` | Hashed password using bcrypt |
| `salt` | Salt used for password hashing |
| `createdAt` | Account creation timestamp |

### Table `cards` - Contains all game cards with misery ratings
| Column | Description |
|--------|-------------|
| `id` | Primary key, auto-increment integer |
| `name` | Card description text (the life event) |
| `badLuckIndex` | Misery index rating (1-100, higher = more miserable, unique values) |
| `image` | Image filename or path for card illustration |
| `createdAt` | Card creation timestamp |

### Table `games` - Stores game session data
| Column | Description |
|--------|-------------|
| `id` | Primary key, auto-increment integer |
| `userId` | Foreign key to users table (NULL for demo games) |
| `isDemo` | Boolean flag identifying demo games (0 for registered, 1 for anonymous) |
| `startedAt` | Game start timestamp |
| `finishedAt` | Game completion timestamp (NULL if ongoing) |
| `outcome` | Game result ('win', 'loss', 'abandoned') |
| `state` | Current game state ('waiting-for-round', 'in-round', 'finished') |
| `currentRound` | Current round number (starts at 0) |
| `currentCardId` | Foreign key to current card being guessed |

### Table `game_cards` - Links cards to specific games with round tracking
| Column | Description |
|--------|-------------|
| `id` | Primary key, auto-increment integer |
| `gameId` | Foreign key to games table |
| `cardId` | Foreign key to cards table |
| `round` | Round number when card was presented |
| `status` | Card outcome ('initial', 'correct', 'timeout', 'incorrect') |
| `timestamp` | When the card was added to the game |

## Main React Components

### Page Components
| Component | File | Description |
|-----------|------|-------------|
| `HomePage` | `pages/HomePage.jsx` | Home page with game mode selection and navigation options |
| `GamePage` | `pages/GamePage.jsx` | Main game interface with card display, guess submission, and score tracking |
| `HistoryPage` | `pages/HistoryPage.jsx` | Shows user's game history and statistics |

### Game Components
| Component | File | Description |
|-----------|------|-------------|
| `Card` | `components/game/Card.jsx` | Individual card component with image, text, and interaction handling |
| `CardCarousel` | `components/game/CardCarousel.jsx` | Component displaying the current card being guessed on |
| `CardHand` | `components/game/CardHand.jsx` | Component managing the user's collection of cards with drag-and-drop zones |
| `PlaceholderCard` | `components/game/PlaceholderCard.jsx` | Drop zone placeholders for card positioning |
| `GameStats` | `components/game/GameStats.jsx` | Current score and game status indicator |
| `GameOverScreen` | `components/game/GameOverScreen.jsx` | End game screen showing results and next actions |
| `GamePreview` | `components/game/GamePreview.jsx` | Preview component for game history items |

### UI Components
| Component | File | Description |
|-----------|------|-------------|
| `Navbar` | `components/ui/Navbar.jsx` | Header navigation with user menu and authentication status |
| `LoginModal` | `components/ui/LoginModal.jsx` | User authentication form with login/register functionality (modal-based) |


### History Components
| Component | File | Description |
|-----------|------|-------------|
| `GameDetailsModal` | `components/history/GameDetailsModal.jsx` | Show the modal for the history of a particular game|


### Context Providers
| Component | File | Description |
|-----------|------|-------------|
| `AuthProvider` | `context/AuthContext.jsx` | Authentication context provider for user session management |
| `GameProvider` | `context/GameContext.jsx` | Game state context provider for game logic management |

## Screenshots

During the game:
![Screenshot](./img/Screenshot1.png)

User history page:
![Screenshot](./img/Screenshot2.png)

## User Credentials

- **user1**, password: **password123** - Regular user account with game history
- **user2**, password: **password123** - Fresh user account
