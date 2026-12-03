export interface AvatarOption {
  id: string;
  label: string;
  file: string;
}

export const AVATAR_OPTIONS: AvatarOption[] = [
  { id: 'sunny', label: 'Aisha', file: 'aisha.png' },
  { id: 'milo', label: 'Bekzod', file: 'bekzod.png' },
  { id: 'luna', label: 'Jamshid', file: 'jamshid.png' },
  { id: 'atlas', label: 'Malika', file: 'malika.png' },
  { id: 'nora', label: 'Sofia', file: 'sofia.png' },
  { id: 'river', label: 'Alex', file: 'alex.png' },
  { id: 'zara', label: 'Amir', file: 'amir.png' },
  { id: 'kai', label: 'Curly', file: 'curly.png' },
  { id: 'amara', label: 'Profile', file: 'profile.png' },
  { id: 'leo', label: 'Reader', file: 'reader.png' },
  { id: 'sora', label: 'Lola', file: 'lola.png' },
  { id: 'noah', label: 'Rustam', file: 'rustam.png' },
  { id: 'maya', label: 'Sketch 1', file: 'outline-woman.png' },
  { id: 'eden', label: 'Sketch 2', file: 'outline-man.png' },
  { id: 'amir-pose', label: 'Gentleman', file: 'gentleman.png' },
  { id: 'winter', label: 'Winter', file: 'winter-girl.png' },
  { id: 'scarf', label: 'Scarf', file: 'scarf.png' },
  { id: 'teacher', label: 'Teacher', file: 'teacher.png' }
];

export const DEFAULT_AVATAR_ID = 'amara';
const DEFAULT_AVATAR = AVATAR_OPTIONS.find(avatar => avatar.id === DEFAULT_AVATAR_ID) || AVATAR_OPTIONS[0];

export const getAvatarUrl = (avatar: AvatarOption): string => `/avatars/${avatar.file}`;
export const DEFAULT_AVATAR_URL = getAvatarUrl(DEFAULT_AVATAR);

export const getAvatarIdFromUrl = (avatarUrl: string): string | null => {
  const selectedAvatar = AVATAR_OPTIONS.find(avatar =>
    avatarUrl === getAvatarUrl(avatar) || avatarUrl.endsWith(`/${avatar.file}`)
  );
  return selectedAvatar?.id || null;
};

export const getAvatarDisplayUrl = (avatarUrl?: string | null): string => {
  const savedAvatarId = avatarUrl ? getAvatarIdFromUrl(avatarUrl) : null;
  const avatar = AVATAR_OPTIONS.find(option => option.id === (savedAvatarId || DEFAULT_AVATAR_ID));
  return getAvatarUrl(avatar || DEFAULT_AVATAR);
};
