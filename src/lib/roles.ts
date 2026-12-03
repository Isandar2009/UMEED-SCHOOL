import { Group, UserProfile, UserRole } from '../types';

export const getAccessibleGroupIds = (user: UserProfile | null | undefined, groups: Group[] = []): string[] => {
  if (!user) return [];
  if (user.role === 'teacher') return groups.filter(group => group.teacher_id === user.id).map(group => group.id);
  if (user.role === 'teacher_assistant') return groups.filter(group => (group.assistant_ids || []).includes(user.id)).map(group => group.id);
  return [];
};

export const getEffectiveTeacherId = (
  user: UserProfile | null | undefined
): string | null => {
  return user?.role === 'teacher' ? user.id : null;
};
