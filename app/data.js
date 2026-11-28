// HomeLedger sample data — the Harper household, November 2026.
// All money is integer cents. Category "actual" is never typed here: the app
// derives it by summing the transactions below, so the books always balance.

export const HOUSEHOLD = {
  name: 'The Harper household',
  members: 'Maya & Jordan Harper',
  month: 'November 2026',
  monthKey: '2026-11',
  currency: 'USD',
};

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#2f6f4f', plannedCents: 185000 },
  { id: 'groceries', name: 'Groceries', color: '#7fb069', plannedCents: 72000 },
  { id: 'utilities', name: 'Utilities', color: '#c9a227', plannedCents: 31000 },
  { id: 'transport', name: 'Transport', color: '#2a9d8f', plannedCents: 42000 },
  { id: 'dining', name: 'Dining out', color: '#e76f51', plannedCents: 28000 },
  { id: 'entertainment', name: 'Entertainment', color: '#9b5de5', plannedCents: 16000 },
  { id: 'health', name: 'Health', color: '#00b4d8', plannedCents: 24000 },
  { id: 'clothing', name: 'Clothing', color: '#f15bb5', plannedCents: 12000 },
  { id: 'subscriptions', name: 'Subscriptions', color: '#6c757d', plannedCents: 8500 },
  { id: 'personal', name: 'Personal', color: '#ff9f1c', plannedCents: 20000 },
  { id: 'savings', name: 'Savings', color: '#118ab2', plannedCents: 90000 },
  { id: 'misc', name: 'Misc', color: '#adb5bd', plannedCents: 15000 },
];

// Planned total: 1850+720+310+420+280+160+240+120+85+200+900+150 = $5,435.
// Income total: 4200+2650 = $6,850. Left to assign: $1,415.

