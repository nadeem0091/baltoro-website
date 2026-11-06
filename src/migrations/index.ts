import * as migration_20261031_184458_baseline from './20261031_184458_baseline';
import * as migration_20261101_074719_gem_tree from './20261101_074719_gem_tree';
import * as migration_20261103_071752_menu_setting from './20261103_071752_menu_setting';
import * as migration_20261105_164339_color_system from './20261105_164339_color_system';
import * as migration_20261105_192504_videos from './20261105_192504_videos';
import * as migration_20261106_020710_origins_tree from './20261106_020710_origins_tree';
import * as migration_20261106_060149_shipping_days from './20261106_060149_shipping_days';
import * as migration_20261106_061400_announcement_short from './20261106_061400_announcement_short';
import * as migration_20261106_061748_rank_photos from './20261106_061748_rank_photos';
import * as migration_20261106_064557_login_codes from './20261106_064557_login_codes';
import * as migration_20261106_080313_gem_guides from './20261106_080313_gem_guides';

export const migrations = [
  {
    up: migration_20261031_184458_baseline.up,
    down: migration_20261031_184458_baseline.down,
    name: '20261031_184458_baseline',
  },
  {
    up: migration_20261101_074719_gem_tree.up,
    down: migration_20261101_074719_gem_tree.down,
    name: '20261101_074719_gem_tree',
  },
  {
    up: migration_20261103_071752_menu_setting.up,
    down: migration_20261103_071752_menu_setting.down,
    name: '20261103_071752_menu_setting',
  },
  {
    up: migration_20261105_164339_color_system.up,
    down: migration_20261105_164339_color_system.down,
    name: '20261105_164339_color_system',
  },
  {
    up: migration_20261105_192504_videos.up,
    down: migration_20261105_192504_videos.down,
    name: '20261105_192504_videos',
  },
  {
    up: migration_20261106_020710_origins_tree.up,
    down: migration_20261106_020710_origins_tree.down,
    name: '20261106_020710_origins_tree',
  },
  {
    up: migration_20261106_060149_shipping_days.up,
    down: migration_20261106_060149_shipping_days.down,
    name: '20261106_060149_shipping_days',
  },
  {
    up: migration_20261106_061400_announcement_short.up,
    down: migration_20261106_061400_announcement_short.down,
    name: '20261106_061400_announcement_short',
  },
  {
    up: migration_20261106_061748_rank_photos.up,
    down: migration_20261106_061748_rank_photos.down,
    name: '20261106_061748_rank_photos',
  },
  {
    up: migration_20261106_064557_login_codes.up,
    down: migration_20261106_064557_login_codes.down,
    name: '20261106_064557_login_codes',
  },
  {
    up: migration_20261106_080313_gem_guides.up,
    down: migration_20261106_080313_gem_guides.down,
    name: '20261106_080313_gem_guides'
  },
];
