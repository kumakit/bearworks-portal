import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const path = new URL('../../app/(monetized)/labs/hachioji-rent/data/rent-data.json', import.meta.url);
const data = JSON.parse(await readFile(path, 'utf8'));
const regions = ['13201', '13100', '13202', '13209', '13212', '13206'];
const years = [2003, 2013, 2018, 2023];
const hachioji = Object.fromEntries(years.map(year => [year, data.rentSeries.find(row => row.regionCode === '13201' && row.year === year)]));

assert.equal(data.schemaVersion, 1);
assert.deepEqual(data.comparisonYears, years);
assert.equal(data.rentSeries.length, 24);
assert.deepEqual([...new Set(data.rentSeries.map(row => row.regionCode))], regions);
assert.equal(data.cpi.statInfId, '000032103938');
assert.deepEqual(data.cpi.values, { 2003: 95.5, 2013: 94.9, 2018: 99.5, 2023: 105.6 });
assert.deepEqual(years.map(year => hachioji[year].nominalYen), [57980, 56685, 55546, 59280]);
assert.deepEqual(years.map(year => hachioji[year].realYen2020), [60712, 59731, 55825, 56136]);

for (const row of data.rentSeries) {
  const baseline = data.rentSeries.find(other => other.year === 2003 && other.regionCode === row.regionCode);
  const sameYearHachioji = data.rentSeries.find(other => other.year === row.year && other.regionCode === '13201');
  assert.equal(row.realYen2020, Math.round(row.nominalYen * 100 / row.cpi2020));
  assert.equal(row.index2003, Number((row.nominalYen / baseline.nominalYen * 100).toFixed(2)));
  assert.equal(row.differenceFromHachiojiYen, row.nominalYen - sameYearHachioji.nominalYen);
  assert.equal(row.ratioToHachiojiPercent, Number((row.nominalYen / sameYearHachioji.nominalYen * 100).toFixed(2)));
}

assert.equal(data.latestHousing.year, 2023);
assert.equal(data.latestHousing.data.length, 24);
assert.deepEqual(data.latestHousing.areaBands, ['30～49ｍ2', '50～69ｍ2', '70～99ｍ2', '100～149ｍ2']);
assert.equal(data.sources.find(source => source.sid === '0004021562').table, '131-1');
assert.equal(data.sources.find(source => source.year === 2018).sid, '0003356449');
assert.equal(data.excludedSources.find(source => source.year === 2008).sid, '0003010497');
assert.equal(data.excludedSources.find(source => source.year === 2018).sid, '0003356469');
for (const row of data.latestHousing.data) {
  assert(row.detached.averageRentYen === null || row.detached.averageRentYen > 0);
  assert.equal('averageRentYen' in row.jointHousing, false);
  assert.equal('dwellings' in row.jointHousing, false);
  for (const subtype of [row.jointHousing.wood, row.jointHousing.nonWood]) {
    assert(subtype.averageRentYen === null || subtype.averageRentYen > 0);
    assert(subtype.dwellings === null || subtype.dwellings >= 0);
  }
}
assert(data.method.limitations.some(note => note.includes('50円未満')));
assert(data.method.limitations.some(note => note.includes('2008年')));
assert(data.latestHousing.notComparable.some(note => note.includes('マンション／アパート')));
assert(data.latestHousing.notComparable.some(note => note.includes('1R／3LDK')));

console.log('Hachioji rent data: PASS (24 city-year values, CPI deflation and indices, 24 same-area type comparisons).');
