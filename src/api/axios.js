import axios from "axios";

// Backend ka base URL set kar rahe hain
const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

// Ye interceptor har request ke saath automatically token bhej dega
API.interceptors.request.use((req) => {
    const user = JSON.parse(localStorage.getItem("profile"));
    if (user && user.token) {
        req.headers.token = `Bearer ${user.token}`;
    }
    return req;
});

export default API;