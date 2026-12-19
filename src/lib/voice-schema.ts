import { z } from 'zod';

export const settingsSchema = z.object({
  model: z.enum(['s3-pro-free', 's3-pro']).default('s3-pro-free'),
  speed: z.number().min(0.5).max(2).default(1),
  stability: z.number().min(0).max(1).default(0.5),
  selectedVoice: z.string().max(80).default('Alif'),
});
export const voiceSchema = z.object({ name: z.string().trim().min(1).max(40), referenceId: z.string().trim().regex(/^[a-zA-Z0-9_-]{6,100}$/), description: z.string().max(100).default('Suara kustom · Indonesia') });
export const saveSchema = z.object({ settings: settingsSchema, voices: z.array(voiceSchema).max(30) });
export const generateSchema = z.object({ text: z.string().trim().min(1, 'Tulis pesan terlebih dahulu.').max(2000, 'Maksimum 2.000 karakter.'), settings: settingsSchema });
export type Settings = z.infer<typeof settingsSchema>;
export type Voice = z.infer<typeof voiceSchema>;
export const defaultSettings: Settings = { model: 's3-pro-free', speed: 1, stability: 0.5, selectedVoice: 'Alif' };
export function buildFishRequest(text: string, settings: Settings, referenceId?: string) {
  return { text, format: 'mp3', prosody: { speed: settings.speed }, temperature: 1 - settings.stability * 0.8, ...(referenceId ? { reference_id: referenceId } : {}) };
}
export function fishError(status: number) {
  if (status === 401 || status === 403) return 'Kunci Fish Audio ditolak. Periksa kunci di pengaturan rahasia.';
  if (status === 402) return 'Saldo Fish Audio tidak mencukupi. Isi saldo akun Fish Audio Anda.';
  if (status === 429) return 'Fish Audio sedang membatasi permintaan. Coba lagi beberapa saat.';
  if (status === 404 || status === 422 || status === 400) return 'Model atau Voice ID tidak tersedia. Periksa Voice ID atau coba model lain.';
  return 'Fish Audio belum dapat menghasilkan suara. Silakan coba lagi.';
}
