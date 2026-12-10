import { SECTORS_PART_1 } from './dataPart1';
import { SECTORS_PART_2 } from './dataPart2';
import { SECTORS_PART_3 } from './dataPart3';
import type { SectorExperience } from './types';

export type {
  ArchitectureStep,
  BeforeAfterMoment,
  ComparisonRow,
  SectorBottleneck,
  SectorExperience,
  SectorFaq,
  SectorUseCase,
} from './types';

export const ALL_SECTORS: SectorExperience[] = [
  ...SECTORS_PART_1,
  ...SECTORS_PART_2,
  ...SECTORS_PART_3,
];

export const SECTOR_BY_SLUG: Record<string, SectorExperience> = Object.fromEntries(
  ALL_SECTORS.map(s => [s.slug, s])
);

export function getSectorBySlug(slug: string): SectorExperience | undefined {
  return SECTOR_BY_SLUG[slug];
}

export function getRelatedSectors(sector: SectorExperience): SectorExperience[] {
  return sector.related
    .map(slug => SECTOR_BY_SLUG[slug])
    .filter((s): s is SectorExperience => Boolean(s));
}
