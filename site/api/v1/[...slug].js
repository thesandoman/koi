// Vercel function: the whole Koi API under /api/v1. Same handler as the Node server.
import { handleApi } from "../../server/db.js";
export default handleApi;
