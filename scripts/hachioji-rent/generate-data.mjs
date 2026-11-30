import { mkdir, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';

const output = new URL('../../app/(monetized)/labs/hachioji-rent/data/rent-data.json', import.meta.url);
const regions = [
  { code: '13201', name: '八王子市' },
  { code: '13100', name: '特別区部' },
  { code: '13202', name: '立川市' },
  { code: '13209', name: '町田市' },
  { code: '13212', name: '日野市' },
  { code: '13206', name: '府中市' },
];
const regionCodes = new Set(regions.map(({ code }) => code));
const cpi = { 2003: 95.5, 2013: 94.9, 2018: 99.5, 2023: 105.6 };
const surveySources = [
  { year: 2003, sid: '0000083808', table: '20306', rentRule: '家賃50円未満を含まない', ownership: '総数', title: '借家専用住宅の1か月当たり家賃・間代', extractionCondition: '専用住宅の借家に住む主世帯、所有関係総数、表に面積区分なし。' },
  { year: 2013, sid: '0003104061', table: '197-2-2', rentRule: '家賃0円を含まない', ownership: '専用住宅の所有の関係（総数）', title: '専用住宅の所有の関係別1か月当たり家賃・間代（借家）', extractionCondition: '専用住宅の借家に住む主世帯、所有関係総数、表に面積区分なし。' },
  { year: 2018, sid: '0003356449', table: '117-2', rentRule: '家賃0円を含まない', ownership: '借家（専用住宅）', title: '住宅の延べ面積別住宅の1か月当たり家賃', extractionCondition: '借家（専用住宅）、延べ面積総数。' },
  { year: 2023, sid: '0004021500', table: '116-2', rentRule: '家賃0円を含まない', ownership: '借家（専用住宅）', title: '住宅の延べ面積別住宅の1か月当たり家賃', extractionCondition: '借家（専用住宅）、延べ面積総数。' },
];
const areaNames = ['30～49ｍ2', '50～69ｍ2', '70～99ｍ2', '100～149ｍ2'];
const types = ['一戸建', '共同住宅(木造)', '共同住宅(非木造)'];
const simpleItem = item => ({ name: item.name, code: item.code, unit: item.unitName, explanation: item.explanation });
const compressed = value => gzipSync(Buffer.from(JSON.stringify(value))).toString('base64');

function parseTable(html) {
  const body = html.match(/<tbody[^>]*>([\s\S]*?)<\/tbody>/i)?.[1];
  if (!body) throw new Error('e-Stat result table has no tbody');
  const head = html.match(/<thead[^>]*>([\s\S]*?)<\/thead>/i)?.[1] ?? '';
  const columns = [...head.matchAll(/<th\b[^>]*class="[^"]*stat-table-cols[^"]*"[^>]*data-unique="([^"]+)"[^>]*>([\s\S]*?)<\/th>/gi)].map(([, code, htmlText]) => ({ code, text: plainText(htmlText) }));
  const rows = [...body.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map(([, row]) => {
    const headers = [...row.matchAll(/<th\b[^>]*data-unique="([^"]+)"[^>]*>([\s\S]*?)<\/th>/gi)].map(([, code, htmlText]) => ({ code, text: plainText(htmlText) }));
    const values = [...row.matchAll(/<td\b[^>]*class="[^"]*stat-dbview-value[^"]*"[^>]*>([\s\S]*?)<\/td>/gi)].map(([, htmlText]) => parseNumber(plainText(htmlText)));
    return { headers, values };
  });
  return { columns, rows };
}

function plainText(value) {
  return value.replace(/<[^>]*>/g, ' ').replaceAll('&nbsp;', ' ').replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replace(/\s+/g, ' ').trim();
}

function parseNumber(value) {
  const cleaned = value.replaceAll(',', '').trim();
  return /^-?\d+(?:\.\d+)?$/.test(cleaned) ? Number(cleaned) : null;
}

async function post(url, form = {}) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
    body: new URLSearchParams(form),
  });
  if (!response.ok) throw new Error(`e-Stat HTTP ${response.status}: ${url}`);
  return response.json();
}

