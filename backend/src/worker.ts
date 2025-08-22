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
      const pendingRepos = await repo.find({ where: { status: "pending" } });
      for (const pendingRepo of pendingRepos) {
        try {
          const ghUrl = `https://api.github.com/repos/${pendingRepo.owner}/${pendingRepo.name}`;

          const headers: any = { Accept: "application/vnd.github+json" };

          if (config.github.token)
            headers.Authorization = `token ${config.github.token}`;

          const githubRepoResponse = await axios.get(ghUrl, {
            headers,
            timeout: 10000,
          });
          const githubRepo = githubRepoResponse.data;

          pendingRepo.stars = githubRepo.stargazers_count || 0;
          pendingRepo.forks = githubRepo.forks_count || 0;
          pendingRepo.issues = githubRepo.open_issues_count || 0;
          pendingRepo.created_at_unix = Math.floor(
            new Date(githubRepo.created_at).getTime() / 1000
          );
          pendingRepo.status = "ready";

          await repo.save(pendingRepo);
          console.log("Updated", `${pendingRepo.owner}/${pendingRepo.name}`);
        } catch (err: any) {
          console.error(
            "Worker fetch error for",
            `${pendingRepo.owner}/${pendingRepo.name}`,
            err?.message || err
          );
          pendingRepo.status = "error";
          await repo.save(pendingRepo);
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
