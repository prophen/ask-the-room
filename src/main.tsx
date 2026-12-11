import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ConvexReactClient } from "convex/react";
import "./index.css";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { api } from "../convex/_generated/api";
import App from "./App.tsx";
const url = import.meta.env.VITE_CONVEX_URL as string | undefined;
const convex = url ? new ConvexReactClient(url) : null;
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {convex ? (
      <ConvexAuthProvider client={convex} api={api.auth}>
        <App />
      </ConvexAuthProvider>
    ) : (
      <main className="note">
        <h1>Connect the development backend</h1>
        <p>
          Run <code>npx convex dev</code> to create a development deployment,
          then restart Vite.
        </p>
      </main>
    )}
  </StrictMode>,
);