export const TRANSACTIONS = [
  // --- income ---
  { id: 't-inc-1', date: '2026-11-01', description: 'Salary — Maya (design studio)', categoryId: null, amountCents: 420000, type: 'income' },
  { id: 't-inc-2', date: '2026-11-15', description: 'Salary — Jordan (school)', categoryId: null, amountCents: 265000, type: 'income' },
  // --- housing: 1850.00 ---
  { id: 't-001', date: '2026-11-01', description: 'Rent — Harper apartment', categoryId: 'housing', amountCents: 185000, type: 'expense' },
  // --- groceries: 764.00 ---
  { id: 't-002', date: '2026-11-02', description: 'GreenMart weekly shop', categoryId: 'groceries', amountCents: 14250, type: 'expense' },
  { id: 't-003', date: '2026-11-07', description: 'GreenMart weekly shop', categoryId: 'groceries', amountCents: 9620, type: 'expense' },
  { id: 't-004', date: '2026-11-11', description: 'Farmers market', categoryId: 'groceries', amountCents: 11875, type: 'expense' },
  { id: 't-005', date: '2026-11-15', description: 'GreenMart weekly shop', categoryId: 'groceries', amountCents: 8740, type: 'expense' },
  { id: 't-006', date: '2026-11-19', description: 'Bulk pantry run', categoryId: 'groceries', amountCents: 13260, type: 'expense' },
  { id: 't-007', date: '2026-11-23', description: 'GreenMart weekly shop', categoryId: 'groceries', amountCents: 10430, type: 'expense' },
  { id: 't-008', date: '2026-11-27', description: 'Thanksgiving groceries', categoryId: 'groceries', amountCents: 8225, type: 'expense' },
  // --- utilities: 298.00 ---
  { id: 't-009', date: '2026-11-05', description: 'City Power — electric', categoryId: 'utilities', amountCents: 12800, type: 'expense' },
  { id: 't-010', date: '2026-11-08', description: 'Water utility', categoryId: 'utilities', amountCents: 6400, type: 'expense' },
  { id: 't-011', date: '2026-11-12', description: 'Fiber internet', categoryId: 'utilities', amountCents: 7800, type: 'expense' },
  { id: 't-012', date: '2026-11-20', description: 'Mobile plan', categoryId: 'utilities', amountCents: 2800, type: 'expense' },
  // --- transport: 451.00 ---
  { id: 't-013', date: '2026-11-03', description: 'Fuel — station on 5th', categoryId: 'transport', amountCents: 5800, type: 'expense' },
  { id: 't-014', date: '2026-11-06', description: 'Fuel — station on 5th', categoryId: 'transport', amountCents: 5200, type: 'expense' },
  { id: 't-015', date: '2026-11-10', description: 'Metro monthly pass', categoryId: 'transport', amountCents: 12000, type: 'expense' },
  { id: 't-016', date: '2026-11-14', description: 'Fuel — station on 5th', categoryId: 'transport', amountCents: 6100, type: 'expense' },
  { id: 't-017', date: '2026-11-17', description: 'Ride share home', categoryId: 'transport', amountCents: 3400, type: 'expense' },
  { id: 't-018', date: '2026-11-21', description: 'Fuel — station on 5th', categoryId: 'transport', amountCents: 5500, type: 'expense' },
  { id: 't-019', date: '2026-11-25', description: 'Parking garage', categoryId: 'transport', amountCents: 4100, type: 'expense' },
  { id: 't-020', date: '2026-11-28', description: 'Fuel — station on 5th', categoryId: 'transport', amountCents: 3000, type: 'expense' },
  // --- dining out: 312.00 ---
  { id: 't-021', date: '2026-11-04', description: 'Noodle house', categoryId: 'dining', amountCents: 4600, type: 'expense' },
  { id: 't-022', date: '2026-11-09', description: 'Taco truck', categoryId: 'dining', amountCents: 3850, type: 'expense' },
  { id: 't-023', date: '2026-11-13', description: 'Sushi night', categoryId: 'dining', amountCents: 6200, type: 'expense' },
  { id: 't-024', date: '2026-11-16', description: 'Coffee & pastries', categoryId: 'dining', amountCents: 2875, type: 'expense' },
  { id: 't-025', date: '2026-11-22', description: 'Family pizza night', categoryId: 'dining', amountCents: 7400, type: 'expense' },
  { id: 't-026', date: '2026-11-26', description: 'Bakery lunch', categoryId: 'dining', amountCents: 4250, type: 'expense' },
  { id: 't-027', date: '2026-11-28', description: 'Takeout Thai', categoryId: 'dining', amountCents: 2025, type: 'expense' },
  // --- entertainment: 145.00 ---
  { id: 't-028', date: '2026-11-07', description: 'Movie night', categoryId: 'entertainment', amountCents: 3200, type: 'expense' },
  { id: 't-029', date: '2026-11-14', description: 'Streaming service', categoryId: 'entertainment', amountCents: 1500, type: 'expense' },
  { id: 't-030', date: '2026-11-21', description: 'Concert tickets', categoryId: 'entertainment', amountCents: 9800, type: 'expense' },
  // --- health: 265.00 ---
  { id: 't-031', date: '2026-11-06', description: 'Pharmacy', categoryId: 'health', amountCents: 4800, type: 'expense' },
  { id: 't-032', date: '2026-11-12', description: 'Dental checkup', categoryId: 'health', amountCents: 15000, type: 'expense' },
  { id: 't-033', date: '2026-11-18', description: 'Gym membership', categoryId: 'health', amountCents: 6700, type: 'expense' },
  // --- clothing: 98.00 ---
  { id: 't-034', date: '2026-11-10', description: 'Winter jackets', categoryId: 'clothing', amountCents: 5800, type: 'expense' },
  { id: 't-035', date: '2026-11-24', description: 'Kids shoes', categoryId: 'clothing', amountCents: 4000, type: 'expense' },
  // --- subscriptions: 85.00 ---
  { id: 't-036', date: '2026-11-01', description: 'Music streaming', categoryId: 'subscriptions', amountCents: 1500, type: 'expense' },
  { id: 't-037', date: '2026-11-01', description: 'Cloud storage', categoryId: 'subscriptions', amountCents: 1200, type: 'expense' },
  { id: 't-038', date: '2026-11-03', description: 'News subscription', categoryId: 'subscriptions', amountCents: 1800, type: 'expense' },
  { id: 't-039', date: '2026-11-15', description: 'Fitness app', categoryId: 'subscriptions', amountCents: 2500, type: 'expense' },
  { id: 't-040', date: '2026-11-20', description: 'TV streaming', categoryId: 'subscriptions', amountCents: 1500, type: 'expense' },
  // --- personal: 230.00 ---
  { id: 't-041', date: '2026-11-05', description: 'Haircut', categoryId: 'personal', amountCents: 4500, type: 'expense' },
  { id: 't-042', date: '2026-11-11', description: 'Toiletries', categoryId: 'personal', amountCents: 6200, type: 'expense' },
  { id: 't-043', date: '2026-11-19', description: 'Birthday gift', categoryId: 'personal', amountCents: 7800, type: 'expense' },
  { id: 't-044', date: '2026-11-27', description: 'Salon', categoryId: 'personal', amountCents: 4500, type: 'expense' },
  // --- savings: 900.00 ---
  { id: 't-045', date: '2026-11-01', description: 'Transfer to savings account', categoryId: 'savings', amountCents: 90000, type: 'expense' },
  // --- misc: 187.00 ---
  { id: 't-046', date: '2026-11-08', description: 'Hardware store', categoryId: 'misc', amountCents: 5200, type: 'expense' },
  { id: 't-047', date: '2026-11-17', description: 'School supplies', categoryId: 'misc', amountCents: 7500, type: 'expense' },
  { id: 't-048', date: '2026-11-26', description: 'Gift wrap & cards', categoryId: 'misc', amountCents: 6000, type: 'expense' },
];

export const GOALS = [
  { id: 'g-1', name: 'Emergency fund', note: 'Three months of essentials, kept in a high-yield savings account.', targetCents: 600000, savedCents: 345000 },
  { id: 'g-2', name: 'Family vacation', note: 'A week at the coast next summer — flights, stay and food.', targetCents: 240000, savedCents: 115000 },
  { id: 'g-3', name: 'New car down payment', note: 'Replace the 2012 hatchback before next winter.', targetCents: 800000, savedCents: 205000 },
];

// Past months, planned vs actual (fixed history shown on the Reports page).
export const HISTORY = [
  { month: 'Jul', plannedCents: 543500, actualCents: 521000 },
  { month: 'Aug', plannedCents: 543500, actualCents: 567000 },
  { month: 'Sep', plannedCents: 543500, actualCents: 549000 },
  { month: 'Oct', plannedCents: 543500, actualCents: 531500 },
  { month: 'Nov', plannedCents: 543500, actualCents: 558500 },
];
