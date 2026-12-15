import upDistricts from '../data/up-districts.json';
import indiaStates from '../data/india-states.json';

// Both boundary layers are available before navigation, even when tiles are slow.
const layers = {
  '/geo/up-districts.geojson': upDistricts,
  '/geo/india-states.geojson': indiaStates,
};
export default function useGeo(url) {
  return layers[url] || null;
}
