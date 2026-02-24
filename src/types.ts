export interface User {
  id: number;
  name: string;
  email: string;
}

export interface Income {
  id: number;
  amount: number;
  source: string;
  date: string;
}

export interface Expense {
  id: number;
  amount: number;
  category: string;
  date: string;
  payment_type: string;
  notes?: string;
}

export interface SavingsGoal {
  id: number;
  goal_name: string;
  target_amount: number;
  saved_amount: number;
  target_date: string;
}

export interface LentRecord {
  id: number;
  borrower_name: string;
  amount: number;
  due_date: string;
  status: 'Pending' | 'Paid' | 'Overdue';
}

export interface Note {
  id: number;
  content: string;
  tag: string;
  is_pinned: boolean;
  created_at: string;
}

export interface CalendarEvent {
  id: number;
  event_type: 'Holiday' | 'Onsite' | 'WFH';
  date: string;
  description?: string;
}

export interface DashboardData {
  totalIncome: number;
  totalExpenses: number;
  totalSavings: number;
  totalLent: number;
  categoryBreakdown: { category: string; total: number }[];
  calendarSummary: { event_type: string; count: number }[];
}
