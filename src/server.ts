import app from "./app";
import config from "./config/env";


const server =
app.listen(config.port, () => {
console.log(`EventHive Server Running on PORT: ${config.port}`);
    });