import { kvGet, kvSet } from '@/lib/kv-store';
import { pictureAddress } from '@/lib/media-store';
import { SERVICE_TILE_ICONS, defaultServiceSection, serviceSectionProblem, type ServiceSectionContent, type ServiceTileIcon } from '@/lib/service-section';

const KEY = 'cms-service-section';

export async function getServiceSection(): Promise<ServiceSectionContent> {
  return { ...defaultServiceSection, ...(await kvGet<Partial<ServiceSectionContent> | null>(KEY, null)) };
}

export async function saveServiceSection(input: Record<string, unknown>): Promise<ServiceSectionContent> {
  const line = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
  const section: ServiceSectionContent = {
    // Not cut to the limit: a text that is too long is refused below, never shortened silently.
    title: line(input.title, 1000),
    description: line(input.description, 2000),
    imageUrl: '',
    buttonText: line(input.buttonText, 30),
    buttonLink: line(input.buttonLink, 500),
    closing: line(input.closing, 200),
    tiles: (Array.isArray(input.tiles) ? input.tiles : []).map((tile) => ({
      name: line(tile?.name, 40),
      icon: (typeof tile?.icon === 'string' && Object.hasOwn(SERVICE_TILE_ICONS, tile.icon) ? tile.icon : 'book') as ServiceTileIcon,
      link: line(tile?.link, 500),
    })),
  };
  const problem = serviceSectionProblem(section);
  if (problem) throw new Error(problem);
  section.imageUrl = await pictureAddress(input.imageUrl, defaultServiceSection.imageUrl);
  await kvSet(KEY, section);
  return section;
}
