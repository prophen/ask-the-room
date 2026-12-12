import { defineApp } from "convex/server";
import buildLog from "./components/buildLog/convex.config";
import auth from "@convex-dev/auth/convex.config.js";
import authPassword from "@convex-dev/auth/components/password/convex.config.js";
import authUsername from "@convex-dev/auth/components/username/convex.config.js";
import staticHosting from "@convex-dev/static-hosting/convex.config";
// Username/password auth uses Convex functions, with no root HTTP callbacks.
const app = defineApp({ httpPrefix: "/api" });
app.use(staticHosting, { httpPrefix: "/" });
app.use(auth);
app.use(authPassword);
app.use(authUsername);
app.use(buildLog);
export default app;
