document.addEventListener("DOMContentLoaded", () => {
    const userRole = localStorage.getItem("userRole");
    if (userRole !== "Manager") {
        alert("Access Denied. Please log in as a Manager.");
        window.location.href = "login.html";
        return;
    }

    const logoutBtn = document.getElementById("logout-btn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
            localStorage.clear();
            window.location.href = "login.html";
        });
    }

    const addProductForm = document.getElementById("add-product-form");
    if (addProductForm) {
        addProductForm.addEventListener("submit", async function(e) {
            e.preventDefault();
            const name = document.getElementById("prod-name").value;
            const category = document.getElementById("prod-cat").value;
            const stock = document.getElementById("prod-stock").value;
            const price = document.getElementById("prod-price").value;

            await addProduct({ name, category, stock, price });
            addProductForm.reset();
        });
    }

    loadProducts();
    loadOrders();
});

// Load all products function for Manager
async function loadProducts() {
    const tableContainer = document.getElementById("inventory-table-container");
    const noInventory = document.getElementById("no-inventory");
    const tbody = document.getElementById("inventory-tbody");

    try {
        const products = await apiRequest("/products/");

        if (!products || products.length === 0) {
            if (tableContainer) tableContainer.style.display = "none";
            if (noInventory) noInventory.style.display = "block";
            return;
        }

        if (tableContainer) tableContainer.style.display = "block";
        if (noInventory) noInventory.style.display = "none";

        let html = "";
        products.forEach(p => {
            html += `
                <tr>
                    <td>#${p.id}</td>
                    <td style="font-weight:600;">${p.name}</td>
                    <td style="color:var(--text-secondary);">${p.category}</td>
                    <td><strong>${p.stock}</strong></td>
                    <td style="color:#60a5fa; font-weight:600;">$${parseFloat(p.price).toFixed(2)}</td>
                    <td>
                        <button class="action-btn stock-btn" onclick="updateStock(${p.id}, 5)">+5</button>
                        <button class="action-btn stock-btn" onclick="updateStock(${p.id}, 1)">+1</button>
                        <button class="action-btn stock-btn" style="background:#f59e0b;" onclick="updateStock(${p.id}, -1)">-1</button>
                    </td>
                    <td style="text-align: right;">
                        <button class="action-btn delete-btn" onclick="deleteProduct(${p.id})">Delete</button>
                    </td>
                </tr>
            `;
        });

        if (tbody) tbody.innerHTML = html;

    } catch (err) {
        console.error("Error loading manager products:", err);
    }
}

// Add product
async function addProduct(data) {
    const result = await apiRequest("/manager/product/add/", "POST", {
        role: "Manager",
        name: data.name,
        category: data.category,
        stock: parseInt(data.stock),
        price: parseFloat(data.price)
    });

    alert(result.message || (result.success ? "Product added successfully." : "Failed to add product."));
    if (result.success) loadProducts();
}

// Delete product
async function deleteProduct(id) {
    if (!confirm("Are you sure you want to delete this product?")) return;

    const result = await apiRequest("/manager/product/delete/", "POST", {
        role: "Manager",
        product_id: id
    });

    if (result.success) {
        loadProducts();
    } else {
        alert(result.message || "Failed to delete product.");
    }
}

// Update stock
async function updateStock(id, stockChange) {
    const result = await apiRequest("/manager/product/stock/", "POST", {
        role: "Manager",
        product_id: id,
        stock_change: stockChange
    });

    if (result.success) {
        loadProducts();
    } else {
        alert(result.message || "Failed to update stock.");
    }
}

// Load Manager Orders
async function loadOrders() {
    const container = document.getElementById("orders-container");
    const noOrders = document.getElementById("no-orders");

    try {
        const orders = await apiRequest("/manager/orders/?role=Manager");

        if (!orders || orders.length === 0) {
            if (container) container.style.display = "none";
            if (noOrders) noOrders.style.display = "block";
            return;
        }

        if (container) container.style.display = "block";
        if (noOrders) noOrders.style.display = "none";

        let html = "";
        orders.forEach(order => {
            const formattedDate = new Date(order.created_at).toLocaleDateString(undefined, {
                month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
            });

            let itemsText = order.items.map(i => `${i.product_name} (x${i.quantity})`).join(", ");

            let statusClass = "pending";
            if (order.status.toLowerCase() === "completed") statusClass = "completed";

            html += `
                <div class="order-card">
                    <div class="order-header">
                        <div>
                            <span>Order #${order.id}</span>
                            <div style="font-size:0.8rem; color:var(--text-secondary); margin-top:2px;">
                                Customer: <strong>${order.customer_name}</strong> (${order.customer_email})
                            </div>
                        </div>
                        <span class="status ${statusClass}">${order.status}</span>
                    </div>
                    <div class="order-items">
                        Items: ${itemsText}
                    </div>
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-top:10px;">
                        <span class="order-total">$${parseFloat(order.total_price).toFixed(2)}</span>
                        ${order.status !== "Completed" ? `
                            <button class="action-btn stock-btn" onclick="updateOrderStatus(${order.id}, 'Completed')">Mark Completed</button>
                        ` : `
                            <span style="font-size:0.8rem; color:var(--success);">✓ Processed</span>
                        `}
                    </div>
                </div>
            `;
        });

        if (container) container.innerHTML = html;

    } catch (err) {
        console.error("Error loading manager orders:", err);
    }
}

// Process/Update Order Status
async function updateOrderStatus(orderId, newStatus) {
    const result = await apiRequest("/manager/order/status/", "POST", {
        role: "Manager",
        order_id: orderId,
        status: newStatus
    });

    if (result.success) {
        loadOrders();
    } else {
        alert(result.message || "Failed to update order status.");
    }
}