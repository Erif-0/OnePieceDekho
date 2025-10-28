import slugify from 'slugify';
import guideData from '../guide.json';

let memoizedArcs = null;

export const loadArcs = () => {
  if (memoizedArcs) return memoizedArcs;
  if (!guideData) return [];
  
  // Process and cache arcs data
  memoizedArcs = guideData
    .filter(arc => arc.episodes?.length > 0)
    .map(arc => {
      const slug = slugify(arc.name, { lower: true, strict: true });
      return {
        name: arc.name,
        category: arc.category,
        episode_details: arc.episodes.map(ep => ({
          number: String(ep.number),
          link: ep.link,
          title: ep.title || '',
          note: ep.note || '',
          type: ep.type || ''
        })),
        slug,
        total_episodes: arc.episodes.length,
        image: arc.image || ''
      };
    });
    
  // Freeze to prevent accidental mutations
  if (Object.freeze) {
    memoizedArcs = Object.freeze(memoizedArcs);
  }
    
  return memoizedArcs;
};

// Get single arc by slug (optimized)
export const getArcBySlug = (slug) => {
  const arcs = loadArcs();
  return arcs.find(arc => arc.slug === slug);
};

// Helper function to invalidate cache if needed
export const invalidateArcsCache = () => {
  memoizedArcs = null;
};