-- PN-0151 · Puerta «CNG+»: solo por invitación.
insert into public.id_modulos (clave,nombre,marca,sitio,descripcion,hosts,remitente,orden,registro_abierto,activo) values
('cng-plus','CNG+','CNG+','https://www.chillngointernational.com',
 'Socios de CNG+. Entran solo por invitación. Una cuenta de equipo nunca se usa como cuenta de socio.',
 array['www.chillngointernational.com','chillngointernational.com','chill-n-go-international.vercel.app'],
 'CNG+ <welcome@chillngointernational.com>',25,false,true);

-- El sitio pregunta: ¿esta cuenta tiene la puerta CNG+ activa?
create function public.cng_tiene_puerta() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.id_accesos a
                  where a.auth_user_id = auth.uid() and a.modulo = 'cng-plus' and a.estado = 'activo');
$$;
revoke all on function public.cng_tiene_puerta() from public, anon;
grant execute on function public.cng_tiene_puerta() to authenticated, service_role;

-- Al registrarse el acceso, nace su perfil de socio: saldo 0 y pago inactivo.
create function public.id_acceso_cng_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.identity_profiles (user_id, email, full_name, source_lob)
  select u.id, lower(u.email), p.nombre, 'cng_plus'
    from auth.users u join public.id_personas p on p.id = new.persona_id
   where u.id = new.auth_user_id and u.email is not null
  on conflict do nothing;
  return new;
end $$;
revoke all on function public.id_acceso_cng_perfil() from public, anon, authenticated, service_role;
create trigger id_accesos_cng_perfil after insert or update of estado on public.id_accesos
  for each row when (new.modulo = 'cng-plus' and new.estado = 'activo')
  execute function public.id_acceso_cng_perfil();
