import express from "express";
import cors from "cors";

const app = express();

app.use(cors({ origin: "http://localhost:5000" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (_req, res) => {
 res.status(200).json({
    success: true,
    message: "EventHive API is running"
  });
});


export default app;