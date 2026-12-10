import app from "./app";
import config from "./config/env";
import { pool } from "./config/db"

const startServer = async () => {
try {
const time = await pool.query("SELECT NOW()");
console.log("Database connected successfully on: ", time.rows[0].now);

app.listen(config.port, () => {
console.log(`EventHive Server Running on PORT: ${config.port}`);
});
} catch (error) {
console.error("Failed to connect server:", error);
}
};

if (!process.env.VERCEL) {
  startServer();
}

export default app;