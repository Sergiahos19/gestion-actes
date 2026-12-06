
import { Router } from "express";
import {
  consulterToutesDemandes,
  loginAgent
} from "../controllers/agent.controller";
import { modifierStatut } from "../controllers/demande.controller";
import { requireAgent } from "../agent/agent.auth";

const router = Router();

router.post("/login", loginAgent);
router.get("/demandes", requireAgent, consulterToutesDemandes);
router.patch("/demandes/:id/statut", requireAgent, modifierStatut);

export default router;
