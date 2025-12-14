const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');
const csv = require('csv-parser');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;
const path = require('path');

const app = express();
const PORT = 3000;
const CSV_FILE = 'users.csv';

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('.'));

// Ensure CSV exists
if (!fs.existsSync(CSV_FILE)) {
    const writer = createCsvWriter({
        path: CSV_FILE,
        header: [
            { id: 'username', title: 'username' },
            { id: 'password', title: 'password' },
            { id: 'name', title: 'name' },
            { id: 'contact', title: 'contact' }
        ]
    });
    writer.writeRecords([]).then(() => console.log('Created users.csv'));
}

const csvWriter = createCsvWriter({
    path: CSV_FILE,
    header: [
        { id: 'username', title: 'username' },
        { id: 'password', title: 'password' },
        { id: 'name', title: 'name' },
        { id: 'contact', title: 'contact' }
    ],
    append: true
});

// Helpers
const readUsers = () => {
    return new Promise((resolve, reject) => {
        const users = [];
        fs.createReadStream(CSV_FILE)
            .pipe(csv())
            .on('data', (row) => users.push(row))
            .on('end', () => resolve(users))
            .on('error', (err) => reject(err));
    });
};

// Routes
app.post('/signup', async (req, res) => {
    const { username, password, name, contact } = req.body;

    // Simple validation (username is basically contact or email in this design, but let's stick to the form)
    // The form sends: name, contact(mobile/email), password. 
    // We will use 'contact' as the unique identifier/username for simplicity or generate one.
    // Let's assume the user inputs a 'username' in the login form, so we need a username field in signup.
    // Wait, the signup form has: Name, Mobile/Email, Password. It DOES NOT have a separate username field.
    // So 'contact' will be the username.

    const users = await readUsers();
    const exists = users.find(u => u.username === contact);

    if (exists) {
        return res.status(400).json({ success: false, message: 'User already exists. Please Login.' });
    }

    const newUser = {
        username: contact, // Using contact as username
        password: password,
        name: name,
        contact: contact
    };

    await csvWriter.writeRecords([newUser]);
    res.json({ success: true, message: 'Account created successfully!' });
});

app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    const users = await readUsers();

    // In our signup logic, username = contact.
    const user = users.find(u => u.username === username && u.password === password);

    if (user) {
        res.json({ success: true, user: { name: user.name, username: user.username } });
    } else {
        // Initally check if user exists at all
        const userExists = users.find(u => u.username === username);
        if (!userExists) {
            res.status(404).json({ success: false, message: 'No account found. Please Sign Up.' });
        } else {
            res.status(401).json({ success: false, message: 'Invalid password.' });
        }
    }
});

// Get all sellers
app.get('/sellers', (req, res) => {
    const results = [];
    fs.createReadStream('sellers.csv')
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', () => {
            res.json(results);
        });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

