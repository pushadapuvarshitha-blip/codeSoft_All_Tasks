// PRODUCT DATA

const products = [

    {
        id: 1,
        name: "Wireless Headphones",
        price: 1499,
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500"
    },

    {
        id: 2,
        name: "Smart Watch",
        price: 1999,
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500"
    },

    {
        id: 3,
        name: "Running Shoes",
        price: 2499,
        category: "Fashion",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500"
    },

    {
        id: 4,
        name: "Backpack",
        price: 999,
        category: "Accessories",
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500"
    },

    {
        id: 5,
        name: "Sunglasses",
        price: 799,
        category: "Accessories",
        image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500"
    },

    {
        id: 6,
        name: "Casual T-Shirt",
        price: 599,
        category: "Fashion",
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500"
    }

];


// CART DATA

let cart = JSON.parse(localStorage.getItem("cart")) || [];


// DISPLAY PRODUCTS

function displayProducts() {

    const container = document.getElementById("productContainer");

    const search = document.getElementById("search").value.toLowerCase();

    const category = document.getElementById("category").value;

    container.innerHTML = "";

    const filtered = products.filter(product => {

        const matchName = product.name.toLowerCase().includes(search);

        const matchCategory =
            category === "All" || product.category === category;

        return matchName && matchCategory;

    });

    if (filtered.length === 0) {

        container.innerHTML = "<h3>No products found!</h3>";

        return;

    }

    filtered.forEach(product => {

        container.innerHTML += `

            <div class="product-card">

                <img src="${product.image}" alt="${product.name}">

                <h3>${product.name}</h3>

                <p>₹${product.price}</p>

                <button onclick="addToCart(${product.id})">
                    Add to Cart
                </button>

            </div>

        `;

    });

}


// ADD TO CART

function addToCart(id) {

    const product = products.find(p => p.id === id);

    const existing = cart.find(item => item.id === id);

    if (existing) {

        existing.quantity++;

    } else {

        cart.push({
            ...product,
            quantity: 1
        });

    }

    saveCart();

    alert(product.name + " added to cart!");

}


// SAVE CART

function saveCart() {

    localStorage.setItem("cart", JSON.stringify(cart));

    displayCart();

}


// DISPLAY CART

function displayCart() {

    const container = document.getElementById("cartItems");

    container.innerHTML = "";

    let total = 0;

    let count = 0;

    if (cart.length === 0) {

        container.innerHTML = "<p>Your cart is empty!</p>";

    }

    cart.forEach(item => {

        total += item.price * item.quantity;

        count += item.quantity;

        container.innerHTML += `

            <div class="cart-item">

                <span>${item.name}</span>

                <span>₹${item.price}</span>

                <div>

                    <button onclick="changeQuantity(${item.id}, -1)">-</button>

                    ${item.quantity}

                    <button onclick="changeQuantity(${item.id}, 1)">+</button>

                </div>

                <button onclick="removeItem(${item.id})">
                    Remove
                </button>

            </div>

        `;

    });

    document.getElementById("total").textContent = total;

    document.getElementById("cartCount").textContent = count;

}


// CHANGE QUANTITY

function changeQuantity(id, amount) {

    const item = cart.find(p => p.id === id);

    item.quantity += amount;

    if (item.quantity <= 0) {

        cart = cart.filter(p => p.id !== id);

    }

    saveCart();

}


// REMOVE ITEM

function removeItem(id) {

    cart = cart.filter(item => item.id !== id);

    saveCart();

}


// REGISTER

function register() {

    const username = document.getElementById("newUsername").value.trim();

    const password = document.getElementById("newPassword").value;

    if (!username || !password) {

        alert("Please fill all fields!");

        return;

    }

    let users = JSON.parse(localStorage.getItem("users")) || [];

    if (users.some(u => u.username === username)) {

        alert("Username already exists!");

        return;

    }

    users.push({ username, password });

    localStorage.setItem("users", JSON.stringify(users));

    alert("Registration successful!");

    closeRegister();

    showLogin();

}


// LOGIN

function login() {

    const username = document.getElementById("username").value.trim();

    const password = document.getElementById("password").value;

    let users = JSON.parse(localStorage.getItem("users")) || [];

    const user = users.find(u =>
        u.username === username && u.password === password
    );

    if (user) {

        localStorage.setItem("loggedUser", username);

        alert("Login successful! Welcome " + username);

        closeLogin();

    } else {

        alert("Invalid username or password!");

    }

}


// LOGIN MODAL

function showLogin() {

    document.getElementById("loginModal").classList.remove("hidden");

}

function closeLogin() {

    document.getElementById("loginModal").classList.add("hidden");

}


// REGISTER MODAL

function showRegister() {

    closeLogin();

    document.getElementById("registerModal").classList.remove("hidden");

}

function closeRegister() {

    document.getElementById("registerModal").classList.add("hidden");

}


// CHECKOUT

function checkout() {

    if (cart.length === 0) {

        alert("Your cart is empty!");

        return;

    }

    if (!localStorage.getItem("loggedUser")) {

        alert("Please login before checkout!");

        showLogin();

        return;

    }

    document.getElementById("checkoutModal").classList.remove("hidden");

}


function closeCheckout() {

    document.getElementById("checkoutModal").classList.add("hidden");

}


// PLACE ORDER

function placeOrder() {

    const name = document.getElementById("customerName").value.trim();

    const address = document.getElementById("address").value.trim();

    const phone = document.getElementById("phone").value.trim();

    const payment = document.getElementById("payment").value;

    if (!name || !address || !phone) {

        alert("Please enter all delivery details!");

        return;

    }

    if (!/^\d{10}$/.test(phone)) {

        alert("Enter a valid 10-digit phone number!");

        return;

    }

    const orderTotal = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    alert(
        "Order placed successfully!\n\n" +
        "Customer: " + name +
        "\nTotal: ₹" + orderTotal +
        "\nPayment: " + payment
    );

    cart = [];

    saveCart();

    closeCheckout();

}


// INITIALIZE WEBSITE

displayProducts();

displayCart();