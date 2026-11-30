import api from "../lib/axios";

export const chatService = {
  getConversaciones: async () => {
    const { data } = await api.get("/api/chat/conversaciones");
    return data.data;
  },

  // Historial paginado: antesDe = id del mensaje más antiguo cargado
  getMensajes: async (conversacionId, { antesDe, limite } = {}) => {
    const { data } = await api.get(`/api/chat/conversaciones/${conversacionId}/mensajes`, { params: { antesDe, limite } });
    return { mensajes: data.mensajes, hayMas: data.hayMas };
  },

  marcarLeidos: async (conversacionId) => {
    const { data } = await api.patch(`/api/chat/conversaciones/${conversacionId}/leer`);
    return data;
  },

  crearObtenerConversacion: async (otroUsuarioId) => {
    const { data } = await api.post("/api/chat/conversacion", { otroUsuarioId });
    return data.data;
  },
};
