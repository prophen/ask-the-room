import { defineApp } from "convex/server";
import buildLog from "./components/buildLog/convex.config";
const app = defineApp();
app.use(buildLog);
export default app;
