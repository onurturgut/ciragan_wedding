import type { Metadata } from 'next'; import { Admin } from '@/components/admin/admin';
export const metadata: Metadata = { title: 'Demo Yönetim Paneli', robots: { index: false, follow: false } };
export default function Page(){ return <Admin/>; }
