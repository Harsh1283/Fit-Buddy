import { io } from "socket.io-client";

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ||
  (import.meta.env.VITE_API_URL
    ? import.meta.env.VITE_API_URL.replace("/api/v1", "")
    : "http://localhost:3000");

let socket = null;
let socketToken = null;

export const connectSocket = () => {
  const token = localStorage.getItem("accessToken");

  if (!token) {
    disconnectSocket();
    return null;
  }

  if (socket && socketToken !== token) {
    socket.disconnect();
    socket = null;
  }

  if (socket?.connected) {
    return socket;
  }

  socketToken = token;
  socket = io(SOCKET_URL, {
    auth: { token },
    withCredentials: true,
  });

  socket.on("connect", () => {
    console.log("Socket connected:", socket.id);
  });

  socket.on("connect_error", (error) => {
    console.error("Socket connection error:", error.message);
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
    socketToken = null;
  }
};
