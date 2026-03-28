export interface Habit {
  id: string;
  name: string;
  icon: string;
  color: string;
  days: number[]; // 0=일, 1=월, ..., 6=토
  createdAt: string;
}

export interface HabitLog {
  habitId: string;
  date: string; // YYYY-MM-DD
  completed: boolean;
}
