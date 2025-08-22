import "reflect-metadata";
import { AppDataSource } from "./db";
import axios from "axios";
import { Project } from "./entities/Project.entity";
import { config } from "./config";

async function main() {
  await AppDataSource.initialize();

  const repo = AppDataSource.getRepository(Project);

  console.log("Worker started - polling for pending projects");

  // Poll for pending projects periodically
  setInterval(async () => {
    try {
      const pend = await repo.find({ where: { status: "pending" } });
      for (const p of pend) {
        try {
          const ghUrl = `https://api.github.com/repos/${p.owner}/${p.name}`;
          const headers: any = { Accept: "application/vnd.github+json" };
          if (config.github.token)
            headers.Authorization = `token ${config.github.token}`;
          const r = await axios.get(ghUrl, { headers, timeout: 10000 });
          const d = r.data;
          p.stars = d.stargazers_count || 0;
          p.forks = d.forks_count || 0;
          p.issues = d.open_issues_count || 0;
          p.created_at_unix = Math.floor(
            new Date(d.created_at).getTime() / 1000
          );
          p.status = "ready";

          await repo.save(p);
          console.log("Updated", `${p.owner}/${p.name}`);
        } catch (err: any) {
          console.error(
            "Worker fetch error for",
            `${p.owner}/${p.name}`,
            err?.message || err
          );
          p.status = "error";
          await repo.save(p);
        }
      }
    } catch (e) {
      console.error("Worker polling error", e);
    }
  }, config.worker.pollMs);
}

main().catch((err) => {
  console.error("Worker failed", err);
  process.exit(1);
});
