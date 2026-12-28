const express = require('express');
const Database = require('better-sqlite3');
const bcrypt = require('bcrypt');
const path = require('path');
const { OAuth2Client } = require('google-auth-library');
const crypto = require('crypto');

const app = express();
const cors = require('cors');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'www')));

const db = new Database(path.join(__dirname, 'TKC.db'));

db.exec(`
    CREATE TABLE IF NOT EXISTS users(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    username TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL,
    password TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
`);

const insertUser = db.prepare(
    `INSERT INTO users(email, username, role, password, created_at) VALUES(?,?,?,?, datetime('now','localtime'))`
);
const findUser = db.prepare('SELECT * FROM users WHERE username = ?');
const findUserByEmail = db.prepare('SELECT * FROM users WHERE email = ?');
const findUserByUsername = db.prepare('SELECT id FROM users WHERE username = ?');

const GOOGLE_WEB_CLIENT_ID = process.env.GOOGLE_WEB_CLIENT_ID;
const googleClient = new OAuth2Client(GOOGLE_WEB_CLIENT_ID);

app.post('/api/auth/google', async (req, res) => {
    const { idToken, role } = req.body;
    if (!idToken) {
        return res.status(400).json({ error: 'Google token is missing.' });
    }

    let payload;
    try {
        const ticket = await googleClient.verifyIdToken({
            idToken,
            audience: GOOGLE_WEB_CLIENT_ID
        });
        payload = ticket.getPayload();
    } catch (err) {
        return res.status(401).json({ error: 'Google sign-in could not be verified.' });
    }

    if (!payload.email || !payload.email_verified) {
        return res.status(401).json({ error: 'Your Google email is not verified.' });
    }

    let user = findUserByEmail.get(payload.email);

    if (!user) {
        if (!['farmer', 'DA'].includes(role)) {
            return res.status(400).json({ error: 'Select your role first.' });
        }

        let username = payload.email.split('@')[0];
        if (findUserByUsername.get(username)) {
            username += crypto.randomInt(1000, 9999);
        }

        // Google users never log in with a password, so store a random hash
        const placeholder = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10);

        try {
            insertUser.run(payload.email, username, role, placeholder);
        } catch (err) {
            console.error(err);
            return res.status(409).json({ error: 'Username or Email has already Exists.' });
        }

        user = findUserByEmail.get(payload.email);
    }

    res.json({ username: user.username, role: user.role });
});

app.post('/api/register', async (req, res) => {
    const { email, username, role, password } = req.body;
    if (!email || !username || !role || !password) {
        return res.status(400).json({ error: 'All Fields are required' });
    }
    try {
        const passwordHash = await bcrypt.hash(password, 10);
        insertUser.run(email, username, role, passwordHash);
        res.status(201).json({ message: 'User Created.', username, role });
    } catch (err) {
        if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
            return res.status(409).json({ error: 'Username or Email has already Exists.' });
        }
        console.error(err);
        res.status(500).json({ error: 'Server error: ' + err.message });
    }
});

app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    const user = findUser.get(username);

    if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ error: 'Invalid username or password.' });
    }
    res.json({ username: user.username, role: user.role });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running at ${PORT}`);
});
