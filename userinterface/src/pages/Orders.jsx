import { useState } from "react";
import { Link } from "react-router-dom";
import Base from "../components/Base";

function Orders() {

    // Later fetch from Django
    const [orders] = useState([]);

    const getStatusStyle = (status) => {

        switch (status) {

            case "Completed":
                return {
                    background: "rgba(16,185,129,.15)",
                    borderColor: "rgba(16,185,129,.4)",
                    color: "#34d399"
                };

            case "Pending":
                return {
                    background: "rgba(245,158,11,.15)",
                    borderColor: "rgba(245,158,11,.4)",
                    color: "#fbbf24"
                };

            case "Processing":
                return {
                    background: "rgba(59,130,246,.15)",
                    borderColor: "rgba(59,130,246,.4)",
                    color: "#60a5fa"
                };

            default:
                return {
                    background: "rgba(239,68,68,.15)",
                    borderColor: "rgba(239,68,68,.4)",
                    color: "#f87171"
                };
        }
    };

    return (

        <Base

            role="Customer"

            oopTitle="OOP Principle: Association & Aggregation (Customer Has Orders)"

            oopDescription="A Customer has many Orders through a one-to-many relationship. React simply displays the associated orders returned by the Django API."

        >

            <div
                style={{
                    marginBottom: "2rem"
                }}
            >

                <h1
                    style={{
                        fontSize: "2.2rem",
                        marginBottom: ".25rem"
                    }}
                >
                    Your Order History
                </h1>

                <p
                    style={{
                        color: "var(--text-secondary)"
                    }}
                >
                    Track status and receipts for your previous purchases.
                </p>

            </div>

            {orders.length > 0 ? (

                orders.map(order => (

                    <div
                        key={order.id}
                        className="glass-card"
                        style={{
                            padding: "1.5rem",
                            marginBottom: "1.5rem"
                        }}
                    >

                        {/* Header */}

                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                borderBottom: "1px solid var(--glass-border)",
                                paddingBottom: ".75rem",
                                marginBottom: "1rem"
                            }}
                        >

                            <div>

                                <h3
                                    style={{
                                        fontSize: "1.2rem",
                                        color: "var(--accent-blue)"
                                    }}
                                >
                                    Order #{order.id}
                                </h3>

                                <div
                                    style={{
                                        fontSize: ".8rem",
                                        color: "var(--text-secondary)"
                                    }}
                                >
                                    Placed on {order.created_at}
                                </div>

                            </div>

                            <div
                                style={{
                                    textAlign: "right"
                                }}
                            >

                                <span
                                    className="oop-concept-badge"
                                    style={{
                                        ...getStatusStyle(order.status),
                                        marginRight: 0
                                    }}
                                >
                                    {order.status}
                                </span>

                                <div
                                    style={{
                                        fontSize: ".85rem",
                                        color: "var(--text-secondary)",
                                        marginTop: ".25rem"
                                    }}
                                >
                                    Payment Method:
                                    <strong> {order.payment_method}</strong>
                                </div>

                            </div>

                        </div>

                        {/* Items */}

                        <table
                            className="table"
                            style={{
                                marginBottom: "1rem"
                            }}
                        >

                            <thead>

                                <tr>

                                    <th>Item</th>

                                    <th
                                        style={{
                                            textAlign: "center"
                                        }}
                                    >
                                        Price
                                    </th>

                                    <th
                                        style={{
                                            textAlign: "center"
                                        }}
                                    >
                                        Qty
                                    </th>

                                    <th
                                        style={{
                                            textAlign: "right"
                                        }}
                                    >
                                        Cost
                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {order.items.map(item => (

                                    <tr key={item.id}>

                                        <td>

                                            {item.product_name}

                                        </td>

                                        <td
                                            style={{
                                                textAlign: "center"
                                            }}
                                        >

                                            ${item.price}

                                        </td>

                                        <td
                                            style={{
                                                textAlign: "center"
                                            }}
                                        >

                                            {item.quantity}

                                        </td>

                                        <td
                                            style={{
                                                textAlign: "right",
                                                fontWeight: 600
                                            }}
                                        >

                                            ${item.cost.toFixed(2)}

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                        {/* Total */}

                        <div
                            style={{
                                display: "flex",
                                justifyContent: "flex-end",
                                fontSize: "1.1rem",
                                fontWeight: 700
                            }}
                        >

                            Total Amount Paid:&nbsp;

                            <span
                                style={{
                                    color: "var(--accent-blue)"
                                }}
                            >

                                ${order.total_price.toFixed(2)}

                            </span>

                        </div>

                    </div>

                ))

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
                        📦
                    </div>

                    <h2
                        style={{
                            marginBottom: ".5rem"
                        }}
                    >
                        No Orders Placed Yet
                    </h2>

                    <p
                        style={{
                            color: "var(--text-secondary)",
                            marginBottom: "1.5rem"
                        }}
                    >
                        You haven't bought anything from our store yet.
                    </p>

                    <Link
                        to="/customer-dashboard"
                        className="btn btn-primary"
                    >
                        Browse Catalog
                    </Link>

                </div>

            )}

        </Base>

    );

}

export default Orders;