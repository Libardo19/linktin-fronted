    import axios from "axios";
    import Cookies from "js-cookie";

    const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001",
    headers: { "Content-Type": "application/json" },
    });

    api.interceptors.request.use((config) => {
    const token = Cookies.get("linktin_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
        delete config.headers['Content-Type'];
    }
    return config;
    });

    api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Cuenta suspendida por un admin: el backend la rechaza aunque el token siga vigente
        if (error.response?.status === 403 && error.response?.data?.message === "Cuenta suspendida") {
        Cookies.remove("linktin_token");
        if (typeof window !== "undefined" && !window.location.pathname.startsWith("/auth/")) {
            window.location.href = "/auth/login?suspendida=1";
        }
        return Promise.reject(error);
        }
        if (error.response?.status === 401) {
        const hadToken = !!Cookies.get("linktin_token");
        Cookies.remove("linktin_token");
        if (hadToken) {
            window.location.href = "/auth/login";
        }
        }
        return Promise.reject(error);
    }
    );

    export default api;