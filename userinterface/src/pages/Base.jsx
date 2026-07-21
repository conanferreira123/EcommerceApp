import { Link } from "react-router-dom";

function Base({
    children,
    role,
    customer,
    cartCount = 0,
    oopTitle = "Object-Oriented Programming (OOP) in Web Frameworks",
    oopDescription = "Web applications leverage OOP structures extensively. Django itself is structured using classes for Models, Views, Forms, and templates, enabling code reuse, encapsulation, and clean database associations."
}) {

    return (
        <>
            {/* Navbar */}

            <nav className="navbar" id="main-nav">

                <Link to="/" className="nav-brand">
                    OOP E-Store <span>React App</span>
                </Link>

                <div className="nav-links">

                    {role === "Customer" && (
                        <>
                            <Link to="/customer-dashboard" className="nav-item">
                                Catalog
                            </Link>

                            <Link to="/cart" className="nav-item">
                                Cart ({cartCount})
                            </Link>

                            <Link to="/orders" className="nav-item">
                                My Orders
                            </Link>

                            <span
                                className="nav-item"
                                style={{
                                    color: "var(--accent-blue)",
                                    fontWeight: 600
                                }}
                            >
                                Customer: {customer?.name}
                            </span>

                            <Link
                                to="/"
                                className="nav-item nav-btn-logout"
                            >
                                Logout
                            </Link>
                        </>
                    )}

                    {role === "Manager" && (
                        <>
                            <Link
                                to="/manager-dashboard"
                                className="nav-item"
                            >
                                Manager Panel
                            </Link>

                            <span
                                className="nav-item"
                                style={{
                                    color: "var(--accent-purple)",
                                    fontWeight: 600
                                }}
                            >
                                Role: Manager
                            </span>

                            <Link
                                to="/"
                                className="nav-item nav-btn-logout"
                            >
                                Logout
                            </Link>
                        </>
                    )}

                    {!role && (
                        <Link
                            to="/"
                            className="nav-item active"
                        >
                            Select Access Role
                        </Link>
                    )}

                </div>

            </nav>

            {/* Main */}

            <main className="container">

                <div className="oop-highlight">

                    <div className="oop-title">

                        <span className="oop-concept-badge">
                            Concept Focus
                        </span>

                        {" "}

                        {oopTitle}

                    </div>

                    <div className="oop-desc">

                        {oopDescription}

                    </div>

                </div>

                {/* Page Content */}

                {children}

            </main>

            {/* Footer */}

            <footer>

                <p>

                    © 2026 OOP E-Store - Developed with React & Django REST API.

                </p>

            </footer>

        </>
    );
}

export default Base;