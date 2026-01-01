'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CalendarDays, HeartPulse, Home, Stethoscope } from 'lucide-react';
import { cn } from '@/lib/utils';
import { BabyBottleIcon, DiaperIcon } from '@/components/icons';

const navItems = [
  { href: '/', label: 'Weekly Progress', icon: Home },
  { href: '/recovery', label: 'Recovery Log', icon: HeartPulse },
  { href: '/feeding', label: 'Feeding Tracker', icon: BabyBottleIcon },
  { href: '/diapers', label: 'Diaper Tracker', icon: DiaperIcon },
  { href: '/appointments', label: 'Appointments', icon: CalendarDays },
  { href: '/doctor-finder', label: 'Doctor Finder', icon: Stethoscope },
];

export function AppSidebarNav({ isMobile = false }: { isMobile?: boolean }) {
  const pathname = usePathname();

  if (isMobile) {
    return (
      <>
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground',
              pathname === href && 'bg-muted text-foreground'
            )}
          >
            <Icon className="h-5 w-5" />
            {label}
          </Link>
        ))}
      </>
    );
  }

  return (
    <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
      {navItems.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={cn(
            'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
            pathname === href && 'bg-muted text-primary'
          )}
        >
          <Icon className="h-4 w-4" />
          {label}
        </Link>
      ))}
    </nav>
  );
}
