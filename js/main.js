// Translations
const translations = {
    en: {
        welcome: "Welcome to Vastréya",
        subtitle: "The Premium Textile Marketplace",
        loginTitle: "Login to your account",
        createAccount: "Create New Account",
        usernamePlaceholder: "Username (Mobile/Email)",
        passwordPlaceholder: "Password",
        namePlaceholder: "Full Name",
        contactPlaceholder: "Mobile Number or Email",
        loginBtn: "Login",
        signupBtn: "Sign Up",
        alreadyUser: "Already have an account? Login",
        newUser: "New to Vastréya? Create Account",
        buyerOption: "Browse Products",
        sellerOption: "Our Sellers",
        trending: "Trending Products",
        homeTitle: "Connecting Buyers & Sellers Globally",
        featuredMaterials: "Featured Materials",
        logout: "Logout",
        language: "Language"
    },
    hi: {
        welcome: "वस्त्रेया में आपका स्वागत है",
        subtitle: "प्रीमियम वस्त्र बाज़ार",
        loginTitle: "अपने खाते में लॉग इन करें",
        createAccount: "नया खाता बनाएँ",
        usernamePlaceholder: "उपयोगकर्ता नाम (मोबाइल/ईमेल)",
        passwordPlaceholder: "पासवर्ड",
        namePlaceholder: "पूरा नाम",
        contactPlaceholder: "मोबाइल नंबर या ईमेल",
        loginBtn: "लॉग इन करें",
        signupBtn: "साइन अप करें",
        alreadyUser: "क्या आपके पास पहले से खाता है? लॉग इन करें",
        newUser: "वस्त्रेया पर नए हैं? खाता बनाएँ",
        buyerOption: "उत्पाद ब्राउज़ करें",
        sellerOption: "बेचना शुरू करें",
        trending: "ट्रेंडिंग उत्पाद",
        homeTitle: "खरीदारों और विक्रेताओं को विश्व स्तर पर जोड़ना",
        featuredMaterials: "विशेष सामग्री",
        logout: "लॉग आउट",
        language: "भाषा"
    }
};

// State
let currentLang = localStorage.getItem('vastreya_lang') || 'en';

// Functions
function setLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('vastreya_lang', lang);
    updateText();
    updateLangBtn();
}

function updateText() {
    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[currentLang][key]) {
            if (el.tagName === 'INPUT') {
                el.placeholder = translations[currentLang][key];
            } else {
                el.innerText = translations[currentLang][key];
            }
        }
    });
}

function updateLangBtn() {
    const btn = document.getElementById('lang-toggle-text');
    if (btn) {
        btn.innerText = currentLang === 'en' ? 'हिन्दी' : 'English';
    }
}

function toggleLanguage() {
    const newLang = currentLang === 'en' ? 'hi' : 'en';
    setLanguage(newLang);
}

// Auth Logic (Real API)
async function handleLogin(e) {
    e.preventDefault();
    const inputs = e.target.querySelectorAll('input');
    const username = inputs[0].value;
    const password = inputs[1].value;

    try {
        const res = await fetch('/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await res.json();

        if (data.success) {
            localStorage.setItem('vastreya_user', JSON.stringify(data.user));
            window.location.href = 'index.html';
        } else {
            alert(data.message); // "No account found" or "Invalid password"
        }
    } catch (err) {
        console.error(err);
        alert('Server error. Ensure node server is running.');
    }
}

async function handleSignup(e) {
    e.preventDefault();
    const inputs = e.target.querySelectorAll('input');
    const name = inputs[0].value;
    const contact = inputs[1].value;
    const password = inputs[2].value;

    try {
        const res = await fetch('/signup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, contact, password }) // username derived from contact on server
        });
        const data = await res.json();

        if (data.success) {
            alert(data.message);
            // Switch to login tab
            document.getElementById('to-login').click();
        } else {
            alert(data.message);
        }
    } catch (err) {
        console.error(err);
        alert('Server error. Ensure node server is running.');
    }
}

function logout() {
    localStorage.removeItem('vastreya_user');
    window.location.reload();
}

function checkAuth() {
    const isLoginPage = window.location.pathname.includes('login.html');
    const userJson = localStorage.getItem('vastreya_user');
    const isUserLoggedIn = !!userJson;

    if (isUserLoggedIn && isLoginPage) {
        window.location.href = 'index.html';
    }

    // Update Header UI based on auth state
    const navLinks = document.querySelector('.nav-links');
    if (navLinks && !isLoginPage) {
        const existingAuthBtn = document.getElementById('auth-btn-li');
        if (existingAuthBtn) existingAuthBtn.remove();

        const li = document.createElement('li');
        li.id = 'auth-btn-li';

        if (isUserLoggedIn) {
            li.innerHTML = `<button onclick="logout()" class="btn-outline" style="padding: 0.5rem 1rem;" data-i18n="logout">${translations[currentLang].logout}</button>`;
        } else {
            li.innerHTML = `<a href="login.html" class="btn-primary" style="padding: 0.5rem 1rem; text-decoration:none;" data-i18n="loginBtn">${translations[currentLang].loginBtn}</a>`;
        }
        navLinks.appendChild(li);
    }
}

// Init
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    updateText();

    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
        langBtn.addEventListener('click', toggleLanguage);
        updateLangBtn();
    }
});

// Global Typewriter Effect
function initTypewriter(elementId, text, subtitleId = null, onComplete = null) {
    const element = document.getElementById(elementId);
    if (!element) return;

    element.textContent = ''; // Clear initial
    element.classList.add('typewriter-text'); // Ensure class exists

    let i = 0;
    function type() {
        if (i < text.length) {
            element.classList.add('typing');
            element.textContent += text.charAt(i);
            i++;
            setTimeout(type, Math.random() * 50 + 50);
        } else {
            element.style.borderRight = "none"; // Stop blinking
            if (subtitleId) {
                const sub = document.getElementById(subtitleId);
                if (sub) sub.classList.add('visible');
            }
            if (onComplete) onComplete();
        }
    }

    // Start after small delay
    setTimeout(type, 500);
}

