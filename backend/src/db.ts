import { DataSource } from "typeorm";
import { User } from "./entities/User.entity.";
import { Project } from "./entities/Project.entity";

export const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env.POSTGRES_HOST || "localhost",
  port: Number(process.env.POSTGRES_PORT || 5438),
  username: process.env.POSTGRES_USER || "pguser",
  password: process.env.POSTGRES_PASSWORD || "pgpass",
  database: process.env.POSTGRES_DB || "githubcrm",
  synchronize: true,
  entities: [User, Project],
});