async function getTable(sid, configure) {
  const model = await post(`https://www.e-stat.go.jp/dbview/api_get_model?sid=${sid}`);
  const matters = Object.values(model.matters);
  configure(matters);
  const rows = [], cols = [], tops = [], apiTops = [];
  for (const matter of matters) {
    const entries = Object.values(matter.listData ?? {});
    const selected = entries.filter(item => item.selected);
    const common = {
      matterId: matter.matterId,
      tableName: matter.tableName,
      dispTableName: matter.dispTableName,
      positionNum: matter.positionNum,
      allSelected: selected.length === entries.length,
    };
    if (matter.position === 'row') rows.push({ ...common, listData: selected.map(simpleItem) });
    if (matter.position === 'col') cols.push({ ...common, listData: selected.map(simpleItem) });
    if (matter.position === 'top') {
      apiTops.push({ ...common, listData: selected.map(simpleItem) });
      const picked = selected.find(item => item.picked) ?? selected[0];
      tops.push({ ...common, listData: picked ? [{ name: picked.name, code: picked.code, explanation: picked.explanation }] : [] });
    }
  }
  const payload = {};
  for (const key of ['inputNumberOfRows', 'inputNumberOfCols', 'movementId', 'annotationFlg', 'rowNoDataDispFlg', 'colNoDataDispFlg', 'commaType', 'replaceSpChars', 'rightMoveFlg', 'underMoveFlg', 'leftMoveFlg', 'upMoveFlg', 'graphType', 'graphTitle', 'graphBasis', 'graphAxis', 'graphSort', 'level_code_value', 'legend_value']) {
    if (key in model) payload[key] = model[key];
  }
  Object.assign(payload, {
    rows: compressed(rows), cols: compressed(cols), tops: compressed(tops),
    apiTops: compressed(apiTops), topsAll: compressed(tops), viewTops: compressed(tops),
    currentCols: '', currentRows: '', mode: 'table',
  });
  const result = await post(`https://www.e-stat.go.jp/dbview/api_get_result?sid=${sid}`, payload);
  if (result.error) throw new Error(`e-Stat table ${sid}: ${result.message}`);
  return parseTable(result.table);
}

function selectMain(matters, year) {
  for (const matter of matters) {
    const items = Object.values(matter.listData ?? {});
    if (items.some(item => regionCodes.has(item.code))) for (const item of items) item.selected = regionCodes.has(item.code);
    if (/延べ面積/.test(matter.matterName)) for (const item of items) item.selected = item.name === '総数';
    if (/所有の関係/.test(matter.matterName)) for (const item of items) item.selected = item.name === '総数';
    if (/建て方/.test(matter.matterName)) for (const item of items) item.selected = item.name === '総数';
    if (/家賃.*平均/.test(matter.matterName)) for (const item of items) item.selected = item.name.includes('含まない');
    if (/家賃間代２/.test(matter.matterName)) for (const item of items) item.selected = item.name.includes('含まない');
    if (year === 2013 && /１か月当たり家賃・間代_2013/.test(matter.matterName)) for (const item of items) item.selected = item.name.includes('含まない');
  }
}

function extractCityValues(table) {
  const values = new Map();
  for (const row of table.rows) {
    const city = regions.find(region => row.headers.some(header => header.code === region.code));
    if (city && row.values.length === 1 && row.values[0] !== null) values.set(city.code, row.values[0]);
  }
  return values;
}

function selectHousingAverage(matters) {
  for (const matter of matters) {
    const items = Object.values(matter.listData ?? {});
    if (items.some(item => regionCodes.has(item.code))) for (const item of items) item.selected = regionCodes.has(item.code);
    if (/延べ面積/.test(matter.matterName)) for (const item of items) item.selected = areaNames.includes(item.name);
    if (/住宅の建て方/.test(matter.matterName)) for (const item of items) item.selected = types.includes(item.name);
    if (/家賃の平均/.test(matter.matterName)) for (const item of items) item.selected = item.name.includes('含まない');
  }
}

