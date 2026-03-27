// Cart Page specific logic

document.addEventListener('DOMContentLoaded', () => {
    renderCartPage();
});

function renderCartPage() {
    const cart = JSON.parse(localStorage.getItem('vastreya_cart')) || [];
    const grid = document.getElementById('cart-grid');
    const summarySection = document.getElementById('cart-summary-section');

    if (cart.length === 0) {
        grid.innerHTML = `
            <div class="empty-cart">
                <h2>Your cart is empty</h2>
                <p style="margin: 1rem 0;">Discover luxury fabrics and designs.</p>
                <a href="browse.html" class="btn-primary">Browse Collection</a>
            </div>
        `;
        // Hide summary if empty, or show 0
        if (summarySection) summarySection.style.display = 'none';

        // Ensure header badge is updated (handled in main.js usually, but double check)
        updateCartBadge();
        return;
    }

    if (summarySection) summarySection.style.display = 'block';

    grid.innerHTML = '';
    let total = 0;

    cart.forEach(item => {
        // Calculate item total price (handle "X / meter" strings if possible or assume logic)
        // Assumption: price is a number. If it's stored as "1200", it's fine.
        // If stored as "₹ 1,200", we need to parse.

        const priceNum = parsePrice(item.price);
        const itemTotal = priceNum * item.quantity;
        total += itemTotal;

        const div = document.createElement('div');
        div.className = 'cart-item fade-in-element';
        div.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="cart-item-img">
            <div class="cart-item-details">
                <h3>${item.name}</h3>
                <div class="cart-item-price">₹ ${formatPrice(priceNum)}</div>
                <button class="remove-btn" onclick="removeFromCart('${item.id}')">Remove</button>
            </div>
            <div class="qty-actions" style="text-align: right;">
                 <div class="qty-control">
                    <button class="qty-btn" onclick="updateCartQuantity('${item.id}', -1)">-</button>
                    <span style="font-weight: 600; min-width: 20px; text-align: center;">${item.quantity}</span>
                    <button class="qty-btn" onclick="updateCartQuantity('${item.id}', 1)">+</button>
                </div>
                <div style="margin-top: 0.5rem; font-weight: bold; color: var(--color-primary-dark);">
                    ₹ ${formatPrice(itemTotal)}
                </div>
            </div>
        `;
        grid.appendChild(div);
    });

    // Update Totals
    const subtotalEl = document.getElementById('subtotal-price');
    const totalEl = document.getElementById('total-price');

    if (subtotalEl) subtotalEl.innerText = `₹ ${formatPrice(total)}`;
    if (totalEl) totalEl.innerText = `₹ ${formatPrice(total)}`;

    // Also update global badge
    updateCartBadge();
}

function updateCartQuantity(id, change) {
    let cart = JSON.parse(localStorage.getItem('vastreya_cart')) || [];
    const itemIndex = cart.findIndex(i => i.id === id);

    if (itemIndex > -1) {
        cart[itemIndex].quantity += change;
        if (cart[itemIndex].quantity <= 0) {
            cart.splice(itemIndex, 1);
        }
        localStorage.setItem('vastreya_cart', JSON.stringify(cart));
        renderCartPage();
    }
}

function removeFromCart(id) {
    let cart = JSON.parse(localStorage.getItem('vastreya_cart')) || [];
    cart = cart.filter(i => i.id !== id);
    localStorage.setItem('vastreya_cart', JSON.stringify(cart));
    renderCartPage();
}

function parsePrice(priceStr) {
    if (typeof priceStr === 'number') return priceStr;
    // Remove ₹, comma, spaces, / meter
    const clean = priceStr.toLowerCase().replace('₹', '').replace('/ meter', '').replace(/,/g, '').trim();
    return parseInt(clean) || 0;
}

function formatPrice(num) {
    return num.toLocaleString('en-IN'); // 12,000 format
}
