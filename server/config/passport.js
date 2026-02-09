import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import { authenticateUser, getUserById } from '../services/authService.js';

export const configurePassport = () => {
    passport.use(new LocalStrategy(async (username, password, done) => {
        try {
            const user = await authenticateUser(username, password);
            return done(null, user);
        } catch (error) {
            return done(null, false, { message: error.message });
        }
    }));

    passport.serializeUser((user, done) => {
        done(null, user.id);
    });

    passport.deserializeUser(async (id, done) => {
        try {
            const user = await getUserById(id);
            done(null, user);
        } catch (error) {
            done(error);
        }
    });

    return passport;
};
