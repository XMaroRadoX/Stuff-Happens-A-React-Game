import express from 'express';
import session from 'express-session';
import cors from 'cors';
import { configurePassport } from './config/passport.js';
import { setupMorgan } from './config/morgan.js';
import authRoutes from './routes/authRoutes.js';
import cardRoutes from './routes/cardRoutes.js';
import gameRoutes from './routes/gameRoutes.js';

const app = express();

// Middleware setup
setupMorgan(app);

app.use(cors({
    origin: 'http://localhost:5173', 
    credentials: true
}));

app.use(express.json());
app.use(
    session({
        secret: 'stuff-happens-secret',
        resave: false,
        saveUninitialized: false,
        cookie: {
            secure: false,
            sameSite: 'lax'
        }
    })
);

const passport = configurePassport();
app.use(passport.initialize());
app.use(passport.session());

// Root route
app.get('/', (req, res) => {
    res.status(200).json({ message: 'Welcome to the Stuff Happens API!' });
});

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/cards', cardRoutes);
app.use('/api/games', gameRoutes);
// Mount static file serving for public assets
app.use('/public', express.static('public'));

// Health check route
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK' });
});


// Error handling middleware
app.use((err, req, res, next) => {
    const status = err.status || 500;
    const message = err.message || 'Internal server error';
    
    console.error(err.stack);
    
    res.status(status).json({ error: message });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Resource not found. Please check the URL and try again.' });
});

export default app;
