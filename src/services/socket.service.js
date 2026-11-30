import { io } from "socket.io-client";
import Cookies from "js-cookie";

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

// Un único socket compartido por toda la app (notificaciones y chat)
let socket = null;

export const getSocket = () => socket;

/**
 * Devuelve el socket compartido, creándolo si hace falta. Si ya existe (aunque aún esté
 * conectando) se reutiliza: antes se creaba uno nuevo en cada llamada mientras conectaba.
 * Los emit hechos antes de conectar quedan en cola y se envían al conectar.
 */
export const connectSocket = () => {
  const token = Cookies.get("linktin_token");
  if (!token) return null;
  if (socket && socket.auth?.token === token) {
    if (socket.disconnected) socket.connect();
    return socket;
  }
  if (socket) socket.disconnect();

  socket = io(SOCKET_URL, {
    auth: { token },
    transports: ["websocket", "polling"],
  });

  socket.on("connect_error", (err) => {
    console.error("Socket error:", err.message);
  });

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const joinConversacion = (conversacionId) => {
  socket?.emit("unirse_conversacion", conversacionId);
};

export const sendMessage = (conversacionId, contenido, ack) => {
  socket?.emit("enviar_mensaje", { conversacionId, contenido }, ack);
};

export const marcarLeidos = (conversacionId) => {
  socket?.emit("marcar_leidos", { conversacionId });
};

export const emitTyping = (conversacionId) => {
  socket?.emit("escribiendo", { conversacionId });
};

export const emitStopTyping = (conversacionId) => {
  socket?.emit("dejo_de_escribir", { conversacionId });
};
