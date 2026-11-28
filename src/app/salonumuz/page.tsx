import type { Metadata } from 'next'; import { VenuePage } from '@/components/site/pages';
export const metadata: Metadata = { title: 'Salonumuz', description: 'Çırağan salon konseptlerini keşfedin ve ziyaretinizi planlayın.' };
export default function Page(){ return <VenuePage/>; }
