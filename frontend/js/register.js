document.getElementById("register-form").addEventListener("submit", async function(e) {
    e.preventDefault();

    const name = document.getElementById("reg-name").value.trim();
    const email = document.getElementById("reg-email").value.trim();
    const password = document.getElementById("reg-password").value;
    const confirmPassword = document.getElementById("reg-confirm-password").value;

    // Validate passwords match
    if (password !== confirmPassword) {
        alert("Passwords do not match. Please try again.");
        document.getElementById("reg-confirm-password").value = "";
        return;
    }

    // Validate password length
    if (password.length < 4) {
        alert("Password must be at least 4 characters long.");
        return;
    }

    const submitBtn = e.target.querySelector("button[type='submit']");
    submitBtn.disabled = true;
    submitBtn.textContent = "Registering...";

    try {
        const result = await apiRequest("/register/", "POST", {
            role: "Customer",
            name: name,
            email: email,
            password: password
        });

        if (result.success) {
            alert(`✅ Account created successfully! Welcome, ${result.customer_name}!\nYou can now log in with your credentials.`);
            window.location.href = "login.html";
        } else {
            // If email already exists, the login endpoint will try to compare passwords.
            if (result.message.includes("Customer already exists.please login")) {
                alert("❌ This email is already registered. Please log in instead, or use a different email address.");
                window.location.href = "login.html";
            }
            // If wrong password - the account exists with a different password.
            // Show a helpful message.
            if (result.message && result.message.includes("Password does not match")) {
                alert("❌ This email is already registered with a different password.\nPlease log in instead, or use a different email address.");
            } else {
                alert(result.message || "Registration failed. Please try again.");
            }
        }
    } catch (err) {
        console.error(err);
        alert(err.message);
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Register Account";
    }
});
