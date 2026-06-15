
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useFirestore } from '@/firebase';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { CircleCheckBig, Zap, Tv, Gamepad2, Info, ArrowRight, ShieldCheck } from 'lucide-react';
import type { Offer, OfferTV, MyGamerPackage } from '@/lib/definitions';

function PlanSkeleton() {
    return (
        <Card className="flex flex-col h-full overflow-hidden">
            <Skeleton className="h-48 w-full" />
            <CardHeader className="space-y-2">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
            </CardHeader>
            <CardContent className="flex-grow space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
            </CardContent>
            <CardFooter>
                <Skeleton className="h-10 w-full" />
            </CardFooter>
        </Card>
    );
}

export default function PricelistPage() {
    const [offers, setOffers] = useState<Offer[]>([]);
    const [offersTV, setOffersTV] = useState<OfferTV[]>([]);
    const [myGamerPackages, setMyGamerPackages] = useState<MyGamerPackage[]>([]);
    const [loading, setLoading] = useState(true);
    const firestore = useFirestore();

    useEffect(() => {
        async function fetchPackages() {
            if (!firestore) return;
            setLoading(true);
            try {
                const offersSnap = await getDocs(query(collection(firestore, 'offers'), orderBy('price')));
                const offersTVSnap = await getDocs(query(collection(firestore, 'offersTV'), orderBy('price')));
                const myGamerSnap = await getDocs(query(collection(firestore, 'myGamerPackages')));

                setOffers(offersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Offer)));
                setOffersTV(offersTVSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as OfferTV)));
                setMyGamerPackages(myGamerSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as MyGamerPackage)));
            } catch (error) {
                console.error("Error fetching pricelist:", error);
            } finally {
                setLoading(false);
            }
        }
        fetchPackages();
    }, [firestore]);

    return (
        <div className="bg-slate-50 min-h-screen pb-20">
            {/* Hero Section */}
            <section className="bg-primary text-white py-16 md:py-24 text-center px-4">
                <div className="container mx-auto max-w-4xl">
                    <Badge variant="secondary" className="mb-4 bg-white/20 text-white border-none backdrop-blur-md">
                        Update Terbaru 2026
                    </Badge>
                    <h1 className="font-headline text-4xl md:text-6xl font-black tracking-tight mb-6">
                        Pricelist Paket Internet <br /> <span className="text-yellow-400">Terbaik Untuk Anda</span>
                    </h1>
                    <p className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto">
                        Pilih paket yang paling sesuai dengan kebutuhan digital Anda. Semua paket menggunakan jaringan 100% Full Fiber Optic dengan kecepatan simetris.
                    </p>
                </div>
            </section>

            <div className="container mx-auto max-w-7xl px-4 -mt-10">
                <Tabs defaultValue="internet" className="w-full">
                    <div className="flex justify-center mb-12">
                        <TabsList className="bg-white p-1 rounded-full shadow-xl border border-slate-200 h-14 w-full max-w-md">
                            <TabsTrigger value="internet" className="rounded-full px-8 data-[state=active]:bg-primary data-[state=active]:text-white">
                                <Zap className="mr-2 h-4 w-4" /> Internet
                            </TabsTrigger>
                            <TabsTrigger value="combo" className="rounded-full px-8 data-[state=active]:bg-primary data-[state=active]:text-white">
                                <Tv className="mr-2 h-4 w-4" /> Combo TV
                            </TabsTrigger>
                            <TabsTrigger value="gamer" className="rounded-full px-8 data-[state=active]:bg-primary data-[state=active]:text-white">
                                <Gamepad2 className="mr-2 h-4 w-4" /> MyGamer
                            </TabsTrigger>
                        </TabsList>
                    </div>

                    {/* Internet Only Content */}
                    <TabsContent value="internet" className="animate-fade-in-up">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {loading ? Array.from({ length: 6 }).map((_, i) => <PlanSkeleton key={i} />) : (
                                offers.map((offer) => (
                                    <Card key={offer.id} className="flex flex-col overflow-hidden shadow-lg transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 border-none">
                                        <div className="relative h-48 w-full bg-slate-900">
                                            {offer.image && (
                                                <Image src={offer.image.imageUrl} alt={offer.image.description} fill className="object-cover opacity-60" />
                                            )}
                                            <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6 text-center">
                                                <Badge className="mb-2 bg-yellow-400 text-slate-900 border-none font-bold">INTERNET ONLY</Badge>
                                                <h3 className="text-3xl font-black uppercase tracking-tighter">{offer.title}</h3>
                                                <p className="text-sm font-medium text-white/80">{offer.speed}</p>
                                            </div>
                                        </div>
                                        <CardHeader className="text-center pb-2">
                                            <div className="flex items-baseline justify-center gap-1">
                                                <span className="text-3xl font-black text-primary">{offer.price.split('/')[0]}</span>
                                                <span className="text-slate-500 text-sm font-medium">/bln</span>
                                            </div>
                                            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mt-1">Sdh termasuk ppn 11%</p>
                                        </CardHeader>
                                        <CardContent className="flex-grow px-8">
                                            <div className="h-px w-full bg-slate-100 mb-6" />
                                            <ul className="space-y-3">
                                                {offer.features.map((feature) => (
                                                    <li key={feature} className="flex items-start gap-3 text-sm text-slate-600">
                                                        <CircleCheckBig className="h-5 w-5 text-green-500 shrink-0" />
                                                        <span>{feature}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </CardContent>
                                        <CardFooter className="p-6 pt-0">
                                            <Button className="w-full h-12 rounded-xl font-bold shadow-lg shadow-primary/20" asChild>
                                                <Link href={`/register?plan=${offer.id}`}>Pilih Paket <ArrowRight className="ml-2 h-4 w-4" /></Link>
                                            </Button>
                                        </CardFooter>
                                    </Card>
                                ))
                            )}
                        </div>
                    </TabsContent>

                    {/* Internet + TV Content */}
                    <TabsContent value="combo" className="animate-fade-in-up">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {loading ? Array.from({ length: 6 }).map((_, i) => <PlanSkeleton key={i} />) : (
                                offersTV.map((offer) => (
                                    <Card key={offer.id} className="flex flex-col overflow-hidden shadow-lg transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 border-none">
                                        <div className="relative h-48 w-full bg-slate-900">
                                            {offer.image && (
                                                <Image src={offer.image.imageUrl} alt={offer.image.description} fill className="object-cover opacity-60" />
                                            )}
                                            <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6 text-center">
                                                <Badge className="mb-2 bg-blue-500 text-white border-none font-bold">COMBO TV</Badge>
                                                <h3 className="text-3xl font-black uppercase tracking-tighter">{offer.title}</h3>
                                                <p className="text-sm font-medium text-white/80">{offer.speed} + {offer.channels}</p>
                                            </div>
                                        </div>
                                        <CardHeader className="text-center pb-2">
                                            <div className="flex items-baseline justify-center gap-1">
                                                <span className="text-3xl font-black text-primary">{offer.price.split('/')[0]}</span>
                                                <span className="text-slate-500 text-sm font-medium">/bln</span>
                                            </div>
                                            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mt-1">Sdh termasuk ppn 11%</p>
                                        </CardHeader>
                                        <CardContent className="flex-grow px-8">
                                            <div className="h-px w-full bg-slate-100 mb-4" />
                                            <div className="bg-blue-50 p-3 rounded-xl mb-4 border border-blue-100">
                                                <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">STB & Layanan TV</p>
                                                <p className="text-xs font-bold text-slate-700">{offer.stb}</p>
                                            </div>
                                            <ul className="space-y-3">
                                                {offer.features.map((feature) => (
                                                    <li key={feature} className="flex items-start gap-3 text-sm text-slate-600">
                                                        <CircleCheckBig className="h-5 w-5 text-green-500 shrink-0" />
                                                        <span>{feature}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </CardContent>
                                        <CardFooter className="p-6 pt-0">
                                            <Button className="w-full h-12 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/20" asChild>
                                                <Link href={`/register?plan=${offer.id}`}>Pilih Paket <ArrowRight className="ml-2 h-4 w-4" /></Link>
                                            </Button>
                                        </CardFooter>
                                    </Card>
                                ))
                            )}
                        </div>
                    </TabsContent>

                    {/* Gamer Packages Content */}
                    <TabsContent value="gamer" className="animate-fade-in-up">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                            {loading ? Array.from({ length: 4 }).map((_, i) => <PlanSkeleton key={i} />) : (
                                myGamerPackages.map((pkg) => (
                                    <Card key={pkg.id} className="flex flex-col overflow-hidden bg-slate-900 text-white shadow-2xl transition-all duration-300 hover:shadow-purple-500/20 hover:-translate-y-2 border border-purple-500/30">
                                        <div className="relative h-56 w-full">
                                            {pkg.image && (
                                                <Image src={pkg.image.imageUrl} alt={pkg.image.description} fill className="object-cover opacity-40" />
                                            )}
                                            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                                                <Badge variant="destructive" className="mb-2 bg-purple-600 text-white border-none font-black uppercase tracking-widest">{pkg.tier} EDITION</Badge>
                                                <h3 className="text-4xl font-black uppercase tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">MYGAMER</h3>
                                                <p className="text-xl font-black text-white">{pkg.speed}</p>
                                            </div>
                                        </div>
                                        <CardHeader className="text-center pb-2">
                                            <div className="flex items-baseline justify-center gap-1">
                                                <span className="text-4xl font-black text-purple-400">{pkg.price}</span>
                                                <span className="text-slate-400 text-sm font-medium">/bln</span>
                                            </div>
                                            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mt-1">Sdh termasuk ppn 11%</p>
                                        </CardHeader>
                                        <CardContent className="flex-grow px-8 py-6">
                                            <div className="flex items-center gap-2 mb-6 bg-purple-500/10 p-3 rounded-xl border border-purple-500/20">
                                                <ShieldCheck className="h-5 w-5 text-purple-400" />
                                                <p className="text-xs font-bold uppercase tracking-wider">Low Latency Routing & IP Public</p>
                                            </div>
                                            <ul className="space-y-4">
                                                {pkg.features.map((feature) => (
                                                    <li key={feature} className="flex items-center gap-3 text-sm text-slate-300">
                                                        <div className="h-2 w-2 rounded-full bg-purple-500" />
                                                        <span>{feature}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </CardContent>
                                        <CardFooter className="p-8 pt-0">
                                            <Button className="w-full h-14 rounded-2xl font-black bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-xl shadow-purple-900/40" asChild>
                                                <Link href={`/register?plan=${pkg.id}`}>Langganan Sekarang</Link>
                                            </Button>
                                        </CardFooter>
                                    </Card>
                                ))
                            )}
                        </div>
                    </TabsContent>
                </Tabs>
            </div>

            {/* Bottom Info Section */}
            <section className="container mx-auto max-w-4xl px-4 mt-20">
                <Card className="bg-white border-slate-200 shadow-sm rounded-3xl overflow-hidden">
                    <CardContent className="p-8">
                        <div className="flex flex-col md:flex-row items-center gap-8">
                            <div className="h-20 w-20 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
                                <Info className="h-10 w-10 text-primary" />
                            </div>
                            <div>
                                <h4 className="text-xl font-bold text-slate-900 mb-2">Informasi Tambahan</h4>
                                <ul className="text-sm text-slate-500 space-y-2 list-disc list-inside">
                                    <li>Harga di atas adalah biaya berlangganan per bulan dan sudah termasuk PPN 11%.</li>
                                    <li>Gratis biaya instalasi senilai Rp 500.000 berlaku untuk pelanggan baru (S&K berlaku).</li>
                                    <li>Kecepatan internet yang didapatkan adalah kecepatan simetris 1:1 (Download = Upload).</li>
                                    <li>Layanan TV interaktif menggunakan STB Android 12 terbaru.</li>
                                </ul>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <div className="mt-12 text-center">
                    <p className="text-slate-400 text-xs italic">
                        © 2026 MyRepublic Malang. Sales resmi untuk wilayah area ter-cover. <br />
                        Website dikelola oleh Sales Executive resmi MyRepublic.
                    </p>
                </div>
            </section>
        </div>
    );
}
