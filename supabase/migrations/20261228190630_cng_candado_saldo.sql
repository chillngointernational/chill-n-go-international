-- PN-0151 · Candado: nadie edita su propio saldo ni su estado de pago.
-- Cada persona solo puede cambiar su foto, su nombre visible y su biografía.
revoke insert, update, truncate, references, trigger on public.identity_profiles from anon, authenticated;
grant update (avatar_url, display_name, bio) on public.identity_profiles to authenticated;
revoke insert, update, delete, truncate, references, trigger on public.chilliums_ledger, public.subscriptions from anon, authenticated;
