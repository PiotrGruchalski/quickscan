import { ExpoConfig, ConfigContext } from 'expo/config';
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'QuickScan',
  slug: 'quickscan',
  plugins: [...(config.plugins ?? []), './plugins/withWorkManagerProguard.js'],
});