function housingAverages(table) {
  const rows = [];
  for (const row of table.rows) {
    const region = regions.find(item => row.headers.some(header => header.code === item.code));
    const type = types.find(name => row.headers.some(header => header.text === name));
    const area = areaNames.find(name => row.headers.some(header => header.text === name));
    if (region && type && area && row.values.length === 1) rows.push({ regionCode: region.code, region: region.name, area, type, averageRentYen: row.values[0] });
  }
  return rows;
}

async function housingCountsForCity(region) {
  const table = await getTable('0004021562', matters => {
    for (const matter of matters) {
      const items = Object.values(matter.listData ?? {});
      if (items.some(item => regionCodes.has(item.code))) for (const item of items) {
        item.selected = item.code === region.code;
        item.picked = item.selected;
      }
      if (/住宅の建て方/.test(matter.matterName)) for (const item of items) item.selected = types.includes(item.name);
      if (/住宅の１か月当たり家賃/.test(matter.matterName)) for (const item of items) item.selected = item.name === '総数';
      if (/住宅の延べ面積/.test(matter.matterName)) for (const item of items) item.selected = areaNames.includes(item.name);
    }
  });
  const rows = [];
  for (const row of table.rows) {
    const type = types.find(name => row.headers.some(header => header.text === name));
    if (!type) continue;
    for (const [index, area] of areaNames.entries()) {
      const column = table.columns.findIndex(item => item.text === area);
      if (column >= 0) rows.push({ regionCode: region.code, region: region.name, area, type, dwellingCount: row.values[column] ?? null });
    }
  }
  return rows;
}

async function latestHousing() {
  const averages = housingAverages(await getTable('0004021532', selectHousingAverage));
  const counts = (await Promise.all(regions.map(region => housingCountsForCity(region)))).flat();
  const data = [];
  for (const region of regions) for (const area of areaNames) {
    const average = type => averages.find(row => row.regionCode === region.code && row.area === area && row.type === type)?.averageRentYen ?? null;
    const dwellings = type => counts.find(row => row.regionCode === region.code && row.area === area && row.type === type)?.dwellingCount ?? null;
    const detachedCount = dwellings('一戸建');
    const woodCount = dwellings('共同住宅(木造)');
    const nonWoodCount = dwellings('共同住宅(非木造)');
    const woodAverage = average('共同住宅(木造)');
    const nonWoodAverage = average('共同住宅(非木造)');
    data.push({ regionCode: region.code, region: region.name, year: 2023, area,
      detached: { averageRentYen: average('一戸建'), dwellings: detachedCount },
      jointHousing: {
        wood: { averageRentYen: woodAverage, dwellings: woodCount },
        nonWood: { averageRentYen: nonWoodAverage, dwellings: nonWoodCount } },
    });
  }
  return data;
}

async function mainRent() {
  const rows = [];
  for (const source of surveySources) {
    const values = extractCityValues(await getTable(source.sid, matters => selectMain(matters, source.year)));
    for (const region of regions) {
      const nominalYen = values.get(region.code);
      if (!Number.isFinite(nominalYen)) throw new Error(`Missing rent value ${source.year}/${region.name}`);
      rows.push({ year: source.year, yearLabel: `${source.year}年`, regionCode: region.code, region: region.name, nominalYen,
        cpi2020: cpi[source.year], realYen2020: Math.round(nominalYen * 100 / cpi[source.year]) });
    }
  }
  for (const row of rows) {
    const hachioji = rows.find(other => other.year === row.year && other.regionCode === '13201');
    row.index2003 = Number((row.nominalYen / rows.find(other => other.year === 2003 && other.regionCode === row.regionCode).nominalYen * 100).toFixed(2));
    row.differenceFromHachiojiYen = row.nominalYen - hachioji.nominalYen;
    row.ratioToHachiojiPercent = Number((row.nominalYen / hachioji.nominalYen * 100).toFixed(2));
  }
  return rows;
}

