import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { saveSchema, generateSchema } from './voice-schema';

export const getStudio = createServerFn({ method: 'GET' }).handler(async () => {
  const { studioData } = await import('./voice.server');
  return studioData();
});
export const initStudio = createServerFn({ method: 'POST' }).handler(async () => {
  const { initializeStudio } = await import('./voice.server');
  return initializeStudio();
});
export const saveStudio = createServerFn({ method: 'POST' }).inputValidator(data => saveSchema.parse(data)).handler(async ({ data }) => {
  const { ownerId } = await import('./voice.server');
  const owner = await ownerId();
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { error } = await supabaseAdmin.from('voice_sessions').update({ settings: data.settings, voices: data.voices }).eq('id', owner);
  if (error) throw new Error('Pengaturan belum tersimpan.');
  return { success: true };
});
export const generateVoice = createServerFn({ method: 'POST' }).inputValidator(data => generateSchema.parse(data)).handler(async ({ data }) => {
  const { generateAudio } = await import('./voice.server');
  return generateAudio(data.text, data.settings);
});
export const loadAudio = createServerFn({ method: 'GET' }).inputValidator(data => z.object({ id: z.string().uuid() }).parse(data)).handler(async ({ data }) => {
  const { ownerId } = await import('./voice.server');
  const owner = await ownerId();
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const result = await supabaseAdmin.from('voice_generations').select('audio_base64,error,voice_name,model,text').eq('id', data.id).eq('session_id', owner).single();
  if (result.error) throw new Error('Audio tidak ditemukan di riwayat pribadi Anda.');
  return result.data;
});
export const clearHistory = createServerFn({ method: 'POST' }).handler(async () => {
  const { ownerId } = await import('./voice.server');
  const owner = await ownerId();
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { error } = await supabaseAdmin.from('voice_generations').delete().eq('session_id', owner);
  if (error) throw new Error('Riwayat belum dapat dihapus.');
  return { success: true };
});
