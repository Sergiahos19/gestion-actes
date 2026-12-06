import { randomBytes, timingSafeEqual } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/app-error";

interface AgentSession {
  username: string;
  expiresAt: number;
}

// Sessions conservées en mémoire : aucune clé secrète à configurer dans .env.
// Elles expirent après 8 heures et sont supprimées au redémarrage du backend.
const sessions = new Map<string, AgentSession>();
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;

function sameValue(provided: string, expected: string): boolean {
  const left = Buffer.from(provided);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function verifyAgentCredentials(username: string, password: string): boolean {
  const expectedUsername = process.env.AGENT_USERNAME || "";
  const expectedPassword = process.env.AGENT_PASSWORD || "";
  if (!expectedUsername || !expectedPassword) return false;
  return sameValue(username, expectedUsername) && sameValue(password, expectedPassword);
}

export function createAgentToken(username: string): string {
  const token = randomBytes(32).toString("hex");
  sessions.set(token, { username, expiresAt: Date.now() + SESSION_DURATION_MS });
  return token;
}

export function requireAgent(req: Request, _res: Response, next: NextFunction): void {
  const authorization = req.header("authorization") || "";
  const [scheme, token] = authorization.split(" ");
  if (scheme !== "Bearer" || !token) {
    next(new AppError("Veuillez vous connecter à l'espace agent.", 401));
    return;
  }

  const session = sessions.get(token);
  if (!session) {
    next(new AppError("Session agent invalide. Veuillez vous reconnecter.", 401));
    return;
  }

  if (session.expiresAt <= Date.now()) {
    sessions.delete(token);
    next(new AppError("Votre connexion a expiré. Veuillez vous reconnecter.", 401));
    return;
  }

  next();
}
