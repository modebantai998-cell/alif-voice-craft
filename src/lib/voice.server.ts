import { useSession, setResponseHeader } from '@tanstack/react-start/server';
import { defaultSettings, settingsSchema, voiceSchema, buildFishRequest, fishError, type Settings } from './voice-schema';
import { z } from 'zod';

export async function privateSession() {
  const password = process.env['VOICE_SESSION_SECRET'];
  if (!password) throw new Error('Penyimpanan pribadi belum siap.');
  setResponseHeader('Cache-Control', 'private, no-store');
  return useSession<{ owner: string }>({ name: 'alif-voice-session', password, maxAge: 60 * 60 * 24 * 3650, cookie: { httpOnly: true, sameSite: 'none', secure: true, path: '/' } });
}
export async function studioData() {
  const session = await privateSession();
  const keyReady = Boolean(process.env['FISH_AUDIO_API_KEY']);
  if (!session.data.owner) return { settings: defaultSettings, voices: [], messages: [], keyReady, ready: false, hasMore: false };
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const [profile, history] = await Promise.all([
    supabaseAdmin.from('voice_sessions').select('settings, voices').eq('id', session.data.owner).single(),
    supabaseAdmin.from('voice_generations').select('id,text,model,voice_name,error,created_at').eq('session_id', session.data.owner).order('created_at', { ascending: false }).order('id', { ascending: false }).limit(21),
  ]);
  if (profile.error || history.error) throw new Error('Riwayat belum dapat dimuat. Coba lagi.');
  const settings = settingsSchema.safeParse(profile.data.settings);
  const voices = z.array(voiceSchema).safeParse(profile.data.voices);
  return { settings: settings.success ? settings.data : defaultSettings, voices: voices.success ? voices.data : [], messages: history.data.slice(0,20).toReversed(), keyReady, ready: true, hasMore: history.data.length > 20 };
}
export async function initializeStudio() {
  const session = await privateSession();
  if (session.data.owner) return { ready: true };
  const owner = crypto.randomUUID();
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { error } = await supabaseAdmin.from('voice_sessions').insert({ id: owner });
  if (error) throw new Error('Penyimpanan belum siap. Silakan coba lagi.');
  await session.update({ owner });
  return { ready: true };
}
export async function ownerId() {
  const session = await privateSession();
  if (!session.data.owner) throw new Error('Sesi pribadi belum siap. Muat ulang halaman.');
  return session.data.owner;
}
export async function generateAudio(text: string, settings: Settings) {
  const owner = await ownerId();
  const key = process.env['FISH_AUDIO_API_KEY'];
  if (!key) return { error: 'Tambahkan FISH_AUDIO_API_KEY di pengaturan rahasia.', id: null, audio: null };
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const profile = await supabaseAdmin.from('voice_sessions').select('voices').eq('id', owner).single();
  if (profile.error) throw new Error('Sesi pribadi tidak ditemukan.');
  const voices = z.array(voiceSchema).safeParse(profile.data.voices);
  const voice = voices.success ? voices.data.find(v => v.name === settings.selectedVoice) : undefined;
  const voiceName = voice ? voice.name : 'Suara Default Fish Audio';
  const reserved = await supabaseAdmin.rpc('reserve_voice_generation', { p_session_id: owner, p_text: text, p_model: settings.model, p_voice_name: voiceName });
  if (reserved.error) throw new Error('Riwayat belum dapat disimpan.');
  if (!reserved.data) return { error: 'Batas uji coba tercapai atau permintaan terlalu cepat. Tunggu 10 detik; maksimum 20 audio per hari.', id: null, audio: null };
  const id = reserved.data;
  let audio: string | null = null;
  let error: string | null = null;
  try {
    const response = await fetch('https://api.fish.audio/v1/tts', { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', model: settings.model }, body: JSON.stringify(buildFishRequest(text, settings, voice?.referenceId)), signal: AbortSignal.timeout(55000) });
    if (!response.ok) error = fishError(response.status);
    else {
      const bytes = new Uint8Array(await response.arrayBuffer());
      if (bytes.length > 6 * 1024 * 1024 || bytes.length === 0) error = 'Audio terlalu besar atau kosong. Coba teks yang lebih singkat.';
      else {
        let binary = '';
        for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
        audio = btoa(binary);
      }
    }
  } catch {
    error = 'Koneksi Fish Audio terputus atau terlalu lama. Silakan coba lagi.';
  }
  const saved = await supabaseAdmin.from('voice_generations').update({ audio_base64: audio, error }).eq('id', id).eq('session_id', owner);
  if (saved.error) throw new Error('Audio belum tersimpan. Silakan coba kembali.');
  return { id, audio, error };
}
