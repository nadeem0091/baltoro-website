import * as migration_20261031_184458_baseline from './20261031_184458_baseline';
import * as migration_20261101_074719_gem_tree from './20261101_074719_gem_tree';

export const migrations = [
  {
    up: migration_20261031_184458_baseline.up,
    down: migration_20261031_184458_baseline.down,
    name: '20261031_184458_baseline',
  },
  {
    up: migration_20261101_074719_gem_tree.up,
    down: migration_20261101_074719_gem_tree.down,
    name: '20261101_074719_gem_tree'
  },
];
