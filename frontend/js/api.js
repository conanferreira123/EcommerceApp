// ======================================================
// API Configuration
// ======================================================

const API_BASE = "http://127.0.0.1:8000/api";


// ======================================================
// Generic API Request Function
// ======================================================

async function apiRequest(endpoint, method = "GET", data = null) {

    const options = {
        method: method,
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include"
    };

    if (data !== null) {
        options.body = JSON.stringify(data);
    }

    const response = await fetch(API_BASE + endpoint, options);

    const result = await response.json();

    return result;
}
