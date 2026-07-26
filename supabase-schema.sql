-- Déli Terasz Apartmanok - Supabase adatbázis séma
-- Futtatás: Supabase Dashboard → SQL Editor → illeszd be és futtasd le.

-- Foglalások tábla
create table if not exists public.bookings (
  id text primary key,
  first_name text not null,
  last_name text not null,
  email text not null,
  phone text not null,
  check_in date not null,
  check_out date not null,
  apartment text not null check (apartment in ('a-apartman', 'b-apartman', 'c-apartman')),
  guests integer not null check (guests > 0),
  message text not null default '',
  total_price integer not null check (total_price >= 0),
  status text not null default 'PENDING' check (status in ('PENDING', 'CONFIRMED', 'CANCELLED')),
  payment_id text,
  created_at timestamptz not null default now()
);

create index if not exists bookings_apartment_idx on public.bookings (apartment, status);
create index if not exists bookings_dates_idx on public.bookings (check_in, check_out);

-- ⛔ DUPLA FOGLALÁS ELLENI VÉDELEM (adatbázis-szintű garancia)
-- Megakadályozza, hogy ugyanahhoz az apartmanhoz két MEGERŐSÍTETT (CONFIRMED)
-- foglalás átfedő időszakra jöjjön létre — még párhuzamos kérések esetén is.
-- (A fizetetlen PENDING foglalások átfedhetnek: több vendég is megkezdheti a
--  fizetést ugyanarra a dátumra, de csak az ELSŐ fizető foglalása lesz CONFIRMED.)
create extension if not exists btree_gist;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'bookings_no_overlap'
  ) then
    alter table public.bookings
      add constraint bookings_no_overlap
      exclude using gist (
        apartment with =,
        daterange(check_in, check_out, '[)') with &&
      ) where (status = 'CONFIRMED');
  end if;
end $$;

-- Értékelések tábla
create table if not exists public.reviews (
  id text primary key,
  name text not null,
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  apartment text not null,
  review_date date not null default current_date,
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists reviews_apartment_idx on public.reviews (apartment);

-- Row Level Security: bekapcsoljuk, és NEM adunk publikus hozzáférést.
-- A szerver a service_role kulccsal éri el a táblákat (az megkerüli az RLS-t),
-- így a böngészőből (anon kulccsal) senki nem tud olvasni/írni.
alter table public.bookings enable row level security;
alter table public.reviews enable row level security;

-- Meglévő értékelések betöltése (csak egyszer fut le, ütközésnél nem csinál semmit)
insert into public.reviews (id, name, rating, comment, apartment, review_date, verified) values
  ('1', 'Kovács Anna', 5, 'Fantasztikus apartman, minden tökéletes volt! Tiszta, modern és remek helyen található.', 'A Apartman', '2024-01-15', true),
  ('2', 'Nagy Péter', 5, 'Kiváló szolgáltatás, kedves tulajdonos. Minden igényünket kielégítette.', 'B Apartman', '2024-01-10', true),
  ('3', 'Szabó Mária', 4, 'Nagyon jó apartman, csak a parkolás volt kicsit nehézkes. De összességében ajánlom!', 'C Apartman', '2024-01-05', true),
  ('4', 'Tóth János', 5, 'Minden várakozásunkat felülmúlta. Tiszta, kényelmes és jó ár-érték arány.', 'A Apartman', '2023-12-28', true),
  ('5', 'Horváth Éva', 5, 'Tökéletes választás volt! A tulajdonos nagyon segítőkész és az apartman gyönyörű.', 'B Apartman', '2023-12-20', true)
on conflict (id) do nothing;
