// Tab Switching Logic
const customerTab = document.getElementById("customer-tab");
const managerTab = document.getElementById("manager-tab");
const customerForm = document.getElementById("customer-form");
const managerForm = document.getElementById("manager-form");

if (customerTab && managerTab) {
    customerTab.addEventListener("click", () => {
        customerTab.classList.add("active");
        managerTab.classList.remove("active");
        customerForm.style.display = "block";
        managerForm.style.display = "none";
        const regLink = document.getElementById("customer-register-link");
        if (regLink) regLink.style.display = "block";
    });

    managerTab.addEventListener("click", () => {
        managerTab.classList.add("active");
        customerTab.classList.remove("active");
        managerForm.style.display = "block";
        customerForm.style.display = "none";
        const regLink = document.getElementById("customer-register-link");
        if (regLink) regLink.style.display = "none";
    });
}

// Customer Login
document.getElementById("customer-form").addEventListener("submit", async function(e){
    e.preventDefault();

    const data = {
        role: "Customer",
        email: document.getElementById("customer-email").value,
        password: document.getElementById("customer-password").value
    };

    try {
        const result = await apiRequest("/login/", "POST", data);

        if (result.success) {
            localStorage.setItem("userRole", "Customer");
            localStorage.setItem("customerId", result.customer_id);
            localStorage.setItem("customerName", result.customer_name);
            window.location.href = "customer_dashboard.html";
        } else if(result.message.includes("incorrect credentials")) {
            alert(result.message || "Login failed.");
             document.getElementById("customer-email").value = "";
            document.getElementById("customer-password").value = "";
        }
        else{
            alert(result.message);
        }
    } catch (err) {
        console.error(err);
        alert(err.message);
    }
});

// Manager Login
document.getElementById("manager-form").addEventListener("submit", async function(e){
    e.preventDefault();

    try {
        const result = await apiRequest("/login/", "POST", { role: "Manager" });

        if (result.success) {
            localStorage.setItem("userRole", "Manager");
            window.location.href = "manager_dashboard.html";
        } else {
            alert(result.message || "Manager login failed.");
        }
    } catch (err) {
        alert("Failed to connect to backend server. Make sure Django server is running.");
    }
});
