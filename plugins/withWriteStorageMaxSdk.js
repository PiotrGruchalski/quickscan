const {
  AndroidConfig,
  withAndroidManifest,
} = require('expo/config-plugins');

/**
 * Limit WRITE_EXTERNAL_STORAGE to API ≤28 (scoped storage on newer Android).
 * PDF never goes through MediaStore — only page images use the Gallery album.
 */
function withWriteStorageMaxSdk(config) {
  return withAndroidManifest(config, (cfg) => {
    const manifest = cfg.modResults.manifest;
    const permissions = manifest['uses-permission'] ?? [];
    const writeName = 'android.permission.WRITE_EXTERNAL_STORAGE';
    const filtered = permissions.filter(
      (p) => p.$?.['android:name'] !== writeName,
    );
    filtered.push({
      $: {
        'android:name': writeName,
        'android:maxSdkVersion': '28',
      },
    });
    manifest['uses-permission'] = filtered;
    AndroidConfig.Manifest.ensureToolsAvailable(cfg.modResults);
    return cfg;
  });
}

module.exports = withWriteStorageMaxSdk;
