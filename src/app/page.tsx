import type { Metadata } from 'next'; import { Home } from '@/components/site/home';
export const metadata: Metadata = { title: 'Çırağan Düğün Salonu', description: 'Zarafetin, mutluluğun ve unutulmaz anların buluştuğu Çırağan Wedding & Events.' };
export default function Page(){ return <Home/>; }
