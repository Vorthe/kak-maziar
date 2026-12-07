import axios from "axios";

// در محیط پروداکشن، از آدرس نسبی استفاده می‌کنیم تا هم روی رندر کار کند و هم روی لوکال
const baseURL = import.meta.env.DEV ? 'http://localhost:8000' : window.location.origin;

const api = axios.create({
    baseURL: baseURL,
    withCredentials: true,
    headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "X-Requested-With": "XMLHttpRequest",
    },
    xsrfCookieName: "XSRF-TOKEN",
    xsrfHeaderName: "X-XSRF-TOKEN",
});

// اینترسپتور برای توکن CSRF
api.interceptors.request.use((config) => {
    const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("XSRF-TOKEN="));
    if (token) {
        config.headers["X-XSRF-TOKEN"] = decodeURIComponent(
            token.split("=")[1],
        );
    }
    return config;
});

export const ensureCsrf = () => api.get("/sanctum/csrf-cookie");

export default api;
