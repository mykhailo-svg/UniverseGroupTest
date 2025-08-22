import { DataSource } from "typeorm";
import { User } from "./entities/User.entity.";
import { Project } from "./entities/Project.entity";
import { config } from "./config";

const {
  postgresDb: { host, port, password, dbName, user },
} = config;

export const AppDataSource = new DataSource({
  type: "postgres",
  host,
  port,
  username: user,
  password,
  database: dbName,
  synchronize: true,
  entities: [User, Project],
});
