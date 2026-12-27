import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { adminSaveSchema, listSchema } from "./admin";
import { assertAdmin, listRecords, saveRecord } from "./admin.server";

export const getAdminRecords = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => listSchema.parse(data)).handler(async ({ data, context }) => {
    setResponseHeader("Cache-Control", "no-store");
    await assertAdmin(context.supabase, context.userId);
    return listRecords(context.supabase, data.section, data.page);
  });
export const saveAdminRecord = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => adminSaveSchema.parse(data)).handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    return saveRecord(context.supabase, data);
  });
export const convertLead = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ id: z.string().uuid() }).parse(data)).handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const result = await context.supabase.rpc("convert_lead", { _lead_id: data.id });
    if (result.error) throw new Error("Não foi possível transformar o lead em cliente.");
    return { id: result.data };
  });
