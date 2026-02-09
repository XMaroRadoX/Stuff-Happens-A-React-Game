import { createUser, getUserByUsername, getUserById as getUser } from '../models/userModel.js';
import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'crypto';
import { promisify } from 'util';

// Promisify scrypt for async/await usage
const scrypt = promisify(scryptCallback);

export async function registerUser(username, password) {
    const existing = await getUserByUsername(username);
    if (existing) throw new Error('User already exists');

    const salt = randomBytes(16).toString('hex'); // Increased salt size for better security
    const passwordHash = await scrypt(password, salt, 64); // 64 bytes key length
    const passwordHashHex = passwordHash.toString('hex');
    
    const userId = await createUser(username, passwordHashHex, salt);
    return { id: userId, username };
}

export async function authenticateUser(username, password) {
    const user = await getUserByUsername(username);
    if (!user) throw new Error('User not found');

    const passwordHash = await scrypt(password, user.salt, 64); // 64 bytes key length
    const passwordHashHex = passwordHash.toString('hex');
    
    // Convert hex strings to buffers for timingSafeEqual comparison
    const storedHashBuffer = Buffer.from(user.passwordHash, 'hex');
    const computedHashBuffer = Buffer.from(passwordHashHex, 'hex');
    
    if (!timingSafeEqual(storedHashBuffer, computedHashBuffer)) {
        throw new Error('Invalid credentials');
    }

    return { id: user.id, username: user.username };
}

export async function getUserById(id) {
    const user = await getUser(id);
    if (!user) throw new Error('User not found');
    return { id: user.id, username: user.username };
}
