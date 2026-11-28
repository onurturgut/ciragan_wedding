import type { Metadata } from 'next'; import { GalleryPage } from '@/components/site/pages';
export const metadata: Metadata = { title: 'Galeri', description: 'Çırağan salonunu, masa düzenlerini ve dekorasyonunu keşfedin.' };
export default function Page(){ return <GalleryPage/>; }
