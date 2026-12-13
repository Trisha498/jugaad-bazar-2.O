
import "dotenv/config";
import categoryRoutes from "./routes/categoryRoutes.js";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";

import path from "node:path";
import { fileURLToPath } from "node:url";
import http from "node:http";

import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import { Server } from "socket.io";

// Database
import connectDB from "./config/database.js";

// Models
import User from "./models/User.js";
import Conversation from "./models/Conversation.js";
import Message from "./models/Message.js";

// Middleware
import {
  notFound,
  errorHandler,
} from "./middleware/errorMiddleware.js";

// Realtime notification helper
import sendRealtimeNotification from "./utils/sendRealtimeNotification.js";

// API Routes
import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import exchangeRoutes from "./routes/exchangeRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import adminTransactionRoutes from "./routes/adminTransactionRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";


// --------------------------------------------------
// INITIAL CONFIGURATION
// --------------------------------------------------

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const httpServer = http.createServer(app);

const PORT = process.env.PORT || 5000;

const CLIENT_URL =
  process.env.CLIENT_URL || "http://localhost:5173";


// --------------------------------------------------
// SOCKET.IO CONFIGURATION
// --------------------------------------------------

const io = new Server(httpServer, {
  cors: {
    origin: CLIENT_URL,
    credentials: true,
    methods: ["GET", "POST"],
  },
  transports: ["websocket", "polling"],
});


// --------------------------------------------------
// SECURITY AND GLOBAL MIDDLEWARE
// --------------------------------------------------

app.disable("x-powered-by");

app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
  })
);

app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));

app.use(cookieParser());

if (process.env.NODE_ENV !== "production") {
  app.use(morgan("dev"));
}


// --------------------------------------------------
// RATE LIMITING
// --------------------------------------------------

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

app.use("/api", apiLimiter);


// --------------------------------------------------
// STATIC FILES
// --------------------------------------------------

app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);


// --------------------------------------------------
// BASIC ROUTES
// --------------------------------------------------

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Jugaad Bazaar API is running.",
    environment: process.env.NODE_ENV || "development",
    timestamp: new Date().toISOString(),
  });
});


app.get("/api/health", (req, res) => {
  const databaseState = mongoose.connection.readyState;

  const databaseStatus =
    databaseState === 1
      ? "Connected"
      : databaseState === 2
        ? "Connecting"
        : "Disconnected";

  res.status(200).json({
    success: true,
    message: "Jugaad Bazaar server health check.",
    database: databaseStatus,
    environment: process.env.NODE_ENV || "development",
    timestamp: new Date().toISOString(),
  });
});


// --------------------------------------------------
// API ROUTES
// --------------------------------------------------

app.use("/api/auth", authRoutes);

app.use("/api/products", productRoutes);

app.use("/api/wishlist", wishlistRoutes);

app.use("/api/orders", orderRoutes);

app.use("/api/exchanges", exchangeRoutes);

app.use("/api/reviews", reviewRoutes);

app.use("/api/notifications", notificationRoutes);

app.use("/api/profile", profileRoutes);

app.use("/api/reports", reportRoutes);

app.use("/api/admin", adminRoutes);

// Additional admin transaction monitoring routes
app.use("/api/admin", adminTransactionRoutes);

app.use("/api/chat", chatRoutes);

app.use("/api/categories", categoryRoutes);

// --------------------------------------------------
// SOCKET.IO AUTHENTICATION
// --------------------------------------------------

io.use(async (socket, next) => {
  try {
    const cookieHeader = socket.handshake.headers.cookie || "";

    const cookies = Object.fromEntries(
      cookieHeader
        .split(";")
        .filter(Boolean)
        .map((cookie) => {
          const separatorIndex = cookie.indexOf("=");

          if (separatorIndex === -1) {
            return [cookie.trim(), ""];
          }

          const key = cookie.slice(0, separatorIndex).trim();
          const value = cookie
            .slice(separatorIndex + 1)
            .trim();

          return [key, decodeURIComponent(value)];
        })
    );

    const cookieToken = cookies.token;

    const authToken = socket.handshake.auth?.token;

    const bearerHeader =
      socket.handshake.headers.authorization;

    const bearerToken = bearerHeader?.startsWith("Bearer ")
      ? bearerHeader.slice(7)
      : null;

    const token = cookieToken || authToken || bearerToken;

    if (!token) {
      return next(new Error("Authentication required."));
    }

    if (!process.env.JWT_SECRET) {
      return next(new Error("JWT secret is not configured."));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id || decoded.userId);

    if (!user) {
      return next(new Error("User not found."));
    }

    if (user.isBlocked) {
      return next(new Error("Your account is restricted."));
    }

    socket.userId = user._id.toString();

    socket.user = user;

    next();
  } catch (error) {
    console.error("Socket authentication error:", error.message);

    next(new Error("Invalid or expired authentication."));
  }
});


// --------------------------------------------------
// SOCKET.IO CONNECTION
// --------------------------------------------------

