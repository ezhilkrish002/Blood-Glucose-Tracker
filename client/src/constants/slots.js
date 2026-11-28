export const SLOT_OPTIONS = [
  { value: 'MORNING', label: 'Morning (Fasting)' },
  { value: 'AFTER_BREAKFAST', label: 'After Breakfast' },
  { value: 'AFTER_LUNCH', label: 'After Lunch' },
  { value: 'AFTER_DINNER', label: 'After Dinner' },
];

export const SLOT_LABELS = Object.fromEntries(
  SLOT_OPTIONS.map((s) => [s.value, s.label])
);

export function getSlotLabel(slot) {
  return SLOT_LABELS[slot] || slot;
}
