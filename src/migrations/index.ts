import * as migration_20261031_184458_baseline from './20261031_184458_baseline';
import * as migration_20261101_074719_gem_tree from './20261101_074719_gem_tree';
import * as migration_20261103_071752_menu_setting from './20261103_071752_menu_setting';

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
    name: '20261103_071752_menu_setting'
  },
];
