import express from "express";
import cors from "cors";
import demandeRoutes from "./routes/demande.routes";
import agentRoutes from "./routes/agent.routes";
import { notFoundMiddleware } from "./middlewares/not-found.middleware";
import { errorMiddleware } from "./middlewares/error.middleware";

const app = express();

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

app.get("/", (_req, res) => {
  res.status(200).json({
    message: "API de gestion des demandes d'actes administratifs."
  });
});

app.use("/api/demandes", demandeRoutes);
app.use("/api/agent", agentRoutes);
app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;