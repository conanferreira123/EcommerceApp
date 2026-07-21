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

    // Toggle card fields based on payment method selection
    const methodCash = document.getElementById("method-cash");
    const methodCard = document.getElementById("method-card");
    const radioCash = document.getElementById("radio-cash");
    const radioCard = document.getElementById("radio-card");
    const cardDetails = document.getElementById("card-details-fields");

    if (methodCash && methodCard) {
        methodCash.addEventListener("click", () => {
            methodCash.classList.add("selected");
            methodCard.classList.remove("selected");
            if (radioCash) radioCash.checked = true;
            if (cardDetails) cardDetails.style.display = "none";
        });

        methodCard.addEventListener("click", () => {
            methodCard.classList.add("selected");
            methodCash.classList.remove("selected");
            if (radioCard) radioCard.checked = true;
            if (cardDetails) cardDetails.style.display = "block";
        });
    }

    loadOrderReview();
});

async function loadOrderReview() {
    const customerId = localStorage.getItem("customerId");
    if (!customerId) return;

    try {
        const cart = await apiRequest(`/cart/?customer_id=${customerId}`);
        const orderItemsDiv = document.getElementById("order-items");

        if (cart && cart.items) {
            let html = "";
            cart.items.forEach(item => {
                html += `
                    <div class="order-item">
                        <div>
                            <strong>${item.product_name}</strong>
                            <div style="font-size:0.8rem; color:var(--text-secondary);">Qty: ${item.quantity}</div>
                        </div>
                        <span style="font-weight:600;">$${parseFloat(item.cost).toFixed(2)}</span>
                    </div>
                `;
            });
            if (orderItemsDiv) orderItemsDiv.innerHTML = html;

            document.getElementById("total-items").textContent = cart.total_items;
            document.getElementById("total-price").textContent = `$${parseFloat(cart.total_price).toFixed(2)}`;
        }
    } catch (err) {
        console.error("Error loading order review:", err);
    }
}

document.getElementById("checkout-form").addEventListener("submit", async function(e) {
    e.preventDefault();

    const customerId = localStorage.getItem("customerId");
    if (!customerId) {
        alert("Please login first.");
        window.location.href = "login.html";
        return;
    }

    const payment = document.querySelector('input[name="payment_type"]:checked')?.value || "Cash";
    let holderName = "";
    let cardNumber = "";

    if (payment === "Card") {
        holderName = document.getElementById("card-holder")?.value.trim() || "";
        cardNumber = document.getElementById("card-num")?.value.trim() || "";
    }

    const result = await apiRequest("/checkout/", "POST", {
        customer_id: customerId,
        payment_type: payment,
        holder_name: holderName,
        card_number: cardNumber
    });

    if (result.success) {
        alert(`🎉 Order Completed! ${result.message}`);
        window.location.href = "orders.html";
    } else {
        alert(result.message || "Checkout failed.");
    }
});