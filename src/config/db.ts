import pg from "pg";
import config from "./env";


const { Pool } = pg;

export const pool = new Pool({
  connectionString: config.database_url,
  connectionTimeoutMillis: 10000
});

pool.on("connect",()=>{
  console.log("Connected to NEON DB");
});

pool.on("error",(error: Error)=>{
  console.error("Database Error:",error);
});

