import { createServerFn } from "@tanstack/react-start";
import { leadSchema } from "./business";
import { saveLead } from "./lead.server";

export const createLead = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => leadSchema.parse(data))
  .handler(async ({ data }) => saveLead(data));
