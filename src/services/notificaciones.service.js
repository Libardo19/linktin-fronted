import api from "../lib/axios";

export const notificacionesService = {
    getMisNotificaciones: async (params = {}) => {
        const { data } = await api.get("/api/notificaciones", { params });
        return data.data;
    },

    // Lista + contador real de no leídas (el backend lo calcula sobre todas, no solo la página)
    getResumen: async (params = {}) => {
        const { data } = await api.get("/api/notificaciones", { params });
        return { noLeidas: data.noLeidas ?? 0, data: data.data || [] };
    },

    marcarLeida: async (id) => {
        const { data } = await api.patch(`/api/notificaciones/${id}/leer`);
        return data.data;
    },

    marcarTodasLeidas: async () => {
        const { data } = await api.patch("/api/notificaciones/leer-todas");
        return data.data;
    },

    limpiarLeidas: async () => {
        const { data } = await api.delete("/api/notificaciones/limpiar");
        return data.data;
    },
};