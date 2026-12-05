import Link from 'next/link';import {redirect} from 'next/navigation';import {isAdmin} from '@/lib/admin';import NewClientForm from './Form';
export default async function NewClient(){if(!await isAdmin())redirect('/admin');return <main className="wrap" style={{maxWidth:800}}><Link href="/admin">← Clients</Link><h1>New client</h1><NewClientForm/></main>}
