document.addEventListener("DOMContentLoaded", () => {
    const customerId = localStorage.getItem("customerId");
    const customerName = localStorage.getItem("customerName");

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

    // Toggle card fields based on payment type
    const payCash = document.getElementById("pay-cash");
    const payCard = document.getElementById("pay-card");
    const cardFields = document.getElementById("card-fields");

    if (payCash && payCard && cardFields) {
        payCash.addEventListener("change", () => {
            if (payCash.checked) cardFields.style.display = "none";
        });
        payCard.addEventListener("change", () => {
            if (payCard.checked) cardFields.style.display = "block";
        });
    }

    loadCart();
});

// Load Cart Function
async function loadCart() {
    const customerId = localStorage.getItem("customerId");
    if (!customerId) {
        alert("Please login to view your cart.");
        window.location.href = "login.html";
        return;
    }

    const cartContainer = document.getElementById("cart-container");
    const emptyCart = document.getElementById("empty-cart");
    const tbody = document.getElementById("cart-items");

    try {
        const cart = await apiRequest(`/cart/?customer_id=${customerId}`);

        if (!cart || !cart.items || cart.items.length === 0) {
            if (cartContainer) cartContainer.style.display = "none";
            if (emptyCart) emptyCart.style.display = "block";
            return;
        }

        if (cartContainer) cartContainer.style.display = "block";
        if (emptyCart) emptyCart.style.display = "none";

        let html = "";
        cart.items.forEach(item => {
            html += `
                <tr>
                    <td style="font-weight:600;">${item.product_name}</td>
                    <td style="color:var(--text-secondary);">${item.product_category}</td>
                    <td>$${parseFloat(item.product_price).toFixed(2)}</td>
                    <td>
                        <input type="number" class="quantity-input" value="${item.quantity}" min="1" onchange="updateQuantity(${item.product_id}, this.value)">
                    </td>
                    <td style="font-weight:600; color:var(--accent-blue);">$${parseFloat(item.cost).toFixed(2)}</td>
                    <td style="text-align:right;">
                        <button class="btn btn-danger" style="padding: 0.3rem 0.75rem; font-size: 0.8rem;" onclick="removeItem(${item.product_id})">Remove</button>
                    </td>
                </tr>
            `;
        });

        if (tbody) tbody.innerHTML = html;

        document.getElementById("total-items").textContent = cart.total_items;
        document.getElementById("total-price").textContent = `$${parseFloat(cart.total_price).toFixed(2)}`;

    } catch (err) {
        console.error("Error loading cart:", err);
    }
}

// Update Quantity
async function updateQuantity(productId, quantity) {
    const customerId = localStorage.getItem("customerId");
    if (!customerId) return;

    const result = await apiRequest("/cart/update/", "POST", {
        customer_id: customerId,
        product_id: productId,
        quantity: parseInt(quantity) || 1
    });

    if (result.success) {
        loadCart();
    } else {
        alert(result.message || "Failed to update quantity.");
        loadCart();
    }
}

// Remove Item
async function removeItem(productId) {
    const customerId = localStorage.getItem("customerId");
    if (!customerId) return;

    const result = await apiRequest("/cart/remove/", "POST", {
        customer_id: customerId,
        product_id: productId
    });

    if (result.success) {
        loadCart();
    } else {
        alert(result.message || "Failed to remove item.");
    }
}

// Clear Cart
async function clearCart() {
    const customerId = localStorage.getItem("customerId");
    if (!customerId) return;

    if (!confirm("Are you sure you want to clear your cart?")) return;

    const result = await apiRequest("/cart/clear/", "POST", {
        customer_id: customerId
    });

    if (result.success) {
        loadCart();
    } else {
        alert(result.message || "Failed to clear cart.");
    }
}

// Direct Buy / Checkout inside Cart Page
async function buyCartItems() {
    const customerId = localStorage.getItem("customerId");
    if (!customerId) {
        alert("Please login first.");
        window.location.href = "login.html";
        return;
    }

    const paymentType = document.querySelector('input[name="payment_type"]:checked')?.value || "Cash";
    let cardNumber = "";
    let holderName = "";

    if (paymentType === "Card") {
        holderName = document.getElementById("card-holder")?.value.trim() || "";
        cardNumber = document.getElementById("card-num")?.value.trim() || "";

        if (!holderName || !cardNumber || cardNumber.length < 12) {
            alert("Please enter a valid cardholder name and card number (at least 12 digits).");
            return;
        }
    }

    const buyBtn = document.getElementById("buy-now-btn");
    if (buyBtn) {
        buyBtn.disabled = true;
        buyBtn.textContent = "Processing Order...";
    }

    try {
        const result = await apiRequest("/checkout/", "POST", {
            customer_id: customerId,
            payment_type: paymentType,
            card_number: cardNumber,
            holder_name: holderName
        });

        if (result.success) {
            alert(`🎉 Success! ${result.message}`);
            window.location.href = "orders.html";
        } else {
            alert(result.message || "Purchase failed.");
        }
    } catch (err) {
        alert("An error occurred while processing your order. Please try again.");
    } finally {
        if (buyBtn) {
            buyBtn.disabled = false;
            buyBtn.textContent = "🛍️ Buy Now / Place Order";
        }
    }
}