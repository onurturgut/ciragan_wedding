import type { Metadata } from 'next'; import { OfferPage } from '@/components/site/forms';
export const metadata: Metadata = { title: 'Teklif Al', description: 'Organizasyon tercihlerinizi üç adımda paylaşın.' };
export default function Page(){ return <OfferPage/>; }
