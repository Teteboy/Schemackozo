import { Server as SocketServer } from "socket.io";
import type { Server } from "http";

let io: SocketServer;

export const initSocket = (server: Server) => {
  io = new SocketServer(server, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:3000",
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    socket.on("join", (userId: string) => {
      socket.join(`user_${userId}`);
    });

    socket.on("disconnect", () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

export const getIo = () => {
  if (!io) throw new Error("Socket.io not initialized");
  return io;
};

export const emitToUser = (userId: string, event: string, data: unknown) => {
  if (!io) return;
  io.to(`user_${userId}`).emit(event, data);
};

export const emitToAdmins = (event: string, data: unknown) => {
  if (!io) return;
  io.emit(event, data);
};

