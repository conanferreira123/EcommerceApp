document.addEventListener("DOMContentLoaded", () => {
    const customerId = localStorage.getItem("customerId");
    const customerName = localStorage.getItem("customerName");

    // Display user info or redirect if not logged in
    const userGreeting = document.getElementById("user-greeting");
    if (userGreeting && customerName) {
        userGreeting.textContent = `Welcome, ${customerName}`;
    }

    const logoutBtn = document.getElementById("logout-btn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
            localStorage.clear();
            window.location.href = "login.html";
        });
    }

    loadProducts();
    loadCartSummary();
});

async function loadProducts() {
    const grid = document.getElementById("product-grid");
    const noProducts = document.getElementById("no-products");

    try {
        const products = await apiRequest("/products/");

        if (!products || products.length === 0) {
            if (noProducts) noProducts.style.display = "block";
            if (grid) grid.innerHTML = "";
            return;
        }

        if (noProducts) noProducts.style.display = "none";

        let html = "";
        products.forEach(p => {
            const isAvailable = p.is_available && p.stock > 0;
            const stockBadge = isAvailable
                ? `<span class="stock in-stock">In Stock (${p.stock})</span>`
                : `<span class="stock out-stock">Out of Stock</span>`;

            html += `
                <div class="product-card">
                    <div class="product-body">
                        <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                            <h3 class="product-title">${p.name}</h3>
                            ${stockBadge}
                        </div>
                        <p class="product-description">Category: <strong>${p.category}</strong></p>
                        <div class="product-price">$${parseFloat(p.price).toFixed(2)}</div>
                        
                        ${isAvailable ? `
                            <div style="display:flex; gap:10px; align-items:center; margin-top:10px;">
                                <label style="font-size:0.85rem; color:var(--text-secondary);">Qty:</label>
                                <input type="number" id="qty-${p.id}" class="qty-input" value="1" min="1" max="${p.stock}">
                                <button class="add-cart" style="margin-top:0;" onclick="handleAddToCart(${p.id})">Add to Cart</button>
                            </div>
                        ` : `
                            <button class="add-cart" style="margin-top:10px; opacity:0.5; cursor:not-allowed;" disabled>Unavailable</button>
                        `}
                    </div>
                </div>
            `;
        });

        if (grid) grid.innerHTML = html;

    } catch (err) {
        console.error("Error loading products:", err);
    }
}

async function handleAddToCart(productId) {
    const customerId = localStorage.getItem("customerId");
    if (!customerId) {
        alert("Please login first.");
        window.location.href = "login.html";
        return;
    }

    const qtyInput = document.getElementById(`qty-${productId}`);
    const quantity = qtyInput ? parseInt(qtyInput.value) || 1 : 1;

    const result = await apiRequest("/cart/add/", "POST", {
        customer_id: customerId,
        product_id: productId,
        quantity: quantity
    });

    if (result.success) {
        alert(result.message);
        loadCartSummary();
    } else {
        alert(result.message || "Failed to add product to cart.");
    }
}

async function loadCartSummary() {
    const customerId = localStorage.getItem("customerId");
    const summaryElem = document.getElementById("cart-summary");
    if (!customerId || !summaryElem) return;

    try {
        const cart = await apiRequest(`/cart/?customer_id=${customerId}`);
        if (cart) {
            summaryElem.textContent = `${cart.total_items || 0} Items | $${parseFloat(cart.total_price || 0).toFixed(2)}`;
        }
    } catch (err) {
        console.error("Error fetching cart summary:", err);
    }
}