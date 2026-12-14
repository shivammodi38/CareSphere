ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS avatar_url text DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS city_state text DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS city_code text DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS city_lat double precision;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS city_lng double precision;
ALTER TABLE public.profiles ALTER COLUMN city SET DEFAULT '';

UPDATE public.profiles
SET city = ''
WHERE city = 'Pune' AND COALESCE(city_state, '') = '' AND city_lat IS NULL;

NOTIFY pgrst, 'reload schema';
