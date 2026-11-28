'use client';

import NextLink from 'next/link';
import { usePathname } from 'next/navigation';
import type { ComponentProps, ReactNode } from 'react';

type Props = Omit<ComponentProps<typeof NextLink>, 'href'> & {
  to: string;
  params?: Record<string, string>;
  activeProps?: { className?: string };
  activeOptions?: { exact?: boolean };
  children: ReactNode;
};

export function Link({ to, params, activeProps, activeOptions, className, ...props }: Props) {
  const pathname = usePathname();
  const href = Object.entries(params ?? {}).reduce((path, [key, value]) => path.replace(`$${key}`, encodeURIComponent(value)), to);
  const active = activeOptions?.exact ? pathname === href : pathname === href || (href !== '/' && pathname.startsWith(`${href}/`));
  const classes = [className, active ? activeProps?.className : undefined].filter(Boolean).join(' ');
  return <NextLink href={href} className={classes || undefined} {...props} />;
}
