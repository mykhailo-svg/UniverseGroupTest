import { Router } from "express";
import { AppDataSource } from "../db";
import { Project } from "../entities/Project";
import jwt from "jsonwebtoken";
import axios from "axios";
import mongoose from "mongoose";

const router = Router();
const projectRepo = () => AppDataSource.getRepository(Project);

function authMiddleware(req: any, res: any, next: any) {
  const header = req.headers.authorization;
  const token = header?.split?.(" ")[1];
  if (!token) return res.status(401).json({ error: "no token" });
  try {
    const payload: any = jwt.verify(
      token,
      process.env.JWT_SECRET || "verysecret"
    );
    req.userId = payload.id;
    next();
  } catch (e) {
    return res.status(401).json({ error: "invalid token" });
  }
}

// Mongoose generic schema for raw GitHub responses
const rawSchema = new mongoose.Schema({}, { strict: false });
const RawModel = mongoose.models.Raw || mongoose.model("Raw", rawSchema);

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
    const p = projectRepo().create({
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
    await projectRepo().save(p);
    return res.status(201).json({ id: p.id, status: p.status });
  } catch (err: any) {
    console.error("Add project error", err);
    return res.status(500).json({ error: "internal error" });
  }
});

/**
 * List projects — returns all projects (no pagination for simplicity).
 */
router.get("/", authMiddleware, async (req: any, res) => {
  try {
    const list = await projectRepo().find({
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
router.post("/:id/update", authMiddleware, async (req: any, res) => {
  const id = req.params.id;
  try {
    const proj = await projectRepo().findOneBy({ id });
    if (!proj) return res.status(404).json({ error: "not found" });

    const ghUrl = `https://api.github.com/repos/${proj.owner}/${proj.name}`;
    const headers: any = { Accept: "application/vnd.github+json" };
    if (process.env.GITHUB_TOKEN)
      headers.Authorization = `token ${process.env.GITHUB_TOKEN}`;

    const r = await axios.get(ghUrl, { headers });
    const d = r.data;

    proj.stars = d.stargazers_count || 0;
    proj.forks = d.forks_count || 0;
    proj.issues = d.open_issues_count || 0;
    proj.created_at_unix = Math.floor(new Date(d.created_at).getTime() / 1000);
    proj.status = "ready";

    const raw = await new RawModel(d).save();
    proj.raw_mongo_id = raw._id.toString();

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
    } catch (_) {
      /* ignore */
    }
    return res
      .status(500)
      .json({ error: "fetch error", details: e?.message || String(e) });
  }
});

/**
 * Delete project by id.
 */
router.delete("/:id", authMiddleware, async (req: any, res) => {
  const id = req.params.id;
  try {
    const proj = await projectRepo().findOneBy({ id });
    if (!proj) return res.status(404).json({ error: "not found" });

    // Optionally delete raw Mongo doc if present
    if (proj.raw_mongo_id) {
      try {
        await RawModel.deleteOne({ _id: proj.raw_mongo_id });
      } catch (e) {
        /* ignore */
      }
    }

    await projectRepo().delete({ id });
    return res.json({ ok: true });
  } catch (err: any) {
    console.error("Delete project error", err);
    return res.status(500).json({ error: "internal" });
  }
});

export default router;
