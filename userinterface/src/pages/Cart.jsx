import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Base from "../components/Base";

function Cart() {

    const navigate = useNavigate();

    // Later this will come from Django API
    const [cart, setCart] = useState({
        items: [],
        total_items: 0,
        total_price: 0
    });

    // Update Quantity
    const updateQuantity = async (productId, quantity) => {

        await fetch("http://127.0.0.1:8000/api/cart/", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                action: "update",
                product_id: productId,
                quantity: quantity
            })

        });

        // Reload cart later
    };

    // Remove Product
    const removeItem = async (productId) => {

        await fetch("http://127.0.0.1:8000/api/cart/", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                action: "remove",
                product_id: productId
            })

        });

    };

    // Clear Cart
    const clearCart = async () => {

        await fetch("http://127.0.0.1:8000/api/cart/", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                action: "clear"
            })

        });

    };

    return (

        <Base

            role="Customer"

            cartCount={cart.total_items}

            oopTitle="OOP Principle: Encapsulation (Object Internal State & Methods)"

            oopDescription="This cart page demonstrates Encapsulation. Cart operations are handled inside Cart and CartItem methods."

        >

            <div style={{ marginBottom: "2rem" }}>

                <h1 style={{ fontSize: "2.2rem", marginBottom: ".25rem" }}>
                    Your Shopping Cart
                </h1>

                <p style={{ color: "var(--text-secondary)" }}>
                    Review your items and proceed to secure checkout.
                </p>

            </div>

            {cart.items.length > 0 ? (

                <div className="glass-card">

                    <div className="table-responsive">

                        <table className="table">

                            <thead>

                                <tr>

                                    <th>Product</th>
                                    <th>Category</th>
                                    <th>Price</th>
                                    <th>Quantity</th>
                                    <th>Total</th>
                                    <th style={{ textAlign: "right" }}>Actions</th>

                                </tr>

                            </thead>

                            <tbody>

                                {cart.items.map(item => (

                                    <tr key={item.product.id}>

                                        <td>

                                            <div style={{ fontWeight: 600 }}>

                                                {item.product.name}

                                            </div>

                                        </td>

                                        <td>

                                            <span
                                                className="oop-concept-badge"
                                                style={{
                                                    background: "rgba(59,130,246,.15)",
                                                    borderColor: "rgba(59,130,246,.3)",
                                                    color: "var(--accent-blue)"
                                                }}
                                            >

                                                {item.product.category}

                                            </span>

                                        </td>

                                        <td>

                                            ${item.product.price}

                                        </td>

                                        <td>

                                            <input

                                                className="form-control"

                                                type="number"

                                                value={item.quantity}

                                                min="1"

                                                max={item.product.stock}

                                                style={{
                                                    width: "80px",
                                                    padding: ".4rem"
                                                }}

                                                onChange={(e) =>
                                                    updateQuantity(
                                                        item.product.id,
                                                        e.target.value
                                                    )
                                                }

                                            />

                                        </td>

                                        <td>

                                            ${item.cost.toFixed(2)}

                                        </td>

                                        <td
                                            style={{
                                                textAlign: "right"
                                            }}
                                        >

                                            <button

                                                className="btn btn-danger"

                                                style={{
                                                    padding: ".4rem .8rem",
                                                    fontSize: ".85rem"
                                                }}

                                                onClick={() =>
                                                    removeItem(item.product.id)
                                                }

                                            >

                                                Remove

                                            </button>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                    <div className="cart-summary">

                        <div className="summary-box">

                            <div className="summary-row">

                                <span
                                    style={{
                                        color: "var(--text-secondary)"
                                    }}
                                >
                                    Total Items:
                                </span>

                                <span
                                    style={{
                                        fontWeight: 600
                                    }}
                                >

                                    {cart.total_items}

                                </span>

                            </div>

                            <div className="summary-row summary-total">

                                <span>

                                    Order Total:

                                </span>

                                <span>

                                    ${cart.total_price.toFixed(2)}

                                </span>

                            </div>

                            <div
                                style={{
                                    marginTop: "1.5rem",
                                    display: "flex",
                                    gap: "1rem",
                                    justifyContent: "flex-end"
                                }}
                            >

                                <button

                                    className="btn btn-secondary"

                                    onClick={clearCart}

                                >

                                    Clear Cart

                                </button>

                                <button

                                    className="btn btn-primary"

                                    onClick={() => navigate("/checkout")}

                                >

                                    Proceed to Checkout

                                </button>

                            </div>

                        </div>

                    </div>

                </div>

            ) : (

                <div
                    className="glass-card"
                    style={{
                        textAlign: "center",
                        padding: "4rem 2rem"
                    }}
                >

                    <div
                        style={{
                            fontSize: "3rem",
                            marginBottom: "1rem"
                        }}
                    >
                        🛒
                    </div>

                    <h2
                        style={{
                            marginBottom: ".5rem"
                        }}
                    >
                        Your Cart is Empty
                    </h2>

                    <p
                        style={{
                            color: "var(--text-secondary)",
                            marginBottom: "1.5rem"
                        }}
                    >

                        Looks like you haven't added any products yet.

                    </p>

                    <Link

                        to="/customer-dashboard"

                        className="btn btn-primary"

                    >

                        Go to Catalog

                    </Link>

                </div>

            )}

        </Base>

    );

}

export default Cart;