io.on("connection", (socket) => {
  console.log(`Socket connected: ${socket.userId}`);

  // Join personal notification room
  socket.join(`user:${socket.userId}`);


  // ------------------------------------------------
  // JOIN CONVERSATION
  // ------------------------------------------------

  socket.on("join_conversation", async (conversationId) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(conversationId)) {
        return;
      }

      const conversation = await Conversation.findById(
        conversationId
      );

      if (!conversation) {
        return;
      }

      const isParticipant = conversation.participants.some(
        (participant) =>
          participant.toString() === socket.userId
      );

      if (!isParticipant) {
        return;
      }

      socket.join(`conversation:${conversationId}`);

      console.log(
        `${socket.userId} joined conversation ${conversationId}`
      );
    } catch (error) {
      console.error("Join conversation error:", error.message);
    }
  });


  // ------------------------------------------------
  // LEAVE CONVERSATION
  // ------------------------------------------------

  socket.on("leave_conversation", (conversationId) => {
    if (!conversationId) return;

    socket.leave(`conversation:${conversationId}`);
  });


  // ------------------------------------------------
  // SEND MESSAGE
  // ------------------------------------------------

  socket.on("send_message", async (payload, callback) => {
    try {
      const conversationId = payload?.conversationId;

      const text = String(payload?.text || "").trim();

      if (
        !conversationId ||
        !mongoose.Types.ObjectId.isValid(conversationId)
      ) {
        throw new Error("Invalid conversation.");
      }

      if (!text) {
        throw new Error("Message cannot be empty.");
      }

      if (text.length > 3000) {
        throw new Error("Message cannot exceed 3000 characters.");
      }

      const conversation = await Conversation.findById(
        conversationId
      );

      if (!conversation) {
        throw new Error("Conversation not found.");
      }

      const isParticipant = conversation.participants.some(
        (participant) =>
          participant.toString() === socket.userId
      );

      if (!isParticipant) {
        throw new Error("You are not a participant in this conversation.");
      }

      const receiver = conversation.participants.find(
        (participant) =>
          participant.toString() !== socket.userId
      );

      if (!receiver) {
        throw new Error("Conversation receiver not found.");
      }

      const message = await Message.create({
        conversation: conversationId,
        sender: socket.userId,
        text,
        readBy: [socket.userId],
      });

      const populatedMessage = await Message.findById(
        message._id
      ).populate("sender", "name avatar");

      // Update conversation's last message
      conversation.lastMessage = text;
      conversation.lastMessageAt = new Date();

      await conversation.save();

      // Send message to conversation room
      io.to(`conversation:${conversationId}`).emit(
        "new_message",
        populatedMessage
      );

      // Send realtime notification to receiver
      await sendRealtimeNotification({
        io,
        recipient: receiver,
        sender: socket.userId,
        type: "NEW_MESSAGE",
        title: "New message",
        message: `${socket.user.name} sent you a message.`,
        link: `/chat?conversationId=${conversationId}`,
        relatedConversation: conversationId,
      });

      // Acknowledge successful send
      if (typeof callback === "function") {
        callback({
          success: true,
          message: "Message sent successfully.",
          data: populatedMessage,
        });
      }
    } catch (error) {
      console.error("Send message error:", error.message);

      if (typeof callback === "function") {
        callback({
          success: false,
          message: error.message || "Unable to send message.",
        });
      }
    }
  });


  // ------------------------------------------------
  // MARK MESSAGES AS READ
  // ------------------------------------------------

  socket.on("mark_read", async (conversationId) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(conversationId)) {
        return;
      }

      const conversation = await Conversation.findById(
        conversationId
      );

      if (!conversation) {
        return;
      }

      const isParticipant = conversation.participants.some(
        (participant) =>
          participant.toString() === socket.userId
      );

      if (!isParticipant) {
        return;
      }

      await Message.updateMany(
        {
          conversation: conversationId,
          sender: { $ne: socket.userId },
          readBy: { $ne: socket.userId },
        },
        {
          $addToSet: {
            readBy: socket.userId,
          },
        }
      );

      io.to(`conversation:${conversationId}`).emit(
        "messages_read",
        {
          conversationId,
          userId: socket.userId,
          readAt: new Date(),
        }
      );
    } catch (error) {
      console.error("Mark read error:", error.message);
    }
  });


  // ------------------------------------------------
  // SOCKET DISCONNECT
  // ------------------------------------------------

  socket.on("disconnect", (reason) => {
    console.log(
      `Socket disconnected: ${socket.userId}`,
      reason
    );
  });
});


// --------------------------------------------------
// ERROR HANDLING
// --------------------------------------------------

app.use(notFound);

app.use(errorHandler);


// --------------------------------------------------
// SERVER STARTUP
// --------------------------------------------------

const startServer = async () => {
  try {
    await connectDB();

    httpServer.listen(PORT, () => {
      console.log("--------------------------------------");
      console.log(" JUGAAD BAZAAR SERVER STARTED");
      console.log("--------------------------------------");
      console.log(`Port: ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
      console.log(`Frontend: ${CLIENT_URL}`);
      console.log(`API: http://localhost:${PORT}/api`);
      console.log(`Health: http://localhost:${PORT}/api/health`);
      console.log("--------------------------------------");
    });
  } catch (error) {
    console.error("Server startup failed:", error);

    process.exit(1);
  }
};

startServer();


// --------------------------------------------------
// EXPORTS
// --------------------------------------------------

export {
  app,
  httpServer,
  io,
};
