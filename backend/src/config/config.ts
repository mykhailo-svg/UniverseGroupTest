export const config = {
  port: Number(process.env.PORT),
  jwt: {
    secret: process.env.JWT_SECRET as string,
  },
  github: {
    token: process.env.GITHUB_TOKEN,
  },
  worker: {
    pollMs: Number(process.env.WORKER_POLL_MS),
  },
  postgresDb: {
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT),
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    dbName: process.env.POSTGRES_DB,
  },
};
