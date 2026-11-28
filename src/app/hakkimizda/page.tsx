import type { Metadata } from 'next'; import { AboutPage } from '@/components/site/pages';
export const metadata: Metadata = { title: 'Hakkımızda', description: 'Çırağan’ın dünyasını ve zarif kutlamalara yaklaşımını keşfedin.' };
export default function Page(){ return <AboutPage/>; }