async function main() {
  const nominal = await mainRent();
  const latestHousingData = await latestHousing();
  const result = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    unit: '円／月',
    comparisonYears: [2003, 2013, 2018, 2023],
    rentSeries: nominal,
    latestHousing: {
      year: 2023,
      sourceIds: { averageRent: '0004021532', dwellingCount: '0004021562' },
      method: '民営借家（専用住宅）、家賃0円を含まない公表平均家賃。一戸建・木造共同住宅・非木造共同住宅を同じ延べ面積帯で比較。木造と非木造は公表平均を別々に掲載し、合算しない。',
      areaBands: areaNames,
      data: latestHousingData,
      notComparable: ['マンション／アパートの区分は公表表にない。', '1R／3LDKの間取り別平均は公表表にない。', '住宅数は推定戸数であり標本数ではない。平均家賃と住宅数は集計母集団が異なるため加重合算を行わない。', 'この公開表の抽出では標準誤差を取得していない。']
    },
    cpi: { source: '総務省統計局 2020年基準消費者物価指数 全国・総合・年平均', statInfId: '000032103938', extractedOn: new Date().toISOString().slice(0, 10), values: cpi,
      url: 'https://www.e-stat.go.jp/stat-search/files?layout=dataset&query=nhayboa&stat_infid=000032103938' },
    sources: [...surveySources.map(source => ({ ...source, url: `https://www.e-stat.go.jp/dbview?sid=${source.sid}`, extractedOn: new Date().toISOString().slice(0, 10), regionCodes: regions.map(region => region.code) })),
      { year: 2023, sid: '0004021532', table: '130-2', title: '民営借家（専用住宅）の建て方・延べ面積別1か月当たり家賃', rentRule: '家賃0円を含まない', url: 'https://www.e-stat.go.jp/dbview?sid=0004021532', extractedOn: new Date().toISOString().slice(0, 10), regionCodes: regions.map(region => region.code), areaFilter: areaNames, buildingTypes: types },
      { year: 2023, sid: '0004021562', table: '131-1', title: '民営借家（専用住宅）の建て方・家賃階級・延べ面積別住宅数', rentRule: '家賃階級総数', url: 'https://www.e-stat.go.jp/dbview?sid=0004021562', extractedOn: new Date().toISOString().slice(0, 10), regionCodes: regions.map(region => region.code), areaFilter: areaNames, buildingTypes: types }],
    excludedSources: [
      { year: 2008, sid: '0003010497', table: '154-2', url: 'https://www.e-stat.go.jp/dbview?sid=0003010497', reason: '家賃階級別の戸数表で、市区町村別の平均家賃そのものは掲載されない。区間代表値による推計はせず除外。' },
      { year: 2013, sid: '0003105143', url: 'https://www.e-stat.go.jp/dbview?sid=0003105143', reason: '民営借家のみの平均。系列で採用した借家全体（公営・UR等を含む）と所有区分が異なるため不採用。' },
      { year: 2018, sid: '0003356469', url: 'https://www.e-stat.go.jp/dbview?sid=0003356469', reason: '民営借家のみの平均。2018年系列は借家全体の表を使用するため不採用。' },
    ],
    method: {
      nominal: '公表された住宅1戸あたり1か月の平均家賃。地域は八王子市・特別区部・立川市・町田市・日野市・府中市。面積は総数。',
      comparison: '指数=当該地域の各年名目家賃÷同地域2003年名目家賃×100。差額=比較地域の名目家賃−八王子の名目家賃。比率=比較地域の名目家賃÷八王子の名目家賃×100。',
      realRent: '2020年価格=名目家賃×100÷全国CPI総合年平均指数（2020年=100）。実質値は円単位に四捨五入。',
      limitations: ['2003年は家賃50円未満除外、2013・2018・2023年は家賃0円除外で、除外閾値が完全には一致しない。', '2008年は同じ定義の市区町村別平均家賃表を特定できず、家賃階級別戸数から平均を推計せず除外。', '平均値は標本調査であり、住戸構成、築年数、面積構成を調整していない。中央値ではない。', '募集家賃の系列ではない。']
    }
  };
  await mkdir(new URL('../../app/(monetized)/labs/hachioji-rent/data/', import.meta.url), { recursive: true });
  await writeFile(output, `${JSON.stringify(result, null, 2)}\n`, 'utf8');
  console.log(`Generated ${nominal.length} comparable city-year rent values (${surveySources.length} survey years).`);
}

await main();
