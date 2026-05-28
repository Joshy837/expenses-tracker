export const CATEGORIES = [
  { id: 'food',          label: 'Food & Drinks',    emoji: '🍜',  color: '#FF6B35' },
  { id: 'transport',     label: 'Transport',         emoji: '🚌',  color: '#4ECDC4' },
  { id: 'shopping',      label: 'Shopping',          emoji: '🛍️',  color: '#A78BFA' },
  { id: 'entertainment', label: 'Entertainment',     emoji: '🎮',  color: '#F59E0B' },
  { id: 'bills',         label: 'Bills & Utilities', emoji: '⚡',  color: '#60A5FA' },
]

export const getCat = id => CATEGORIES.find(c => c.id === id) || CATEGORIES[0]
