import api from "../lib/axios";

export const adminService = {
  getStats: async () => {
    const { data } = await api.get("/api/admin/stats");
    return data.data;
  },

  getUsuarios: async () => {
    const { data } = await api.get("/api/admin/usuarios");
    return data.data;
  },

  getUsuario: async (id) => {
    const { data } = await api.get(`/api/admin/usuarios/${id}`);
    return data.data;
  },

  getConfig: async () => {
    const { data } = await api.get("/api/admin/config");
    return data.data; // { valores, campos }
  },

  guardarConfig: async (valores) => {
    const { data } = await api.put("/api/admin/config", valores);
    return data.data;
  },

  restaurarConfig: async () => {
    const { data } = await api.post("/api/admin/config/restaurar");
    return data.data;
  },

  getCandidatos: async () => {
    const { data } = await api.get("/api/admin/candidatos");
    return data.data;
  },

  getEmpresas: async () => {
    const { data } = await api.get("/api/admin/empresas");
    return data.data;
  },

  getOfertas: async () => {
    const { data } = await api.get("/api/admin/ofertas");
    return data.data;
  },

  getMatches: async () => {
    const { data } = await api.get("/api/admin/matches");
    return data.data;
  },

  getMetricas: async () => {
    const { data } = await api.get("/api/admin/metricas");
    return data.data;
  },

  suspenderUsuario: async (id) => {
    const { data } = await api.patch(`/api/admin/usuarios/${id}/suspender`);
    return data;
  },

  activarUsuario: async (id) => {
    const { data } = await api.patch(`/api/admin/usuarios/${id}/activar`);
    return data;
  },

  cambiarEstadoOferta: async (id, estado) => {
    const { data } = await api.patch(`/api/admin/ofertas/${id}/estado`, { estado });
    return data.data;
  },

  getDashboardReportes: async () => {
    const { data } = await api.get("/api/reportes/dashboard");
    return data.data;
  },

  getReportes: async (params = {}) => {
    const { data } = await api.get("/api/reportes", { params });
    return { total: data.total, page: data.page, limit: data.limit, totalPages: data.totalPages, items: data.data };
  },

  getReporteById: async (id) => {
    const { data } = await api.get(`/api/reportes/${id}`);
    return data.data;
  },

  gestionarReporte: async (id, body) => {
    const { data } = await api.patch(`/api/reportes/${id}/gestionar`, body);
    return data.data;
  },
};
