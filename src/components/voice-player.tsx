import { useEffect, useRef, useState } from 'react';
import { AudioLines, Download, Heart, Lightbulb, LockKeyhole, Pause, Play, RotateCcw, RotateCw, Share2, Volume2 } from 'lucide-react';
import { Slider } from './ui/slider';
import portrait from '../assets/alif-portrait.asset.json';

export function Waveform({ compact = false }: { compact?: boolean }) {
  return <div className={`waveform ${compact ? 'compact' : ''}`} aria-hidden="true">{Array.from({ length: compact ? 28 : 65 }, (_, i) => <span key={i} style={{ height: `${8 + Math.abs(Math.sin(i * 1.72) * Math.cos(i * 0.31)) * 37}px` }} />)}</div>;
}
function timeLabel(seconds: number) { return `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${Math.floor(seconds % 60).toString().padStart(2, '0')}`; }
export type ActiveAudio = { base64: string; name: string; model: string; text: string };
export function VoicePlayer({ audio, onNotice }: { audio: ActiveAudio | null; onNotice: (message: string) => void }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [favorite, setFavorite] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const source = audio ? `data:audio/mpeg;base64,${audio.base64}` : undefined;
  useEffect(() => { setPlaying(false); setPosition(0); setDuration(0); }, [audio]);
  async function toggle() {
    const player = audioRef.current;
    if (!audio || !player) { onNotice('Tulis pesan dan generate suara terlebih dahulu.'); return; }
    if (playing) player.pause();
    else { try { await player.play(); } catch { onNotice('Audio belum dapat diputar. Coba generate kembali.'); } }
  }
  function seek(seconds: number) {
    const player = audioRef.current;
    if (player && duration) { player.currentTime = Math.min(duration, Math.max(0, seconds)); setPosition(player.currentTime); }
  }
  async function share() {
    if (!audio) { onNotice('Generate audio sebelum membagikannya.'); return; }
    const bytes = Uint8Array.from(atob(audio.base64), c => c.charCodeAt(0));
    const file = new File([bytes], 'alif-voice.mp3', { type: 'audio/mpeg' });
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'Alif Voice Aks' }); } catch { onNotice('Berbagi dibatalkan. Anda juga bisa mengunduh MP3.'); }
    } else onNotice('Perangkat ini tidak mendukung berbagi audio langsung. Gunakan Download MP3 lalu kirim file tersebut.');
  }
  return <aside className="player panel glow-panel" aria-label="Pemutar audio">
    <div className="player-top"><span className="icon-frame"><AudioLines size={22} /></span><span className="tiny-status"><i /> AUDIO PLAYER</span></div>
    <div className={`portrait-orbit ${playing ? 'is-playing' : ''}`}><div className="orbit-ring"/><div className="portrait-circle"><img src={portrait.url} alt="Ilustrasi artis suara Alif" width={260} height={260} fetchPriority="high" /></div><button className={`heart-button ${favorite ? 'liked' : ''}`} aria-label={favorite ? 'Hapus favorit pemutar' : 'Favoritkan pemutar'} onClick={() => setFavorite(!favorite)}><Heart size={19} fill={favorite ? 'currentColor' : 'none'} /></button></div>
    <h2>{audio?.name ?? 'Alif Voice Aks'}</h2><p className="player-sub">Model: {audio?.model ?? 's3-pro-free'} <span>•</span> {audio ? 'Audio Anda' : 'Studio suara pribadi'}</p>
    <Waveform />
    <div className="time-row"><span>{timeLabel(position)}</span><span>{timeLabel(duration)}</span></div>
    <Slider aria-label="Posisi audio" value={[position]} min={0} max={duration || 1} step={0.1} disabled={!audio} onValueChange={v => seek(v[0] ?? 0)} />
    <div className="play-controls"><button className="skip-button" aria-label="Mundur 10 detik" onClick={() => seek(position - 10)} disabled={!audio}><RotateCcw size={23}/><small>10</small></button><button className="main-play" aria-label={playing ? 'Jeda audio' : 'Putar audio'} onClick={toggle}>{playing ? <Pause size={30} fill="currentColor" /> : <Play size={30} fill="currentColor" />}</button><button className="skip-button" aria-label="Maju 15 detik" onClick={() => seek(position + 15)} disabled={!audio}><RotateCw size={23}/><small>15</small></button></div>
    <div className="volume-row"><Volume2 size={18}/><Slider aria-label="Volume audio" value={[volume]} max={1} step={0.05} onValueChange={v => { const next = v[0] ?? 0.8; setVolume(next); if (audioRef.current) audioRef.current.volume = next; }} /></div>
    <div className="player-actions">{source ? <a className="primary-button" href={source} download="alif-voice.mp3"><Download size={16}/>Download MP3</a> : <button className="primary-button" onClick={() => onNotice('Generate suara terlebih dahulu untuk mengunduh MP3.')}><Download size={16}/>Download MP3</button>}<button className="outline-button" onClick={share}><Share2 size={15}/>Bagikan</button></div>
    <div className="privacy-note"><LockKeyhole size={17}/><p>Riwayat Anda tersimpan pribadi.<br/>Bagikan audio hanya jika Anda memilihnya.</p></div>
    <div className="tip-box"><Lightbulb size={21}/><p><strong>Tips suara natural</strong><br/>Gunakan tanda baca untuk jeda yang pas. Coba tambahkan [happy] untuk ekspresi.</p></div>
    <audio ref={audioRef} src={source} preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onTimeUpdate={() => setPosition(audioRef.current?.currentTime ?? 0)} onLoadedMetadata={() => { const d = audioRef.current?.duration; setDuration(d && Number.isFinite(d) ? d : 0); if (audioRef.current) audioRef.current.volume = volume; }} />
  </aside>;
}
