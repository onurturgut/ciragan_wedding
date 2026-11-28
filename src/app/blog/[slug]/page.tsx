import type { Metadata } from 'next'; import { BlogDetail } from '@/components/site/pages'; import { posts } from '@/data/mock';
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{const {slug}=await params;const item=posts.find(x=>x.slug===slug);return {title:item?.title??'Düğün Planlama Notları',description:item?.description};}
export function generateStaticParams(){return posts.map(({slug})=>({slug}));}
export default async function Page({params}:Props){const {slug}=await params;return <BlogDetail slug={slug}/>;}
