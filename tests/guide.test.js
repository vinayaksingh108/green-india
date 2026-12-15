import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { activityFor, directions, exact, mapPath, mapsView, permissionFor, slug, verificationFor } from '../src/utils/geo.js';
import { useFor } from '../src/utils/planting.js';

const data = name => JSON.parse(readFileSync(new URL('../src/data/'+name+'.json',import.meta.url)));
const districts = data('districtNames');
const records = data('plantationLocations');

test('the bilingual district index agrees with the map',()=>{
  const names = data('up-districts').features.map(f=>f.properties.district);
  assert.equal(new Set(names.map(slug)).size,75);
  assert.deepEqual(names.sort(),Object.keys(districts).sort());
  for(const name of names)assert.match(districts[name],/\p{Script=Devanagari}/u);
});
test('district records link to a real district and never give directions',()=>{
  const paths = new Set();
  for(const record of records){
    assert.ok(districts[record.district]);
    paths.add(mapPath(record));
    assert.equal(exact(record),false);
    assert.equal(mapsView(record),null);
    assert.equal(directions(record),null);
    assert.equal(permissionFor(record),'unverified');
    if(record.id.startsWith('zone-'))assert.equal(useFor(record),'degraded');
  }
  assert.equal(paths.size,records.length);
});
test('filters distinguish landscape references from atlas entries',()=>{
  for(const type of ['forest','riverside','barren','park']){
    assert.ok(records.some(l=>useFor(l)===type));
    assert.ok(existsSync(new URL('../public/art/'+type+'.webp',import.meta.url)));
  }
});
test('verification, permission, activity and coordinates are independent',()=>{
  const site = {precision:'exact',verificationStatus:'officially_verified',lat:26,lng:80,permissionStatus:'prior_permission_required',activityStatus:'in_progress'};
  assert.equal(verificationFor(site),'verified');
  assert.equal(permissionFor(site),'prior-permission');
  assert.equal(activityFor(site),'in-progress');
  assert.equal(directions(site),'https://www.google.com/maps/dir/?api=1&destination=26,80');
  assert.equal(mapsView(site),'https://www.google.com/maps/search/?api=1&query=26,80');
  for(const field of [{lat:NaN},{lng:null},{lat:99},{lng:99},{sensitive:true},{precision:'district'},{verificationStatus:'unverified'}]){
    assert.equal(directions({...site,...field}),null);
    assert.equal(mapsView({...site,...field}),null);
  }
});
test('every species has its own illustration',()=>{
  for(const {id} of data('species'))assert.ok(existsSync(new URL('../public/art/'+id+'.webp',import.meta.url)));
});
