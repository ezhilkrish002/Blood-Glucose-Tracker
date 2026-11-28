const SLOT_LABELS = {
  MORNING: 'Morning (Fasting)',
  AFTER_BREAKFAST: 'After Breakfast',
  AFTER_LUNCH: 'After Lunch',
  AFTER_DINNER: 'After Dinner',
};

const SLOT_ORDER = ['MORNING', 'AFTER_BREAKFAST', 'AFTER_LUNCH', 'AFTER_DINNER'];

function getSlotLabel(slot) {
  return SLOT_LABELS[slot] || slot;
}

module.exports = {
  SLOT_LABELS,
  SLOT_ORDER,
  getSlotLabel,
};
