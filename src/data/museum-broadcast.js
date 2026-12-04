// Journal fictif que la régie de Pilouterie reçoit de son homologue de 2046.
// Les quantités décrivent cette transmission, indépendamment de la partie du rider.
const relays = [
  { name: "Brest", position: [48.39, -4.49] },
  { name: "Lille", position: [50.63, 3.06] },
  { name: "Toulouse", position: [43.60, 1.44] },
];

const exhibits = ["Raspberry Pi", "Robot MakerBot", "Antenne 5G", "Miroir Webb"];
export const museumCategories = {
  categories: Object.fromEntries(exhibits.map((name, i) => [i + 1, [name, i + 1]])),
  buckets: Object.fromEntries(exhibits.map((name, i) => [i + 1, name])),
};

const transmissions = [
  { time: "2046-12-03 22:00:00", fragments: [4, 3, 5, 1], relay: 0 },
  { time: "2046-12-03 22:00:10", fragments: [3, 6, 2, 4], relay: 1 },
  { time: "2046-12-03 22:00:20", fragments: [7, 2, 4, 5], relay: 2 },
];

function distanceKm(a, b) {
  const rad = Math.PI / 180;
  const h = Math.sin((b[0] - a[0]) * rad / 2) ** 2
    + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin((b[1] - a[1]) * rad / 2) ** 2;
  return Math.round(12742 * Math.asin(Math.sqrt(h)));
}

// Adapt the museum log to the stream fields consumed by the globe and LED shaders.
export const museumFrames = transmissions.map(({ time, fragments, relay }) => {
  const source = relays[relay];
  const target = relays[(relay + 1) % relays.length];
  const scans = fragments.reduce((a, b) => a + b, 0);
  const categories = fragments.map((units, index) => ({ id: index + 1, units_1m: units, reports_1m: units }));
  const record = (stream, payload) => ({ stream, ts: time, count: 1, payload });
  return { ts: time, records: [
    record("transmission", { fragments_1m: scans, reports_1m: 1, reports_with_fragments_1m: 1 }),
    record("relay_count", { relay_count: relays.length }),
    record("exhibit_count", { exhibit_count: exhibits.length }),
    record("arc_rate", { reports_1m: 1, exhibits_1m: exhibits.length, arcs_1m: 1, points_1m: 0,
      km_1m: distanceKm(source.position, target.position) }),
    record("category_rate", { categories }),
    record("city_rate", { cities: [{ key: source.name, reports_1m: 1 }] }),
    record("ticker", { categories }),
    record("arcs_0", { reports_observed: 1, exhibits_moved: exhibits.length,
      arcs: [{ s: source.position, d: target.position }] }),
    record("arc_milestones", { arcs: [{ s: source.position, d: target.position, m: "1", mc: 1, ots: time }] }),
  ] };
});
