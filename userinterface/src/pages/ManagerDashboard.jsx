import { useState } from "react";
import Base from "../components/Base";

function ManagerDashboard() {
    // --- STATE MANAGEMENT ---
    // In production, these states will be populated via useEffect API fetches
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);

    // Main form state for creating a new product
    const [newProduct, setNewProduct] = useState({
        name: "",
        category: "",
        stock: 10,
        price: 19.99
    });

    // --- API HANDLERS ---
    
    // 1. Add New Product
    const handleAddProduct = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch("http://127.0.0.1:8000/api/manager/product/add/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newProduct)
            });
            const data = await response.json();
            console.log("Product added:", data);
            
            // Reset form fields after submission
            setNewProduct({ name: "", category: "", stock: 10, price: 19.99 });
            // Later: trigger inventory state refresh here
        } catch (error) {
            console.error("Error adding product:", error);
        }
    };

    // 2. Adjust Stock Level
    const updateStock = async (productId, stockChange) => {
        try {
            const response = await fetch("http://127.0.0.1:8000/api/manager/product/stock/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    product_id: productId,
                    stock_change: stockChange
                })
            });
            const data = await response.json();
            console.log("Stock adjusted:", data);
            // Later: trigger inventory state refresh here
        } catch (error) {
            console.error("Error updating stock:", error);
        }
    };

    // 3. Delete Product Object
    const deleteProduct = async (productId) => {
        if (!window.confirm("Are you sure you want to delete this product?")) return;
        try {
            const response = await fetch("http://127.0.0.1:8000/api/manager/product/delete/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ product_id: productId })
            });
            const data = await response.json();
            console.log("Product deleted:", data);
            // Later: trigger inventory state refresh here
        } catch (error) {
            console.error("Error deleting product:", error);
        }
    };

    // 4. Change Order Fulfillment Status
    const changeOrderStatus = async (orderId, newStatus) => {
        try {
            const response = await fetch("http://127.0.0.1:8000/api/manager/order/status/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    order_id: orderId,
                    status: newStatus
                })
            });
            const data = await response.json();
            console.log("Order status updated:", data);
            // Later: trigger orders state refresh here
        } catch (error) {
            console.error("Error updating order status:", error);
        }
    };

    return (
        <Base
            role="Manager"
            oopTitle="OOP Principle: Encapsulation & Control"
            oopDescription="This panel demonstrates data encapsulation by providing targeted mutating methods. Stock adjustments, lifecycle drop requests, and state variables are managed securely through verified interfaces rather than structural exposed edits."
        >
            <div style={{ marginBottom: "2rem" }}>
                <h1 style={{ fontSize: "2.2rem", marginBottom: "0.25rem" }}>Manager Admin Panel</h1>
                <p style={{ color: "var(--text-secondary)" }}>
                    Manage catalog inventory, update stock levels, and coordinate customer orders.
                </p>
            </div>

            {/* Split Screen Grid Layout */}
            <div className="dashboard-sections" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem" }}>
                
                {/* LEFT COLUMN: Inventory Administration */}
                <div>
                    {/* Add Product Form Card */}
                    <div className="glass-card" style={{ marginBottom: "1.5rem" }}>
                        <h2 style={{ fontSize: "1.4rem", marginBottom: "1.25rem", color: "var(--accent-blue)" }}>
                            Add New Product
                        </h2>
                        
                        <form onSubmit={handleAddProduct}>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                                <div className="form-group">
                                    <label className="form-label" htmlFor="prod-name">Product Name</label>
                                    <input 
                                        type="text" className="form-control" id="prod-name" placeholder="E.g., Wireless Mouse" required
                                        value={newProduct.name}
                                        onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label" htmlFor="prod-cat">Category</label>
                                    <input 
                                        type="text" className="form-control" id="prod-cat" placeholder="E.g., Electronics" required
                                        value={newProduct.category}
                                        onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                                    />
                                </div>
                            </div>
                            
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                                <div className="form-group">
                                    <label className="form-label" htmlFor="prod-stock">Initial Stock Level</label>
                                    <input 
                                        type="number" className="form-control" id="prod-stock" min="0" required
                                        value={newProduct.stock}
                                        onChange={(e) => setNewProduct({ ...newProduct, stock: parseInt(e.target.value) || 0 })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label" htmlFor="prod-price">Price ($)</label>
                                    <input 
                                        type="number" className="form-control" id="prod-price" min="0.00" step="0.01" required
                                        value={newProduct.price}
                                        onChange={(e) => setNewProduct({ ...newProduct, price: parseFloat(e.target.value) || 0.0 })}
                                    />
                                </div>
                            </div>
                            
                            <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
                                Create Product Object
                            </button>
                        </form>
                    </div>

                    {/* Inventory Registry Table Card */}
                    <div className="glass-card">
                        <h2 style={{ fontSize: "1.4rem", marginBottom: "1.25rem", color: "var(--accent-blue)" }}>
                            Store Inventory
                        </h2>
                        {products.length > 0 ? (
                            <div className="table-responsive">
                                <table className="table" style={{ fontSize: "0.9rem" }}>
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Name</th>
                                            <th>Category</th>
                                            <th>Stock</th>
                                            <th>Price</th>
                                            <th>Stock Actions</th>
                                            <th style={{ textAlign: "right" }}>Delete</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {products.map((product) => (
                                            <InventoryRow 
                                                key={product.id}
                                                product={product}
                                                updateStock={updateStock}
                                                deleteProduct={deleteProduct}
                                            />
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p style={{ color: "var(--text-secondary)", textAlign: "center", padding: "2rem" }}>
                                No items in the store database yet.
                            </p>
                        )}
                    </div>
                </div>

                {/* RIGHT COLUMN: Customer Orders Processing Panel */}
                <div className="glass-card">
                    <h2 style={{ fontSize: "1.4rem", marginBottom: "1.25rem", color: "var(--accent-purple)" }}>
                        Customer Orders
                    </h2>
                    {orders.length > 0 ? (
                        orders.map((order) => (
                            <OrderCard 
                                key={order.id}
                                order={order}
                                changeOrderStatus={changeOrderStatus}
                            />
                        ))
                    ) : (
                        <p style={{ color: "var(--text-secondary)", textAlign: "center", padding: "2rem" }}>
                            No customer orders placed yet.
                        </p>
                    )}
                </div>

            </div>
        </Base>
    );
}

// --- SUB-COMPONENTS FOR CLEAN SCANNABILITY ---

/**
 * Component representing an item row inside the Store Inventory registry table
 */
function InventoryRow({ product, updateStock, deleteProduct }) {
    const [stockChange, setStockChange] = useState("");

    const handleStockSubmit = (e) => {
        e.preventDefault();
        const value = parseInt(stockChange);
        if (!isNaN(value)) {
            updateStock(product.id, value);
            setStockChange(""); // Clear isolated input field state
        }
    };

    return (
        <tr>
            <td>{product.id}</td>
            <td><strong>{product.name}</strong></td>
            <td>
                <span 
                    className="oop-concept-badge" 
                    style={{ 
                        background: "rgba(59, 130, 246, 0.15)", 
                        color: "var(--accent-blue)", 
                        fontSize: "0.7rem", 
                        borderColor: "rgba(59, 130, 246, 0.25)" 
                    }}
                >
                    {product.category}
                </span>
            </td>
            <td>
                <span className={`stock-indicator ${product.stock > 5 ? "stock-available" : product.stock > 0 ? "stock-low" : "stock-out"}`}></span>
                {product.stock}
            </td>
            <td>${product.price}</td>
            <td>
                <form onSubmit={handleStockSubmit} style={{ display: "flex", gap: "0.25rem", alignItems: "center" }}>
                    <input 
                        type="number" className="form-control" placeholder="Qty" required
                        style={{ width: "60px", padding: "0.25rem 0.5rem", fontSize: "0.8rem" }}
                        value={stockChange}
                        onChange={(e) => setStockChange(e.target.value)}
                    />
                    <button type="submit" className="btn btn-secondary" style={{ padding: "0.25rem 0.5rem", fontSize: "0.8rem" }}>
                        Apply
                    </button>
                </form>
            </td>
            <td style={{ textAlign: "right" }}>
                <button 
                    onClick={() => deleteProduct(product.id)} 
                    className="btn btn-danger" 
                    style={{ padding: "0.25rem 0.5rem", fontSize: "0.8rem" }}
                >
                    Delete
                </button>
            </td>
        </tr>
    );
}

/**
 * Component representing a self-contained card for a Customer's Order ticket
 */
function OrderCard({ order, changeOrderStatus }) {
    return (
        <div 
            className="glass-card" 
            style={{ 
                background: "rgba(15, 23, 42, 0.4)", 
                padding: "1.25rem", 
                borderColor: "rgba(255, 255, 255, 0.05)", 
                marginBottom: "1rem" 
            }}
        >
            <div 
                style={{ 
                    display: "flex", 
                    justifyContent: "space-between", 
                    alignItems: "center", 
                    borderBottom: "1px solid rgba(255, 255, 255, 0.05)", 
                    paddingBottom: "0.5rem", 
                    marginBottom: "0.75rem" 
                }}
            >
                <div>
                    <div style={{ fontWeight: "700", color: "var(--text-primary)" }}>Order #{order.id}</div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                        By: <strong>{order.customer_name}</strong> ({order.customer_email})
                    </div>
                </div>
                <div style={{ fontWeight: "700", color: "var(--accent-blue)" }}>${order.total_price}</div>
            </div>

            {/* Display list of ordered items */}
            <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "0.75rem" }}>
                {order.items && order.items.map((item, index) => (
                    <div key={index}>• {item.quantity} x {item.product_name} (@ ${item.price})</div>
                ))}
            </div>

            {/* Auto-saving Dropdown Selector status configuration */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", width: "100%" }}>
                <select 
                    className="form-control" 
                    style={{ padding: "0.4rem 0.5rem", fontSize: "0.85rem" }}
                    value={order.status}
                    onChange={(e) => changeOrderStatus(order.id, e.target.value)}
                >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                </select>
                <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)", fontStyle: "italic" }}>
                    Auto-saves on change
                </span>
            </div>
        </div>
    );
}

export default ManagerDashboard;