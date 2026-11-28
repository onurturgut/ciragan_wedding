import type { Metadata } from 'next'; import { ContactPage } from '@/components/site/forms';
export const metadata: Metadata = { title: 'İletişim', description: 'Çırağan ile özel gününüzü konuşun.' };
export default function Page(){ return <ContactPage/>; }
