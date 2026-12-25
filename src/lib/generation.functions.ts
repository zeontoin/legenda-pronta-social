import { createServerFn } from "@tanstack/react-start";
import { generationSchema } from "./generation";
import { requestContent } from "./generation.server";

export const generateContent = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => generationSchema.parse(data))
  .handler(async ({ data }) => requestContent(data, process.env["N8N_WEBHOOK_URL"], process.env["N8N_API_KEY"]));
