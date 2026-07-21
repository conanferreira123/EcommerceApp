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

    loadOrders();
});

async function loadOrders() {
    const customerId = localStorage.getItem("customerId");
    if (!customerId) {
        alert("Please login to view your orders.");
        window.location.href = "login.html";
        return;
    }

    const container = document.getElementById("orders-container");
    const noOrders = document.getElementById("no-orders");

    try {
        const orders = await apiRequest(`/orders/?customer_id=${customerId}`);

        if (!orders || orders.length === 0) {
            if (container) container.style.display = "none";
            if (noOrders) noOrders.style.display = "block";
            return;
        }

        if (container) container.style.display = "flex";
        if (noOrders) noOrders.style.display = "none";

        let html = "";
        orders.forEach(order => {
            const formattedDate = new Date(order.created_at).toLocaleDateString(undefined, {
                year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
            });

            let statusClass = "pending";
            if (order.status.toLowerCase() === "completed") statusClass = "completed";
            else if (order.status.toLowerCase() === "processing") statusClass = "processing";
            else if (order.status.toLowerCase() === "cancelled") statusClass = "cancelled";

            let itemsHtml = "";
            order.items.forEach(item => {
                itemsHtml += `
                    <div class="order-item">
                        <div>
                            <span class="item-name">${item.product_name}</span>
                            <span class="item-qty"> x ${item.quantity}</span>
                        </div>
                        <div class="item-price">$${parseFloat(item.cost).toFixed(2)}</div>
                    </div>
                `;
            });

            html += `
                <div class="order-card">
                    <div class="order-header">
                        <div>
                            <span class="order-id">Order #${order.id}</span>
                            <div class="order-date">${formattedDate} • ${order.payment_method} Payment</div>
                        </div>
                        <span class="status ${statusClass}">${order.status}</span>
                    </div>

                    <div class="order-items">
                        ${itemsHtml}
                    </div>

                    <div class="order-footer">
                        <span style="color:var(--text-secondary); font-size:0.9rem;">Total Paid:</span>
                        <span class="order-total">$${parseFloat(order.total_price).toFixed(2)}</span>
                    </div>
                </div>
            `;
        });

        if (container) container.innerHTML = html;

    } catch (err) {
        console.error("Error loading orders:", err);
    }
}