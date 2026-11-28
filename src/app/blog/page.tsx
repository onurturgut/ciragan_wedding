import type { Metadata } from 'next'; import { BlogPage } from '@/components/site/pages';
export const metadata: Metadata = { title: 'Çırağan Notları', description: 'Düğün hazırlığı ve organizasyon planlaması için ilham veren notlar.' };
export default function Page(){ return <BlogPage/>; }
