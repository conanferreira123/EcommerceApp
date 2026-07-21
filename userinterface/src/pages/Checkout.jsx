import { useState } from "react";
import Base from "../components/Base";

function Checkout() {

    const [paymentType, setPaymentType] = useState("Cash");

    const [holderName, setHolderName] = useState("");

    const [cardNumber, setCardNumber] = useState("");

    // Later fetch this from Django
    const [cart] = useState({
        items: [],
        total_items: 0,
        total_price: 0
    });

    const handleSubmit = async (e) => {

        e.preventDefault();

        const response = await fetch(
            "http://127.0.0.1:8000/api/checkout/",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    payment_type: paymentType,
                    holder_name: holderName,
                    card_number: cardNumber
                })
            }
        );

        const data = await response.json();

        console.log(data);

        // Later redirect to Orders page
    };

    return (

        <Base

            role="Customer"

            cartCount={cart.total_items}

            oopTitle="OOP Principle: Polymorphism & Inheritance in Payment Processing"

            oopDescription="This checkout demonstrates polymorphism. A PaymentMethod base class is inherited by CashPayment and CardPayment. Django chooses the appropriate subclass depending on the selected payment method."

        >

            <div style={{ marginBottom: "2rem" }}>

                <h1
                    style={{
                        fontSize: "2.2rem",
                        marginBottom: ".25rem"
                    }}
                >
                    Secure Checkout
                </h1>

                <p
                    style={{
                        color: "var(--text-secondary)"
                    }}
                >
                    Select your preferred payment method to complete the order.
                </p>

            </div>

            <div className="dashboard-sections">

                {/* Payment Form */}

                <div className="glass-card">

                    <h2
                        style={{
                            marginBottom: "1.5rem",
                            fontSize: "1.5rem",
                            borderBottom: "1px solid var(--glass-border)",
                            paddingBottom: ".5rem"
                        }}
                    >
                        Payment Method
                    </h2>

                    <form onSubmit={handleSubmit}>

                        <div className="payment-methods">

                            {/* Cash */}

                            <div

                                className={`payment-method-card ${
                                    paymentType === "Cash" ? "selected" : ""
                                }`}

                                onClick={() => setPaymentType("Cash")}

                            >

                                <input
                                    type="radio"
                                    checked={paymentType === "Cash"}
                                    readOnly
                                />

                                <div
                                    style={{
                                        fontSize: "1.5rem",
                                        marginBottom: ".5rem"
                                    }}
                                >
                                    💵
                                </div>

                                <div
                                    style={{
                                        fontWeight: 600
                                    }}
                                >
                                    Cash on Delivery
                                </div>

                                <div
                                    style={{
                                        fontSize: ".75rem",
                                        color: "var(--text-secondary)",
                                        marginTop: ".25rem"
                                    }}
                                >
                                    Pay when you receive the items
                                </div>

                            </div>

                            {/* Card */}

                            <div

                                className={`payment-method-card ${
                                    paymentType === "Card" ? "selected" : ""
                                }`}

                                onClick={() => setPaymentType("Card")}

                            >

                                <input
                                    type="radio"
                                    checked={paymentType === "Card"}
                                    readOnly
                                />

                                <div
                                    style={{
                                        fontSize: "1.5rem",
                                        marginBottom: ".5rem"
                                    }}
                                >
                                    💳
                                </div>

                                <div
                                    style={{
                                        fontWeight: 600
                                    }}
                                >
                                    Credit / Debit Card
                                </div>

                                <div
                                    style={{
                                        fontSize: ".75rem",
                                        color: "var(--text-secondary)",
                                        marginTop: ".25rem"
                                    }}
                                >
                                    Simulate real card transactions
                                </div>

                            </div>

                        </div>

                        {/* Card Details */}

                        {paymentType === "Card" && (

                            <div

                                className="glass-card payment-details-card"

                                style={{
                                    background: "rgba(15,23,42,.5)",
                                    padding: "1.5rem",
                                    marginTop: "1.5rem",
                                    marginBottom: "1.5rem",
                                    borderColor:
                                        "rgba(59,130,246,.25)"
                                }}

                            >

                                <h3
                                    style={{
                                        fontSize: "1.1rem",
                                        marginBottom: "1rem",
                                        color: "var(--accent-blue)"
                                    }}
                                >
                                    Card Information
                                </h3>

                                <div className="form-group">

                                    <label className="form-label">
                                        Cardholder Name
                                    </label>

                                    <input

                                        className="form-control"

                                        type="text"

                                        value={holderName}

                                        onChange={(e) =>
                                            setHolderName(e.target.value)
                                        }

                                        placeholder="John Doe"

                                        required

                                    />

                                </div>

                                <div className="form-group">

                                    <label className="form-label">
                                        Card Number
                                    </label>

                                    <input

                                        className="form-control"

                                        type="text"

                                        value={cardNumber}

                                        onChange={(e) =>
                                            setCardNumber(e.target.value)
                                        }

                                        placeholder="1111222233334444"

                                        minLength={12}

                                        maxLength={19}

                                        required

                                    />

                                </div>

                            </div>

                        )}

                        <button

                            className="btn btn-primary"

                            type="submit"

                            style={{
                                width: "100%",
                                fontSize: "1.1rem",
                                padding: "1rem"
                            }}

                        >

                            Complete Order

                        </button>

                    </form>

                </div>

                {/* Order Summary */}

                <div className="glass-card">

                    <h2
                        style={{
                            marginBottom: "1.5rem",
                            fontSize: "1.5rem",
                            borderBottom: "1px solid var(--glass-border)",
                            paddingBottom: ".5rem"
                        }}
                    >
                        Order Review
                    </h2>

                    <div
                        style={{
                            marginBottom: "1.5rem"
                        }}
                    >

                        {cart.items.map((item) => (

                            <div

                                key={item.product.id}

                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    padding: ".75rem 0",
                                    borderBottom:
                                        "1px solid rgba(255,255,255,.05)"
                                }}

                            >

                                <div>

                                    <div
                                        style={{
                                            fontWeight: 600
                                        }}
                                    >
                                        {item.product.name}
                                    </div>

                                    <div
                                        style={{
                                            fontSize: ".8rem",
                                            color:
                                                "var(--text-secondary)"
                                        }}
                                    >
                                        Qty: {item.quantity} × $
                                        {item.product.price}
                                    </div>

                                </div>

                                <div
                                    style={{
                                        fontWeight: 600
                                    }}
                                >
                                    ${item.cost.toFixed(2)}
                                </div>

                            </div>

                        ))}

                    </div>

                    <div
                        className="summary-box"
                        style={{
                            width: "100%",
                            textAlign: "left"
                        }}
                    >

                        <div
                            className="summary-row"
                            style={{
                                marginBottom: ".5rem"
                            }}
                        >

                            <span
                                style={{
                                    color:
                                        "var(--text-secondary)"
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

                        <div
                            className="summary-row summary-total"
                        >

                            <span>
                                Total Amount:
                            </span>

                            <span
                                style={{
                                    color:
                                        "var(--accent-blue)"
                                }}
                            >
                                ${cart.total_price.toFixed(2)}
                            </span>

                        </div>

                    </div>

                </div>

            </div>

        </Base>

    );

}

export default Checkout;