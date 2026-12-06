import "dotenv/config";
import app from "./app";
import { database } from "./config/database";

const PORT = Number(process.env.PORT || 5000);

async function startServer(): Promise<void> {
  try {
    const connection = await database.getConnection();
    console.log("Connexion MySQL réussie.");
    connection.release();

    app.listen(PORT, () => {
      console.log(`Serveur démarré sur http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Impossible de démarrer le serveur :", error);
    process.exit(1);
  }
}

void startServer();