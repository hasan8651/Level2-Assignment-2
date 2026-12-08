import express from "express";
import cors from "cors";
import { notFoundMiddleware } from "./middleware/not-found.middleware";
import { errorMiddleware } from "./middleware/error.middleware";
import authRouter from "./modules/auth/auth.route";

const app = express();

app.use(cors({ origin: "http://localhost:5000" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/v1/auth", authRouter);

app.get("/", (_req, res) => {
 res.status(200).json({
    success: true,
    message: "EventHive API is running"
  });
});

app.use(notFoundMiddleware)
app.use(errorMiddleware)

export default app;