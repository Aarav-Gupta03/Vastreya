const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('.'));

// Routes
app.post('/check-email', async (req, res) => {
    const { username } = req.body;
    try {
        const user = await prisma.user.findUnique({ where: { contact: username } });
        if (user) {
            res.json({ registered: true });
        } else {
            res.json({ registered: false });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

app.post('/signup', async (req, res) => {
    const { username, password, name, contact } = req.body;
    
    // In this simpler setup, we use 'contact' as the unique identifier/username.
    try {
        const exists = await prisma.user.findUnique({ where: { contact: contact } });

        if (exists) {
            return res.status(400).json({ success: false, message: 'User already exists. Please Login.' });
        }

        await prisma.user.create({
            data: {
                contact: contact,
                password: password,
                name: name
            }
        });
        
        res.json({ success: true, message: 'Account created successfully!' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Error creating account' });
    }
});

app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    
    try {
        const user = await prisma.user.findUnique({ where: { contact: username } });
        
        if (!user) {
            return res.status(404).json({ success: false, message: 'No account found. Please Sign Up.' });
        }
        
        if (user.password === password) {
             res.json({ success: true, user: { name: user.name, username: user.contact } });
        } else {
             res.status(401).json({ success: false, message: 'Invalid password.' });
        }
    } catch (err) {
         console.error(err);
         res.status(500).json({ success: false, message: 'Server error during login' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

