// @ts-expect-error -- `bun run build` writes this file, so it has no types
import app from "../dist/server/server.js";

import { start } from "./server";

start(app);
