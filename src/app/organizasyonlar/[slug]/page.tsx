import type { Metadata } from 'next'; import { OrganizationDetail } from '@/components/site/pages'; import { organizations } from '@/data/mock';
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{const {slug}=await params;const item=organizations.find(x=>x.slug===slug);return {title:item?.title??'Özel Organizasyon',description:item?.description};}
export function generateStaticParams(){return organizations.map(({slug})=>({slug}));}
export default async function Page({params}:Props){const {slug}=await params;return <OrganizationDetail slug={slug}/>;}
