export const LAND_USE = {
  barren: { label: 'Barren / ravine land', color: '#B45309' },
  riverside: { label: 'Riverside corridor', color: '#0284C7' },
  park: { label: 'Urban park / open space', color: '#7C3AED' },
  forest: { label: 'Forest-edge restoration', color: '#166534' },
  degraded: { label: 'Degraded / wasteland zone', color: '#64748B' },
};

const SPECIES_BY_USE = {
  barren: ['Neem', 'Babul', 'Khejri', 'Ber'],
  riverside: ['Arjun', 'Jamun', 'Shisham', 'Karanj'],
  park: ['Neem', 'Amaltas', 'Gulmohar', 'Jamun'],
  forest: ['Shisham', 'Tendu', 'Mahua', 'Amla'],
  degraded: ['Neem', 'Babul', 'Karanj', 'Amla'],
};

export const useFor = (loc) => loc.landUse || (loc.landCategory?.toLowerCase().includes('water') ? 'riverside' : loc.landCategory?.toLowerCase().includes('forest') || loc.landCategory?.toLowerCase().includes('scrub') ? 'forest' : 'degraded');
export const speciesFor = (loc) => loc.species?.length ? loc.species : SPECIES_BY_USE[useFor(loc)] || SPECIES_BY_USE.degraded;
export const useLabel = (loc) => LAND_USE[useFor(loc)]?.label || 'Proposed planting zone';
