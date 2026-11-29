import { BookOpen, CalendarCheck, CircleCheck, Flame, GraduationCap, Keyboard, Mountain, NotebookPen, Shield, Target, Zap } from 'lucide-react'

const MAP = { BookOpen, CalendarCheck, CircleCheck, Flame, GraduationCap, Keyboard, Mountain, NotebookPen, Shield, Target, Zap }

export default function AchievementIcon({ name, size = 16 }) {
  const I = MAP[name] || Target
  return <I size={size} aria-hidden />
}
