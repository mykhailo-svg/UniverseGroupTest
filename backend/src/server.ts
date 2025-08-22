import "reflect-metadata";
import express from "express";
import dotenv from "dotenv";
import { AppDataSource } from "./db";
import cors from "cors";
import { injectRoutes } from "./routes";
import { config } from "./config";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

injectRoutes(app);

const PORT = config.port;

AppDataSource.initialize()
  .then(async () => {
    app.listen(PORT, () => console.log("Server listening on", PORT));
  })
  .catch((err) => console.error("DB init error", err));
