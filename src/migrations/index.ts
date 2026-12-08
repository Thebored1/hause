import * as migration_20260811_142757_initial from './20260811_142757_initial';
import * as migration_20260812_190051_seo from './20260812_190051_seo';
import * as migration_20261203_191559_concept_projects_payload_3_94 from './20261203_191559_concept_projects_payload_3_94';
import * as migration_20261208_163123_contact_whatsapp from './20261208_163123_contact_whatsapp';

export const migrations = [
  {
    up: migration_20260811_142757_initial.up,
    down: migration_20260811_142757_initial.down,
    name: '20260811_142757_initial',
  },
  {
    up: migration_20260812_190051_seo.up,
    down: migration_20260812_190051_seo.down,
    name: '20260812_190051_seo',
  },
  {
    up: migration_20261203_191559_concept_projects_payload_3_94.up,
    down: migration_20261203_191559_concept_projects_payload_3_94.down,
    name: '20261203_191559_concept_projects_payload_3_94',
  },
  {
    up: migration_20261208_163123_contact_whatsapp.up,
    down: migration_20261208_163123_contact_whatsapp.down,
    name: '20261208_163123_contact_whatsapp'
  },
];
