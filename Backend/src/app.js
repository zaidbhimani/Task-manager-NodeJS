import express from "express";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import cors from "cors";
import taskRouter from "./routes/taskRoutes.js";
import errorMiddleware from "./middleware/middleware.js";
import notFoundMiddleware from "./middleware/notFoundMiddleware.js";
import authRouter from "./routes/authRoutes.js";
import cookieParser from "cookie-parser";
const app = express();
const PORT = "3000";
import "dotenv/config";

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true
  })
);

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth",authRouter);

app.use(taskRouter);

// Catch unmatched routes
app.use(notFoundMiddleware);

// Handle all errors
app.use(errorMiddleware);

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
    app.listen(PORT, () => {
        console.log(`Server is running at ${PORT}`)
    })
}

export default app;