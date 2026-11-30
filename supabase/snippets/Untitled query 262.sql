-- Creates (or updates) the profiles row that makes this account an ADMIN.
insert into public.profiles (id, role, name, phone, language)
select id, 'ADMIN', 'Admin', '+251900000000', 'en'
from auth.users
where email = 'natnaeltsedeke63@gmail.com'
on conflict (id) do update set role = 'ADMIN';