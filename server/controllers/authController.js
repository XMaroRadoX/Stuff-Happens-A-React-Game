import { registerUser } from '../services/authService.js';


export async function register(req, res, next) {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    try {
        const user = await registerUser(username, password);
        req.login(user, (err) => {
            if (err) return next(err);
            res.status(201).json({ id: user.id, username: user.username });
        });
    } catch (error) {
        if (error.message === 'User already exists') {
            res.status(409).json({ error: error.message });
        } else {
            next(error);
        }
    }
}

export function login(req, res) {
    // Passport will have authenticated the user and attached it to req.user
    res.json({ id: req.user.id, username: req.user.username });
}
