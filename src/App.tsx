/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Music, 
  MapPin, 
  Calendar, 
  Users, 
  Download, 
  TrendingUp, 
  Search,
  Filter,
  ChevronRight,
  Menu,
  X,
  CreditCard,
  Bell,
  Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import { cn } from './lib/utils';
import { DanceGenre, type DanceEvent } from './types';

// Mock Data
const MOCK_STATS = [
  { name: 'Mon', value: 400 },
  { name: 'Tue', value: 300 },
  { name: 'Wed', value: 600 },
  { name: 'Thu', value: 800 },
  { name: 'Fri', value: 1200 },
  { name: 'Sat', value: 1500 },
  { name: 'Sun', value: 900 },
];

const MOCK_EVENTS: DanceEvent[] = [
  {
    id: '1',
    title: 'Salsa Night Fever',
    date: '2026-05-15',
    location: { name: 'Club Latino', lat: 37.5665, lng: 126.9780, address: 'Seoul, Gangnam-gu' },
    genres: [DanceGenre.SALSA, DanceGenre.BACHATA],
    organizer: 'Latin Beats HQ',
    description: 'Join us for the hottest salsa night in town!',
    imageUrl: 'https://images.unsplash.com/photo-1545128485-c400e7702796?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: '2',
    title: 'Bachata Sensual Workshop',
    date: '2026-05-20',
    location: { name: 'Soul Dance Studio', lat: 37.5665, lng: 126.9780, address: 'Seoul, Mapo-gu' },
    genres: [DanceGenre.BACHATA],
    organizer: 'Bachata Masters',
    description: 'Master the art of sensual bachata with our pros.',
    imageUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&q=80&w=800'
  }
];

import JSZip from 'jszip';

