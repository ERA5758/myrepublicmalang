
'use client';

import { useEffect, useState } from 'react';
import { useFirestore } from '@/firebase';
import { collection, getDocs, query, orderBy, limit, where } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader, BarChart3, Clock, Eye, Calendar, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line 
} from 'recharts';

type VisitData = {
  path: string;
  duration: number;
  date: string;
};

type AggregatedPath = {
  path: string;
  views: number;
  avgDuration: number;
};

type AggregatedDate = {
  date: string;
  views: number;
  avgDuration: number;
};

export default function AnalyticsDashboardPage() {
  const [visits, setVisits] = useState<VisitData[]>([]);
  const [loading, setLoading] = useState(true);
  const firestore = useFirestore();

  useEffect(() => {
    async function fetchAnalytics() {
      if (!firestore) return;
      setLoading(true);
      try {
        const visitsCollection = collection(firestore, 'visits');
        // Fetch last 1000 visits for overview
        const q = query(visitsCollection, orderBy('timestamp', 'desc'), limit(1000));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => doc.data() as VisitData);
        setVisits(data);
      } catch (error) {
        console.error("Gagal memuat analitik:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchAnalytics();
  }, [firestore]);

  // Aggregate by Page
  const pathStats = visits.reduce((acc, visit) => {
    if (!acc[visit.path]) {
      acc[visit.path] = { path: visit.path, views: 0, totalDuration: 0 };
    }
    acc[visit.path].views += 1;
    acc[visit.path].totalDuration += visit.duration;
    return acc;
  }, {} as Record<string, any>);

  const sortedPaths: AggregatedPath[] = Object.values(pathStats)
    .map((s: any) => ({
      path: s.path,
      views: s.views,
      avgDuration: Math.round(s.totalDuration / s.views)
    }))
    .sort((a, b) => b.views - a.views);

  // Aggregate by Date (Daily)
  const dateStats = visits.reduce((acc, visit) => {
    if (!acc[visit.date]) {
      acc[visit.date] = { date: visit.date, views: 0, totalDuration: 0 };
    }
    acc[visit.date].views += 1;
    acc[visit.date].totalDuration += visit.duration;
    return acc;
  }, {} as Record<string, any>);

  const sortedDates: AggregatedDate[] = Object.values(dateStats)
    .map((s: any) => ({
      date: s.date,
      views: s.views,
      avgDuration: Math.round(s.totalDuration / s.views)
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  // Overall stats
  const totalViews = visits.length;
  const avgSession = visits.length > 0 
    ? Math.round(visits.reduce((acc, v) => acc + v.duration, 0) / visits.length)
    : 0;

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-7xl py-12 px-4">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-headline text-4xl font-bold tracking-tight">Analitik Detail</h1>
          <p className="text-muted-foreground">Laporan kunjungan halaman dan durasi waktu pengguna.</p>
          <Button asChild variant="link" className="p-0 mt-2">
            <Link href="/admin"><ArrowLeft className="mr-2 h-4 w-4" /> Kembali ke Dasbor</Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Halaman Dilihat</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalViews.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Berdasarkan 1000 data terakhir</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rata-rata Waktu Kunjungan</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgSession} <span className="text-sm font-normal">detik</span></div>
            <p className="text-xs text-muted-foreground">Keterlibatan rata-rata per halaman</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Halaman Paling Populer</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold truncate">{sortedPaths[0]?.path || '-'}</div>
            <p className="text-xs text-muted-foreground">Path yang paling sering dikunjungi</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="traffic" className="space-y-6">
        <TabsList>
          <TabsTrigger value="traffic"><BarChart3 className="mr-2 h-4 w-4" /> Trafik Harian</TabsTrigger>
          <TabsTrigger value="pages"><Eye className="mr-2 h-4 w-4" /> Detail Per Halaman</TabsTrigger>
        </TabsList>

        <TabsContent value="traffic">
          <Card>
            <CardHeader>
              <CardTitle>Trafik Kunjungan (Harian)</CardTitle>
              <CardDescription>Visualisasi jumlah kunjungan per hari.</CardDescription>
            </CardHeader>
            <CardContent className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sortedDates}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                    formatter={(value: any) => [`${value} Kunjungan`, 'Views']}
                  />
                  <Bar dataKey="views" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Durasi Kunjungan (Harian)</CardTitle>
              <CardDescription>Rata-rata waktu (detik) yang dihabiskan pengguna di situs per hari.</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px]">
               <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sortedDates}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="avgDuration" stroke="hsl(var(--accent))" strokeWidth={2} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pages">
          <Card>
            <CardHeader>
              <CardTitle>Statistik Per Halaman</CardTitle>
              <CardDescription>Rincian performa untuk setiap path URL di situs Anda.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Halaman (Path)</TableHead>
                    <TableHead className="text-right">Total Kunjungan</TableHead>
                    <TableHead className="text-right">Rata-rata Durasi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedPaths.map((item) => (
                    <TableRow key={item.path}>
                      <TableCell className="font-mono text-xs">{item.path}</TableCell>
                      <TableCell className="text-right font-semibold">{item.views}</TableCell>
                      <TableCell className="text-right">{item.avgDuration} detik</TableCell>
                    </TableRow>
                  ))}
                  {sortedPaths.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center h-24 text-muted-foreground">
                        Belum ada data kunjungan tercatat.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
