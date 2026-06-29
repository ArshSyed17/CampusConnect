import { Building2, Cpu, Volleyball, Landmark, GraduationCap, Trophy, Users, Briefcase } from 'lucide-react';

const facilityMap = { room: Building2, lab: Cpu, court: Volleyball, hall: Landmark };
const categoryMap = { academic: GraduationCap, sports: Trophy, social: Users, career: Briefcase };

export function FacilityTypeIcon({ type, size = 28, color }) {
  const Icon = facilityMap[type] || Building2;
  return <Icon size={size} color={color} strokeWidth={1.5} aria-hidden />;
}

export function EventCategoryIcon({ category, size = 22, color }) {
  const Icon = categoryMap[category] || Briefcase;
  return <Icon size={size} color={color} strokeWidth={1.5} aria-hidden />;
}
