import { createClient } from '@insforge/sdk';

// تحديث الإعدادات لترتبط بالسيرفر المسترد والنشط حالياً (mr4c9ahw)
export const insforge = createClient({
  baseUrl: 'https://mr4c9ahw.eu-central.insforge.app',
  anonKey: 'ik_3b14eb859df5181a48760b6b7ac4cac5'
});
