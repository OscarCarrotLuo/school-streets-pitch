/* School Streets: one page a swipe, a scroll gesture, an arrow key, space or a dot. N shows the speaker notes.
   The words go at once and the next ones rise in; the chart fades where it is. Built on the Jetmori deck.
   The main pages read data_main.js (the team repo's quarto branch, build/export_main.R); the backup pages and the
   Stetson drawing read data.js (build/export_dev2.R). Both carry the same 2026 forecast. */
(function () {
  'use strict';
  const D = window.D, M = window.M, $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const COLOR = { lime: '#D8F04A', paper: '#F4F4EF', ink: '#111314', hot: '#FF5A36', black: '#08090A' };
  const C = { forecast: '#3744D1', both: '#E8553A', history: '#9A9EA5', ink: '#111314', dim: '#6B6F75', line: '#E2E2DD', grey: '#C6C9CD', hot: '#FF5A36', land: '#EFEFEA', dot: '#C9CCD0', zone: '#D3D6DA' };
  const RAMP = ['#FBE1D3', '#F6B496', '#F08660', '#E4572F', '#B5381A'];
  const NAME = { forecast: 'Forecast', history: 'Five-year count', both: 'Both high' };
  const KEY = { forecast: 'forecast', history: 'history', both: 'both_high' };
  const TEAM = ['Oscar Luo', 'Chenyan Zhao', 'Xuanyu Zhou', 'Terry Xu'];
  /* US figures: NHTSA, Traffic Safety Facts, 2024 Data: Children, DOT HS 813 811, June 2026 */
  const US = { killed: 1032, injured: 160850, perDayKilled: 3, perDayHurt: 439 };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tc = (s) => String(s).toLowerCase().replace(/(^|[\s\/\-(@.,])([a-z])/g, (m, a, b) => a + b.toUpperCase())
    .replace(/(?!^)\b(Of|The|And|At)\b/g, (w) => w.toLowerCase()).replace(/^\(Unnamed\) /, 'Private school, ').replace(/\b(Iii|Ii|Iv)\b/g, (w) => w.toUpperCase());
  const school = (s) => tc(String(s).split(' / ')[0]).replace(/^([^,]+), ([A-Z][a-z]+)( [A-Z]\.)? (School|High School)$/, '$2 $1 $4');
  const pc = (v, d = 0) => (v * 100).toFixed(d) + '%';
  if (!D || !M) { document.body.insertAdjacentHTML('beforeend', '<p style="position:fixed;inset:40px;font-size:24px">data.js or data_main.js is missing: keep both next to index.html.</p>'); return; }

  /* ── the numbers ── */
  const RK = Object.fromEntries(D.ranking.map((r) => [r.method, r]));
  const RS = (period, m, k) => D.replay.summary.find((r) => r.period === period && r.method === KEY[m] && r.sites_per_year === k).points;
  const gain = (k, period = 'both') => Math.round((RS(period, 'forecast', k) / RS(period, 'history', k) - 1) * 100);
  const EQ = (m, d, g) => D.eq.find((r) => r.method === KEY[m] && r.dimension === d && r.group === g);
  const SP = Object.fromEntries(M.sparsity.map((r) => [r.outcome, r]));
  const tried = (p, o) => (M.models.find((r) => r.model.startsWith(p) && r.outcome === o) || {}).AUC;
  const allegheny = D.unit.units.find((u) => /ALLEGHENY/.test(u.name)), unitCrashes = D.unit.crashes.length / 2;
  const lo = (m) => EQ(m, 'income', 'Low income'), hi = (m) => EQ(m, 'income', 'High income'), k8 = (m) => EQ(m, 'school type', 'District K-8');
  const U = D.U, idx = Object.fromEntries(U.id.map((u, i) => [u, i]));
  const skip5 = D.lists.skip.slice(0, 5), pilots5 = skip5.filter((r) => r.pilot).length;
  const cvAUC = ['ped', 'spd', 'ksi'].map((o) => D.cv.find((r) => r.setting === 'spatial_cv' && r.outcome === o).AUC);
  const topDec = D.cal[D.cal.length - 1];
  const fmt = (n) => n.toLocaleString('en-US');
  const T = { ped: Math.round(M.tot.ped), spd: Math.round(M.tot.spd), ksi: Math.round(M.tot.ksi) };
  const Y25 = M.year.find((r) => r.year === 2025);
  const ZN = M.zones;
  const coverage = M.coverage;
  const zeroInside = coverage.outer_count.length;
  const withOuterCrashes = coverage.outer_count.filter((n) => n > 0).length;
  const withoutOuterCrashes = zeroInside - withOuterCrashes;
  const G = (rows, g) => rows.find((r) => r.g === g);
  const INC = { lo: G(M.inc, 'Low income'), mid: G(M.inc, 'Middle income'), hi: G(M.inc, 'High income') };
  const TYP = { ch: G(M.type, 'Charter'), k8: G(M.type, 'District K-8'), hs: G(M.type, 'District high'), pr: G(M.type, 'Private / parochial') };
  const CLS = { 2: G(M.cls, 2), 3: G(M.cls, 3), 4: G(M.cls, 4), 5: G(M.cls, 5) };
  const sorted = [...M.u.score].sort((a, b) => b - a), topShare = sorted.slice(0, M.tot.top10).reduce((a, b) => a + b, 0) / sorted.reduce((a, b) => a + b, 0);
  const broad = M.top.filter((r) => /BROAD/.test(r.street)).length;
  const P7 = [[1312, 'Visitation B.V.M.', 'E Lehigh Ave'], [1325, 'Stetson Middle', 'E Allegheny Ave'], [905, 'KIPP North Philadelphia', 'N 16th St'], [1076, 'Widener Memorial', 'W Olney Ave'], [1562, 'Northeast High', 'Cottman Ave'], [370, 'High School of the Future', 'W Girard Ave'], [109, 'Sayre High', 'Walnut St']];
  const pilotRank = (u) => M.u.rank[idx[u]], pilots50 = P7.filter(([u]) => pilotRank(u) <= 50).length;
  const FR = M.fair, FG = (d, g) => FR.groups.find((r) => r.dimension === d && r.group === g);
  const fLo = FG('income_group', 'Low income'), fHi = FG('income_group', 'High income'), fK8 = FG('school_type', 'District K-8'), fHs = FG('school_type', 'District high');
  const faRatio = (fLo.false_alarm_rate / fHi.false_alarm_rate).toFixed(1);
  const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const hood = (k) => { const t = {}; M.u.nbhd.forEach((n, i) => { t[n] = (t[n] || 0) + M.u[k][i]; }); const top = Object.keys(t).sort((a, b) => t[b] - t[a]).slice(0, 3).map((n) => tc(n.replace(/_/g, ' '))); return `${top[0]}, ${top[1]} and ${top[2]}`; };
  const spoken = (st) => tc(st).replace(/^N /, 'North ').replace(/^S /, 'South ').replace(/^W /, 'West ').replace(/^E /, 'East ').replace(/ St$/, ' Street').replace(/ Ave$/, ' Avenue').replace(/ Rd$/, ' Road');
  const peak = (k) => { let b = 0; M.u[k].forEach((v, i) => { if (v > M.u[k][b]) b = i; }); return b; };

  /* ── the slides ── */
  const SLIDES = [
    { id: 'title', t: 'lime', h: 'School\nstreets', cover: 1, team: 1, p: 'Forecasting next year\'s school-hour crashes on the streets in front of Philadelphia\'s schools.',
      say: 'Good afternoon. We are Oscar, Chenyan, Xuanyu and Terry. We built a model that forecasts next year\'s school-hour crashes on every street in front of a Philadelphia school, so the city can protect students before the crash.' },
    { id: 'background', t: 'ink', h: 'Background', p: 'Traffic crashes are a leading cause of death for American children. We forecast where they will happen next.', s: [[fmt(US.killed), 'US children 14 and under killed in traffic crashes, 2024'], [fmt(US.injured), `Injured, about ${US.perDayHurt} a day`]],
      say: `Traffic crashes are a leading cause of death for American children: in 2024, ${fmt(US.killed)} children 14 and under were killed, about ${words[US.perDayKilled]} a day. In Philadelphia, if nothing changes, our model expects ${T.spd} speeding, ${T.ped} pedestrian and ${T.ksi} fatal or serious-injury crashes on school streets in school hours next year. Our goal is to predict where.` },
    { id: 'spd', t: 'paper', h: 'Speeding', grp: 'heat', p: `About ${T.spd} school-hour speeding-related crashes are expected on school streets next year. ${hood('spd')} carry the most.`, s: [[String(T.spd), 'Expected speeding-related crashes, 2026'], [String(Y25.spd), 'Observed in 2025']],
      say: `Next year by crash type, smallest impact first. Speeding: about ${T.spd} school-hour crashes. ${hood('spd')} carry the most, and the highest street is ${spoken(U.street[peak('spd')])} at ${school(U.school[peak('spd')])}.` },
    { id: 'ped', t: 'paper', h: 'Pedestrian', grp: 'heat', p: `Pedestrian crashes are far more common: ${T.ped} expected next year. ${hood('ped')} carry the most.`, s: [[String(T.ped), 'Expected pedestrian crashes, 2026'], [String(Y25.ped), 'Observed in 2025']],
      say: `Pedestrian crashes are far more common: about ${T.ped} next year. ${hood('ped')} carry the most, and the highest single street is ${spoken(U.street[peak('ped')])} at ${school(U.school[peak('ped')])}, about one and a half a year.` },
    { id: 'ksi', t: 'paper', h: 'KSI', grp: 'heat', p: `About ${T.ksi} school-hour crashes next year are expected to kill or seriously injure someone. ${hood('ksi')} carry the most.`, s: [[String(T.ksi), 'Expected KSI crashes, 2026'], [String(Y25.ksi), 'Observed in 2025']],
      say: `And the worst outcome: about ${T.ksi} crashes that kill or seriously injure someone, close to the ${Y25.ksi} we saw in 2025. ${hood('ksi')} carry the most, and the highest single street is ${spoken(U.street[peak('ksi')])} at ${school(U.school[peak('ksi')])}.` },
    { id: 'cleaning', t: 'ink', h: 'Data cleaning', p: 'We prepared one set of crash records for each year and kept the hours when schools are usually active.', s: [['2013–25', 'Years of reported crashes'], ['7:00–15:59', 'Weekdays, excluding July and August']],
      say: 'You’ve seen where we expect crashes. Here’s how we prepared the data. We used one source per year and dropped records with bad locations. We kept weekdays from seven to four to cover the school day, and skipped July and August for summer break.' },
    { id: 'street', t: 'paper', h: 'One street', p: 'Around Stetson Middle School, we keep the streets that front the campus and trace them up to 800 feet from the school parcel.', s: [[String(D.unit.units.length), 'Streets at Stetson Middle School'], [`${allegheny.n} of ${unitCrashes}`, 'School-hour crashes on E Allegheny Ave']],
      say: 'Here’s Stetson Middle School. We used eight hundred feet because Philadelphia used that distance in its school-zone study. We kept the parts of the streets along the campus within that distance, then matched crashes to each street.' },
    { id: 'coverage', t: 'ink', h: 'Beyond 800 ft', p: 'We counted pedestrian, speeding-related and fatal or serious-injury crashes in both areas using the same years and school hours.', s: [[`${withOuterCrashes} of ${zeroInside}`, 'Campuses with no crashes of these types within 800 ft that had at least one in the outer ring']],
      say: 'Students also walk beyond that buffer. We used the same years and school hours on both sides. At 113 campuses, none of the three crash types was reported inside. At 94 of those campuses, at least one was reported in the outer ring. These five dots show the crashes in Kensington High School’s outer ring.' },
    { id: 'context', t: 'paper', h: 'Context', p: 'Nearby crash history and street features help the model distinguish streets that later report a serious crash.', s: [[tried('D.', 'ksi').toFixed(2), 'KSI AUC with own crash history and year effects'], [tried('A.', 'ksi').toFixed(2), 'KSI AUC with added crash context and street features']],
      say: 'So we added nearby crashes and road features. For serious crashes, AUC went from point five five with street history and year effects to point eight with those extra inputs.' },
    { id: 'forecast', t: 'ink', h: 'Forecast', p: 'Each Poisson model predicts the expected number of school-hour crashes of one type for each street.', s: [['3', 'Models for pedestrian, speeding-related and fatal or serious-injury crashes'], ['2026', 'Forecast year']],
      say: 'We trained three Poisson models on 2016 to 2022, one for each crash type. We tested on 2023 to 2025, then trained again through 2025 to make the 2026 forecasts.' },
    { id: 'top', t: 'lime', h: 'Top ten', p: `Adding the three forecasts, ${words[broad]} of the ten most dangerous school streets for 2026 are on Broad Street.`, s: [[`${broad} of 10`, 'Top streets on Broad Street'], [pc(topShare), 'Of the expected danger on the top 10% of streets']],
      say: `Adding the three forecasts gives each street one danger score. ${tc(words[broad])} of the ten most dangerous school streets for 2026 are on Broad Street, and the top ten percent of streets carry ${Math.round(topShare * 100)} percent of the expected danger.` },
    { id: 'income', t: 'ink', h: 'Income', p: 'Low-income school streets carry more of the danger, so protection should start there.', s: [[pc(INC.lo.top), 'Of the 2026 top 10% in low-income tracts'], [pc(INC.lo.streets), 'Of all school streets']],
      say: `Low-income tracts hold ${pc(INC.lo.streets)} of school streets, but had ${pc(INC.lo.oksi)} of serious school-hour crashes in 2023 to 2025 and hold ${INC.lo.top > 0.495 && INC.lo.top < 0.505 ? 'half' : pc(INC.lo.top)} of our 2026 top ten percent. High-income tracts: ${pc(INC.hi.streets)} of streets, ${pc(INC.hi.oksi)} of both. Protection should start with low-income school streets.`.replace(/%/g, ' percent') },
    { id: 'schools', t: 'paper', h: 'Schools', p: 'High-school streets are the most dangerous; K-8 streets are many but quieter.', s: [[`${(TYP.hs.score / TYP.k8.score).toFixed(1)}×`, 'Expected danger, district high vs K-8 street'], [pc(TYP.hs.top), `Of the top 10%, from ${pc(TYP.hs.streets)} of streets`]],
      say: `District high schools have ${pc(TYP.hs.streets)} of school streets but a quarter of the top ten percent; a high-school street carries ${(TYP.hs.score / TYP.k8.score).toFixed(1)} times the danger of a K-8 street. K-8 schools are ${pc(TYP.k8.streets)} of streets and a quarter of the list.`.replace(/%/g, ' percent') },
    { id: 'roads', t: 'ink', h: 'Big roads', p: 'Major arterials are one school street in nine but two thirds of the top 10%.', s: [[pc(CLS[2].top), 'Of the 2026 top 10% on major arterials'], [pc(CLS[2].streets), 'Of all school streets']],
      say: `The road matters most. Major arterials are ${pc(CLS[2].streets)} of school streets but two thirds of our top ten percent. Local streets are ${pc(CLS[5].streets)} of school streets and none of it.`.replace(/%/g, ' percent') },
    { id: 'use', t: 'paper', h: 'Use it', p: 'A yearly forecast tells the city where to act before the crash.', s: [[String(M.tot.top10), 'Streets in the top 10% to act on'], ['1', 'New list every January']],
      say: 'How can the city use this? Refit and publish the list every January. Put police and crossing guards on the top streets at arrival and dismissal. Alert parents and map safer routes. Fund more school buses where walking is most dangerous. And add speed cameras, which state law now allows.' },
    { id: 'law', t: 'ink', h: 'The law', p: 'Pennsylvania now lets Philadelphia run speed cameras in five school zones at a time.', s: [['5', 'School zones with cameras at a time'], ['7', 'Pilot zones named in 2025']],
      say: `In 2023 Pennsylvania let Philadelphia run speed cameras in five school zones at a time, and in 2025 the city named seven pilot zones from past crash counts. ${tc(words[pilots50])} of them are already in our top fifty. When the cameras move, a forecast shows where danger is heading.` },
    { id: 'fair', t: 'paper', h: 'Who wins,\nwho pays', p: 'The list sends protection to low-income streets. It also sends them more false alarms, and any fines.', s: [[pc(fLo.share_of_flags), 'Of flagged streets in low-income tracts'], [`${faRatio}×`, 'False alarms there vs high-income streets']],
      say: `Who wins? Students on flagged streets: half of those streets are in low-income tracts, where more households walk without a car. Who pays? If cameras follow, drivers fined in poorer tracts. Who is hurt when we are wrong? Crash-free low-income streets get ${faRatio} times the false alarms, and K-8 schools are missed: one in ten of their crash streets is flagged. So: warnings before fines, fines into traffic calming, and review slots for K-8 schools.` },
    { id: 'thanks', t: 'lime', h: 'Thank you', team: 1, p: 'A forecast for every school zone in Philadelphia, to protect students before the crash.',
      say: 'This is our forecast for every school zone in Philadelphia next year. Thank you. We are happy to take questions.' },
    { id: 'ranking', t: 'ink', h: 'Ranking', back: 1, p: 'Backup. The forecast separates next year\'s crash streets better than the five-year count.', s: [[RK.forecast.ev.toFixed(3), 'AUC, forecast'], [RK.history.ev.toFixed(3), 'AUC, five-year count']],
      say: 'Backup. On the test years the forecast separates the streets that go on to have a school-hour pedestrian or serious crash with an AUC of 0.805. The city\'s five-year count gets 0.722. The gap holds for each crash type and is widest for serious crashes.' },
    { id: 'reach', t: 'lime', h: 'Reach', back: 1, p: 'Backup. Over six years, the longer the review list, the more the forecast catches.', s: [[`+${gain(18)}%`, 'Crash points caught, top 18 a year'], [`+${gain(91)}%`, 'Top 91 a year, against the five-year count']],
      say: 'Backup. We replayed six years, 2020 to 2025, picking sites each year under the same rules, with every forecast trained only on earlier years. The longer the list, the more the forecast wins: ten percent more crash points in the top 18 streets a year, twenty percent more in the top 91.' },
    { id: 'five', t: 'hot', h: 'Five', back: 1, p: 'Backup. At five sites a year, no method wins every year. Ranking high on both lists is the safe rule.', s: [[String(RS('both', 'both', 5)), 'Points at five sites, both high, 2020–25'], [`${RS('both', 'history', 5)} · ${RS('both', 'forecast', 5)}`, 'Five-year count · forecast']],
      say: 'Backup. At exactly five sites, no method wins every year. Over six years the count caught 143 points, the forecast 128, and a rule that needs a street to rank high on both lists caught 130. Single years swing by twenty points.' },
    { id: 'y2026', t: 'paper', h: '2026 sites', back: 1, p: 'Backup. Five camera candidates, high on both lists, after skipping streets that already have corridor cameras.', s: [[String(D.lists.review.length), 'Streets on the 2026 review list'], [`${pilots5} of 5`, 'Already city pilot zones']],
      say: 'Backup. If asked where the cameras should go in 2026: after skipping streets that already have corridor cameras, the five candidates start with Freire Charter on Market Street and a school at 5612 Greene Street on West Chelten Avenue. Two are already pilot zones.' },
    { id: 'errors', t: 'paper', h: 'Errors', back: 1, p: 'Backup. When it is wrong, low-income streets get false alarms and K-8 schools get missed.', s: [[`${(lo('forecast').false_alarm_rate / hi('forecast').false_alarm_rate).toFixed(1)}×`, 'False alarms, low vs high income'], [pc(k8('forecast').caught_rate), 'K-8 crash streets caught']],
      say: 'Backup. Who is hurt when it is wrong? A crash-free low-income street is flagged 2.9 times as often as a high-income one, against 2.0 times for the count. And district K-8 schools are missed: only one in ten of their crash streets is flagged.' },
    { id: 'safe', t: 'ink', h: 'Safeguards', back: 1, p: 'Backup. Publish it, show the count beside it, label what is already there, warn before fining.', s: [['1', 'Public list a year, refitted'], ['60', 'Day warning before fines']],
      say: 'Backup. Refit and publish every year. Show the five-year count beside the forecast. Label existing cameras and record when they start. Keep the 60-day warning and put fines into permanent traffic calming. Report the income mix every year, with review slots for K-8 schools.' },
    { id: 'checks', t: 'paper', h: 'Checks', back: 1, p: 'Backup. Out of time, out of district, residuals and year by year.', s: [[Math.min(...cvAUC).toFixed(2) + '+', 'AUC with a district held out'], [String(D.moran.filter((r) => r.p_value < 0.05).length), 'Significant residual clusters']],
      say: 'Backup. Every check the brief asks for: out-of-time testing, leave-one-council-district-out, Moran\'s I on residuals with neighbours whose zones do not overlap, confusion matrices and year-by-year results. MAPE is undefined because most counts are zero.' },
    { id: 'calibration', t: 'ink', h: 'Calibration', back: 1, p: 'Backup. Forecast and observed points agree across deciles, including the top one.', s: [[topDec.predicted.toFixed(2), 'Top decile, forecast points a street'], [topDec.observed.toFixed(2), 'Top decile, observed']],
      say: 'Backup. By decile of the forecast, predicted and observed school-hour points line up. In the top decile the forecast was 1.80 points a street-year and the observed 1.74.' },
    { id: 'data', t: 'paper', h: 'Data', back: 1, p: 'Backup. Where every number comes from.',
      say: 'Backup. Crashes from OpenDataPhilly and the city\'s transportation office, 2013 to 2025; school parcels, street centerlines, speed limits and signals; SEPTA bus ridership and ACS income by tract. National figures from NHTSA.' },
  ];
  const N = SLIDES.length;

  /* ── drawing helpers ── */
  const svg = (w, h, inner, par = 'xMidYMid meet') => `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="${par}" aria-hidden="true">${inner}</svg>`;
  const tx = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 26}" fill="${o.fill || C.ink}" text-anchor="${o.a || 'start'}"${o.w ? ` font-weight="${o.w}"` : ''}${o.t ? ` data-t="${esc(o.t)}"` : ''}>${esc(s)}</text>`;
  const legend = (x, y, keys, size = 24) => { let g = '', at = x; keys.forEach((k) => { g += `<circle cx="${at + 9}" cy="${y - 8}" r="9" fill="${C[k]}"/>` + tx(at + 26, y, NAME[k], { size, fill: C.dim }); at += 50 + NAME[k].length * size * .56; }); return g; };
  const card = (inner, cls = 'pad', style = '') => `<div class="card ${cls}"${style ? ` style="${style}"` : ''}>${inner}</div>`;

  /* the city: one silhouette, a dot for every school street, a shape for every school zone */
  let X0 = Infinity, X1 = -Infinity, Y0 = Infinity, Y1 = -Infinity;
  D.city.flat().forEach((r) => { for (let i = 0; i < r.length; i += 2) { X0 = Math.min(X0, r[i]); X1 = Math.max(X1, r[i]); Y0 = Math.min(Y0, r[i + 1]); Y1 = Math.max(Y1, r[i + 1]); } });
  const fitMap = (W, H, pad, b = [X0, X1, Y0, Y1]) => {
    const [a0, a1, c0, c1] = b, k = Math.min((W - 2 * pad) / (a1 - a0), (H - 2 * pad) / (c1 - c0)), ox = (W - (a1 - a0) * k) / 2, oy = (H - (c1 - c0) * k) / 2;
    const P = (x, y) => [ox + (x - a0) * k, oy + (c1 - y) * k];
    const path = (r, close) => { let s = ''; for (let i = 0; i < r.length; i += 2) { const [a, b] = P(r[i], r[i + 1]); s += (i ? 'L' : 'M') + a.toFixed(1) + ',' + b.toFixed(1); } return s + (close ? 'Z' : ''); };
    const outline = D.city.map((p) => p.map((r) => path(r, true)).join('')).join('');
    const land = (fill) => `<path d="${outline}" fill="${fill}" fill-rule="evenodd"/>`;
    const at = (i) => P(U.x[i], U.y[i]);
    const dots = (r, fill, op = 1) => `<g fill="${fill}"${op < 1 ? ` fill-opacity="${op}"` : ''}>${U.id.map((_, i) => { const [x, y] = at(i); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/>`; }).join('')}</g>`;
    const zone = (j) => ZN.g[j].map((p) => p.map((r) => path(r, true)).join('')).join('');
    return { P, path, outline, land, at, dots, zone, k };
  };
  /* markers that would sit on top of each other are pushed apart, with a short leader back to the street */
  const spread = (pts, d0) => {
    pts.forEach((p) => { p.lx = p.x; p.ly = p.y; });
    for (let t = 0; t < 80; t++) for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const a = pts[i], b = pts[j]; let dx = b.lx - a.lx, dy = b.ly - a.ly, d = Math.hypot(dx, dy);
      if (d < d0) { if (d < .01) { dx = 0; dy = 1; d = 1; } const m = (d0 - d) / 2; a.lx -= dx / d * m; a.ly -= dy / d * m; b.lx += dx / d * m; b.ly += dy / d * m; }
    }
    return pts;
  };
  const markers = (pts, r, fill, ink, stroke) => pts.map((p) => {
    const moved = Math.hypot(p.lx - p.x, p.ly - p.y) > 3;
    return (moved ? `<line x1="${p.x}" y1="${p.y}" x2="${p.lx}" y2="${p.ly}" stroke="${C.ink}" stroke-width="2.5"/><circle cx="${p.x}" cy="${p.y}" r="5" fill="${C.ink}"/>` : '') +
      `<circle cx="${p.lx}" cy="${p.ly}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="3"${p.t ? ` data-t="${esc(p.t)}"` : ''}/>` + tx(p.lx, p.ly + r * .42, p.n, { size: Math.round(r * 1.15), fill: ink, a: 'middle' });
  }).join('');

  /* a heat map: each street's expected crashes spread over a 2,200 ft kernel, shown as crashes per square mile */
  /* place names, each at a school in that part of the city */
  const PLACES = [[962, 'Center City'], [1036, 'North'], [109, 'West'], [1562, 'Northeast'], [705, 'South']];
  const places = (m) => PLACES.map(([u, n]) => { const [x, y] = m.at(idx[u]); return `<text x="${(x + 12).toFixed(1)}" y="${(y + 5).toFixed(1)}" font-size="15" fill="${C.ink}" stroke="#fff" stroke-width="4" paint-order="stroke" stroke-linejoin="round">${n}</text>`; }).join('');
  const nice = (v) => (v >= 10 ? Math.round(v) : v >= 1 ? v.toFixed(1) : v.toFixed(2));
  const heat = (w, key, MW = 560, MH = 720) => {
    const m = fitMap(MW, MH, 6), cell = 4, nx = Math.ceil(MW / cell), ny = Math.ceil(MH / cell), F = new Float32Array(nx * ny);
    const bw = 220 * m.k, R = 3 * bw, inv = 1 / (2 * bw * bw);
    U.id.forEach((_, i) => {
      const v = w[i]; if (!v) return; const [x, y] = m.at(i);
      const a0 = Math.max(0, Math.floor((x - R) / cell)), a1 = Math.min(nx - 1, Math.ceil((x + R) / cell)), b0 = Math.max(0, Math.floor((y - R) / cell)), b1 = Math.min(ny - 1, Math.ceil((y + R) / cell));
      for (let b = b0; b <= b1; b++) { const dy = (b + .5) * cell - y; for (let a = a0; a <= a1; a++) { const dx = (a + .5) * cell - x; F[b * nx + a] += v * Math.exp(-(dx * dx + dy * dy) * inv); } }
    });
    const per = 27878400 / (2 * Math.PI * bw * bw) / Math.pow(10 / m.k, 2);
    let mx = 0; for (const f of F) mx = Math.max(mx, f);
    const cuts = [0.1, 0.25, 0.42, 0.6, 0.8].map((q) => q * mx), cls = (f) => { let c = -1; for (let j = 0; j < 5; j++) if (f >= cuts[j]) c = j; return c; };
    let g = '';
    for (let b = 0; b < ny; b++) { let a = 0; while (a < nx) { const c = cls(F[b * nx + a]); let e = a + 1; while (e < nx && cls(F[b * nx + e]) === c) e++; if (c >= 0) g += `<rect x="${a * cell}" y="${b * cell}" width="${(e - a) * cell}" height="${cell + .6}" fill="${RAMP[c]}"/>`; a = e; } }
    const map = `<defs><clipPath id="clip-${key}"><path d="${m.outline}" clip-rule="evenodd"/></clipPath></defs>` + m.land(C.land) + `<g clip-path="url(#clip-${key})">${g}</g>` + m.dots(1.4, C.ink, .2) + places(m);
    return { map: svg(MW, MH, map), labels: cuts.map((c) => nice(c * per)) };
  };
  const ART = {};
  const heatArt = (k, what) => {
    const H = heat(M.u[k], k), top = U.id.map((_, i) => i).sort((a, b) => M.u[k][b] - M.u[k][a]).slice(0, 5);
    const ramp = RAMP.map((c, j) => `<span><i style="background:${c}"></i>${H.labels[j]}${j === 4 ? '+' : ''}</span>`).join('');
    const list = top.map((i, j) => `<li><i>${j + 1}</i><div><b>${esc(school(U.school[i]))}</b><span>${esc(tc(U.street[i]))} · ${M.u[k][i].toFixed(2)} a year</span></div></li>`).join('');
    return `<div class="mapcard wide rise heatcard"><div class="hd ramp" style="--i:0"><span>Expected school-hour ${what} crashes per square mile, 2026</span><div class="sw">${ramp}</div></div>
      <div class="map" style="--i:1">${H.map}</div><div class="col" style="--i:2"><h4>Highest expected, one street</h4><ol>${list}</ol></div></div>`;
  };

  /* shares of streets, of serious crashes and of the 2026 top 10%, by group */
  const shares = (rows, title, note) => {
    const keys = [['streets', 'All school streets', '#E2E2DD'], ['oksi', 'KSI crashes, 2023–25', C.hot], ['top', '2026 top 10%', C.forecast]];
    const mx = Math.ceil(Math.max(...rows.flatMap(([, r]) => keys.map(([k]) => r[k]))) * 10) / 10, step = mx > 0.5 ? 0.2 : 0.1;
    const x0 = 280, x1 = 870, X = (v) => x0 + v / mx * (x1 - x0), top = 128, bot = note ? 800 : 830, gh = (bot - top) / rows.length, bh = Math.min(40, (gh - 44) / 3);
    let g = tx(0, 30, title, { size: 25, fill: C.dim });
    let lx = 0; keys.forEach(([, n, c]) => { g += `<rect x="${lx}" y="56" width="22" height="22" rx="5" fill="${c}"/>` + tx(lx + 32, 75, n, { size: 24, fill: C.dim }); lx += 66 + n.length * 12.6; });
    for (let v = 0; v <= mx + 1e-9; v += step) g += `<line x1="${X(v)}" x2="${X(v)}" y1="${top - 6}" y2="${bot - 20}" stroke="${C.line}" stroke-width="2"/>` + tx(X(v), bot + 14, Math.round(v * 100) + '%', { size: 23, fill: C.dim, a: 'middle' });
    rows.forEach(([name, r], gi) => {
      const y0 = top + gi * gh, mid = y0 + (3 * bh + 2 * 8) / 2;
      g += tx(0, mid + 11, name, { size: 32 });
      keys.forEach(([k, n, c], j) => { const v = r[k], y = y0 + j * (bh + 8); g += `<rect x="${x0}" y="${y}" width="${Math.max(4, X(v) - x0)}" height="${bh}" rx="5" fill="${c}" data-t="${esc(`${name}, ${n}: ${pc(v, 1)}`)}"/>` + tx(Math.max(x0 + 4, X(v)) + 12, y + bh / 2 + 9, pc(v), { size: 25, w: 700 }); });
    });
    if (note) g += tx(0, 872, note, { size: 22, fill: C.dim });
    return card(svg(968, 884, g));
  };

  /* ── the charts, one a slide ── */
  ART.title = () => {
    const m = fitMap(1040, 952, 8), mx = Math.max(...U.score), ord = U.id.map((_, i) => i).sort((a, b) => U.score[a] - U.score[b]);
    let g = m.land(C.ink);
    ord.forEach((i) => { const [x, y] = m.at(i), q = Math.sqrt(U.score[i] / mx); g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1.8 + 8.5 * q).toFixed(1)}" fill="${COLOR.lime}" fill-opacity="${(.4 + .6 * q).toFixed(2)}"/>`; });
    return svg(1040, 952, g) + `<div class="maptag">Every school street, sized by its 2026 forecast</div>`;
  };
  ART.background = () => `<div class="cards rise" style="grid-template-rows:1.3fr 1fr 1fr auto">
    <div class="card wide lime" style="--i:0"><header><span>Philadelphia, 2026</span><span>Our forecast, if nothing changes</span></header><b>${T.ksi}</b><small>School-hour crashes that kill or seriously injure someone on the streets in front of schools</small></div>
    <div class="card" style="--i:1"><header><span>Speeding-related</span></header><b>${T.spd}</b><small>School-hour crashes on school streets</small></div>
    <div class="card" style="--i:2"><header><span>Pedestrian</span></header><b>${T.ped}</b><small>School-hour crashes on school streets</small></div>
    <div class="card wide" style="--i:3"><header><span>Our goal</span></header><b class="s">Predict, then protect</b><small>Rank all ${fmt(U.id.length)} school streets by next year's danger, so the city acts before the crash</small></div>
    <div class="src" style="--i:4">US figures: NHTSA, Traffic Safety Facts, 2024 Data: Children (DOT HS 813 811). Philadelphia: our 2026 forecast for the ${fmt(U.id.length)} streets that front a K-12 school, weekdays 7:00–15:59.</div></div>`;
  ART.ped = () => heatArt('ped', 'pedestrian');
  ART.spd = () => heatArt('spd', 'speeding-related');
  ART.ksi = () => heatArt('ksi', 'KSI');
  ART.cleaning = () => `<div class="cards rise" style="grid-template-rows:repeat(3,minmax(0,1fr))">
    <div class="card wide" style="--i:0"><header><span>Combine reports</span></header><b class="s">One source per year</b><small>Use a single release for each year to avoid double counting</small></div>
    <div class="card wide" style="--i:1"><header><span>Check locations</span></header><b class="s">Valid coordinates</b><small>Drop reports with missing or invalid locations</small></div>
    <div class="card wide lime" style="--i:2"><header><span>Filter to school hours</span></header><b class="s">Weekdays, 7:00–15:59</b><small>Exclude July and August and records with an unknown crash hour</small></div></div>`;
  ART.coverage = () => {
    const map = fitMap(560, 610, 12);
    const dots = (hasOuterCrashes) => coverage.outer_count.map((count, i) => {
      if ((count > 0) !== hasOuterCrashes) return '';
      const [x, y] = map.P(coverage.x[i], coverage.y[i]);
      const tip = `${school(coverage.name[i])} · ${count} crash${count === 1 ? '' : 'es'} in the outer ring during school hours, 2023–25`;
      const fill = hasOuterCrashes ? COLOR.hot : '#fff';
      const stroke = hasOuterCrashes ? '#fff' : C.dim;
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6" fill="${fill}" stroke="${stroke}" stroke-width="1.8" data-t="${esc(tip)}"/>`;
    }).join('');
    const ex = coverage.example, xs = [], ys = [];
    ex.outer.flat().forEach((ring) => {
      for (let i = 0; i < ring.length; i += 2) { xs.push(ring[i]); ys.push(ring[i + 1]); }
    });
    const detail = fitMap(354, 358, 12, [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]);
    const outline = (polygons) => polygons.flat().map((r) => detail.path(r, true)).join('');
    const exampleMap = `<path d="${outline(ex.outer)}" fill="${COLOR.lime}" fill-rule="evenodd" stroke="${C.ink}" stroke-width="2"/>` +
      `<path d="${outline(ex.inner)}" fill="${C.land}" fill-rule="evenodd" stroke="${C.ink}" stroke-width="2"/>` +
      ex.x.map((x, i) => {
        const [px, py] = detail.P(x, ex.y[i]);
        return `<circle cx="${px}" cy="${py}" r="8" fill="${COLOR.hot}" stroke="#fff" stroke-width="2.5"/>`;
      }).join('');
    const g = tx(0, 40, 'What the outer ring adds', { size: 41 }) +
      tx(0, 80, 'School-hour crash reports, 2023–25', { size: 29, fill: C.dim }) +
      tx(0, 127, `${zeroInside} campuses with zero within 800 ft`, { size: 30 }) +
      `<g transform="translate(0 138)">${map.land(C.land)}${dots(false)}${dots(true)}</g>` +
      `<circle cx="11" cy="768" r="9" fill="${COLOR.hot}"/>` +
      tx(31, 777, `${withOuterCrashes} with a crash in the outer ring`, { size: 25 }) +
      `<circle cx="11" cy="813" r="9" fill="#fff" stroke="${C.dim}" stroke-width="2.5"/>` +
      tx(31, 822, `${withoutOuterCrashes} with no crash in the outer ring`, { size: 25 }) +
      `<line x1="577" x2="577" y1="108" y2="825" stroke="${C.line}" stroke-width="2"/>` +
      tx(603, 127, school(ex.name), { size: 30 }) +
      `<g transform="translate(603 146)">${exampleMap}</g>` +
      `<rect x="603" y="525" width="22" height="22" rx="3" fill="${C.land}" stroke="${C.ink}" stroke-width="2"/>` +
      tx(638, 543, '0 crashes within 800 ft', { size: 23 }) +
      `<rect x="603" y="566" width="22" height="22" rx="3" fill="${COLOR.lime}" stroke="${C.ink}" stroke-width="2"/>` +
      tx(638, 584, `${ex.x.length} crashes, 800–1,600 ft`, { size: 23 }) +
      tx(603, 634, `${ex.ped} pedestrian`, { size: 28 }) +
      tx(603, 677, `${ex.spd} speeding-related`, { size: 28 }) +
      tx(603, 720, `${ex.ksi} fatal or serious injury`, { size: 28 }) +
      tx(603, 772, 'One crash can count in', { size: 23, fill: C.dim }) +
      tx(603, 802, 'multiple categories.', { size: 23, fill: C.dim });
    return card(svg(968, 884, g));
  };
  ART.street = () => {
    const UN = D.unit, W = 968, H = 884, padX = 220, padY = 60, [bx0, by0, bx1, by1] = UN.bbox, k = Math.min((W - 2 * padX) / (bx1 - bx0), (H - 2 * padY) / (by1 - by0));
    const ox = (W - (bx1 - bx0) * k) / 2, oy = (H - (by1 - by0) * k) / 2 - 20, Xp = (x) => ox + (x - bx0) * k, Yp = (y) => oy + (by1 - y) * k;
    const pth = (r) => { let s = ''; for (let i = 0; i < r.length; i += 2) s += (i ? 'L' : 'M') + Xp(r[i]).toFixed(1) + ',' + Yp(r[i + 1]).toFixed(1); return s; };
    const mx = Math.max(...UN.units.map((u) => u.n)), top = (u) => u.n === mx;
    let g = UN.streets.map((r) => `<path d="${pth(r)}" fill="none" stroke="#ECECE7" stroke-width="4" stroke-linecap="round"/>`).join('');
    g += UN.buf.map((r) => `<path d="${pth(r)}" fill="none" stroke="${C.grey}" stroke-width="2" stroke-dasharray="2 9" stroke-linecap="round"/>`).join('');
    UN.units.forEach((u) => u.g.forEach((r) => { const c = top(u) ? C.ink : C.history; g += `<path d="${pth(r)}" fill="none" stroke="${c}" stroke-opacity=".12" stroke-width="${(100 * k).toFixed(1)}" stroke-linecap="round"/><path d="${pth(r)}" fill="none" stroke="${c}" stroke-width="${top(u) ? 9 : 6}" stroke-linecap="round"/>`; }));
    g += UN.parcel.map((r) => `<path d="${pth(r)}Z" fill="${COLOR.lime}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>`).join('');
    for (let i = 0; i < UN.crashes.length; i += 2) g += `<circle cx="${Xp(UN.crashes[i])}" cy="${Yp(UN.crashes[i + 1])}" r="8.5" fill="${C.hot}" stroke="#fff" stroke-width="2.5"/>`;
    const pc0 = UN.parcel[0]; let cx = 0, cy = 0; for (let i = 0; i < pc0.length; i += 2) { cx += pc0[i]; cy += pc0[i + 1]; } cx /= pc0.length / 2; cy /= pc0.length / 2;
    UN.units.forEach((u) => {
      const r = u.g[0], a = [r[0], r[1]], b = [r[r.length - 2], r[r.length - 1]], e = Math.hypot(a[0] - cx, a[1] - cy) > Math.hypot(b[0] - cx, b[1] - cy) ? a : b;
      const dx = e[0] - cx, dy = e[1] - cy, L = Math.hypot(dx, dy) || 1, horiz = Math.abs(dx) > Math.abs(dy), name = tc(u.name), w = name.length * 14.6 + 76, h = 46, dark = top(u);
      let px = Xp(e[0]) + dx / L * 20, py = Yp(e[1]) - dy / L * 20;
      if (horiz) px = dx > 0 ? px : px - w; else { px -= w / 2; py += dy > 0 ? -h / 2 - 8 : h / 2 + 8; }
      px = Math.max(2, Math.min(W - w - 2, px));
      g += `<rect x="${px}" y="${py - h / 2}" width="${w}" height="${h}" rx="23" fill="${dark ? C.ink : '#fff'}" stroke="${dark ? C.ink : '#D5D7DA'}" stroke-width="2"/>` +
        tx(px + 20, py + 9, name, { size: 25, fill: dark ? '#fff' : C.ink }) + tx(px + w - 20, py + 9, u.n, { size: 25, fill: dark ? COLOR.lime : C.dim, a: 'end' });
    });
    g += `<circle cx="10" cy="${H - 18}" r="8.5" fill="${C.hot}"/>` + tx(28, H - 9, 'School-hour crash, 2021–25', { size: 23, fill: C.dim }) +
      `<rect x="370" y="${H - 30}" width="24" height="24" rx="4" fill="${COLOR.lime}" stroke="${C.ink}" stroke-width="2.5"/>` + tx(406, H - 9, 'School', { size: 23, fill: C.dim }) +
      `<line x1="520" x2="566" y1="${H - 18}" y2="${H - 18}" stroke="${C.grey}" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>` + tx(578, H - 9, '800 ft from the school', { size: 23, fill: C.dim });
    return card(svg(W, H, g));
  };
  ART.context = () => {
    const rows = [
      ['Final model', 'A.', C.forecast],
      ['No year effects', 'B.', C.grey],
      ['Exclude 2020–21 from training', 'C.', C.grey],
      ['Own crash history + year effects', 'D.', C.hot],
      ['No bus ridership data', 'E.', C.grey],
      ['Add neighbourhood effects', 'F.', C.grey],
      ['Train on all-hours crashes', 'H.', C.grey]
    ];
    const x0 = 440, x1 = 885, top = 112, rowHeight = 93, bottom = top + rows.length * rowHeight;
    const X = (v) => x0 + (v - 0.5) / (0.85 - 0.5) * (x1 - x0);
    let g = tx(0, 39, 'KSI AUC by model variant', { size: 38 }) +
      tx(0, 79, 'Same test outcome and years for every row: school-hour KSI, 2023–25', { size: 25, fill: C.dim });
    [0.5, 0.6, 0.7, 0.8].forEach((v) => {
      g += `<line x1="${X(v)}" x2="${X(v)}" y1="${top}" y2="${bottom}" stroke="${C.line}" stroke-width="2"/>` +
        tx(X(v), bottom + 32, v.toFixed(2), { size: 24, fill: C.dim, a: 'middle' });
    });
    rows.forEach(([label, model, color], i) => {
      const v = tried(model, 'ksi');
      const y = top + (i + 0.5) * rowHeight;
      g += tx(0, y + 9, label, { size: 28 }) +
        `<rect x="${x0}" y="${y - 16}" width="${X(v) - x0}" height="32" rx="5" fill="${color}"/>` +
        tx(X(v) + 14, y + 9, v.toFixed(3), { size: 27 });
    });
    g += tx(0, 836, 'The orange row uses street history and year effects. The blue row adds', { size: 25, fill: C.dim }) +
      tx(0, 871, 'nearby crash history, road features and transit activity.', { size: 25, fill: C.dim });
    return card(svg(968, 884, g));
  };
  ART.forecast = () => `<div class="cards rise" style="grid-template-rows:repeat(3,minmax(0,1fr))">
    <div class="card wide" style="--i:0"><header><span>Train</span></header><b class="s">2016–2022</b><small>Fit a separate model for each crash type</small></div>
    <div class="card wide" style="--i:1"><header><span>Test</span></header><b class="s">2023–2025</b><small>Compare predictions with reported crashes in later years</small></div>
    <div class="card wide lime" style="--i:2"><header><span>Refit and predict</span></header><b class="s">2026 forecast</b><small>Refit using 2016–2025 data. Predict three crash counts per campus–street pair.</small></div></div>`;
  ART.top = () => {
    const MW = 560, MH = 720, m = fitMap(MW, MH, 6);
    let g = m.land(C.land) + m.dots(2.1, C.dot);
    const pts = spread(M.top.map((r) => { const [x, y] = m.at(idx[r.unit_id]); return { x, y, n: r.rank, t: `${school(r.school)}, ${tc(r.street)}: ${r.score.toFixed(2)}` }; }), 40);
    g += markers(pts, 19, COLOR.lime, C.ink, C.ink);
    const list = M.top.map((r) => `<li><i class="pick">${r.rank}</i><div><b>${esc(school(r.school))}</b><span>${esc(tc(r.street))} · ${r.score.toFixed(2)}</span></div></li>`).join('');
    return `<div class="mapcard wide rise"><div class="hd lg" style="--i:0"><span><i class="d"></i>School street</span><span><i class="p">1</i>Top ten for 2026</span></div>
      <div class="map" style="--i:1">${svg(MW, MH, g)}</div><div class="col" style="--i:2"><ol class="ten">${list}</ol><p class="note">Score: expected 5 × KSI + 3 × pedestrian + 1 × speeding crashes</p></div></div>`;
  };
  ART.income = () => shares([['Low', INC.lo], ['Middle', INC.mid], ['High', INC.hi]], 'Share by tract income (ACS 2019–23)');
  ART.schools = () => shares([['Charter', TYP.ch], ['K-8', TYP.k8], ['High school', TYP.hs], ['Private', TYP.pr]], 'Share by school type', 'K-8 and high: district schools. Private includes parochial. Widener (one street) not shown.');
  ART.roads = () => shares([['Major arterial', CLS[2]], ['Minor arterial', CLS[3]], ['Collector', CLS[4]], ['Local', CLS[5]]], 'Share by road class of the school street');
  ART.use = () => `<div class="cards rise" style="grid-template-rows:1fr 1fr 1.1fr">
    <div class="card" style="--i:0"><header><span>Every January</span></header><b class="s">Refit</b><small>Add last year's crashes and publish the new list</small></div>
    <div class="card" style="--i:1"><header><span>Arrival and dismissal</span></header><b class="s">Police</b><small>Officers and crossing guards on the top streets</small></div>
    <div class="card" style="--i:2"><header><span>Families</span></header><b class="s">Alerts</b><small>Tell parents which nearby streets are riskiest; map safer routes</small></div>
    <div class="card" style="--i:3"><header><span>Transport</span></header><b class="s">Buses</b><small>More school-bus funding where walking is most dangerous</small></div>
    <div class="card wide lime" style="--i:4"><header><span>All day, every school day</span><span>Next: the law</span></header><b class="s">Speed cameras</b><small>On the riskiest school streets, which state law now allows</small></div></div>`;
  ART.law = () => {
    const MW = 540, MH = 690, m = fitMap(MW, MH, 6);
    const pts = spread(P7.map(([u, s, st], j) => { const [x, y] = m.at(idx[u]); return { x, y, n: j + 1, t: `${s}, ${st}` }; }), 40);
    const map = svg(MW, MH, m.land(C.land) + m.dots(2.1, C.dot) + markers(pts, 21, C.ink, '#fff', '#fff'));
    return `<div class="mapcard rise"><div class="hd tl" style="--i:0"><div><i></i><b>Dec 2023</b><span>State law: cameras in up to five school zones at a time</span></div><div><i></i><b>Mar 2025</b><span>The city names seven pilot zones from 2019–23 crashes</span></div><div><i class="now"></i><b>Next</b><span>Cameras move. A yearly forecast shows where danger is heading</span></div></div>
      <div class="map" style="--i:1">${map}</div><ol style="--i:2">${P7.map(([u, s, st], j) => `<li><i>${j + 1}</i><div><b>${esc(s)}</b><span>${esc(st)} · our 2026 rank #${pilotRank(u)}</span></div></li>`).join('')}</ol></div>`;
  };
  ART.fair = () => `<div class="cards rise" style="grid-template-columns:1fr;grid-template-rows:1fr 1fr 1fr auto">
    <div class="card lime" style="--i:0"><header><span>Who wins</span><span>Students on flagged streets</span></header><div class="pair">
      <div><b>${pc(fLo.share_of_flags)}</b><small>of flagged streets are in low-income tracts, which hold ${pc(fLo.share_of_streets)} of school streets</small></div>
      <div><b>${pc(FR.flagged.nocar)}</b><small>of households near flagged streets have no car, against ${pc(FR.all.nocar)} near all school streets</small></div></div></div>
    <div class="card" style="--i:1"><header><span>Who pays</span><span>If cameras follow the list</span></header><div class="pair">
      <div><b>${pc(FR.flagged.poverty)}</b><small>poverty rate near flagged streets, against ${pc(FR.all.poverty)} near all school streets</small></div>
      <div><b class="s">Drivers</b><small>who speed there pay the fines. We have no citation records to say who they are</small></div></div></div>
    <div class="card hot" style="--i:2"><header><span>Who is hurt when it is wrong</span><span>Errors, 2023–25</span></header><div class="pair">
      <div><b>${faRatio}×</b><small>false alarms on crash-free low-income streets against high-income ones (${pc(fLo.false_alarm_rate, 1)} vs ${pc(fHi.false_alarm_rate, 1)})</small></div>
      <div><b>${pc(fK8.sensitivity)}</b><small>of district K-8 crash streets flagged, against ${pc(fHs.sensitivity)} at district high schools</small></div></div></div>
    <div class="src" style="--i:3">The combined priority list on the 2023–25 test years, top 5% of school streets each year. Tract shares from ACS 2019–23. A crash street had a school-hour pedestrian or KSI crash that year.</div></div>`;
  ART.thanks = () => {
    const MW = 560, MH = 720, m = fitMap(MW, MH, 6), ok = ZN.id.map((_, j) => j).filter((j) => ZN.score[j] != null).sort((a, b) => ZN.score[a] - ZN.score[b]);
    const q = [0.2, 0.4, 0.6, 0.8].map((p) => ZN.score[ok[Math.floor(p * ok.length)]]), fifth = (v) => q.filter((c) => v >= c).length;
    const g = m.land(C.land) + ok.map((j) => `<path d="${m.zone(j)}" fill="${RAMP[fifth(ZN.score[j])]}" data-t="${esc(`School zone, 2026 danger score ${ZN.score[j].toFixed(2)}`)}"/>`).join('') + places(m);
    const ramp = RAMP.map((c, j) => `<span><i style="background:${c}"></i>${['Lowest', '', '', '', 'Highest'][j]}</span>`).join('');
    const tot = [[T.spd, 'Speeding-related'], [T.ped, 'Pedestrian'], [T.ksi, 'Killed or seriously injured']].map(([v, n]) => `<div><b>${v}</b><span>${n}</span></div>`).join('');
    return `<div class="mapcard rise"><div class="hd ramp" style="--i:0"><span>Every school zone, shaded by its 2026 forecast (fifths of zones)</span><div class="sw">${ramp}</div></div>
      <div class="map" style="--i:1">${svg(MW, MH, g)}</div><div class="col" style="--i:2"><h4>Expected school-hour crashes, 2026</h4><div class="tot">${tot}</div><p class="note">All ${fmt(U.id.length)} school streets, every school zone</p></div></div>`;
  };
  /* ── backup ── */
  ART.ranking = () => {
    const rows = [['Pedestrian', 'ped'], ['Speeding', 'spd'], ['KSI', 'ksi'], ['Pedestrian or KSI', 'ev']];
    const x0 = 320, x1 = 880, X = (v) => x0 + (v - 0.65) / 0.2 * (x1 - x0), rh = 172, top = 120;
    let g = legend(0, 34, ['forecast', 'history']) + tx(0, 78, 'AUC on 2023–25: will this street have a school-hour crash?', { size: 24, fill: C.dim });
    [0.65, 0.7, 0.75, 0.8, 0.85].forEach((v) => { g += `<line x1="${X(v)}" x2="${X(v)}" y1="${top}" y2="${top + rows.length * rh}" stroke="${C.line}" stroke-width="2"/>` + tx(X(v), top + rows.length * rh + 34, v.toFixed(2), { size: 24, fill: C.dim, a: 'middle' }); });
    rows.forEach(([n, k], i) => {
      const y = top + i * rh + rh / 2, f = RK.forecast[k], h = RK.history[k];
      g += tx(0, y + 10, n, { size: 30, w: k === 'ev' ? 700 : 700 }) + `<line x1="${X(h)}" x2="${X(f)}" y1="${y}" y2="${y}" stroke="${C.grey}" stroke-width="6" stroke-linecap="round"/>`;
      g += `<circle cx="${X(h)}" cy="${y}" r="15" fill="${C.history}" stroke="#fff" stroke-width="3"/>` + tx(X(h), y - 28, h.toFixed(3), { size: 24, fill: C.dim, a: 'middle' });
      g += `<circle cx="${X(f)}" cy="${y}" r="15" fill="${C.forecast}" stroke="#fff" stroke-width="3"/>` + tx(X(f), y - 28, f.toFixed(3), { size: 26, a: 'middle' });
    });
    return card(svg(968, 884, g));
  };
  ART.reach = () => {
    const W = 968, H = 884, m = { l: 70, r: 285, t: 150, b: 70 }, K = D.replay.curve.forecast.length, iw = W - m.l - m.r, ih = H - m.t - m.b, ks = ['history', 'both', 'forecast'];
    const lx = (k) => m.l + Math.log(k) / Math.log(K) * iw, v0 = 0.2, v1 = 0.55, y = (v) => m.t + (v1 - v) / (v1 - v0) * ih;
    let g = tx(0, 30, 'Crash points caught, as a share of the best possible list, 2020–25', { size: 25, fill: C.dim }) + legend(0, 74, ['forecast', 'both', 'history']);
    [0.2, 0.3, 0.4, 0.5].forEach((v) => { g += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" stroke="${C.line}" stroke-width="2"/>` + tx(m.l - 12, y(v) + 8, Math.round(v * 100) + '%', { size: 23, fill: C.dim, a: 'end' }); });
    [1, 2, 5, 10, 20, 50, 100, 183].forEach((k) => { g += tx(lx(k), H - m.b + 36, k, { size: 23, fill: C.dim, a: 'middle' }); });
    g += tx(m.l + iw / 2, H - 2, 'Streets picked per year (log scale)', { size: 23, fill: C.dim, a: 'middle' });
    [[5, 'Cameras 5'], [18, 'Review 18'], [91, 'Top 5%']].forEach(([k, t]) => { g += `<line x1="${lx(k)}" x2="${lx(k)}" y1="${m.t - 4}" y2="${H - m.b}" stroke="${C.ink}" stroke-opacity=".3" stroke-width="2"/>` + tx(lx(k), m.t - 16, t, { size: 23, a: 'middle' }); });
    const key = { history: 'history', both: 'both_high', forecast: 'forecast' };
    ks.forEach((k) => { const c = D.replay.curve[key[k]]; g += `<path d="${c.map((v, i) => (i ? 'L' : 'M') + lx(i + 1).toFixed(1) + ',' + y(v).toFixed(1)).join('')}" fill="none" stroke="${C[k]}" stroke-width="${k === 'forecast' ? 5.5 : 4}" stroke-linejoin="round" stroke-linecap="round"/>`; });
    ks.forEach((k) => [5, 18, 91].forEach((n) => { const v = D.replay.curve[key[k]][n - 1]; g += `<circle cx="${lx(n)}" cy="${y(v)}" r="8" fill="${C[k]}" stroke="#fff" stroke-width="2.5" data-t="${esc(`${NAME[k]}, ${n} a year: ${RS('both', k, n)} points, ${pc(v)} of the best list`)}"/>`; }));
    const labs = ks.map((k) => ({ k, v: D.replay.curve[key[k]][K - 1], y: y(D.replay.curve[key[k]][K - 1]) })).sort((a, b) => a.y - b.y);
    for (let i = 1; i < labs.length; i++) if (labs[i].y - labs[i - 1].y < 34) labs[i].y = labs[i - 1].y + 34;
    labs.forEach((l) => { g += tx(W - m.r + 14, l.y + 9, `${NAME[l.k]} ${pc(l.v)}`, { size: 25, fill: l.k === 'history' ? C.dim : C.ink }); });
    return card(svg(W, H, g));
  };
  ART.five = () => {
    const W = 968, H = 884, ks = ['history', 'both', 'forecast'], yrs = [2020, 2021, 2022, 2023, 2024, 2025];
    const val = (k, yr) => D.replay.year.find((r) => r.year === yr && r.method === KEY[k] && r.sites_per_year === 5).points;
    const mxv = Math.ceil(Math.max(...ks.flatMap((k) => yrs.map((yr) => val(k, yr)))) / 10) * 10;
    const m = { l: 60, r: 290, t: 130, b: 80 }, iw = W - m.l - m.r, ih = H - m.t - m.b, X = (i) => m.l + 30 + i * (iw - 60) / 5, Y = (v) => m.t + (1 - v / mxv) * ih;
    let g = tx(0, 30, 'School-hour points at the five sites picked each year', { size: 25, fill: C.dim }) + legend(0, 74, ['history', 'both', 'forecast']);
    for (let v = 0; v <= mxv; v += 10) g += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="${C.line}" stroke-width="2"/>` + tx(m.l - 12, Y(v) + 8, v, { size: 23, fill: C.dim, a: 'end' });
    const xm = (X(2) + X(3)) / 2;
    g += `<line x1="${xm}" x2="${xm}" y1="${m.t - 10}" y2="${H - m.b}" stroke="${C.ink}" stroke-opacity=".3" stroke-width="2" stroke-dasharray="6 7"/>` + tx(xm - 14, m.t - 18, 'Refit each year', { size: 22, fill: C.dim, a: 'end' }) + tx(xm + 14, m.t - 18, 'Hold-out', { size: 22, fill: C.dim });
    yrs.forEach((yr, i) => { g += tx(X(i), H - m.b + 36, yr, { size: 23, fill: C.dim, a: 'middle' }); });
    ks.forEach((k) => { g += `<path d="${yrs.map((yr, i) => (i ? 'L' : 'M') + X(i) + ',' + Y(val(k, yr))).join('')}" fill="none" stroke="${C[k]}" stroke-width="${k === 'forecast' ? 5 : 4}" stroke-linejoin="round" stroke-linecap="round"/>`; });
    ks.forEach((k) => yrs.forEach((yr, i) => {
      const L = D.replay.picks5.filter((r) => r.year === yr && r.method === KEY[k]).sort((a, b) => a.position - b.position);
      const t = `${NAME[k]}, ${yr}: ${val(k, yr)} points. ` + L.map((r) => `${tc(r.school)}, ${tc(r.street)} ${r.points}`).join('; ');
      g += `<circle cx="${X(i)}" cy="${Y(val(k, yr))}" r="9" fill="${C[k]}" stroke="#fff" stroke-width="3" data-t="${esc(t)}"/>`;
    }));
    const x2 = W - m.r + 60; g += tx(x2, m.t + 10, 'Six years', { size: 24, fill: C.dim });
    ['history', 'both', 'forecast'].forEach((k, j) => { const y0 = m.t + 110 + j * 190; g += `<line x1="${x2}" x2="${W}" y1="${y0 - 76}" y2="${y0 - 76}" stroke="${C[k]}" stroke-width="5"/>` + tx(x2, y0 + 10, RS('both', k, 5), { size: 84 }) + tx(x2, y0 + 50, NAME[k], { size: 24, fill: C.dim }); });
    return card(svg(W, H, g));
  };
  ART.y2026 = () => {
    const MW = 560, MH = 720, m = fitMap(MW, MH, 6), rev = D.lists.review.map((u) => idx[u]);
    let g = m.land(C.land) + m.dots(2.1, C.dot);
    rev.forEach((i) => { const [x, y] = m.at(i), t = `Review #${D.lists.review.indexOf(U.id[i]) + 1}: ${tc(U.school[i])}, ${tc(U.street[i])}${U.cam[i] ? ', corridor cameras' : ''}`;
      g += U.cam[i] ? `<circle cx="${x}" cy="${y}" r="7" fill="#fff" stroke="${C.ink}" stroke-width="3.5" data-t="${esc(t)}"/>` : `<circle cx="${x}" cy="${y}" r="7.5" fill="${C.ink}" stroke="#fff" stroke-width="2" data-t="${esc(t)}"/>`; });
    const pts = spread(skip5.map((r) => { const [x, y] = m.at(idx[r.unit_id]); return { x, y, n: r.position, t: `${tc(r.school)}, ${tc(r.street)}` }; }), 44);
    g += markers(pts, 20, COLOR.lime, C.ink, C.ink);
    const list = skip5.map((r) => `<li><i class="pick">${r.position}</i><div><b>${esc(tc(r.school))}</b><span>${esc(tc(r.street))} · review #${r.review_rank} · count #${r.history_rank}${r.pilot ? ' · <em>pilot zone</em>' : ''}</span></div></li>`).join('');
    return `<div class="mapcard wide rise"><div class="hd lg" style="--i:0"><span><i class="d"></i>Review list, top ${rev.length}</span><span><i class="r"></i>Has corridor cameras</span><span><i class="p">1</i>Camera candidate</span></div>
      <div class="map" style="--i:1">${svg(MW, MH, g)}</div><ol class="big" style="--i:2">${list}</ol></div>`;
  };
  ART.errors = () => {
    const M3 = ['history', 'forecast', 'both'];
    const strip = (y, label, vals, max) => {
      const x0 = 300, x1 = 900, X = (v) => x0 + v / max * (x1 - x0);
      let s = tx(0, y + 10, label, { size: 30 }) + `<line x1="${x0}" x2="${x1}" y1="${y}" y2="${y}" stroke="${C.line}" stroke-width="2"/>`;
      vals.forEach(([k, v], j) => { const dy = (j - 1) * 28; s += `<circle cx="${X(v)}" cy="${y + dy}" r="12" fill="${C[k]}" stroke="#fff" stroke-width="3" data-t="${esc(`${NAME[k]}: ${pc(v, 1)}`)}"/>`; if (k === 'forecast') s += tx(X(v) + 22, y + dy + 9, pc(v, 1), { size: 24, w: 700 }); });
      return s;
    };
    const axis = (y, max, step) => { let s = ''; for (let v = 0; v <= max + 1e-9; v += step) s += tx(300 + v / max * 600, y, pc(v), { size: 22, fill: C.dim, a: 'middle' }); return s; };
    let g = legend(0, 34, ['history', 'forecast', 'both']) + tx(0, 104, 'Crash-free streets that were flagged (false alarms)', { size: 28, fill: C.dim });
    [['Low income', 'Low income'], ['High income', 'High income']].forEach(([gname, l], i) => { g += strip(180 + i * 110, l, M3.map((k) => [k, EQ(k, 'income', gname).false_alarm_rate]), 0.06); });
    g += axis(400, 0.06, 0.02);
    g += tx(0, 494, 'Crash streets that were flagged (caught)', { size: 28, fill: C.dim });
    [['District K-8', 'District K-8'], ['District high', 'District high'], ['Charter', 'Charter'], ['Private / parochial', 'Private']].forEach(([gname, l], i) => { g += strip(566 + i * 82, l, M3.map((k) => [k, EQ(k, 'school type', gname).caught_rate]), 0.4); });
    g += axis(884, 0.4, 0.1);
    return card(svg(968, 884, g));
  };
  ART.safe = () => `<dl class="rows rise"><div style="--i:0"><dt>Refit, publish</dt><dd>Every year: list, code, inputs</dd></div><div style="--i:1"><dt>Count beside it</dt><dd>Disagreements go to field review</dd></div><div style="--i:2"><dt>Label cameras</dt><dd>Record when each one starts</dd></div><div style="--i:3"><dt>Warn first</dt><dd>Fines pay for permanent traffic calming</dd></div><div style="--i:4"><dt>Report who</dt><dd>Income mix each year; K-8 review slots</dd></div></dl>`;
  ART.data = () => `<dl class="rows sm rise"><div style="--i:0"><dt>Crashes</dt><dd>OpenDataPhilly and OTIS, 2013–2025, 106,698 records</dd></div><div style="--i:1"><dt>Places</dt><dd>School parcels, street centerlines, speed limits, signals</dd></div><div style="--i:2"><dt>People</dt><dd>SEPTA bus ridership 2019; ACS 2019–23 by tract</dd></div><div style="--i:3"><dt>Methods</dt><dd>Poisson, year fixed effects, temporal lags, spatial CV, Moran's I</dd></div><div style="--i:4"><dt>Code and report</dt><dd>github.com/DOGZzl1xy/ppa_final, branch main</dd></div><div style="--i:5"><dt>Rule and US figures</dt><dd>OTIS school-zone memo, March 2025; NHTSA DOT HS 813 811</dd></div></dl>`;
  ART.checks = () => {
    const A = Object.fromEntries(D.acc.map((r) => [r.outcome, r])), yr = (o) => [2023, 2024, 2025].map((y) => D.annual.find((r) => r.fit === 'fixed' && r.year === y && r.outcome === o).AUC.toFixed(2)).join(' → ');
    const conf = D.conf.filter((r) => r.share_flagged === 0.05), O = ['ped', 'spd', 'ksi'];
    const r = [['Out of time', `AUC ${O.map((o) => A[o].AUC.toFixed(2)).join(', ')}`, `MAE ${Math.min(...O.map((o) => A[o].MAE)).toFixed(2)}–${Math.max(...O.map((o) => A[o].MAE)).toFixed(2)} crashes a street-year`],
      ['District held out', `AUC ${cvAUC.map((v) => v.toFixed(2)).join(', ')}`, 'Ten council districts, one at a time'],
      ["Moran's I", `p ${D.moran.map((x) => x.p_value.toFixed(2)).join(', ')}`, 'No clustering in the errors'],
      ['Year by year', `Speeding AUC ${yr('spd')}`, 'One reason to refit every year'],
      ['Top 5% screen', `Caught ${O.map((o) => pc(conf.find((x) => x.outcome === o).sensitivity)).join(', ')}`, 'A narrow list misses most crash streets'],
      ['Calibration', `Top decile ${topDec.predicted.toFixed(2)} vs ${topDec.observed.toFixed(2)}`, 'Forecast against observed points']];
    return `<div class="grid6 rise"><div class="top" style="grid-template-columns:1fr 1.25fr 1.25fr"><span>Check</span><span>Result, ped · spd · KSI</span><span>Reading</span></div>` + r.map(([a, b, c], i) => `<div style="--i:${i};grid-template-columns:1fr 1.25fr 1.25fr"><b style="font-size:34px">${a}</b><span>${esc(b)}</span><span style="color:var(--dim)">${esc(c)}</span></div>`).join('') + '</div>';
  };
  ART.calibration = () => {
    const W = 968, H = 884, m = { l: 110, r: 40, t: 90, b: 100 }, lo = 0.03, hi = 2.5, L = (v) => Math.log(v / lo) / Math.log(hi / lo);
    const X = (v) => m.l + L(v) * (W - m.l - m.r), Y = (v) => H - m.b - L(v) * (H - m.t - m.b);
    let g = tx(0, 30, 'School-hour points a street-year, by forecast decile, 2023–25', { size: 25, fill: C.dim });
    [0.05, 0.1, 0.2, 0.5, 1, 2].forEach((v) => { g += `<line x1="${X(v)}" x2="${X(v)}" y1="${m.t}" y2="${H - m.b}" stroke="${C.line}" stroke-width="2"/><line x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="${C.line}" stroke-width="2"/>` + tx(X(v), H - m.b + 34, v, { size: 23, fill: C.dim, a: 'middle' }) + tx(m.l - 14, Y(v) + 8, v, { size: 23, fill: C.dim, a: 'end' }); });
    g += `<line x1="${X(lo)}" y1="${Y(lo)}" x2="${X(hi)}" y2="${Y(hi)}" stroke="${C.ink}" stroke-opacity=".35" stroke-width="2.5" stroke-dasharray="7 8"/>`;
    g += tx(m.l + (W - m.l - m.r) / 2, H - 20, 'Forecast (log scale)', { size: 24, fill: C.dim, a: 'middle' }) + `<text transform="translate(26 ${(m.t + H - m.b) / 2}) rotate(-90)" font-size="24" fill="${C.dim}" text-anchor="middle">Observed</text>`;
    D.cal.forEach((r) => { g += `<circle cx="${X(r.predicted)}" cy="${Y(r.observed)}" r="13" fill="${C.forecast}" stroke="#fff" stroke-width="3" data-t="${esc(`Decile ${r.decile}: forecast ${r.predicted.toFixed(2)}, observed ${r.observed.toFixed(2)}`)}"/>`; });
    g += tx(X(topDec.predicted) - 24, Y(topDec.observed) + 9, 'Top 10%', { size: 25, a: 'end' });
    return card(svg(W, H, g));
  };

  /* ── build ── */
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const layer = (t) => { const l = el('i'); l.style.background = COLOR[t]; $('wash').append(l); return l; };
  layer(SLIDES[0].t).style.opacity = 1;
  $('arts').append(el('div', 'frame'));
  SLIDES.forEach((S, i) => {
    S.wash = i ? layer(S.t) : null;
    const s = (S.el = el('section', 'slide' + (S.cover ? ' cover' : ''))), h = el('h1'), title = S.h.replace('\n', ' ');
    s.setAttribute('aria-label', title); s.setAttribute('aria-roledescription', 'slide');
    let k = 0; [...S.h].forEach((c) => { if (c === '\n') { h.append(el('br')); return; } const o = el('span', 'ch'), q = el('span', '', c === ' ' ? '\u00a0' : c); q.style.animationDelay = `${k++ * 32}ms`; o.append(q); h.append(o); });
    const p = el('p', '', S.p); p.style.setProperty('--n', 1);
    s.append(h, p);
    if (S.s) { const st = el('div', 'stats'); S.s.forEach(([b, t], j) => { const d = el('div'); d.style.setProperty('--n', j + 2); d.append(el('b', '', b), el('span', '', t)); st.append(d); }); s.append(st); }
    if (S.team) { const tm = el('div', 'team'); TEAM.forEach((n, j) => { const d = el('div', '', n); d.style.setProperty('--n', j + 2); tm.append(d); }); const sm = el('small', '', 'MUSA 5080 · Public Policy Analytics · December 2026'); sm.style.setProperty('--n', 6); tm.append(sm); s.append(tm); }
    $('words').append(s);
    S.art = el('div', `art a-${S.id}`); S.art.innerHTML = ART[S.id] ? ART[S.id]() : ''; $('arts').append(S.art);
  });

  /* ── the stage fits the screen: 16:9 across, stacked when tall ── */
  const stage = $('stage'); let SCALE = 1;
  const lineW = (h) => { let best = 0, cur = 0; for (const c of h.children) { if (c.tagName === 'BR') { best = Math.max(best, cur); cur = 0; } else cur += c.offsetWidth; } return Math.max(best, cur); };
  function fit() {
    for (const S of SLIDES) for (const e of S.el.querySelectorAll('h1, .stats b')) {
      e.style.fontSize = ''; const w = e.tagName === 'H1' ? S.el.clientWidth : e.parentElement.clientWidth, sw = e.tagName === 'H1' ? lineW(e) : e.offsetWidth;
      if (w && sw > w) e.style.fontSize = `${parseFloat(getComputedStyle(e).fontSize) * w / sw * 0.985}px`;
    }
  }
  function size() {
    const tall = innerHeight > innerWidth * 1.1; stage.classList.toggle('portrait', tall);
    SCALE = Math.min(innerWidth / (tall ? 1080 : 1920), innerHeight / (tall ? 1920 : 1080)); stage.style.setProperty('--s', SCALE); fit();
  }

  /* ── every digit rolls to its place on its own reel ── */
  function tumble(b, wait) {
    const t = b.firstChild, host = b.parentElement;
    if (calm.matches || b._reels || !t || !/\d/.test(t.data)) return;
    const cs = getComputedStyle(b), at = host.getBoundingClientRect(), r = document.createRange(), over = el('em', 'digits'), going = [];
    over.setAttribute('aria-hidden', 'true'); Object.assign(over.style, { fontSize: cs.fontSize, letterSpacing: cs.letterSpacing });
    let k = 0;
    for (let i = 0; i < t.data.length; i++) {
      const c = t.data[i]; if (c === ' ') continue;
      r.setStart(t, i); r.setEnd(t, i + 1);
      const q = r.getBoundingClientRect(), one = el('u'); if (!q.width) continue;
      const L = (q.left - at.left) / SCALE - host.clientLeft, T = (q.top - at.top) / SCALE - host.clientTop, Wd = q.width / SCALE, Hd = q.height / SCALE;
      Object.assign(one.style, { left: `${L}px`, top: `${T}px`, width: `${Wd + 2}px`, height: `${Hd}px`, lineHeight: `${Hd}px` });
      if (/\d/.test(c)) {
        const reel = el('i'), rows = 10 + +c; reel.textContent = Array.from({ length: rows + 1 }, (_, j) => j % 10).join('\n'); one.append(reel);
        going.push(reel.animate([{ transform: 'none' }, { transform: `translateY(${-rows * Hd}px)` }], { duration: 1000 + k * 110, delay: wait + k * 30, easing: 'cubic-bezier(.22, .75, .18, 1)', fill: 'both' }).finished); k++;
      } else one.textContent = c;
      over.append(one);
    }
    b._reels = over; host.append(over); b.style.webkitTextFillColor = 'transparent';
    Promise.all(going).catch(() => {}).then(() => { over.remove(); b._reels = null; b.style.webkitTextFillColor = ''; });
  }
  const still = (s) => s.querySelectorAll('.stats b').forEach((b) => { if (b._reels) { b._reels.remove(); b._reels = null; b.style.webkitTextFillColor = ''; } });

  /* ── dots, each naming its slide on hover ── */
  const pager = $('pager'), tag = el('div', 'tag');
  const dots = SLIDES.map((S, i) => { const b = el('button'); b.setAttribute('aria-label', `${i + 1}: ${S.h.replace('\n', ' ')}`); if (S.back && !SLIDES[i - 1].back) b.classList.add('gap'); b.addEventListener('click', () => turn(i)); pager.append(b); return b; });
  pager.append(tag);
  let tagAt = -1;
  function showTag(i) {
    const S = SLIDES[i], b = dots[i]; tagAt = i;
    tag.innerHTML = `<em>${String(i + 1).padStart(2, '0')}</em>${esc(S.h.replace('\n', ' '))}${S.back ? '<small>backup</small>' : ''}`;
    tag.classList.toggle('cur', i === at); tag.classList.add('on');
    const c = b.offsetLeft + b.offsetWidth / 2, w = tag.offsetWidth; tag.style.left = `${Math.max(c, w / 2 - 44)}px`; tag.style.setProperty('--c', `${c - Math.max(c, w / 2 - 44)}px`);
  }
  const hideTag = () => { tag.classList.remove('on'); tagAt = -1; };
  dots.forEach((b, i) => { b.addEventListener('pointerenter', () => showTag(i)); b.addEventListener('focus', () => showTag(i)); b.addEventListener('blur', hideTag); });
  pager.addEventListener('pointerleave', hideTag);

  /* ── turning ── */
  let at = -1;
  const notes = $('notes');
  function paint(t) { $('deck').dataset.theme = t; document.querySelector('meta[name=theme-color]').content = COLOR[t]; document.body.style.backgroundColor = COLOR[t]; }
  function turn(i) {
    i = Math.max(0, Math.min(N - 1, i)); if (i === at) return;
    const was = at; at = i; const S = SLIDES[i];
    stage.classList.toggle('same', was >= 0 && !!S.grp && SLIDES[was].grp === S.grp);
    SLIDES.forEach((q, j) => { q.el.classList.toggle('on', j === i); q.art.classList.toggle('on', j === i); q.el.setAttribute('aria-hidden', String(j !== i)); if (q.wash) q.wash.style.opacity = i >= j ? 1 : 0; dots[j].classList.toggle('on', j === i); dots[j].setAttribute('aria-current', j === i ? 'true' : 'false'); });
    if (was >= 0) still(SLIDES[was].el);
    paint(S.t); hideTip(); if (tagAt >= 0) tag.classList.toggle('cur', tagAt === i);
    notes.innerHTML = `<b>${i + 1} / ${N} · ${esc(S.h.replace('\n', ' '))}</b>${esc(S.say)}`;
    S.el.querySelectorAll('.stats b').forEach((b, k) => tumble(b, 240 + k * 90));
    try { history.replaceState(null, '', `#${S.id}`); } catch (e) {}
  }

  /* ── a page a gesture ── */
  let last = 0, sizeW = 0, held = false, low = 0, upn = 0, turned = 0;
  window.addEventListener('wheel', (e) => {
    e.preventDefault(); if (e.ctrlKey) return;
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY, m = Math.abs(d) * (e.deltaMode ? 30 : 1), now = performance.now(), gap = now - last;
    if (gap > 400 || (gap > 140 && m >= sizeW)) held = false;
    last = now; sizeW = m;
    if (held) { if (m < low) { low = m; upn = 0; } else if (m > low * 1.6 + 8) upn++; if (now - turned > 520 && upn >= 2) held = false; else return; }
    if (m < 6 || now - turned < 260) return;
    held = true; low = 1e9; upn = 0; turned = now; turn(at + (d > 0 ? 1 : -1));
  }, { passive: false });
  let f = null;
  window.addEventListener('touchstart', (e) => { const t = e.touches[0]; f = e.touches.length === 1 && !e.target.closest('.pager,.notes') ? { x: t.clientX, y: t.clientY } : null; }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (e.target.closest('.notes')) return; if (e.cancelable) e.preventDefault(); if (!f) return;
    const t = e.touches[0], dx = t.clientX - f.x, dy = t.clientY - f.y, d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    if (Math.abs(d) > 38) { f = null; turn(at + (d < 0 ? 1 : -1)); }
  }, { passive: false });
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.repeat) { e.preventDefault(); return; }
    const d = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, Enter: 1, ' ': e.shiftKey ? -1 : 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1, Backspace: -1 }[e.key];
    if (d) { e.preventDefault(); turn(at + d); } else if (e.key === 'Home') turn(0); else if (e.key === 'End') turn(N - 1);
    else if (e.key === 'n' || e.key === 'N') notes.hidden = !notes.hidden;
    else if (e.key === 'f' || e.key === 'F') { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); } catch (err) {} }
  });

  /* ── a tip for what a chart can't print ── */
  const tip = $('tip');
  function hideTip() { tip.hidden = true; }
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('[data-t]'); if (!t) return;
    tip.textContent = t.dataset.t; tip.hidden = false;
    const r = tip.getBoundingClientRect(); let x = e.clientX + 14, y = e.clientY + 14;
    if (x + r.width > innerWidth - 8) x = e.clientX - r.width - 14; if (y + r.height > innerHeight - 8) y = e.clientY - r.height - 14;
    tip.style.left = Math.max(8, x) + 'px'; tip.style.top = Math.max(8, y) + 'px';
  });
  document.addEventListener('pointerout', (e) => { if (e.target.closest('[data-t]')) hideTip(); });

  const fromHash = () => { const h = location.hash.slice(1), id = h === 'today' ? 'cleaning' : h, i = SLIDES.findIndex((S) => S.id === id); return i >= 0 ? i : (parseInt(h, 10) || 1) - 1; };
  window.addEventListener('hashchange', () => turn(fromHash()));
  window.addEventListener('resize', size);
  size(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  turn(fromHash());
})();
