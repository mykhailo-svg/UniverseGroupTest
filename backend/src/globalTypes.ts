import { Request } from "express";
import { User } from "./entities/User.entity.";

export type AuthenticatedRequest = Request & { userId?: User["id"] };

export type AuthTokenPayload = Pick<User, "id">;
