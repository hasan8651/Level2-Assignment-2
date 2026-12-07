import pg from "pg";
import config from "./env";


const { Pool } = pg;

export const pool = new Pool({
  connectionString: config.database_url,
});

pool.on("connect",()=>{
  console.log("Connected to NEON DB");
});

pool.on("error",(error)=>{
  console.error("Database Error:",error);
});

