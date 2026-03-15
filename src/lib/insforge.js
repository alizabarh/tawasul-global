import { createClient } from '@insforge/sdk';

// This is a placeholder, in a real scenario these would come from env or cli config
// Since I just linked, the CLI usually adds configuration or I can infer it.
// The user linked to project-id 6989ab05-f842-47ff-862c-6b0f7121fb54
// The link command said project "globalon5" (mr4c9ahw.eu-central)

export const insforge = createClient({
  baseUrl: 'https://mr4c9ahw.eu-central.insforge.app',
  anonKey: 'ik_3b14eb859df5181a48760b6b7ac4cac5'
});
