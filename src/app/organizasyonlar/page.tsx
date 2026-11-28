import type { Metadata } from 'next'; import { OrganizationsPage } from '@/components/site/pages';
export const metadata: Metadata = { title: 'Organizasyonlar', description: 'Düğün, nişan, kına ve özel davet konseptleri.' };
export default function Page(){ return <OrganizationsPage/>; }
