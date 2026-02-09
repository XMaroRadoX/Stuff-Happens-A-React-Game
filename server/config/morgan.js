import morgan from 'morgan';

// Custom morgan tokens configuration
const configureMorganTokens = () => {
    // Token for user info
    morgan.token('user', (req) => req.user ? req.user.username : 'anonymous');

    // Token for request body (with password masking)
    morgan.token('body', (req) => {
        if (req.method === 'POST' || req.method === 'PUT') {
            const body = {...req.body};
            if (body.password) body.password = '****';
            return JSON.stringify(body);
        }
        return '';
    });
};

// Create the morgan middleware with custom format
export const setupMorgan = (app) => {
    configureMorganTokens();
    
    // Enhanced request logging with custom format
    app.use(morgan(':method :url :status :response-time ms - :user :body'));
};
