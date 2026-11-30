    import api from "../lib/axios";
    import Cookies from "js-cookie";

    const TOKEN_EXPIRY_DAYS = 7;

    const guardarToken = (token) =>
    Cookies.set("linktin_token", token, {
        expires: TOKEN_EXPIRY_DAYS,
        sameSite: "strict",
    });


    export const login = async ({ email, password }) => {
    const { data } = await api.post("/api/auth/login", { email, password });
    guardarToken(data.data.token);
    return data.data; // { token, usuario: { id, email, tipo } }
    };

    // El registro devuelve token igual que el login: la sesión queda iniciada
    export const register = async ({ email, password, tipo, nombre, apellido }) => {
    const { data } = await api.post("/api/auth/register", { email, password, tipo, nombre, apellido });
    guardarToken(data.data.token);
    return data.data; // { token, usuario: { id, email, tipo } }
    };

    export const logout = () => {
    Cookies.remove("linktin_token");
    };

    export const getMe = async () => {
    const { data } = await api.get("/api/auth/me");
    return data.data;
    };