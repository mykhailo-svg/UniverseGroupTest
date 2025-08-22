import { Router } from "express";
import { AppDataSource } from "../db";
import { User } from "../entities/User.entity.";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { AuthTokenPayload } from "../globalTypes";

const router = Router();
const userRepo = () => AppDataSource.getRepository(User);

router.post("/register", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ error: "email & password required" });

  const repo = userRepo();
  const existing = await repo.findOneBy({ email });

  if (existing) return res.status(400).json({ error: "user exists" });

  const hash = await bcrypt.hash(password, 10);
  const user = repo.create({ email, password: hash });

  await repo.save(user);

  const tokenPayload: AuthTokenPayload = {
    id: user.id,
  };

  const token = jwt.sign(tokenPayload, process.env.JWT_SECRET || "verysecret");

  res.json({ token });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ error: "email & password required" });

  const repo = userRepo();
  const user = await repo.findOneBy({ email });

  if (!user) return res.status(401).json({ error: "invalid" });

  const ok = await bcrypt.compare(password, user.password);

  if (!ok) return res.status(401).json({ error: "invalid" });

  const tokenPayload: AuthTokenPayload = {
    id: user.id,
  };

  const token = jwt.sign(tokenPayload, process.env.JWT_SECRET || "verysecret");

  res.json({ token });
});

export default router;
