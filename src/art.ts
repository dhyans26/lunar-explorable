/**
 * Art lookup. Drop a drawing in src/art/ named after a piece below (png, webp, jpg or svg)
 * and it replaces the placeholder of the same name. No code changes needed.
 */
export type ArtName = 'moon-near' | 'moon-far' | 'moon-top' | 'earth-top' | 'sun' | 'corona' | 'horizon' | 'stars' | 'title' | 'ending';

const drawings = import.meta.glob<string>('./art/*.{png,webp,jpg,svg}', { eager: true, query: '?url', import: 'default' });
const placeholders = import.meta.glob<string>('./art/placeholders/*.svg', { eager: true, query: '?url', import: 'default' });

const byName = (files: Record<string, string>) =>
  Object.fromEntries(Object.entries(files).map(([path, url]) => [path.split('/').pop()!.replace(/\.\w+$/, ''), url]));

const urls = { ...byName(placeholders), ...byName(drawings) };

/** 'ending' has no placeholder, so it can be missing. */
export const artUrl = (name: ArtName) => urls[name] ?? '';
