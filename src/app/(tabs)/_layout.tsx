import AppTabs from '@/components/app-tabs';

/** Signing in lands on Accueil. Without an anchor, expo-router 58 seeds the
 *  tabs from its own route order, which opened Carte first. */
export const unstable_settings = { anchor: 'home' };

export default function TabsLayout() {
  return <AppTabs />;
}
