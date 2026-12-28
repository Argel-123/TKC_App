const express = require('express');
const Database = require('better-sqlite3');
const bcrypt = require('bcrypt');
const path = require('path');



const app = express();
const cors = require('cors');
const { error } = require('console');
app.use(cors());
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
    `INSERT INTO users(email, username, role, password,created_at) VALUES(?,?,?,?, datetime('now','localtime'))`
);

const findUser = db.prepare('SELECT * FROM users WHERE username = ?');

app.use(express.json());
app.use(express.static(path.join(__dirname,'www')));
app.post('/api/register',async(req, res)=>{


    const {email,username,role,password} = req.body;
    if(!email || !username || !role || !password ){
        return res.status(400).json({error: 'All Fields are required'});
    }
    try{
        const passwordHash = await bcrypt.hash(password,10);

        insertUser.run(email,username,role,passwordHash);
        res.status(201).json({message: 'User Created.',username,role});
    }catch(err){
        if(err.code === 'SQLITE_CONSTRAINT_UNIQUE'){
            return res.status(409).json({error: 'Username or Email has already Exists.'});
        }
        console.error(err);
        res.status(500).json({error: 'Server error.' + error.message});
    }
});

app.post('/api/login',async (req,res)=>{
    const {username,password} = req.body;
    const user = findUser.get(username);

    if(!user || !(await bcrypt.compare(password, user.password))){
        return res.status(401).json({error: 'Invalid username or password.'});

    }
    res.json({username: user.username, role: user.role});
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>{
    console.log(`Server running at ${PORT}`);
});