import { useState } from "react";
import Home from "./pages/Home";
import Agent from "./pages/Agent";

export default function App() {
  const [page, setPage] = useState<"usager" | "agent">("usager");
  return page === "agent"
    ? <Agent onBack={() => setPage("usager")} />
    : <Home onOpenAgent={() => setPage("agent")} />;
}
