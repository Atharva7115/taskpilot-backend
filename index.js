import "./config/env.js";
import express from "express";
import http from "http";
import { Server } from "socket.io";
import { connectDB } from "./db/connection.js";
import authRouter from "./routes/Authroutes.js";
import userRouter from "./routes/userRoutes.js";
import workRouter from "./routes/workspaceRoutes.js";
import boardRouter from "./routes/boardRoutes.js";
import listRouter from "./routes/listRoutes.js";
import taskrouter from "./routes/cardRoutes.js";
import cookieParser from "cookie-parser";
import cors from "cors";

const app = express();

// ✅ Dynamically handle both local & deployed frontends
const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL, // e.g. your Vercel domain
].filter(Boolean); // removes undefined values

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser(process.env.COOKIE_SECRET));

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.io
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  },
});

// Attach io to req
app.use((req, res, next) => {
  req.io = io;
  next();
});

// 🔥 Socket.io events
io.on("connection", (socket) => {
  console.log("🟢 Client connected:", socket.id);

  socket.on("joinBoard", (boardId) => {
    socket.join(boardId);
    console.log(`📌 User ${socket.id} joined board ${boardId}`);
  });

  socket.on("taskMoved", (data) => {
    socket.to(data.boardId).emit("taskMoved", data);
  });

  socket.on("columnMoved", (data) => {
    socket.to(data.boardId).emit("columnMoved", data);
  });

  socket.on("disconnect", () => {
    console.log("🔴 Client disconnected:", socket.id);
  });
});

// Routes
app.get("/", (req, res) => {
  res.send("✅ Backend server is running successfully!");
});

app.use("/api/auth", authRouter);
app.use("/api/user", userRouter);
app.use("/api/workspaces", workRouter);
app.use("/api/boards", boardRouter);
app.use("/api/columns", listRouter);
app.use("/api/tasks", taskrouter);

// Start server after DB connection
const PORT = process.env.PORT || 8080;

connectDB()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
      console.log(`✅ Allowed origins: ${allowedOrigins.join(", ")}`);
    });
  })
  .catch((error) => {
    console.error("❌ Failed to connect to the database:", error);
  });
