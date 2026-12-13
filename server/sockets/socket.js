
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

import { registerChatSocket } from "./chatSocket.js";
import { registerNotificationSocket } from "./notificationSocket.js";

const parseCookies = (cookieHeader = "") => {
  return cookieHeader.split(";").reduce((cookies, cookie) => {
    const separatorIndex = cookie.indexOf("=");

    if (separatorIndex === -1) return cookies;

    const name = cookie.slice(0, separatorIndex).trim();
    const value = cookie.slice(separatorIndex + 1).trim();

    try {
      cookies[name] = decodeURIComponent(value);
    } catch {
      cookies[name] = value;
    }

    return cookies;
  }, {});
};

const getSocketToken = (socket) => {
  const cookies = parseCookies(
    socket.handshake.headers.cookie || ""
  );

  const authToken = socket.handshake.auth?.token;

  const authorization =
    socket.handshake.headers.authorization || "";

  const bearerToken = authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : null;

  return authToken || cookies.token || bearerToken;
};

export const initializeSocket = (httpServer) => {
  const allowedOrigins = (
    process.env.CLIENT_URL || "http://localhost:5173"
  )
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  const io = new Server(httpServer, {
    cors: {
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }

        return callback(new Error("Socket CORS origin not allowed."));
      },
      credentials: true,
      methods: ["GET", "POST"],
    },
    transports: ["websocket", "polling"],
  });

  // Authenticate every socket connection.
  io.use(async (socket, next) => {
    try {
      const token = getSocketToken(socket);

      if (!token) {
        return next(new Error("Authentication required."));
      }

      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET
      );

      const user = await User.findById(decoded.id).select(
        "_id name email role isBlocked"
      );

      if (!user) {
        return next(new Error("User account not found."));
      }

      if (user.isBlocked) {
        return next(new Error("Your account is restricted."));
      }

      socket.user = user;

      next();
    } catch (error) {
      next(
        new Error(
          error.name === "TokenExpiredError"
            ? "Session expired. Please login again."
            : "Invalid authentication token."
        )
      );
    }
  });

  io.on("connection", (socket) => {
    const userId = String(socket.user._id);

    // Every user joins their personal notification room.
    socket.join(`user:${userId}`);

    registerChatSocket(io, socket);
    registerNotificationSocket(io, socket);

    socket.emit("socket_connected", {
      success: true,
      userId,
    });

    socket.on("disconnect", (reason) => {
      console.log(
        `Socket disconnected: ${userId} (${reason})`
      );
    });
  });

  console.log("Socket.IO initialized successfully.");

  return io;
};

export default initializeSocket;
