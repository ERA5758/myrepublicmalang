'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import { 
  Bolt, 
  ArrowRight, 
  RotateCcw, 
  ShoppingCart, 
  X, 
  Bot, 
  CircleCheck, 
  Star, 
  Info,
  Send,
  Zap,
  Gauge,
  Loader,
  MessageSquare,
  Trophy,
  ChevronDown,
  Gift,
  SearchCheck,
  Wrench,
  Tag
} from 'lucide-react';
import { useFirestore } from '@/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import type { SpeedRoastTemplate } from '@/lib/definitions';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

// Database Paket MyRepublic Fokus 2026
const myRepublicPackages = [
    { 
        id: 'sahabat-75',
        name: "MyRepublic SAHABAT 75 Mbps", 
        price: "Rp 205.000", 
        maxSpeed: 20, 
        speedVal: 75, 
        bonus: "" 
    },
    { 
        id: 'neo-100',
        name: "MyRepublic NEO 100 Mbps", 
        price: "Rp 233.100", 
        maxSpeed: 45, 
        speedVal: 100, 
        bonus: "Gratis Upgrade speed Up to 200 Mbps selama 1 tahun" 
    },
    { 
        id: 'velo-150',
        name: "MyRepublic VELO 150 Mbps", 
        price: "Rp 277.500", 
        maxSpeed: 9999, 
        speedVal: 150, 
        bonus: "Gratis Upgrade speed Up to 300 Mbps selama 1 tahun" 
    }
];

const CITY_LIST = [
  "Aceh", "Aceh Besar", "Badung", "Bali", "Balikpapan", "Bandung", "Bandung Barat", "Bangli", "Banjar", "Banjarmasin", 
  "Banyuasin", "Banyumas", "Banyuwangi", "Barito Kuala", "Batam", "Batanghari", "Bekasi", "Bengkulu", "Bengkulu Tengah", 
  "Blitar", "Bogor", "Bojonegoro", "Boyolali", "Brebes", "Buleleng", "Ciamis", "Cianjur", "Cibubur", "Cilacap", "Cilegon", 
  "Cirebon", "Deli Serdang", "Demak", "Depok", "Garut", "Gianyar", "Gowa", "Gresik", "Indramayu", "Jakarta Barat", 
  "Jakarta Selatan", "Jambi", "Jember", "Jembrana", "Jepara", "Jombang", "Kampar", "Karanganyar", "Karangasem", "Karawang", 
  "Kebumen", "Kediri", "Kendal", "Klaten", "Klungkung", "Jakarta Pusat", "Jakarta Timur", "Jakarta Utara", "Kota Bandung", 
  "Kota Banjar", "Kota Banjarbaru", "Kota Batu", "Kota Bekasi", "Kota Binjai", "Kota Blitar", "Kota Bogor", "Kota Cimahi", 
  "Kota Cirebon", "Kota Kediri", "Kota Madiun", "Kota Magelang", "Kota Malang", "Kota Metro", "Kota Mojokerto", "Kota Pasuruan", 
  "Kota Pekalongan", "Kota Semarang", "Kota Sukabumi", "Kota Tangerang Selatan", "Kota Tegal", "Kuantan Singingi", "Kudus", 
  "Kuningan", "Lamongan", "Lampung", "Lampung Selatan", "Lampung Tengah", "Lampung Timur", "Lombok Barat", "Lombok Tengah", 
  "Madiun", "Magelang", "Majalengka", "Makassar", "Malang", "Manado", "Maros", "Mataram", "Medan", "Minahasa", "Mojokerto", 
  "Muaro Jambi", "Nganjuk", "Ngawi", "Ogan Ilir", "Padang", "Palangkaraya", "Palembang", "Pasuruan", "Pati", "Pekalongan", 
  "Pekanbaru", "Pemalang", "Pematang Siantar", "Pesawaran", "Ponorogo", "Pontianak", "Prabumulih", "Purbalingga", "Purwakarta", 
  "Purwokerto", "Purworejo", "Salatiga", "Samarinda", "Semarang", "Serang", "Sidoarjo", "Singkawang", "Sleman", "Sragen", 
  "Subang", "Sukabumi", "Sukoharjo", "Sumedang", "Surabaya", "Surakarta", "Tabanan", "Takalar", "Tangerang", "Tasikmalaya", 
  "Tebing Tinggi", "Tegal", "Temanggung", "Tuban", "Tulungagung", "Yogyakarta"
].sort();

// Sumber data untuk Real Speed Test (CDN Gambar Kualitas Tinggi)
const DOWNLOAD_TARGETS = [
    'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?q=80&w=2000',
    'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=2000',
    'https://images.unsplash.com/photo-1501854140801-50d01698950b?q=80&w=2000'
];

type Screen = 'start' | 'game' | 'loading' | 'result';

