import { describe, expect, it } from 'vitest';
import { buildFishRequest, defaultSettings, generateSchema, voiceSchema } from '../lib/voice-schema';
describe('Fish Audio studio rules', () => {
  it('sends the chosen voice and speaking speed to Fish Audio', () => {
    expect(buildFishRequest('Halo Alif', { ...defaultSettings, speed: 1.2 }, 'real-voice-id')).toMatchObject({ text: 'Halo Alif', format: 'mp3', reference_id: 'real-voice-id', prosody: { speed: 1.2 } });
  });
  it('does not invent a voice ID when a preset has not been connected', () => {
    expect(buildFishRequest('Halo', defaultSettings)).not.toHaveProperty('reference_id');
  });
  it('rejects empty messages instead of generating audio', () => {
    expect(generateSchema.safeParse({ text: '   ', settings: defaultSettings }).success).toBe(false);
  });
  it('accepts a custom voice name and Fish Audio voice ID', () => {
    expect(voiceSchema.parse({ name: 'Alif', referenceId: 'abc123456' }).name).toBe('Alif');
  });
});
