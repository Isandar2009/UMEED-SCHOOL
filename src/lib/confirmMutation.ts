type MutationConfirmation = 'save' | 'delete' | 'remove' | 'discard';

export const confirmMutation = (
  language: string,
  action: MutationConfirmation,
  subject: string,
  consequence?: string
): boolean => {
  const isUzbek = language === 'uz';
  const messages: Record<MutationConfirmation, string> = isUzbek
    ? {
        save: `"${subject}" bo'yicha o'zgarishlarni saqlashni tasdiqlaysizmi?`,
        delete: `"${subject}"ni o'chirishni tasdiqlaysizmi? Bu amalni qaytarib bo'lmaydi.`,
        remove: `"${subject}"ni olib tashlashni tasdiqlaysizmi?`,
        discard: `"${subject}"dagi kiritilgan o'zgarishlarni bekor qilasizmi?`
      }
    : {
        save: `Save changes for "${subject}"?`,
        delete: `Delete "${subject}"? This action cannot be undone.`,
        remove: `Remove "${subject}"?`,
        discard: `Discard the unsaved changes for "${subject}"?`
      };

  const extraInfo = consequence ? `\n\n${consequence}` : '';
  return window.confirm(`${messages[action]}${extraInfo}`);
};
