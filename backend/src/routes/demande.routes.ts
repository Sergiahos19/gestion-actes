import { Router } from "express";
import {
  deposerDemande,
  consulterDemandes,
} from "../controllers/demande.controller";

const router = Router();

router.post("/", deposerDemande);
router.get("/", consulterDemandes);

export default router;