export default function SpeedChallengePage() {
    const [screen, setScreen] = useState<Screen>('start');
    const [tapCount, setTapCount] = useState(0);
    const [timeLeft, setTimeLeft] = useState(10000); // 10 Detik
    const [realSpeed, setRealSpeed] = useState(0.0);
    const [selectedCity, setSelectedCity] = useState('Jakarta Selatan');
    const [selectedConn, setSelectedConn] = useState('WiFi Provider Lain');
    const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [isPricePopupOpen, setIsPricePopupOpen] = useState(false);
    const [isBottomReached, setIsBottomReached] = useState(false);
    const [aiResult, setAiResult] = useState<{ roast: string; diagnosis: string; recommendedAction: string } | null>(null);
    const [loadingLogs, setLoadingLogs] = useState<string[]>([]);
    const [selectedPromos, setSelectedPromos] = useState<string[]>([]);
    const [roastTemplates, setRoastTemplates] = useState<SpeedRoastTemplate[]>([]);
    
    const speedRef = useRef(0.0);
    const tapCountRef = useRef(0);
    const cityRef = useRef('Jakarta Selatan');
    const connRef = useRef('WiFi Provider Lain');
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const particles = useRef<any[]>([]);
    const audioCtx = useRef<AudioContext | null>(null);
    const gameInterval = useRef<NodeJS.Timeout | null>(null);
    const abortControllerRef = useRef<AbortController | null>(null);
    const firestore = useFirestore();
    const router = useRouter();

    // Fetch roasting templates from Firestore
    useEffect(() => {
        async function fetchTemplates() {
            if (!firestore) return;
            try {
                const snapshot = await getDocs(collection(firestore, 'speedRoastTemplates'));
                const templates = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SpeedRoastTemplate));
                setRoastTemplates(templates);
            } catch (e) {
                console.error("Failed to fetch roast templates:", e);
            }
        }
        fetchTemplates();
    }, [firestore]);

    // Deteksi Scroll untuk Pop-up Harga
    useEffect(() => {
        const container = scrollContainerRef.current;
        if (!container || screen !== 'result') return;

        const handleScroll = () => {
            const { scrollTop, scrollHeight, clientHeight } = container;
            // Jika sisa scroll kurang dari 20px, dianggap sudah sampai bawah
            if (scrollTop + clientHeight >= scrollHeight - 20) {
                setIsBottomReached(true);
            }
        };

        container.addEventListener('scroll', handleScroll);
        // Cek langsung saat layar hasil terbuka (siapa tahu kontennya pendek)
        handleScroll(); 
        
        return () => container.removeEventListener('scroll', handleScroll);
    }, [screen]);

    // Timer Pop-up: Muncul 30 detik SETELAH scroll sampai bawah di layar hasil
    useEffect(() => {
      if (screen === 'result' && isBottomReached) {
        const timer = setTimeout(() => {
          setIsPricePopupOpen(true);
        }, 30000); // 30 Detik
        return () => clearTimeout(timer);
      }
    }, [screen, isBottomReached]);

    // Particle System logic
    class Particle {
        x: number; y: number; size: number; speedX: number; speedY: number; color: string; alpha: number;
        constructor(x: number, y: number) {
            this.x = x; this.y = y; this.size = Math.random() * 6 + 2;
            this.speedX = Math.random() * 6 - 3; this.speedY = Math.random() * -6 - 1;
            this.color = Math.random() > 0.5 ? '#622599' : '#e21a83'; this.alpha = 1;
        }
        update() { this.x += this.speedX; this.y += this.speedY; this.alpha -= 0.02; }
        draw(ctx: CanvasRenderingContext2D) {
            ctx.save(); ctx.globalAlpha = this.alpha; ctx.fillStyle = this.color;
            ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        }
    }

    const handleParticles = useCallback(() => {
        const canvas = canvasRef.current; if (!canvas) return;
        const ctx = canvas.getContext('2d'); if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = particles.current.length - 1; i >= 0; i--) {
            particles.current[i].update();
            particles.current[i].draw(ctx);
            if (particles.current[i].alpha <= 0) particles.current.splice(i, 1);
        }
        if (particles.current.length > 0) requestAnimationFrame(handleParticles);
    }, []);

    const playSound = (freq: number, duration: number, type: OscillatorType = "sine") => {
        try {
            if (!audioCtx.current) audioCtx.current = new (window.AudioContext || (window as any).webkitAudioContext)();
            const osc = audioCtx.current.createOscillator();
            const gain = audioCtx.current.createGain();
            osc.type = type; osc.frequency.setValueAtTime(freq, audioCtx.current.currentTime);
            gain.gain.setValueAtTime(0.1, audioCtx.current.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.current.currentTime + duration);
            osc.connect(gain); gain.connect(audioCtx.current.destination);
            osc.start(); osc.stop(audioCtx.current.currentTime + duration);
        } catch(e) {}
    };

    // Fungsi Utama Real Speed Test (Download)
    const runRealSpeedTest = async () => {
        const controller = new AbortController();
        abortControllerRef.current = controller;
        let totalBytes = 0;
        let startTime = performance.now();
        let displaySpeed = 0.0;

        try {
            // Loop download selama game berjalan
            while (!controller.signal.aborted) {
                const target = DOWNLOAD_TARGETS[Math.floor(Math.random() * DOWNLOAD_TARGETS.length)];
                const response = await fetch(`${target}&cb=${Date.now()}`, { 
                    signal: controller.signal,
                    cache: 'no-store' 
                });
                
                if (!response.body) break;
                const reader = response.body.getReader();
                
                while (true) {
                    const { done, value } = await reader.read();
                    if (done || controller.signal.aborted) break;
                    
                    totalBytes += value.length;
                    const currentTime = performance.now();
                    const durationSec = (currentTime - startTime) / 1000;
                    
                    if (durationSec > 0.1) {
                        const currentMbps = (totalBytes * 8) / (durationSec * 1000000);
                        // Smoothing: 70% nilai lama, 30% nilai baru untuk estetika UI
                        displaySpeed = (displaySpeed * 0.7) + (currentMbps * 0.3);
                        const rounded = parseFloat(displaySpeed.toFixed(1));
                        setRealSpeed(rounded);
                        speedRef.current = rounded;
                    }
                }
            }
        } catch (e) {
            // Abaikan error Abort
        }
    };

    const finishGame = useCallback(() => {
        // Hentikan Real Speed Test
        if (abortControllerRef.current) abortControllerRef.current.abort();

        setScreen('loading');
        setLoadingLogs(["> Memfinalisasi data latency..."]);
        
        const finalSpeed = speedRef.current;
        const currentCity = cityRef.current;
        const currentConn = connRef.current;
        const finalTaps = tapCountRef.current;

        setTimeout(() => setLoadingLogs(prev => [...prev, `> Menganalisis kecepatan nyata: ${finalSpeed} Mbps...`]), 600);
        setTimeout(() => setLoadingLogs(prev => [...prev, `> Menghitung rasio kompresi jaringan ${currentCity}...`]), 1200);
        setTimeout(() => {
            setLoadingLogs(prev => [...prev, "> Sinkronisasi dengan Database Roasting..."]);
            
            let category: 'siput' | 'kurakura' | 'kelinci' = 'siput';
            if (finalSpeed >= 15 && finalSpeed < 45) category = 'kurakura';
            else if (finalSpeed >= 45) category = 'kelinci';

            const pool = roastTemplates.filter(t => t.category === category);
            const selected = pool.length > 0 
                ? pool[Math.floor(Math.random() * pool.length)]
                : { roast: `Waduh! Pake [CONN] di [CITY] cuma dapet [SPEED] Mbps? Pantesan tadi [TAPS] tap roketmu sia-sia! Ganti ke MyRepublic sekarang!`, diagnosis: "Jaringan tidak stabil dan asimetris.", action: "Pindah ke jaringan Full Fiber Simetris MyRepublic." };

            // Helper function to replace all placeholders in a string
            const personalizeString = (text: string) => {
                return text
                    .replace(/\[CITY\]/g, currentCity)
                    .replace(/\[SPEED\]/g, finalSpeed.toString())
                    .replace(/\[TAPS\]/g, finalTaps.toString())
                    .replace(/\[CONN\]/g, currentConn);
            };

            setAiResult({ 
                roast: personalizeString(selected.roast), 
                diagnosis: personalizeString(selected.diagnosis), 
                recommendedAction: personalizeString(selected.action) 
            });
            setScreen('result');
        }, 1800);
    }, [roastTemplates]);

    const initiateGame = () => {
        setTapCount(0); tapCountRef.current = 0; setTimeLeft(10000); setRealSpeed(0.0); speedRef.current = 0.0;
        cityRef.current = selectedCity; connRef.current = selectedConn; 
        setAiResult(null); setLoadingLogs([]); setSelectedPromos([]);
        particles.current = []; setScreen('game');
        setIsBottomReached(false); // Reset status scroll
        setIsPricePopupOpen(false); // Pastikan pop-up tertutup

        // Jalankan Real Speed Test
        runRealSpeedTest();

        const intervalTime = 100;
        gameInterval.current = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= intervalTime) {
                    if (gameInterval.current) clearInterval(gameInterval.current);
                    playSound(150, 0.4, "sawtooth");
                    finishGame();
                    return 0;
                }
                return prev - intervalTime;
            });
        }, intervalTime);
    };

    const handleTap = (e: React.MouseEvent | React.TouchEvent) => {
        if (timeLeft <= 0) return;
        const newCount = tapCountRef.current + 1;
        setTapCount(newCount); tapCountRef.current = newCount;
        
        const canvas = canvasRef.current;
        if (canvas) {
            const rect = canvas.getBoundingClientRect();
            let x, y;
            if ('touches' in e && e.touches.length > 0) {
                x = e.touches[0].clientX - rect.left; y = e.touches[0].clientY - rect.top;
            } else {
                const mouseEvt = e as React.MouseEvent;
                x = mouseEvt.clientX - rect.left; y = mouseEvt.clientY - rect.top;
            }
            for (let i = 0; i < 8; i++) particles.current.push(new Particle(x, y));
        }
        playSound(300 + (newCount * 8), 0.1, "square");
        requestAnimationFrame(handleParticles);
    };

    useEffect(() => {
        if (screen === 'game') {
            const canvas = canvasRef.current;
            if (canvas) {
                canvas.width = canvas.parentElement?.clientWidth || 400;
                canvas.height = canvas.parentElement?.clientHeight || 200;
            }
        }
    }, [screen]);

    const recommendedPackage = myRepublicPackages.find(pkg => speedRef.current <= pkg.maxSpeed) || myRepublicPackages[myRepublicPackages.length - 1];
    const multiplier = (recommendedPackage.speedVal / (realSpeed || 1)).toFixed(1);

    return (
        <div className="flex min-h-screen w-full flex-col items-center justify-center bg-[#080312] p-0 sm:p-4 transition-all duration-500 overflow-hidden font-body">
            {/* Desktop Frame Container */}
            <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#0e081b] border-x-0 border-y-0 sm:h-[95vh] sm:max-w-md sm:rounded-[3rem] sm:border-8 sm:border-slate-900 sm:shadow-[0_0_80px_rgba(98,37,153,0.3)] shadow-2xl">
                
                {/* Visual Accent - Top Bar Gradient */}
                <div className="absolute top-0 left-0 h-1.5 w-full bg-gradient-to-r from-[#622599] via-[#e21a83] to-[#622599] z-50"></div>
                
                {/* Main Content Area */}
                <div 
                    ref={scrollContainerRef}
                    className="flex h-full w-full flex-col p-6 sm:p-8 overflow-y-auto custom-scrollbar"
                >
                    
                    {/* Header - LIGHT THEME for Logo Visibility */}
                    <div className="flex items-center justify-between mb-8 mt-2 bg-white/95 p-3.5 rounded-2xl shadow-lg border border-white/20 backdrop-blur-md">
                        <div className="flex items-center gap-3">
                            <Image 
                                src="https://i.ibb.co/7MP29XK/Picsart-25-11-28-12-55-53-228.png"
                                alt="MyRepublic Logo"
                                width={120}
                                height={32}
                                className="object-contain"
                            />
                            <div className="h-4 w-px bg-slate-200 hidden xs:block"></div>
                            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 hidden xs:block">Challenge</p>
                        </div>
                        <div className="flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-[10px] font-bold text-[#e21a83]">
                            <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-ping"></span>
                            <span>REAL-TIME TEST</span>
                        </div>
                    </div>

                    {/* SCREEN: START */}
                    {screen === 'start' && (
                        <div className="flex flex-1 flex-col animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <h1 className="text-center text-3xl font-black leading-tight tracking-tight text-white mb-2">
                                WiFi Rumah Sering <br />
                                <span className="bg-gradient-to-r from-yellow-400 to-red-500 bg-clip-text text-transparent">Lemot Kayak Siput? 🐌</span>
                            </h1>
                            <p className="mb-8 text-center text-xs font-medium text-gray-400 px-2">
                                Pompa roket sekuat tenaga sembari MyRepublic melakukan uji kecepatan internet asli Anda selama 10 detik!
                            </p>

                            <div className="mb-8 space-y-4 rounded-3xl bg-white/5 border border-white/10 p-5 backdrop-blur-sm">
                                <div className="flex items-center gap-2 mb-1">
                                    <Zap className="h-3 w-3 text-[#e21a83]" />
                                    <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400">Pengaturan Penyelidikan</h4>
                                </div>
                                <div className="grid grid-cols-1 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-[9px] font-black uppercase text-gray-500 ml-1">KOTA ANDA</label>
                                        <select 
                                            value={selectedCity} 
                                            onChange={(e) => setSelectedCity(e.target.value)}
                                            className="w-full rounded-xl bg-slate-900 border border-white/10 p-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#e21a83] transition-all"
                                        >
                                            {CITY_LIST.map(city => <option key={city} value={city}>{city}</option>)}
                                        </select>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[9px] font-black uppercase text-gray-500 ml-1">KONEKSI SAAT INI</label>
                                        <select 
                                            value={selectedConn} 
                                            onChange={(e) => setSelectedConn(e.target.value)}
                                            className="w-full rounded-xl bg-slate-900 border border-white/10 p-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#e21a83] transition-all"
                                        >
                                            <option value="WiFi Provider Lain">WiFi Provider Lain</option>
                                            <option value="Paket Data Seluler">Paket Data Seluler</option>
                                            <option value="RT RW Net">RT RW Net</option>
                                            <option value="Internet Tetangga">Internet Tetangga 🤫</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div className="relative mb-10 flex h-48 items-center justify-center rounded-3xl bg-gradient-to-b from-purple-500/10 to-transparent border border-white/5 overflow-hidden">
                                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(226,26,131,0.15)_0%,transparent_70%)] animate-pulse"></div>
                                <div className="text-8xl animate-bounce drop-shadow-[0_20px_25px_rgba(226,26,131,0.4)]">🚀</div>
                            </div>

                            <button 
                                onClick={initiateGame}
                                className="group relative mt-auto flex w-full items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-[#622599] to-[#e21a83] p-5 text-sm font-black text-white shadow-[0_15px_30px_rgba(226,26,131,0.3)] transition-all hover:scale-[1.02] active:scale-95"
                            >
                                MULAI TANTANGAN (10S)
                                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                            </button>
                        </div>
                    )}

                    {/* SCREEN: GAME */}
                    {screen === 'game' && (
                        <div className="flex flex-1 flex-col animate-in fade-in duration-300">
                            <div className="text-center mb-6">
                                <h2 className="flex items-center justify-center gap-2 text-xl font-black text-white uppercase tracking-tighter">
                                    <Zap className="h-5 w-5 text-yellow-400 animate-pulse" /> KETUK SECEPAT NYA!
                                </h2>
                                <p className="text-[10px] text-gray-400 mt-1">Mengukur kecepatan internet asli di latar belakang...</p>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
                                    <span className="text-[9px] font-black uppercase tracking-wider text-gray-500 mb-1">Energi Roket</span>
                                    <div className="text-4xl font-black text-yellow-400">{tapCount}</div>
                                </div>
                                <div className="relative flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md overflow-hidden">
                                    <div className="absolute top-1 right-2 rounded bg-green-500/20 px-1.5 py-0.5 text-[8px] font-black uppercase text-green-400 animate-pulse">Live Test</div>
                                    <span className="text-[9px] font-black uppercase tracking-wider text-gray-500 mb-1">Download Speed</span>
                                    <div className="flex items-baseline gap-0.5 text-4xl font-black text-[#e21a83]">
                                        {realSpeed.toFixed(1)}<span className="text-xs font-medium text-gray-400 ml-1">Mbps</span>
                                    </div>
                                </div>
                            </div>

                            <div className="relative flex-1 mb-6">
                                <canvas ref={canvasRef} className="absolute inset-0 z-10 pointer-events-none rounded-3xl h-full w-full"></canvas>
                                <div 
                                    onMouseDown={handleTap}
                                    onTouchStart={(e) => { e.preventDefault(); handleTap(e); }}
                                    className="relative flex h-full min-h-[300px] cursor-pointer flex-col items-center justify-center rounded-[2.5rem] border-4 border-dashed border-[#e21a83]/30 bg-gradient-to-b from-purple-900/20 to-slate-950/40 p-10 transition-all active:scale-[0.98] select-none group"
                                >
                                    <div className="mb-4 text-8xl transition-transform duration-75 group-active:scale-110 group-active:-translate-y-4">🚀</div>
                                    <h3 className="text-2xl font-black uppercase tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-amber-500 animate-pulse">TAP DISINI!</h3>
                                    <p className="text-[10px] text-gray-500 mt-2 font-bold uppercase tracking-widest text-center">Jangan berhenti sebelum waktu habis!</p>
                                </div>
                            </div>

                            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 mb-2">
                                <div className="flex justify-between items-center text-[10px] font-black uppercase mb-1.5 tracking-wider">
                                    <span className="text-gray-400">Durasi Uji Kecepatan</span>
                                    <span className="text-[#e21a83]">{(timeLeft / 1000).toFixed(1)} Detik</span>
                                </div>
                                <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                                    <div className="h-full bg-gradient-to-r from-[#622599] to-[#e21a83] transition-all duration-100" style={{ width: `${(timeLeft / 10000) * 100}%` }}></div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* SCREEN: LOADING */}
                    {screen === 'loading' && (
                        <div className="flex flex-1 flex-col items-center justify-center animate-in fade-in duration-300 py-10">
                            <div className="relative mb-8 h-32 w-32">
                                <div className="absolute inset-0 rounded-full border-8 border-[#622599]/20"></div>
                                <div className="absolute inset-0 rounded-full border-8 border-t-[#e21a83] animate-spin"></div>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <Bot className="h-12 w-12 text-[#e21a83] animate-bounce" />
                                </div>
                            </div>
                            <h2 className="text-2xl font-black text-white mb-2">Kalkulasi Selesai...</h2>
                            <p className="text-center text-xs text-gray-400 max-w-[200px] mb-8">Data kecepatan asli sedang diproses untuk mendapatkan sindiran terbaik.</p>
                            
                            <div className="w-full max-w-[280px] rounded-2xl border border-white/10 bg-white/5 p-4 text-left backdrop-blur-md">
                                <div className="flex items-center gap-2 text-[10px] font-black uppercase text-gray-500 mb-3 tracking-widest">
                                    <Zap className="h-3 w-3 text-yellow-400" /> PROSES DATA NYATA
                                </div>
                                <div className="space-y-1.5 font-mono text-[10px] text-gray-500">
                                    {loadingLogs.map((log, i) => <div key={i}>{log}</div>)}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* SCREEN: RESULT */}
                    {screen === 'result' && aiResult && (
                        <div className="flex flex-1 flex-col animate-in zoom-in-95 duration-500">
                            <div className="text-center mb-8">
                                <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-green-500/10 border border-green-500/30 text-green-400 shadow-[0_0_30px_rgba(34,197,94,0.2)]">
                                    <CircleCheck className="h-8 w-8" />
                                </div>
                                <h1 className="text-3xl font-black text-white tracking-tight">Analisis Selesai!</h1>
                                <p className="text-[11px] text-gray-400 mt-1 uppercase font-bold tracking-wider">Laporan Kecepatan MyRepublic</p>
                            </div>

                            {/* Stat Grid */}
                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <div className="flex flex-col items-center rounded-2xl bg-white/5 border border-white/10 p-5 backdrop-blur-md text-center">
                                    <span className="text-[9px] font-black uppercase text-gray-500 mb-2 tracking-widest">KECEPATAN ASLI</span>
                                    <div className="text-3xl font-black text-[#e21a83] flex items-baseline gap-1">
                                        {speedRef.current}<span className="text-xs font-normal text-gray-400">Mbps</span>
                                    </div>
                                    <div className={`mt-3 rounded-lg px-2 py-1 text-[8px] font-black uppercase tracking-wider ${speedRef.current < 15 ? 'bg-red-500/10 text-red-400' : speedRef.current < 45 ? 'bg-yellow-500/10 text-yellow-400' : 'bg-green-500/10 text-green-400'}`}>
                                        {speedRef.current < 15 ? 'KATEGORI SIPUT 🐌' : speedRef.current < 45 ? 'KATEGORI KURA-KURA 🐢' : 'KATEGORI KELINCI 🐰'}
                                    </div>
                                </div>
                                <div className="flex flex-col items-center rounded-2xl bg-white/5 border border-white/10 p-5 backdrop-blur-md text-center">
                                    <span className="text-[9px] font-black uppercase text-gray-500 mb-2 tracking-widest">KECEPATAN JARI</span>
                                    <div className="text-3xl font-black text-yellow-400 flex items-baseline gap-1">
                                        {tapCountRef.current}<span className="text-xs font-normal text-gray-400">Taps</span>
                                    </div>
                                    <div className="mt-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20 px-2 py-1 text-[8px] font-black uppercase tracking-wider text-yellow-400">
                                        {tapCountRef.current < 100 ? 'PEMULA' : tapCountRef.current < 180 ? 'JARI KILAT' : 'REFLEKS DEWA 👑'}
                                    </div>
                                </div>
                            </div>

                            {/* AI Roast Box */}
                            <div className="relative mb-6 rounded-3xl bg-gradient-to-br from-[#622599]/40 via-[#e21a83]/5 to-transparent border border-red-500/20 p-6 shadow-xl">
                                <div className="absolute -top-3 left-6 flex items-center gap-1.5 rounded-full bg-[#e21a83] px-3 py-1 text-[9px] font-black uppercase tracking-widest text-white shadow-lg">
                                    <Bot className="h-2.5 w-2.5" /> AI ROAST
                                </div>
                                <p className="mt-2 text-sm italic leading-relaxed text-gray-100 font-medium">
                                    &quot;{aiResult.roast}&quot;
                                </p>
                                <div className="mt-4 flex justify-end">
                                    <button 
                                        onClick={() => setIsDetailOpen(true)}
                                        className="text-[9px] font-black text-[#e21a83] uppercase tracking-widest flex items-center gap-1.5 py-1 px-3 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
                                    >
                                        <SearchCheck className="h-3 w-3" /> Lihat Detail Diagnosis
                                    </button>
                                </div>
                            </div>

                            {/* Plan Card */}
                            <div className="relative mb-8 rounded-[2rem] bg-gradient-to-br from-slate-900 via-[#622599]/30 to-[#e21a83]/10 border-2 border-[#e21a83]/40 p-6 overflow-hidden">
                                <div className="absolute top-0 right-0 rounded-bl-2xl bg-yellow-400 px-3 py-1.5 text-[8px] font-black uppercase tracking-widest text-slate-900">REKOMENDASI</div>
                                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#e21a83] mb-1">Paket Ultra-Fast Pilihan AI</h3>
                                <h2 className="text-2xl font-black text-white mb-2">{recommendedPackage.name}</h2>
                                
                                {/* Bonus Info for Neo & Velo */}
                                {(recommendedPackage.id === 'neo-100' || recommendedPackage.id === 'velo-150') && (
                                    <div className="mb-4 flex items-center gap-2 rounded-xl bg-green-500/20 border border-green-500/30 p-3 text-[11px] font-black text-green-400 animate-pulse">
                                        <Gift className="h-4 w-4 shrink-0" />
                                        <span>
                                            Gratis Upgrade speed selama 1 tahun 
                                            {recommendedPackage.id === 'neo-100' ? ' Up to 200 Mbps' : ' Up to 300 Mbps'}
                                        </span>
                                    </div>
                                )}

                                <div className="flex items-center gap-2 mb-4 text-[10px] font-black text-yellow-400 bg-yellow-400/10 border border-yellow-400/20 px-3 py-1 rounded-full w-fit">
                                    <Zap className="h-3 w-3 animate-pulse" /> HINGGA {multiplier}X LEBIH KENCANG DARI WIFI SEKARANG!
                                </div>

                                <div className="flex items-center justify-between border-t border-white/10 pt-4">
                                    <div className="flex flex-col">
                                        <span className="text-[8px] font-black uppercase text-gray-500">HARGA MULAI</span>
                                        <div className="flex items-baseline gap-0.5">
                                            <span className="text-xl font-black text-green-400">{recommendedPackage.price}</span>
                                            <span className="text-[9px] font-bold text-gray-400">/bln</span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="flex items-center gap-1.5 text-[10px] font-black text-green-400 uppercase tracking-widest">
                                            <CircleCheck className="h-3 w-3" /> GRATIS INSTALASI
                                        </div>
                                        <div className="mt-1">
                                            <span className="text-[8px] font-black uppercase text-gray-500 block">KEUNGGULAN UTAMA</span>
                                            <span className="text-[10px] font-bold text-white uppercase tracking-wider">Simetris 1:1 & No FUP</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-auto grid grid-cols-1 gap-4 mb-4">
                                <button 
                                    onClick={() => setIsModalOpen(true)}
                                    className="flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#622599] to-[#e21a83] p-5 text-sm font-black text-white shadow-[0_15px_40px_rgba(226,26,131,0.4)] transition-all hover:scale-[1.02] active:scale-95"
                                >
                                    <ShoppingCart className="h-5 w-5" /> KLAIM PROMO SEKARANG
                                </button>
                                <button 
                                    onClick={() => setScreen('start')}
                                    className="flex w-full items-center justify-center gap-3 rounded-2xl bg-white/5 border border-white/10 p-4 text-xs font-black text-white transition-all hover:bg-white/10 active:scale-95"
                                >
                                    <RotateCcw className="h-4 w-4" /> ULANGI TANTANGAN
                                </button>
                            </div>

                            <button 
                                onClick={() => {
                                    const msg = `Halo Sales MyRepublic! Saya ingin konsultasi gratis mengenai pemasangan wifi baru. Tadi saya coba Real Speed Challenge dan hasilnya asli ${speedRef.current} Mbps dengan ${tapCountRef.current} taps. Mohon dibantu pengecekan area ya! Terima kasih.`;
                                    window.open(`https://wa.me/6285184000800?text=${encodeURIComponent(msg)}`, '_blank');
                                }}
                                className="flex w-full items-center justify-center gap-3 rounded-2xl border border-green-500/30 bg-green-500/5 p-4 text-xs font-black text-green-400 transition-all hover:bg-green-500/10 mb-2"
                            >
                                <MessageSquare className="h-4 w-4" /> KONSULTASI GRATIS (WHATSAPP)
                            </button>
                        </div>
                    )}

                    {/* Disclaimer Section */}
                    {(screen === 'start' || screen === 'result') && (
                        <div className="mt-12 border-t border-white/5 pt-8 pb-4 text-center">
                            <p className="text-[10px] font-bold text-gray-500 leading-relaxed uppercase tracking-widest">
                                © 2026 MyRepublic. Sales Executive khusus pasang baru.
                            </p>
                            <p className="text-[9px] text-gray-600 mt-3 leading-relaxed px-6 italic">
                                Website ini dikelola oleh Sales/Mitra Resmi MyRepublic, bukan website resmi perusahaan pusat. 
                                Seluruh materi promosi mengacu pada kebijakan resmi MyRepublic.
                            </p>
                        </div>
                    )}

                </div>

                {/* Leaderboard - Bottom Drawer Component Style */}
                <div className="mt-auto border-t border-white/5 bg-black/20 p-6 transition-all duration-300">
                    <button 
                        onClick={() => setIsLeaderboardOpen(!isLeaderboardOpen)}
                        className="flex w-full items-center justify-between text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 hover:text-white"
                    >
                        <span className="flex items-center gap-2">
                            <Trophy className="h-3 w-3 text-yellow-500" /> SKOR TANTANGAN TERKINI (NASIONAL)
                        </span>
                        <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${isLeaderboardOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isLeaderboardOpen && (
                        <div className="mt-4 space-y-3 animate-in slide-in-from-bottom-2 duration-300">
                            <div className="flex items-center justify-between rounded-xl bg-white/5 p-3 text-[10px]">
                                <div className="flex items-center gap-3">
                                    <span className="font-black text-yellow-500">1</span>
                                    <div className="leading-tight">
                                        <div className="font-black text-white uppercase">Andi W.</div>
                                        <div className="text-[8px] font-bold text-gray-500">JAKARTA • WIFI PROVIDER LAIN</div>
                                    </div>
                                </div>
                                <div className="text-right leading-tight">
                                    <div className="font-black text-yellow-400">214 TAPS</div>
                                    <div className="text-[8px] font-bold text-gray-500 uppercase">SPEED: 18.2 MBPS</div>
                                </div>
                            </div>
                            <div className="flex items-center justify-between rounded-xl bg-white/5 p-3 text-[10px]">
                                <div className="flex items-center gap-3">
                                    <span className="font-black text-gray-500">2</span>
                                    <div className="leading-tight">
                                        <div className="font-black text-white uppercase">Siti Rahma</div>
                                        <div className="text-[8px] font-bold text-gray-500">SURABAYA • WIFI RUMAH</div>
                                    </div>
                                </div>
                                <div className="text-right leading-tight">
                                    <div className="font-black text-yellow-400">198 TAPS</div>
                                    <div className="text-[8px] font-bold text-gray-500 uppercase">SPEED: 12.8 MBPS</div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Registration Modal Overlay */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-300">
                    <div className="w-full max-sm rounded-[2.5rem] overflow-hidden bg-[#0e081b] border border-white/10 shadow-2xl animate-in zoom-in-95 duration-300">
                        <div className="flex items-center justify-between bg-gradient-to-r from-[#622599]/30 to-[#e21a83]/30 p-6 pb-4 border-b border-white/5">
                            <div>
                                <h3 className="text-lg font-black text-white">KLAIM PROMO</h3>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Amankan kuota diskon Anda</p>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="h-8 w-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10">
                                <X className="h-4 w-4 text-gray-400" />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-[9px] font-black uppercase text-gray-500 ml-1">NAMA LENGKAP</label>
                                <input type="text" id="lead-name" placeholder="Contoh: Budi Santoso" className="w-full rounded-xl bg-slate-900 border border-white/10 p-3.5 text-xs text-white focus:outline-none focus:border-[#e21a83]" />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[9px] font-black uppercase text-gray-500 ml-1">NOMOR WHATSAPP</label>
                                <input type="tel" id="lead-phone" placeholder="Contoh: 081234567890" className="w-full rounded-xl bg-slate-900 border border-white/10 p-3.5 text-xs text-white focus:outline-none focus:border-[#e21a83]" />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[9px] font-black uppercase text-gray-500 ml-1">ALAMAT / AREA</label>
                                <input type="text" id="lead-address" placeholder="Contoh: Jl. Ijen No. 12" className="w-full rounded-xl bg-slate-900 border border-white/10 p-3.5 text-xs text-white focus:outline-none focus:border-[#e21a83]" />
                            </div>
                            <div className="flex gap-3 items-start rounded-xl bg-white/5 p-3 text-[10px] text-gray-400 border border-white/5 leading-tight">
                                <Info className="h-4 w-4 text-[#e21a83] shrink-0" />
                                <span>Data akan diteruskan ke tim Sales MyRepublic untuk pengecekan tiang jaringan terdekat di lokasi Anda.</span>
                            </div>
                        </div>
                        <div className="p-6 pt-0">
                            <button 
                                onClick={() => {
                                    const name = (document.getElementById('lead-name') as HTMLInputElement).value;
                                    const phone = (document.getElementById('lead-phone') as HTMLInputElement).value;
                                    const addr = (document.getElementById('lead-address') as HTMLInputElement).value;
                                    if(!name || !phone || !addr) return alert("Harap isi semua kolom!");
                                    
                                    const promoText = selectedPromos.length > 0 ? `\n\n*Promo yang dipilih:* \n${selectedPromos.map(p => `- ${p}`).join('\n')}` : '';
                                    const msg = `Halo Sales MyRepublic! Saya telah mencoba tantangan "Real Speed Challenge".\n\nNama: ${name}\nNo. WhatsApp: ${phone}\nAlamat Pemasangan: ${addr}\nKota: ${selectedCity}\nKoneksi Saat Ini: ${selectedConn}\n\nSaya ingin berkonsultasi mengenai paket: *${recommendedPackage.name}* (Asli: *${speedRef.current} Mbps*, *${tapCountRef.current} Taps*).${promoText}\n\nMohon dibantu pengecekan jaringannya ya! Terima kasih.`;
                                    window.open(`https://wa.me/6285184000800?text=${encodeURIComponent(msg)}`, '_blank');
                                    setIsModalOpen(false);
                                }}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#622599] to-[#e21a83] p-4 text-sm font-black text-white shadow-lg active:scale-95"
                            >
                                <Send className="h-4 w-4" /> KIRIM & KONSULTASI
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Price List Recommendation Pop-up */}
            <Dialog open={isPricePopupOpen} onOpenChange={setIsPricePopupOpen}>
                <DialogContent className="sm:max-w-sm bg-white text-slate-900 rounded-[2rem] border-none shadow-2xl p-0 overflow-hidden">
                    <DialogHeader className="sr-only">
                        <DialogTitle>Cek Harga Selengkapnya</DialogTitle>
                    </DialogHeader>
                    <div className="bg-primary p-6 text-white text-center space-y-2">
                        <div className="mx-auto bg-white/20 w-16 h-16 rounded-full flex items-center justify-center backdrop-blur-md">
                            <Tag className="h-8 w-8 text-white" />
                        </div>
                        <h3 className="text-xl font-black tracking-tight">Cek Harga Selengkapnya!</h3>
                    </div>
                    <div className="p-8 text-center space-y-6">
                        <p className="text-sm text-slate-600 font-medium">
                            Setelah melihat hasil tes kecepatanmu, bandingkan dengan penawaran paket internet kami yang jauh lebih terjangkau dan stabil.
                        </p>
                        <div className="space-y-3">
                            <Button 
                                onClick={() => router.push('/pricelist')}
                                className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-white font-black text-sm shadow-xl shadow-primary/20"
                            >
                                LIHAT DAFTAR HARGA <ArrowRight className="ml-2 h-5 w-5" />
                            </Button>
                            <Button 
                                variant="ghost" 
                                onClick={() => setIsPricePopupOpen(false)}
                                className="w-full h-10 rounded-xl text-slate-400 font-bold text-xs"
                            >
                                Nanti Saja
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Detail Diagnosis Dialog */}
            {aiResult && (
                <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
                    <DialogContent className="sm:max-w-md bg-[#0e081b] border-white/10 text-white rounded-[2rem]">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-3 text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#622599] to-[#e21a83]">
                                <SearchCheck className="h-6 w-6 text-[#e21a83]" /> LAPORAN DETAIL AI
                            </DialogTitle>
                            <DialogDescription className="text-gray-400 text-xs uppercase font-bold tracking-widest">
                                Hasil Penyelidikan Infrastruktur Nyata
                            </DialogDescription>
                        </DialogHeader>
                        
                        <div className="space-y-6 py-4">
                            <div className="rounded-2xl bg-white/5 border border-white/10 p-5 space-y-3">
                                <div className="flex items-center gap-2 text-[10px] font-black text-gray-500 uppercase tracking-widest">
                                    <Wrench className="h-3 w-3 text-[#622599]" /> Diagnosis Teknis
                                </div>
                                <p className="text-sm text-gray-200 leading-relaxed italic">
                                    &quot;{aiResult.diagnosis}&quot;
                                </p>
                            </div>

                            <div className="rounded-2xl bg-green-500/10 border border-green-500/20 p-5 space-y-3">
                                <div className="flex items-center gap-2 text-[10px] font-black text-green-400 uppercase tracking-widest">
                                    <Zap className="h-3 w-3" /> Rekomendasi Aksi
                                </div>
                                <p className="text-sm text-green-100 font-bold leading-relaxed">
                                    {aiResult.recommendedAction}
                                </p>
                            </div>

                            <div className="flex items-center gap-3 rounded-xl bg-white/5 p-4 border border-white/5 text-[10px] text-gray-400 leading-tight">
                                <Info className="h-5 w-5 text-[#e21a83] shrink-0" />
                                <span>Hasil diagnosis ini didasarkan pada pengujian download nyata ke server CDN global di wilayah {selectedCity}.</span>
                            </div>
                        </div>

                        <div className="mt-2">
                            <button 
                                onClick={() => setIsDetailOpen(false)}
                                className="w-full rounded-xl bg-white/5 border border-white/10 p-4 text-xs font-black uppercase text-white hover:bg-white/10 transition-all"
                            >
                                Tutup Laporan
                            </button>
                        </div>
                    </DialogContent>
                </Dialog>
            )}

            <style jsx global>{`
                .custom-scrollbar::-webkit-scrollbar { width: 3px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(226, 26, 131, 0.2); border-radius: 10px; }
            `}</style>
        </div>
    );
}