const { withDangerousMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

const RULES = [
  '-keep class * extends androidx.room.RoomDatabase { *; }',
  '-keep @androidx.room.Entity class * { *; }',
  '-dontwarn androidx.room.paging.**',
  '-keep class androidx.work.** { *; }',
].join('\n');

module.exports = function withWorkManagerProguard(config) {
  return withDangerousMod(config, ['android', (cfg) => {
    const file = path.join(cfg.modRequest.platformProjectRoot, 'app', 'proguard-rules.pro');
    const prev = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
    if (!prev.includes('androidx.work.')) {
      fs.writeFileSync(file, prev + '\n' + RULES + '\n');
    }
    return cfg;
  }]);
};
