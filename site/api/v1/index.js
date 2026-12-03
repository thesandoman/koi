// Vercel function: the whole Koi API under /api/v1 (vercel.json rewrites every /api/v1/* path here). Same handler as the Node server.
import { handleApi } from "../../server/db.js";
export default handleApi;
