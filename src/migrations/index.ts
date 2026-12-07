import * as migration_20261207_061746 from './20261207_061746';
import * as migration_20261207_064214_upgrade_3_94 from './20261207_064214_upgrade_3_94';

export const migrations = [
  {
    up: migration_20261207_061746.up,
    down: migration_20261207_061746.down,
    name: '20261207_061746',
  },
  {
    up: migration_20261207_064214_upgrade_3_94.up,
    down: migration_20261207_064214_upgrade_3_94.down,
    name: '20261207_064214_upgrade_3_94'
  },
];
