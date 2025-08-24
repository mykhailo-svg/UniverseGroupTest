import { Router } from "express";
import { AppDataSource } from "../db";
import { Project } from "../entities/Project.entity";
import axios from "axios";
import { authMiddleware } from "../middlewares";
import { User } from "../entities/User.entity.";
import { AuthenticatedRequest } from "../globalTypes";
import { config } from "../config";

const router = Router();
const projectRepo = () => AppDataSource.getRepository(Project);
const userRepo = () => AppDataSource.getRepository(User);

/**
 * Add a repository (owner/name). Creates a Project row in Postgres with status 'pending'.
 * Worker will fetch full data and set status to 'ready'.
 */
router.post("/", authMiddleware, async (req: any, res) => {
  const { fullName } = req.body; // e.g. "facebook/react"

  if (!fullName || !/^[\w-]+\/[\w-.]+$/.test(fullName)) {
    return res
      .status(400)
      .json({ error: "invalid format, expected owner/repo" });
  }

  const [owner, name] = fullName.split("/");

  try {
    const project = projectRepo().create({
      owner,
      name,
      url: `https://github.com/${owner}/${name}`,
      created_at_unix: Math.floor(Date.now() / 1000),
      status: "pending",
      added_by: req.userId,
      stars: 0,
      forks: 0,
      issues: 0,
    });

    await projectRepo().save(project);

    return res.status(201).json({ id: project.id, status: project.status });
  } catch (err) {
    console.error("Add project error", err);
    return res.status(500).json({ error: "internal error" });
  }
});

/**
 * List projects — returns all projects (no pagination for simplicity).
 */
router.get("/", authMiddleware, async (req: AuthenticatedRequest, res) => {
  try {
    const user = await userRepo().findOne({ where: { id: req.userId } });

    if (!user) {
      return res.status(500).json({ error: "internal" });
    }

    const list = await projectRepo().find({
      where: { added_by: user },
      order: { created_at_unix: "DESC" },
    });

    return res.json(list);
  } catch (err: any) {
    console.error("List projects error", err);
    return res.status(500).json({ error: "internal" });
  }
});

/**
 * Force update: immediately fetch data from GitHub for project id.
 */
router.post(
  "/:id/update",
  authMiddleware,
  async (req: AuthenticatedRequest, res) => {
    const id = req.params.id;
    try {
      const proj = await projectRepo().findOneBy({ id });
      if (!proj) return res.status(404).json({ error: "not found" });

      const ghUrl = `https://api.github.com/repos/${proj.owner}/${proj.name}`;
      const headers: Record<string, string> = {
        Accept: "application/vnd.github+json",
      };

      if (config.github.token)
        headers.Authorization = `token ${config.github.token}`;

      const githubRepoResponse = await axios.get(ghUrl, { headers });
      const githubRepo = githubRepoResponse.data;

      proj.stars = githubRepo.stargazers_count || 0;
      proj.forks = githubRepo.forks_count || 0;
      proj.issues = githubRepo.open_issues_count || 0;
      proj.created_at_unix = Math.floor(
        new Date(githubRepo.created_at).getTime() / 1000
      );
      proj.status = "ready";

      await projectRepo().save(proj);

      return res.json({ ok: true, project: proj });
    } catch (e: any) {
      console.error("Force update error", e?.message || e);
      try {
        const proj = await projectRepo().findOneBy({ id });

        if (proj) {
          proj.status = "error";
          await projectRepo().save(proj);
        }
      } catch (_) {}

      return res
        .status(500)
        .json({ error: "fetch error", details: e?.message || String(e) });
    }
  }
);

/**
 * Delete project by id.
 */
router.delete(
  "/:id",
  authMiddleware,
  async (req: AuthenticatedRequest, res) => {
    const id = req.params.id;

    try {
      const proj = await projectRepo().findOneBy({ id });
      if (!proj) return res.status(404).json({ error: "not found" });

      await projectRepo().delete({ id });

      return res.json({ ok: true });
    } catch (err: any) {
      console.error("Delete project error", err);
      return res.status(500).json({ error: "internal" });
    }
  }
);

export default router;
