
/* =========================================
   CHRONOVA - LUXURY WATCH STORE
   Complete Frontend Functionality
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    "use strict";

    // =====================================
    // 1. ELEMENTS
    // =====================================

    const $ = (selector, parent = document) =>
        parent.querySelector(selector);

    const $$ = (selector, parent = document) =>
        [...parent.querySelectorAll(selector)];

    const productGrid = $("#productGrid");
    const cartDrawer = $("#cartDrawer");
    const wishlistDrawer = $("#wishlistDrawer");
    const cartItems = $("#cartItems");
    const wishlistItems = $("#wishlistItems");
    const pageOverlay = $("#pageOverlay");

    const cartCount = $("#cartCount");
    const wishlistCount = $("#wishlistCount");

    const cartSubtotal = $("#cartSubtotal");
    const checkoutTotal = $("#checkoutTotal");

    const productModal = $("#productModal");
    const checkoutModal = $("#checkoutModal");

    const toast = $("#toast");
    const toastMessage = $("#toastMessage");

    // =====================================
    // 2. PRODUCT DATABASE
    // =====================================

    const products = [
        {
            id: 1,
            name: "Royal Gold",
            category: "men",
            price: 12999,
            oldPrice: 16999,
            image: "watch-1.jpg",
            rating: 4.8,
            description: "An elegant gold timepiece designed for those who appreciate timeless luxury."
        },
        {
            id: 2,
            name: "Midnight Black",
            category: "men",
            price: 9999,
            oldPrice: 12999,
            image: "watch-2.jpg",
            rating: 4.7,
            description: "A bold black design that brings sophistication to your everyday style."
        },
        {
            id: 3,
            name: "Elegance Rose",
            category: "women",
            price: 11499,
            oldPrice: 14999,
            image: "watch-3.jpg",
            rating: 4.9,
            description: "A beautiful rose-inspired timepiece crafted for modern elegance."
        },
        {
            id: 4,
            name: "Classic Silver",
            category: "classic",
            price: 8499,
            oldPrice: 10999,
            image: "watch-4.jpg",
            rating: 4.6,
            description: "A timeless silver watch with a clean and refined appearance."
        },
        {
            id: 5,
            name: "Golden Heritage",
            category: "men",
            price: 15999,
            oldPrice: 19999,
            image: "watch-5.jpg",
            rating: 4.9,
            description: "A premium statement watch inspired by traditional luxury."
        },
        {
            id: 6,
            name: "Diamond Aura",
            category: "women",
            price: 18999,
            oldPrice: 22999,
            image: "watch-6.jpg",
            rating: 4.8,
            description: "A sophisticated statement piece with a distinctive luxury aesthetic."
        },
        {
            id: 7,
            name: "Ocean Blue",
            category: "men",
            price: 10999,
            oldPrice: 13999,
            image: "watch-7.jpg",
            rating: 4.7,
            description: "Inspired by the ocean, this watch combines bold style and elegance."
        },
        {
            id: 8,
            name: "Vintage Classic",
            category: "classic",
            price: 7999,
            oldPrice: 9999,
            image: "watch-8.jpg",
            rating: 4.6,
            description: "A vintage-inspired design that never goes out of style."
        },
        {
            id: 9,
            name: "Royal Chronograph",
            category: "men",
            price: 21999,
            oldPrice: 26999,
            image: "watch-9.jpg",
            rating: 4.9,
            description: "A signature chronograph-inspired timepiece for a distinguished look."
        }
    ];

    // =====================================
    // 3. STORAGE
    // =====================================

    function loadStorage(key, fallback) {
        try {
            const value = JSON.parse(localStorage.getItem(key));
            return value ?? fallback;
        } catch (error) {
            console.warn("Storage could not be loaded:", key);
            return fallback;
        }
    }

    let cart = loadStorage("chronova_cart", []);
    let wishlist = loadStorage("chronova_wishlist", []);

    let activeCategory = "all";
    let searchTerm = "";
    let sortType = "featured";
    let selectedProduct = null;
    let toastTimer = null;

    function saveStorage() {
        localStorage.setItem("chronova_cart", JSON.stringify(cart));
        localStorage.setItem("chronova_wishlist", JSON.stringify(wishlist));
    }

    function formatPrice(price) {
        return "₹" + Number(price).toLocaleString("en-IN");
    }

    function getProduct(id) {
        return products.find(product => product.id === Number(id));
    }

    // =====================================
    // 4. TOAST NOTIFICATIONS
    // =====================================

    function showToast(message, type = "success") {

        if (!toast) return;

        clearTimeout(toastTimer);

        toastMessage.textContent = message;

        const icon = $("i", toast);

        if (icon) {
            icon.className = type === "error"
                ? "fa-solid fa-circle-exclamation"
                : "fa-solid fa-circle-check";
        }

        toast.classList.add("show");

        toastTimer = setTimeout(() => {
            toast.classList.remove("show");
        }, 2800);
    }

    // =====================================
    // 5. OVERLAY AND DRAWERS
    // =====================================

    function updateOverlay() {

        const isOpen =
            cartDrawer.classList.contains("active") ||
            wishlistDrawer.classList.contains("active") ||
            $("#navbar").classList.contains("active");

        pageOverlay.classList.toggle("active", isOpen);

        document.body.classList.toggle("drawer-open", isOpen);
    }

    function closeDrawers() {

        cartDrawer.classList.remove("active");
        wishlistDrawer.classList.remove("active");
        $("#navbar").classList.remove("active");

        cartDrawer.setAttribute("aria-hidden", "true");
        wishlistDrawer.setAttribute("aria-hidden", "true");

        updateOverlay();
    }

    function openDrawer(drawer) {

        closeDrawers();

        drawer.classList.add("active");
        drawer.setAttribute("aria-hidden", "false");

        updateOverlay();
    }

    $("#cartToggle").addEventListener("click", () => {
        renderCart();
        openDrawer(cartDrawer);
    });

    $("#wishlistToggle").addEventListener("click", () => {
        renderWishlist();
        openDrawer(wishlistDrawer);
    });

    $$("[data-close-drawer]").forEach(button => {
        button.addEventListener("click", closeDrawers);
    });

    pageOverlay.addEventListener("click", closeDrawers);

    // =====================================
    // 6. MOBILE NAVIGATION
    // =====================================

    const menuToggle = $("#menuToggle");
    const navbar = $("#navbar");

    menuToggle.addEventListener("click", () => {

        if (navbar.classList.contains("active")) {
            closeDrawers();
        } else {
            closeDrawers();
            navbar.classList.add("active");
            updateOverlay();
        }

    });

    $$(".nav-link").forEach(link => {
        link.addEventListener("click", () => {

            closeDrawers();

            $$(".nav-link").forEach(item => {
                item.classList.remove("active");
            });

            link.classList.add("active");

        });
    });

    // =====================================
    // 7. CART FUNCTIONALITY
    // =====================================

    function addToCart(id) {

        const product = getProduct(id);

        if (!product) return;

        const existingItem = cart.find(
            item => item.id === product.id
        );

        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({
                id: product.id,
                quantity: 1
            });
        }

        saveStorage();
        updateCounts();
        renderCart();

        showToast(product.name + " added to your bag!");
    }

    function removeFromCart(id) {

        cart = cart.filter(item => item.id !== Number(id));

        saveStorage();
        updateCounts();
        renderCart();

        showToast("Item removed from your bag.");
    }

    function changeQuantity(id, amount) {

        const item = cart.find(
            item => item.id === Number(id)
        );

        if (!item) return;

        item.quantity += amount;

        if (item.quantity <= 0) {
            removeFromCart(id);
            return;
        }

        saveStorage();
        updateCounts();
        renderCart();
    }

    function getCartTotal() {

        return cart.reduce((total, item) => {

            const product = getProduct(item.id);

            return product
                ? total + product.price * item.quantity
                : total;

        }, 0);
    }

    function renderCart() {

        if (!cart.length) {

            cartItems.innerHTML = `
                <div class="empty-state">
                    <i class="fa-solid fa-bag-shopping"></i>
                    <h3>Your bag is empty</h3>
                    <p>Discover your next favourite timepiece.</p>
                    <button class="btn btn-gold"
                        data-close-drawer>
                        Continue Shopping
                    </button>
                </div>
            `;

        } else {

            cartItems.innerHTML = cart.map(item => {

                const product = getProduct(item.id);

                if (!product) return "";

                return `
                    <div class="cart-item">

                        <img
                            src="${product.image}"
                            alt="${product.name}"
                        >

                        <div>

                            <h4>${product.name}</h4>

                            <p>${formatPrice(product.price)}</p>

                            <div class="cart-quantity">

                                <button
                                    data-action="decrease"
                                    data-id="${product.id}"
                                    aria-label="Decrease quantity">
                                    −
                                </button>

                                <span>${item.quantity}</span>

                                <button
                                    data-action="increase"
                                    data-id="${product.id}"
                                    aria-label="Increase quantity">
                                    +
                                </button>

                            </div>

                        </div>

                        <button
                            data-action="remove-cart"
                            data-id="${product.id}"
                            aria-label="Remove ${product.name}">
                            <i class="fa-solid fa-trash"></i>
                        </button>

                    </div>
                `;

            }).join("");

        }

        cartSubtotal.textContent = formatPrice(getCartTotal());

        checkoutTotal.textContent = formatPrice(getCartTotal());

        $("#checkoutButton").disabled = cart.length === 0;

        $("#checkoutButton").style.opacity =
            cart.length === 0 ? "0.5" : "1";

    }

    // =====================================
    // 8. WISHLIST FUNCTIONALITY
    // =====================================

    function toggleWishlist(id) {

        const product = getProduct(id);

        if (!product) return;

        const exists = wishlist.includes(product.id);

        if (exists) {

            wishlist = wishlist.filter(
                item => item !== product.id
            );

            showToast(product.name + " removed from wishlist.");

        } else {

            wishlist.push(product.id);

            showToast(product.name + " added to wishlist!");

        }

        saveStorage();
        updateCounts();
        renderWishlist();
        updateWishlistButtons();
    }

    function removeFromWishlist(id) {

        wishlist = wishlist.filter(
            item => item !== Number(id)
        );

        saveStorage();
        updateCounts();
        renderWishlist();
        updateWishlistButtons();

        showToast("Removed from wishlist.");
    }

    function updateWishlistButtons() {

        $$(".wishlist-btn").forEach(button => {

            const id = Number(button.dataset.id);

            const active = wishlist.includes(id);

            button.classList.toggle("active", active);

            button.innerHTML = active
                ? '<i class="fa-solid fa-heart"></i>'
                : '<i class="fa-regular fa-heart"></i>';

        });

    }

    function renderWishlist() {

        if (!wishlist.length) {

            wishlistItems.innerHTML = `
                <div class="empty-state">
                    <i class="fa-regular fa-heart"></i>
                    <h3>Your wishlist is empty</h3>
                    <p>Save your favourite watches here.</p>
                </div>
            `;

            return;
        }

        wishlistItems.innerHTML = wishlist.map(id => {

            const product = getProduct(id);

            if (!product) return "";

            return `
                <div class="wishlist-item">

                    <img
                        src="${product.image}"
                        alt="${product.name}"
                    >

                    <div>

                        <h4>${product.name}</h4>

                        <p>${formatPrice(product.price)}</p>

                        <button
                            data-action="wishlist-cart"
                            data-id="${product.id}">
                            Add to Bag
                        </button>

                    </div>

                    <button
                        data-action="remove-wishlist"
                        data-id="${product.id}"
                        aria-label="Remove ${product.name}">
                        <i class="fa-solid fa-trash"></i>
                    </button>

                </div>
            `;

        }).join("");

    }

    // =====================================
    // 9. UPDATE COUNTS
    // =====================================

    function updateCounts() {

        const totalItems = cart.reduce(
            (total, item) => total + item.quantity,
            0
        );

        cartCount.textContent = totalItems;

        wishlistCount.textContent = wishlist.length;

        updateWishlistButtons();

    }

    // =====================================
    // 10. PRODUCT BUTTONS
    // =====================================

    productGrid.addEventListener("click", event => {

        const addButton = event.target.closest(".quick-add");

        const wishButton = event.target.closest(".wishlist-btn");

        if (addButton) {

            addToCart(addButton.dataset.id);

            return;
        }

        if (wishButton) {

            toggleWishlist(wishButton.dataset.id);

            return;
        }

        const productCard = event.target.closest(".product-card");

        if (productCard && !event.target.closest("button")) {

            openProductModal(productCard.dataset.id);

        }

    });

    // =====================================
    // 11. CATEGORY FILTERS
    // =====================================

    $$(".filter-btn").forEach(button => {

        button.addEventListener("click", () => {

            $$(".filter-btn").forEach(btn => {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            activeCategory = button.dataset.filter;

            renderProducts();

        });

    });

    // =====================================
    // 12. SEARCH
    // =====================================

    const searchPanel = $("#searchPanel");
    const searchInput = $("#searchInput");

    $("#searchToggle").addEventListener("click", () => {

        searchPanel.classList.toggle("active");

        if (searchPanel.classList.contains("active")) {
            searchInput.focus();
        }

    });

    $("#searchClose").addEventListener("click", () => {

        searchPanel.classList.remove("active");

        searchInput.value = "";
        searchTerm = "";

        renderProducts();

    });

    searchInput.addEventListener("input", () => {

        searchTerm = searchInput.value.trim().toLowerCase();

        renderProducts();

        document.querySelector("#featured").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    });

    // =====================================
    // 13. SORT PRODUCTS
    // =====================================

    $("#sortSelect").addEventListener("change", event => {

        sortType = event.target.value;

        renderProducts();

    });

    // =====================================
    // 14. RENDER PRODUCTS
    // =====================================

    function renderProducts() {

        let filtered = [...products];

        if (activeCategory !== "all") {

            filtered = filtered.filter(product =>
                product.category === activeCategory
            );

        }

        if (searchTerm) {

            filtered = filtered.filter(product => {

                return (
                    product.name.toLowerCase().includes(searchTerm) ||
                    product.category.toLowerCase().includes(searchTerm)
                );

            });

        }

        if (sortType === "low-high") {

            filtered.sort((a, b) => a.price - b.price);

        } else if (sortType === "high-low") {

            filtered.sort((a, b) => b.price - a.price);

        } else if (sortType === "name") {

            filtered.sort((a, b) =>
                a.name.localeCompare(b.name)
            );

        }

        if (!filtered.length) {

            productGrid.innerHTML = `
                <div class="empty-state" style="grid-column:1/-1">
                    <i class="fa-solid fa-magnifying-glass"></i>
                    <h3>No watches found</h3>
                    <p>Try another search or category.</p>
                </div>
            `;

            return;
        }

        productGrid.innerHTML = filtered.map(product => {

            const active = wishlist.includes(product.id);

            return `
                <article
                    class="product-card"
                    data-id="${product.id}"
                    data-name="${product.name}"
                    data-category="${product.category}"
                    data-price="${product.price}">

                    <div class="product-image">

                        <span class="product-tag">
                            CHRONOVA
                        </span>

                        <button
                            class="wishlist-btn ${active ? "active" : ""}"
                            data-id="${product.id}"
                            aria-label="Add ${product.name} to wishlist">

                            <i class="${active
                                ? "fa-solid"
                                : "fa-regular"} fa-heart"></i>

                        </button>

                        <img
                            src="${product.image}"
                            alt="${product.name}"
                            loading="lazy">

                        <button
                            class="quick-add"
                            data-id="${product.id}">

                            <i class="fa-solid fa-bag-shopping"></i>
                            Add to Cart

                        </button>

                    </div>

                    <div class="product-details">

                        <span class="product-category">
                            ${product.category.toUpperCase()} COLLECTION
                        </span>

                        <h3>${product.name}</h3>

                        <div class="product-rating">
                            <span>★★★★★</span>
                            <small>${product.rating}/5</small>
                        </div>

                        <div class="product-price">

                            <strong>${formatPrice(product.price)}</strong>

                            <del>${formatPrice(product.oldPrice)}</del>

                        </div>

                    </div>

                </article>
            `;

        }).join("");

    }

    // =====================================
    // 15. VIEW ALL PRODUCTS
    // =====================================

    $("#viewAllProducts").addEventListener("click", () => {

        activeCategory = "all";
        searchTerm = "";
        sortType = "featured";

        searchInput.value = "";
        $("#sortSelect").value = "featured";

        $$(".filter-btn").forEach(button => {

            button.classList.toggle(
                "active",
                button.dataset.filter === "all"
            );

        });

        renderProducts();

        $("#products").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    });

    // =====================================
    // 16. PRODUCT MODAL
    // =====================================

    function openProductModal(id) {

        const product = getProduct(id);

        if (!product) return;

        selectedProduct = product;

        $("#modalImage").src = product.image;
        $("#modalImage").alt = product.name;

        $("#modalName").textContent = product.name;

        $("#modalPrice").textContent =
            formatPrice(product.price);

        $("#modalWishlist").innerHTML =
            wishlist.includes(product.id)
                ? '<i class="fa-solid fa-heart"></i>'
                : '<i class="fa-regular fa-heart"></i>';

        productModal.classList.add("active");

        productModal.setAttribute("aria-hidden", "false");

        document.body.classList.add("drawer-open");

    }

    function closeProductModal() {

        productModal.classList.remove("active");

        productModal.setAttribute("aria-hidden", "true");

        document.body.classList.remove("drawer-open");

    }

    $("#modalClose").addEventListener("click", closeProductModal);

    productModal.addEventListener("click", event => {

        if (event.target === productModal) {
            closeProductModal();
        }

    });

    $("#modalAddToCart").addEventListener("click", () => {

        if (!selectedProduct) return;

        addToCart(selectedProduct.id);

        closeProductModal();

    });

    $("#modalWishlist").addEventListener("click", () => {

        if (!selectedProduct) return;

        toggleWishlist(selectedProduct.id);

        $("#modalWishlist").innerHTML =
            wishlist.includes(selectedProduct.id)
                ? '<i class="fa-solid fa-heart"></i>'
                : '<i class="fa-regular fa-heart"></i>';

    });

    // =====================================
    // 17. CART EVENT DELEGATION
    // =====================================

    cartItems.addEventListener("click", event => {

        const button = event.target.closest("[data-action]");

        if (!button) return;

        const id = Number(button.dataset.id);

        const action = button.dataset.action;

        if (action === "increase") {
            changeQuantity(id, 1);
        }

        if (action === "decrease") {
            changeQuantity(id, -1);
        }

        if (action === "remove-cart") {
            removeFromCart(id);
        }

    });

    // =====================================
    // 18. WISHLIST EVENT DELEGATION
    // =====================================

    wishlistItems.addEventListener("click", event => {

        const button = event.target.closest("[data-action]");

        if (!button) return;

        const id = Number(button.dataset.id);

        const action = button.dataset.action;

        if (action === "remove-wishlist") {

            removeFromWishlist(id);

        }

        if (action === "wishlist-cart") {

            addToCart(id);

        }

    });

    // =====================================
    // 19. CHECKOUT
    // =====================================

    const checkoutButton = $("#checkoutButton");

    checkoutButton.addEventListener("click", () => {

        if (!cart.length) {

            showToast("Your shopping bag is empty.", "error");

            return;
        }

        closeDrawers();

        checkoutTotal.textContent = formatPrice(getCartTotal());

        checkoutModal.classList.add("active");

        checkoutModal.setAttribute("aria-hidden", "false");

        document.body.classList.add("drawer-open");

    });

    function closeCheckout() {

        checkoutModal.classList.remove("active");

        checkoutModal.setAttribute("aria-hidden", "true");

        document.body.classList.remove("drawer-open");

    }

    $("#checkoutClose").addEventListener("click", closeCheckout);

    checkoutModal.addEventListener("click", event => {

        if (event.target === checkoutModal) {
            closeCheckout();
        }

    });

    $("#checkoutForm").addEventListener("submit", event => {

        event.preventDefault();

        if (!cart.length) {

            showToast("Your shopping bag is empty.", "error");

            return;
        }

        const customer = {

            name: $("#customerName").value.trim(),

            email: $("#customerEmail").value.trim(),

            phone: $("#customerPhone").value.trim(),

            address: $("#customerAddress").value.trim()

        };

        const order = {

            orderId: "CHR-" + Date.now(),

            customer: customer,

            items: cart.map(item => {

                const product = getProduct(item.id);

                return {

                    id: item.id,

                    name: product.name,

                    price: product.price,

                    quantity: item.quantity

                };

            }),

            total: getCartTotal(),

            date: new Date().toISOString(),

            status: "Demo Order"

        };

        // Store demo order locally.

        const orders = loadStorage("chronova_orders", []);

        orders.push(order);

        localStorage.setItem(
            "chronova_orders",
            JSON.stringify(orders)
        );

        // Empty the shopping cart.

        cart = [];

        saveStorage();

        updateCounts();

        renderCart();

        $("#checkoutForm").reset();

        $("#checkoutMessage").innerHTML = `
            <div style="
                margin-top:20px;
                padding:20px;
                background:#f2f8f1;
                color:#27632a;
                text-align:center;
                line-height:1.8;
            ">
                <i class="fa-solid fa-circle-check"
                   style="font-size:30px"></i>

                <h3>Demo Order Successful!</h3>

                <p>Thank you, ${escapeHTML(customer.name)}.</p>

                <p>Order ID: ${order.orderId}</p>

                <p>Total: ${formatPrice(order.total)}</p>

                <small>
                    This was a simulated order.
                    No payment was collected.
                </small>
            </div>
        `;

        showToast("Demo order placed successfully!");

    });

    // =====================================
    // 20. NEWSLETTER
    // =====================================

    $("#newsletterForm").addEventListener("submit", event => {

        event.preventDefault();

        const email = $("#newsletterEmail").value.trim();

        if (!email) return;

        const emails = loadStorage("chronova_newsletter", []);

        if (emails.includes(email.toLowerCase())) {

            $("#newsletterMessage").textContent =
                "You are already subscribed!";

            return;

        }

        emails.push(email.toLowerCase());

        localStorage.setItem(
            "chronova_newsletter",
            JSON.stringify(emails)
        );

        $("#newsletterMessage").textContent =
            "Thank you! You have joined the CHRONOVA circle.";

        $("#newsletterForm").reset();

    });

    // =====================================
    // 21. BACK TO TOP
    // =====================================

    const backToTop = $("#backToTop");

    window.addEventListener("scroll", () => {

        backToTop.classList.toggle(
            "show",
            window.scrollY > 400
        );

    }, { passive: true });

    backToTop.addEventListener("click", () => {

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });

    // =====================================
    // 22. NAVIGATION ACTIVE STATE
    // =====================================

    const sections = $$("main section[id]");

    const observer = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (!entry.isIntersecting) return;

            const id = entry.target.id;

            $$(".nav-link").forEach(link => {

                link.classList.toggle(
                    "active",
                    link.getAttribute("href") === "#" + id
                );

            });

        });

    }, {
        threshold: 0.25,
        rootMargin: "-80px 0px -30% 0px"
    });

    sections.forEach(section => observer.observe(section));

    // =====================================
    // 23. CURRENT YEAR
    // =====================================

    $("#currentYear").textContent = new Date().getFullYear();

    // =====================================
    // 24. HTML ESCAPING
    // =====================================

    function escapeHTML(value) {

        return String(value).replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);

    }

    // =====================================
    // 25. KEYBOARD CONTROLS
    // =====================================

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            closeDrawers();

            closeProductModal();

            closeCheckout();

            searchPanel.classList.remove("active");

        }

    });

    // =====================================
    // 26. INITIALIZATION
    // =====================================

    function initializeWebsite() {

        renderCart();

        renderWishlist();

        updateCounts();

        renderProducts();

        closeDrawers();

        console.log(
            "%c CHRONOVA ",
            "background:#c9a45c;color:#101010;font-size:20px;font-weight:bold;padding:10px;"
        );

        console.log(
            "Luxury Watch Store | ECHOX Demo Project"
        );

        console.log(
            "Website initialized successfully."
        );

    }

    initializeWebsite();

});
