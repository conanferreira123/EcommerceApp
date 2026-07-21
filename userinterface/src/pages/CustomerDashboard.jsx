import { useState } from "react";
import { Link } from "react-router-dom";
import Base from "../components/Base";

function CustomerDashboard() {

    // Later these will come from Django APIs
    const [products, setProducts] = useState([]);

    const [cart, setCart] = useState({
        total_items: 0,
        total_price: 0
    });

    const addToCart = async (productId, quantity) => {

        const response = await fetch(
            "http://127.0.0.1:8000/api/customers/",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    product_id: productId,
                    quantity: quantity
                })
            }
        );

        const data = await response.json();

        console.log(data);

        // Later refresh cart/products
    };

    return (

        <Base

            role="Customer"

            cartCount={cart.total_items}

            oopTitle="OOP Principle: Composition & Association (Customer has a Cart)"

            oopDescription="This dashboard demonstrates Composition. A Customer owns a Cart, and adding a product invokes the Cart's methods rather than manipulating the cart directly."

        >

            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "2rem"
                }}
            >

                <div>

                    <h1
                        style={{
                            fontSize: "2.2rem",
                            marginBottom: ".25rem"
                        }}
                    >
                        Product Catalog
                    </h1>

                    <p
                        style={{
                            color: "var(--text-secondary)"
                        }}
                    >
                        Browse available inventory and build your order.
                    </p>

                </div>

                <div
                    className="glass-card"
                    style={{
                        marginBottom: 0,
                        padding: "1rem 1.5rem",
                        display: "flex",
                        alignItems: "center",
                        gap: "1rem"
                    }}
                >

                    <div>

                        <div
                            style={{
                                fontSize: ".8rem",
                                color: "var(--text-secondary)",
                                textTransform: "uppercase"
                            }}
                        >
                            Your Cart
                        </div>

                        <div
                            style={{
                                fontSize: "1.1rem",
                                fontWeight: 700
                            }}
                        >
                            {cart.total_items} Items | ${cart.total_price.toFixed(2)}
                        </div>

                    </div>

                    <Link
                        to="/cart"
                        className="btn btn-primary"
                        style={{
                            padding: ".5rem 1rem",
                            fontSize: ".85rem"
                        }}
                    >
                        View Cart
                    </Link>

                </div>

            </div>

            {products.length > 0 ? (

                <div className="grid">

                    {products.map((product) => (

                        <ProductCard
                            key={product.id}
                            product={product}
                            addToCart={addToCart}
                        />

                    ))}

                </div>

            ) : (

                <div
                    className="glass-card"
                    style={{
                        textAlign: "center",
                        padding: "3rem"
                    }}
                >

                    <p
                        style={{
                            color: "var(--text-secondary)",
                            fontSize: "1.1rem",
                            marginBottom: "1rem"
                        }}
                    >
                        No products are available in the store right now.
                    </p>

                    <p
                        style={{
                            fontSize: ".95rem"
                        }}
                    >
                        Please check back later.
                    </p>

                </div>

            )}

        </Base>

    );

}

function ProductCard({ product, addToCart }) {

    const [quantity, setQuantity] = useState(1);

    return (

        <div className="product-card">

            <div className="product-category">

                {product.category}

            </div>

            <h3 className="product-name">

                {product.name}

            </h3>

            <div className="product-price">

                ${product.price}

            </div>

            <div className="product-stock">

                {product.stock > 5 ? (

                    <>
                        <span className="stock-indicator stock-available"></span>

                        In Stock ({product.stock})
                    </>

                ) : product.stock > 0 ? (

                    <>
                        <span className="stock-indicator stock-low"></span>

                        Low Stock ({product.stock})
                    </>

                ) : (

                    <>
                        <span className="stock-indicator stock-out"></span>

                        Out of Stock
                    </>

                )}

            </div>

            {product.stock > 0 ? (

                <>

                    <div
                        className="form-group"
                        style={{
                            display: "flex",
                            gap: ".5rem",
                            marginBottom: ".75rem",
                            marginTop: "1rem"
                        }}
                    >

                        <input

                            className="form-control"

                            type="number"

                            value={quantity}

                            min={1}

                            max={product.stock}

                            style={{
                                width: "80px",
                                padding: ".5rem"
                            }}

                            onChange={(e) =>
                                setQuantity(Number(e.target.value))
                            }

                        />

                        <span
                            style={{
                                fontSize: ".8rem",
                                alignSelf: "center",
                                color: "var(--text-secondary)"
                            }}
                        >
                            qty
                        </span>

                    </div>

                    <button

                        className="btn btn-primary"

                        style={{
                            width: "100%"
                        }}

                        onClick={() =>
                            addToCart(product.id, quantity)
                        }

                    >

                        Add to Cart

                    </button>

                </>

            ) : (

                <button

                    className="btn btn-secondary"

                    disabled

                    style={{
                        width: "100%",
                        cursor: "not-allowed"
                    }}

                >

                    Out of Stock

                </button>

            )}

        </div>

    );

}

export default CustomerDashboard;