import { Router } from "express";
import { AppDataSource } from "../db";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { AuthTokenPayload } from "../globalTypes";
import { config } from "../config";
import { User } from "../entities/User.entity.";

const router = Router();
const userRepo = () => AppDataSource.getRepository(User);

// --- Reusable helpers ---

// Validate email & password
const validateCredentials = (
  email?: User["email"],
  password?: User["password"]
) => {
  if (!email || !password) {
    throw { status: 400, message: "email & password required" };
  }
};

// Generate JWT token
const generateToken = (userId: User["id"]) => {
  const payload: AuthTokenPayload = { id: userId };
  return jwt.sign(payload, config.jwt.secret);
};

// --- Routes ---

router.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body;
    validateCredentials(email, password);

    const repo = userRepo();
    const existing = await repo.findOneBy({ email });

    if (existing) return res.status(400).json({ error: "user exists" });

    const hash = await bcrypt.hash(password, 10);
    const user = repo.create({ email, password: hash });
    await repo.save(user);

    res.json({ token: generateToken(user.id) });
  } catch (err: any) {
    res.status(err.status || 500).json({ error: "Internal error" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    validateCredentials(email, password);

    const repo = userRepo();
    const user = await repo.findOneBy({ email });
    if (!user) return res.status(401).json({ error: "invalid" });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ error: "invalid" });

    res.json({ token: generateToken(user.id) });
  } catch (err: any) {
    res.status(err.status || 500).json({ error: "Internal error" });
  }
});

export default router;
