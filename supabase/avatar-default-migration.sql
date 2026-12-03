UPDATE public.profiles
SET avatar_url = '/avatars/profile.png'
WHERE avatar_url IS DISTINCT FROM '/avatars/profile.png';
