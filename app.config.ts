import { ExpoConfig, ConfigContext } from 'expo/config';

/**
 * Static plugins / permissions live in app.json.
 * AdMob androidAppId in app.json is Google's official TEST App ID.
 * // TODO: Wklej produkcyjne ID z Google AdMob (App ID) przed Play Store.
 *
 * Local plugin: plugins/withWriteStorageMaxSdk.js limits WRITE_EXTERNAL_STORAGE
 * to maxSdkVersion 28.
 */
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'QuickScan',
  slug: 'quickscan',
  plugins: [...(config.plugins ?? []), './plugins/withWriteStorageMaxSdk.js'],
});
