// State
let cart = [];
let favorites = [];
let currentFilter = 'all';

// DOM Elements
const cartBadge = document.querySelector('.cart-badge');
const cartSection = document.getElementById('cart-section');
const cartItems = document.getElementById('cart-items');
const cartTotal = document.getElementById('cart-total');
const productSections = document.querySelectorAll('.products-section');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupCategoryFilters();
    setupSidebarNavigation();
    setupAddToCart();
    setupWishlist();
    setupCartButton();
});

// Category Filters
function setupCategoryFilters() {
    const categoryItems = document.querySelectorAll('.category-item');
    categoryItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const category = item.dataset.category;

            // Update active state
            categoryItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');

            // Filter products
            filterProducts(category);
        });
    });
}

function filterProducts(category) {
    const allProducts = document.querySelectorAll('.product-card');
    allProducts.forEach(product => {
        const productCategory = product.querySelector('.product-category').textContent;
        if (category === 'all' || productCategory === category) {
            product.classList.remove('hidden');
        } else {
            product.classList.add('hidden');
        }
    });

    // Show/hide sections based on visible products
    productSections.forEach(section => {
        const visibleProducts = section.querySelectorAll('.product-card:not(.hidden)');
        if (visibleProducts.length > 0) {
            section.style.display = 'block';
        } else {
            section.style.display = 'none';
        }
    });
}

// Sidebar Navigation
function setupSidebarNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const filter = item.dataset.filter;

            // Update active state
            navItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');

            if (filter === 'favorites') {
                showFavorites();
            } else if (filter === 'all') {
                showAllProducts();
            }
        });
    });
}

function showAllProducts() {
    // Reset category filter
    document.querySelectorAll('.category-item').forEach(i => i.classList.remove('active'));
    document.querySelector('.category-item[data-category="all"]').classList.add('active');

    // Show all products
    document.querySelectorAll('.product-card').forEach(p => p.classList.remove('hidden'));

    // Show all sections
    productSections.forEach(section => section.style.display = 'block');

    // Hide cart section
    cartSection.style.display = 'none';
}

function showFavorites() {
    // Hide all products sections
    productSections.forEach(section => section.style.display = 'none');

    // Hide cart section
    cartSection.style.display = 'none';

    // Show only favorite products
    document.querySelectorAll('.product-card').forEach(product => {
        const isFavorite = product.dataset.favorite === 'true';
        if (isFavorite) {
            product.classList.remove('hidden');
        } else {
            product.classList.add('hidden');
        }
    });

    // Show sections that have favorite products
    productSections.forEach(section => {
        const visibleProducts = section.querySelectorAll('.product-card:not(.hidden)');
        if (visibleProducts.length > 0) {
            section.style.display = 'block';
        }
    });
}

// Add to Cart
function setupAddToCart() {
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', function() {
            const productCard = this.closest('.product-card');
            const productName = productCard.querySelector('.product-name').textContent;
            const productPrice = productCard.querySelector('.current-price').textContent;
            const productImage = productCard.querySelector('img').src;
            const productCategory = productCard.querySelector('.product-category').textContent;

            // Add to cart
            const existingItem = cart.find(item => item.name === productName);
            if (existingItem) {
                existingItem.quantity++;
            } else {
                cart.push({
                    name: productName,
                    price: productPrice,
                    image: productImage,
                    category: productCategory,
                    quantity: 1
                });
            }

            updateCartBadge();
            updateCartDisplay();

            // Visual feedback
            this.textContent = 'U shtua!';
            this.style.background = '#4CAF50';

            setTimeout(() => {
                this.textContent = 'Shto në shportë';
                this.style.background = '';
            }, 1500);
        });
    });
}

function updateCartBadge() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartBadge.textContent = totalItems;
}

function updateCartDisplay() {
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Shporta juaj është e zbrazët</p>';
        cartTotal.textContent = '€0.00';
        return;
    }

    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.name}">
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p>${item.price} x ${item.quantity}</p>
            </div>
            <button class="remove-from-cart" data-name="${item.name}">Hiq</button>
        </div>
    `).join('');

    // Add remove buttons functionality
    document.querySelectorAll('.remove-from-cart').forEach(button => {
        button.addEventListener('click', function() {
            const productName = this.dataset.name;
            cart = cart.filter(item => item.name !== productName);
            updateCartBadge();
            updateCartDisplay();
        });
    });

    // Calculate total
    const total = cart.reduce((sum, item) => {
        const price = parseFloat(item.price.replace('€', ''));
        return sum + (price * item.quantity);
    }, 0);
    cartTotal.textContent = `€${total.toFixed(2)}`;
}

// Show Checkout Form
function showCheckoutForm() {
    if (cart.length === 0) {
        alert('Shporta juaj është e zbrazët!');
        return;
    }

    const checkoutForm = document.getElementById('checkout-form');
    checkoutForm.style.display = 'block';

    // Scroll to form
    checkoutForm.scrollIntoView({ behavior: 'smooth' });
}

// Send Order Email
function sendOrderEmail() {
    const name = document.getElementById('customer-name').value;
    const email = document.getElementById('customer-email').value;
    const phone = document.getElementById('customer-phone').value;
    const address = document.getElementById('customer-address').value;

    if (!name || !email || !phone || !address) {
        alert('Ju lutem plotësoni të gjitha fushat!');
        return;
    }

    // Create email content
    const itemsText = cart.map(item => `${item.name} - ${item.price} x ${item.quantity}`).join('\n');
    const total = cartTotal.textContent;

    const subject = encodeURIComponent('Porosi e re - Binaket Mini Shop');
    const body = encodeURIComponent(
        `Emri: ${name}\n` +
        `Email: ${email}\n` +
        `Telefoni: ${phone}\n` +
        `Adresa: ${address}\n\n` +
        `Produktet:\n${itemsText}\n\n` +
        `Totali: ${total}`
    );

    // Open email client
    window.location.href = `mailto:neron123m@gmail.com?subject=${subject}&body=${body}`;

    alert('Porosia do të dërgohet përmes klientit tuaj të email-it!');
}

// Cart Button
function setupCartButton() {
    const cartButton = document.querySelector('.cart-btn');
    cartButton.addEventListener('click', () => {
        // Hide all product sections
        productSections.forEach(section => section.style.display = 'none');

        // Show cart section
        cartSection.style.display = 'block';

        // Reset sidebar active state
        document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
    });
}

// Wishlist
function setupWishlist() {
    document.querySelectorAll('.wishlist-btn').forEach(button => {
        button.addEventListener('click', function() {
            const productCard = this.closest('.product-card');
            const svg = this.querySelector('svg');

            if (productCard.dataset.favorite === 'true') {
                productCard.dataset.favorite = 'false';
                svg.style.fill = 'none';
                svg.style.stroke = 'currentColor';
            } else {
                productCard.dataset.favorite = 'true';
                svg.style.fill = 'var(--primary-pink)';
                svg.style.stroke = 'var(--primary-pink)';
            }
        });
    });
}
