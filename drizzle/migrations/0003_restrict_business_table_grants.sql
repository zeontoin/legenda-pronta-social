REVOKE ALL ON public.leads, public.clients, public.deliveries, public.reminders, public.user_roles FROM anon, authenticated;
GRANT INSERT ON public.leads TO anon;
GRANT SELECT, UPDATE ON public.leads TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.clients, public.deliveries, public.reminders TO authenticated;
GRANT SELECT ON public.user_roles TO authenticated;