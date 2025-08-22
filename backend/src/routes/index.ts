import express from "express";
import authRoutes from "./auth.route";
import projectRoutes from "./projects.route";

const routes: { endpoint: string; router: express.Router }[] = [
  { endpoint: "/auth", router: authRoutes },
  { endpoint: "/projects", router: projectRoutes },
];

export const injectRoutes = (app: ReturnType<typeof express>) => {
  for (const route of routes) {
    app.use(route.endpoint, route.router);
  }
};