function SourceCodePanel({ filename, code }: { filename: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-[#0A0A0A] border border-[#222] rounded-xl overflow-hidden group">
      <div className="bg-[#1A1A1A] px-4 py-2 border-b border-[#222] flex items-center justify-between">
        <span className="text-[10px] font-mono font-bold text-[#888]">{filename}</span>
        <button 
          onClick={copyToClipboard}
          className="text-[10px] font-bold text-[#FF5C00] hover:text-[#FF7A30] transition-colors"
        >
          {copied ? 'COPIED!' : 'COPY CODE'}
        </button>
      </div>
      <div className="p-4 max-h-[150px] overflow-y-auto custom-scrollbar">
        <pre className="text-[10px] font-mono text-[#555] whitespace-pre-wrap">{code}</pre>
      </div>
    </div>
  );
}

const EXTENSION_FILES = {
  'manifest.json': `{
  "manifest_version": 3,
  "name": "Suno Audio Downloader",
  "version": "1.0",
  "description": "Download MP3/WAV files directly from Suno.ai",
  "permissions": ["activeTab", "scripting", "downloads"],
  "host_permissions": ["https://suno.com/*", "https://*.suno.ai/*"],
  "action": {
    "default_popup": "popup.html"
  },
  "content_scripts": [
    {
      "matches": ["https://suno.com/*"],
      "js": ["content.js"]
    }
  ]
}`,
  'content.js': `/** Suno.ai Audio Downloader **/
function addDownloadButtons() {
    const tracks = document.querySelectorAll('[data-testid="track-row"], .track-container');
    tracks.forEach(track => {
        if (track.querySelector('.suno-download-btn')) return;
        const actionContainer = track.querySelector('.actions, .controls, [class*="Actions"]');
        if (actionContainer) {
            const btn = document.createElement('button');
            btn.innerText = '↓';
            btn.className = 'suno-download-btn';
            btn.style.cssText = 'background: #FF5C00; color: white; border: none; border-radius: 4px; padding: 4px 8px; margin-left: 8px; cursor: pointer; font-weight: bold; font-size: 12px;';
            btn.onclick = (e) => { e.stopPropagation(); handleDownload(track); };
            actionContainer.appendChild(btn);
        }
    });
}
async function handleDownload(trackElement) {
    const audio = document.querySelector('audio');
    if (audio && audio.src) {
        window.open(audio.src, '_blank'); 
    } else { alert('음악을 먼저 재생해주세요!'); }
}
const observer = new MutationObserver(() => { addDownloadButtons(); });
observer.observe(document.body, { childList: true, subtree: true });
addDownloadButtons();`,
  'popup.html': `<!DOCTYPE html>
<html>
<head>
    <style>
        body { width: 220px; padding: 15px; font-family: sans-serif; background: #0A0A0A; color: white; text-align: center; }
        h2 { color: #FF5C00; font-size: 16px; margin: 0 0 10px; }
        p { font-size: 11px; color: #555; margin-bottom: 15px; }
        .btn { display: block; padding: 10px; background: #FF5C00; color: black; border-radius: 4px; text-decoration: none; font-weight: bold; font-size: 12px; }
    </style>
</head>
<body>
    <h2>Suno Capturer</h2>
    <p>Suno.com 에 접속하면 자동으로 버튼이 생성됩니다.</p>
    <a href="https://suno.com" target="_blank" class="btn">Suno 열기</a>
</body>
</html>`
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'events' | 'tools'>('dashboard');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const downloadExtensionZip = async () => {
    setIsDownloading(true);
    try {
      const zip = new JSZip();
      Object.entries(EXTENSION_FILES).forEach(([filename, content]) => {
        zip.file(filename, content);
      });
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'suno-downloader-extension.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to generate zip:', error);
      alert('압축 파일 생성 중 오류가 발생했습니다.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#E0E0E0] font-sans flex flex-col">
      {/* Top Navigation Bar */}
      <nav className="h-16 border-b border-[#222] px-4 sm:px-8 flex items-center justify-between bg-[#0F0F0F] sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-tr from-[#FF5C00] to-[#FF8A00] rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(255,92,0,0.2)]">
            <Music className="w-5 h-5 text-black" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">
            Dance<span className="text-[#FF5C00]">hive</span>
          </span>
          <span className="hidden sm:inline ml-2 text-[10px] bg-[#222] px-2 py-0.5 rounded text-[#888] uppercase tracking-widest font-semibold border border-[#333]">
            v2.4.0
          </span>
        </div>
        
        <div className="hidden md:flex items-center gap-8">
          <div className="flex gap-6 text-sm font-medium text-[#888]">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={cn("transition-colors hover:text-white", activeTab === 'dashboard' && "text-white border-b-2 border-[#FF5C00] pb-1")}
            >
              Dashboard
            </button>
            <button 
              onClick={() => setActiveTab('events')}
              className={cn("transition-colors hover:text-white", activeTab === 'events' && "text-white border-b-2 border-[#FF5C00] pb-1")}
            >
              Master List
            </button>
            <button 
              onClick={() => setActiveTab('tools')}
              className={cn("transition-colors hover:text-white", activeTab === 'tools' && "text-white border-b-2 border-[#FF5C00] pb-1")}
            >
              AI Tools
            </button>
          </div>
            <button 
              onClick={downloadExtensionZip}
              disabled={isDownloading}
              className="bg-[#FF5C00] hover:bg-[#FF7A30] text-black font-bold px-4 py-2 rounded-md text-sm transition-all shadow-[0_0_15px_rgba(255,92,0,0.3)] flex items-center gap-2 disabled:opacity-50"
            >
              <Download className={cn("w-4 h-4", isDownloading && "animate-bounce")} /> 
              {isDownloading ? 'Processing...' : 'Download Ext ZIP'}
            </button>
        </div>

        <button 
          className="md:hidden p-2 text-white"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? <X /> : <Menu />}
        </button>
      </nav>

      {/* Main Container */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Controls (Hidden on mobile dashboard for simplicity) */}
        <aside className="hidden lg:flex w-72 border-r border-[#222] p-6 bg-[#0D0D0D] flex-col overflow-y-auto">
          <div className="mb-8">
            <h3 className="text-[10px] font-bold text-[#555] uppercase tracking-[0.2em] mb-4">Operations</h3>
            <div className="space-y-1">
              {[
                { label: 'Real-time Analytics', icon: TrendingUp },
                { label: 'Global Map View', icon: MapPin },
                { label: 'Finance & Payouts', icon: CreditCard },
                { label: 'System Prefs', icon: Filter },
              ].map((item, i) => (
                <button key={i} className="w-full flex items-center gap-3 px-3 py-2 text-sm text-[#AAA] hover:text-white hover:bg-[#1A1A1A] rounded-lg transition-all group">
                  <item.icon className="w-4 h-4 group-hover:text-[#FF5C00]" />
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8">
            <h3 className="text-[10px] font-bold text-[#555] uppercase tracking-[0.2em] mb-4">Community Storage</h3>
            <div className="p-4 bg-gradient-to-br from-[#1A1A1A] to-[#0A0A0A] border border-[#222] rounded-xl">
              <p className="text-[10px] text-[#666] mb-1">Global Database Usage</p>
              <p className="text-lg font-mono text-white mb-3">1.24 GB <span className="text-xs text-[#444]">/ 5TB</span></p>
              <div className="h-1.5 w-full bg-[#222] rounded-full overflow-hidden">
                <div className="h-full bg-[#FF5C00] w-[40%] shadow-[0_0_8px_rgba(255,92,0,0.5)]"></div>
              </div>
            </div>
          </div>

          <div className="mt-auto pt-6 border-t border-[#222]">
            <div className="flex items-center gap-3 p-2 bg-[#111] rounded-xl border border-[#222]">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-[#333] to-[#111] flex items-center justify-center text-[#ff6321]">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-white">Admin Alpha</p>
                <p className="text-[10px] text-[#555]">Superuser Mode</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <section className="flex-1 overflow-y-auto bg-[#0A0A0A] p-4 sm:p-8">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-3xl font-light text-white">Network <span className="font-bold">Dashboard</span></h2>
                    <p className="text-sm text-[#555]">Monitoring 12 active dance corridors globally</p>
                  </div>
                  <div className="hidden sm:flex gap-2">
                    <span className="px-3 py-1 bg-[#1A1A1A] border border-[#333] rounded-full text-[10px] text-[#AAA] tracking-tighter">REFRESH: LIVE</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { label: 'Event Throughput', value: '158', icon: Activity, color: '#FF5C00' },
                    { label: 'User Retention', value: '94.2%', icon: Users, color: '#00C2FF' },
                    { label: 'Revenue Vector', value: '+22.5%', icon: TrendingUp, color: '#00FF94' },
                  ].map((stat, i) => (
                    <div key={i} className="bg-[#111] border border-[#222] p-5 rounded-xl flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-white/5">
                        <stat.icon className="w-5 h-5" style={{ color: stat.color }} />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-white tracking-tighter">{stat.value}</p>
                        <p className="text-[10px] text-[#555] uppercase font-bold tracking-widest">{stat.label}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-[#111] border border-[#222] p-6 rounded-2xl h-[350px]">
                  <div className="flex items-center justify-between mb-8 text-xs font-bold uppercase tracking-widest text-[#555]">
                    <span>Engagement Index</span>
                    <span className="text-[#FF5C00]">Real-time Telemetry</span>
                  </div>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={MOCK_STATS}>
                      <defs>
                        <linearGradient id="brandGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#FF5C00" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#FF5C00" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1A1A1A" vertical={false} />
                      <XAxis dataKey="name" stroke="#333" fontSize={10} tickLine={false} axisLine={false} />
                      <YAxis stroke="#333" fontSize={10} tickLine={false} axisLine={false} />
                      <Tooltip 
                        contentStyle={{ background: '#0F0F0F', border: '1px solid #222', borderRadius: '12px' }}
                        itemStyle={{ color: '#FF5C00' }}
                      />
                      <Area type="monotone" dataKey="value" stroke="#FF5C00" strokeWidth={3} fill="url(#brandGradient)" animationDuration={2000} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            )}

            {activeTab === 'events' && (
              <motion.div 
                key="events"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <h2 className="text-2xl font-light text-white">Event <span className="font-bold">Curator</span></h2>
                  <div className="flex gap-2 w-full sm:w-auto">
                    <div className="relative flex-1 sm:flex-initial">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#555]" />
                      <input 
                        type="text" 
                        placeholder="Filter database..." 
                        className="w-full bg-[#1A1A1A] border border-[#222] rounded-md pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-[#FF5C00] transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  {MOCK_EVENTS.map((event) => (
                    <div key={event.id} className="group bg-[#111] hover:bg-[#151515] border border-[#222] hover:border-[#444] p-4 rounded-xl flex items-center transition-all cursor-pointer">
                      <div className="w-12 h-12 bg-gradient-to-br from-[#333] to-[#111] rounded-lg mr-4 flex items-center justify-center overflow-hidden shrink-0">
                         <img src={event.imageUrl} className="w-full h-full object-cover opacity-50 group-hover:opacity-80 transition-opacity" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-white font-medium text-sm truncate">{event.title}</h4>
                        <p className="text-xs text-[#666] flex items-center gap-2">
                          <span className="text-[#FF5C00] uppercase font-bold text-[10px]">{event.genres[0]}</span>
                          • {event.location.address} • {new Date(event.date).toLocaleDateString()}
                        </p>
                      </div>
                      {/* Simulated Audio Visualizer from Design */}
                      <div className="hidden sm:flex w-24 h-6 mx-4 items-center gap-1">
                        <div className="h-2 w-1 bg-[#FF5C00] opacity-40 rounded-full animate-pulse"></div>
                        <div className="h-5 w-1 bg-[#FF5C00] opacity-60 rounded-full"></div>
                        <div className="h-3 w-1 bg-[#FF5C00] opacity-30 rounded-full animate-bounce"></div>
                        <div className="h-6 w-1 bg-[#FF5C00] opacity-90 rounded-full"></div>
                        <div className="h-4 w-1 bg-[#FF5C00] opacity-50 rounded-full animate-pulse"></div>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button className="px-3 sm:px-4 py-2 bg-[#222] hover:bg-[#FF5C00] hover:text-black rounded-lg text-[10px] font-bold transition-all uppercase tracking-wider">Details</button>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'tools' && (
              <motion.div 
                key="tools"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-4xl mx-auto space-y-12"
              >
                <div className="text-center">
                   <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#FF5C00]/10 border border-[#FF5C00]/20 rounded-full text-[10px] font-bold text-[#FF5C00] uppercase tracking-widest mb-4">
                     Internal Module
                   </div>
                   <h2 className="text-4xl font-bold text-white mb-4">Suno <span className="text-[#FF5C00]">Audio</span> Capturer</h2>
                   <p className="text-[#888] max-w-lg mx-auto">Suno AI에서 생성된 고음질 리소스를 프로젝트에 즉시 통합하기 위한 전용 도구입니다.</p>
                </div>

                <div className="bg-[#111] border border-[#222] rounded-3xl overflow-hidden shadow-2xl relative">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#FF5C00] to-transparent" />
                  
                  <div className="p-8 space-y-12">
                    <div className="flex items-center gap-6 p-6 bg-[#0D0D0D] border border-[#222] rounded-2xl">
                      <div className="w-16 h-16 bg-[#FF5C00] rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(255,92,0,0.3)] shrink-0">
                        <Download className="w-8 h-8 text-black" />
                      </div>
                      <div className="text-left">
                        <h4 className="text-lg font-bold text-white">Browser Extension Setup</h4>
                        <p className="text-sm text-[#666]">Suno.com 에 접속하여 음악을 재생하면 자동으로 캡처 버튼이 추가됩니다.</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-6">
                        <h5 className="text-xs font-bold text-[#555] uppercase tracking-[0.2em] flex items-center gap-2">
                           <span className="w-2 h-2 rounded-full bg-[#FF5C00]" /> 
                           설치 프로토콜
                        </h5>
                        <div className="space-y-4">
                          {[
                            { step: '01', title: '파일 준비', desc: '아래 소스 코드를 클릭하여 복사한 후 각각의 파일명으로 저장하세요.' },
                            { step: '02', title: '개발자 모드', desc: 'Chrome 브라우저 주소창에 chrome://extensions 입력' },
                            { step: '03', title: '압축해제 로드', desc: '우측 상단 개발자 모드 On -> 압축해제된 확장 프로그램 로드 클릭' },
                          ].map((item, i) => (
                            <div key={i} className="flex gap-4 p-4 bg-[#0A0A0A] border border-[#222] rounded-xl group hover:border-[#FF5C00]/30 transition-colors">
                              <span className="text-[#FF5C00] font-mono font-bold text-sm tracking-tighter">{item.step}</span>
                              <div>
                                <p className="text-xs font-bold text-white mb-1">{item.title}</p>
                                <p className="text-[10px] text-[#555] leading-relaxed">{item.desc}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-6">
                        <h5 className="text-xs font-bold text-[#555] uppercase tracking-[0.2em] flex items-center gap-2">
                           <span className="w-2 h-2 rounded-full bg-[#FF5C00]" /> 
                           소스 코드 (COPY)
                        </h5>
                        <div className="space-y-3">
                          <SourceCodePanel 
                            filename="manifest.json" 
                            code={`{
  "manifest_version": 3,
  "name": "Suno Audio Downloader",
  "version": "1.0",
  "description": "Download MP3/WAV files directly from Suno.ai",
  "permissions": ["activeTab", "scripting", "downloads"],
  "host_permissions": ["https://suno.com/*", "https://*.suno.ai/*"],
  "action": {
    "default_popup": "popup.html"
  },
  "content_scripts": [
    {
      "matches": ["https://suno.com/*"],
      "js": ["content.js"]
    }
  ]
}`} 
                          />
                          <SourceCodePanel 
                            filename="content.js" 
                            code={`/** Suno.ai Audio Downloader **/
function addDownloadButtons() {
    const tracks = document.querySelectorAll('[data-testid="track-row"], .track-container');
    tracks.forEach(track => {
        if (track.querySelector('.suno-download-btn')) return;
        const actionContainer = track.querySelector('.actions, .controls, [class*="Actions"]');
        if (actionContainer) {
            const btn = document.createElement('button');
            btn.innerText = '↓';
            btn.className = 'suno-download-btn';
            btn.style.cssText = 'background: #FF5C00; color: white; border: none; border-radius: 4px; padding: 4px 8px; margin-left: 8px; cursor: pointer; font-weight: bold; font-size: 12px;';
            btn.onclick = (e) => { e.stopPropagation(); handleDownload(track); };
            actionContainer.appendChild(btn);
        }
    });
}
async function handleDownload(trackElement) {
    const audio = document.querySelector('audio');
    if (audio && audio.src) {
        window.open(audio.src, '_blank'); 
    } else { alert('음악을 먼저 재생해주세요!'); }
}
const observer = new MutationObserver(() => { addDownloadButtons(); });
observer.observe(document.body, { childList: true, subtree: true });
addDownloadButtons();`} 
                          />
                          <SourceCodePanel 
                            filename="popup.html" 
                            code={`<!DOCTYPE html>
<html>
<head>
    <style>
        body { width: 220px; padding: 15px; font-family: sans-serif; background: #0A0A0A; color: white; text-align: center; }
        h2 { color: #FF5C00; font-size: 16px; margin: 0 0 10px; }
        p { font-size: 11px; color: #555; margin-bottom: 15px; }
        .btn { display: block; padding: 10px; background: #FF5C00; color: black; border-radius: 4px; text-decoration: none; font-weight: bold; font-size: 12px; }
    </style>
</head>
<body>
    <h2>Suno Capturer</h2>
    <p>Suno.com 에 접속하면 자동으로 버튼이 생성됩니다.</p>
    <a href="https://suno.com" target="_blank" class="btn">Suno 열기</a>
</body>
</html>`} 
                          />
                        </div>
                      </div>
                    </div>

                    <button 
                      onClick={downloadExtensionZip}
                      disabled={isDownloading}
                      className="w-full py-4 bg-[#FF5C00] hover:bg-[#FF7A30] text-black font-bold rounded-xl transition-all shadow-lg flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-50"
                    >
                      {isDownloading ? (
                        <>확장 프로그램 생성 중... <span className="animate-spin h-5 w-5 border-2 border-black border-t-transparent rounded-full" /></>
                      ) : (
                        <>확장 프로그램 ZIP 다운로드 <Download className="w-5 h-5" /></>
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex justify-center flex-col items-center gap-4">
                   <div className="bg-[#1A1A1A] border border-[#222] px-6 py-3 rounded-full flex items-center gap-3">
                     <span className="animate-spin h-3 w-3 border-2 border-[#FF5C00] border-t-transparent rounded-full" />
                     <span className="text-xs font-bold text-[#888] uppercase tracking-tighter">Capturing Status: Monitoring...</span>
                   </div>
                   <p className="text-[10px] text-[#444] animate-pulse">Suno.com 탭을 열어두어야 동기화가 원활합니다.</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </div>

      {/* Footer / Status Bar */}
      <footer className="h-10 border-t border-[#222] bg-[#0F0F0F] px-4 flex items-center justify-between text-[10px] text-[#555] font-mono">
        <div className="flex gap-6">
          <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-green-500" /> SYSTEM ONLINE</span>
          <span className="hidden sm:inline">DB CLUSTER: ASIA-NORTHEAST-1</span>
        </div>
        <div className="flex gap-4">
          <span className="hover:text-white cursor-pointer transition-colors">PRIVACY_POLICY.MD</span>
          <span className="hover:text-white cursor-pointer transition-colors">API_DOCS.JSON</span>
        </div>
      </footer>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-[#0A0A0A] p-6 pt-24"
          >
            <div className="space-y-8">
              {['Dashboard', 'Events', 'Tools'].map((item) => (
                <button 
                  key={item}
                  className="block text-4xl font-bold text-white hover:text-[#FF5C00] transition-colors"
                  onClick={() => {
                    setActiveTab(item.toLowerCase() as any);
                    setIsMenuOpen(false);
                  }}
                >
                  {item}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

