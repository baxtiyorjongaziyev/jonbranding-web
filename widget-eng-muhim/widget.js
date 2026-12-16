const M = Modifier, P = ColorProvider;
const K = { ground: P("#FFFFFF", "#1F1F1F"), ink: P("#191919", "#EFEFEF"), soft: P("#595959", "#B7B7B7"), box: P("#EFEFEF", "#333333"), accent: P("#191919", "#EFEFEF"), onAccent: P("#FFFFFF", "#1F1F1F"), track: P("#D8D8D8", "#424242"), band: P("#EEEEEE", "#2C2C2C"), markOnBand: P("#191919", "#EFEFEF") };
const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const heroSize = (value, room, most = 34) => [48, 34, 28].find(s => s <= most && [...String(value)].reduce((w, c) => w + (/[a-z .,:]/.test(c) ? 0.52 : c > '⹿' ? 1 : 0.6), 0) * s <= room * 0.92) ?? 20;
const disc = (icon, says, onClick, fill, ink, m = M, size = 40, enabled = true) => FilledIconButton(m.size(size), { onClick, enabled, colors: IconButtonDefaults.filledIconButtonColors({ containerColor: fill, contentColor: ink }) }, Icon(icon, M.size(20), { bold: true, contentDescription: says }));
const pill = (text, onClick, fill, ink, m = M, high = 40) => Button(m.height(high), { onClick, shape: CircleShape, colors: ButtonDefaults.buttonColors({ containerColor: fill, contentColor: ink }), contentPadding: PaddingValues({ start: 14, end: 14 }) }, say(text, 15, FontWeight.SemiBold));
const tick = (done, ring, fill, mark, says) => Box((done ? M.size(22).background(fill, CircleShape) : M.size(22).border(2, ring, CircleShape)).semantics({ contentDescription: says }), { contentAlignment: Alignment.Center }, done ? Icon("check", M.size(14), { tint: mark, bold: true }) : null);
const fits = (room, pitch, ctx) => Math.max(1, Math.floor(room / (pitch * Math.min(ctx.fontScale, 1.2)) + (ctx.fontScale > 1 ? 0.15 : 0)));
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const WEEKDAYS = ["Ya", "Du", "Se", "Ch", "Pa", "Ju", "Sh"], LETTERS = ["Y", "D", "S", "C", "P", "J", "S"];
const isFull = s => s.items.length >= 100 || unescape(encodeURIComponent(JSON.stringify(s))).length > 60000;
const middle = { verticalAlignment: Alignment.CenterVertically };

widget = {
  initialState: { items: [], next: 1, log: {} },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now, 2); },
  actions: {
    add(ctx, a) {
      if (isFull(ctx.state)) throw new Error("full");
      const text = String(a?.text ?? "").trim();
      if (!text) throw new Error("empty");
      ctx.state.items = [...ctx.state.items, { id: ctx.state.next++, text, done: false }];
    },
    toggle(ctx, a) {
      const it = ctx.state.items.find(i => i.id === a.id);
      if (!it) return;
      const today = dayOf(ctx.now, ctx.timeZone), log = {};
      for (const d in ctx.state.log ?? {}) if (+d > today - 60) log[d] = ctx.state.log[d];
      log[today] = Math.max(0, (log[today] ?? 0) + (it.done ? -1 : 1));
      ctx.state.log = log;
      ctx.state.items = ctx.state.items.map(i => (i.id === a.id ? { ...i, done: !i.done } : i));
    },
    reset(ctx) { ctx.state.items = ctx.state.items.filter(i => !i.done); },
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, E = edge(ctx), wide = ctx.size === "wide", flat = H < 160, list = ctx.state.items;
    const n = list.length, got = list.filter(i => i.done).length, left = n - got, full = isFull(ctx.state), allDone = n > 0 && left === 0;
    const boxed = wide && W >= 300, headW = wide ? (boxed ? Math.round(W * 0.45) : 136) : W, room = headW - 2 * E;
    const fit = (t, s, r) => [...t].length * 0.58 * s <= r * 0.92;
    const add = disc("add", full ? "To'la" : "Ish qo'shish", action("add"), K.accent, K.onAccent, M, 40, !full);
    const listW = wide ? W - headW - (boxed ? 46 : E) : W - 2 * E, narrow = listW < 120, rs = narrow ? 13 : 15;
    const row = (i, it, k, lines) => Row(M.fillMaxWidth().fillParentMaxHeight(1 / k).toggleable(it.done, action("toggle", { id: it.id })), { horizontalArrangement: Arrangement.spacedBy(narrow ? 8 : 12), ...middle },
      tick(it.done, K.soft, K.accent, K.onAccent, (it.done ? "Bajarildi, " : "Bajarilmagan, ") + (i + 1) + "/" + n), say(it.text.slice(0, 120), rs, FontWeight.Medium, it.done ? K.soft : K.ink, M.weight(1), { maxLines: lines }));
    const rows = (m, inner) => { const lines = inner < 44 || flat ? 1 : 2, k = Math.min(n, fits(inner, lines > 1 ? 48 : 36, ctx)); return LazyColumn(m, itemsIndexed(list, { key: (i, it) => it.id }, (i, it) => row(i, it, k, lines))); };

    if (flat) return Surface({ color: K.ground, contentColor: K.ink }, Row(M.fillMaxSize().padding({ horizontal: E, vertical: 12 }), { horizontalArrangement: Arrangement.spacedBy(8), ...middle },
      n ? rows(M.weight(1).fillMaxHeight(), H - 24) : say("Reja bo'sh", 17, FontWeight.Bold, K.ink, M.weight(1)), allDone ? disc("arrowCounterClockwise", "Bajarilganlarni tozalash", action("reset"), K.track, K.ink, M, 40) : null, add));

    const tight = !wide && H < 190, high = H >= 280;
    const hs = heroSize("12 ta qoldi", room, tight ? 20 : 34), hh = hs <= 20 ? 32 : 42;
    const reset = disc("arrowCounterClockwise", "Bajarilganlarni tozalash", action("reset"), K.track, K.ink, M, hs <= 20 ? 32 : 40);
    const doneWord = allDone ? ["Hammasi bajarildi", "Bajarildi", "Tayyor"].find(t => fit(t, hs, room - 48)) : null;
    const emptyWord = ["Reja bo'sh"].find(t => fit(t, hs, room)) ?? "Bo'sh";
    const heroRow = Row(M.fillMaxWidth().height(hh), middle,
      allDone && !doneWord ? pill("Tozalash", action("reset"), K.accent, K.onAccent, M.fillMaxWidth(), Math.min(40, hh))
        : [say(!n ? emptyWord : allDone ? doneWord : left + " ta qoldi", hs, FontWeight.Bold, K.ink, M.weight(1)), allDone ? reset : null]);
    const labelRow = Row(M.fillMaxWidth().height(40), middle, say(full ? "To'la" : room < 130 ? "Muhim" : "Eng muhim", 15, FontWeight.Normal, K.soft, M.weight(1)), add);
    const level = Box(M.fillMaxWidth().height(14).background(K.band).semantics({ contentDescription: n + " tadan " + got + " tasi bajarildi" }), { contentAlignment: Alignment.CenterStart },
      Box(M.fillMaxHeight().fillMaxWidth(Math.max(0.06, n ? got / n : 0)).background(K.markOnBand)));
    const today = dayOf(ctx.now, ctx.timeZone), log = ctx.state.log ?? {}, week = daysFrom(today - 6, 7), top = Math.max(1, ...week.map(d => log[d] ?? 0)), names = room < 150 ? LETTERS : WEEKDAYS;
    const strip = Row(M.fillMaxWidth().height(48).semantics({ contentDescription: "Oxirgi 7 kunda bajarilgan ishlar" }), { verticalAlignment: Alignment.Bottom }, week.map(d => { const v = log[d] ?? 0, now = d === today;
      return Column(M.weight(1), { horizontalAlignment: Alignment.CenterHorizontally, verticalArrangement: Arrangement.spacedBy(4) },
        Box(M.size(10, Math.max(10, Math.round(v / top * 28))).background(v > 0 || now ? K.accent : K.track, CircleShape)),
        say(names[partsOf(d).weekday], 13, now ? FontWeight.Bold : FontWeight.Normal, now ? K.ink : K.soft)); }));
    const g1 = tight ? 0 : 4, padTop = tight ? 4 : 8, padBottom = 8;
    const headCol = Column((wide ? M.fillMaxHeight() : M.fillMaxWidth()).width(headW).padding({ horizontal: E, top: E }), labelRow, Spacer(M.height(g1)), heroRow, high ? [Spacer(M.height(12)), strip] : null);
    const bodyH = H - E - 40 - g1 - hh - (high ? 60 : 0) - padTop - padBottom - 14;
    const empty = m => (!wide && bodyH < 90
      ? Box(m, { contentAlignment: Alignment.TopStart }, say(tight ? "Nima muhim?" : "Bugun nima muhim?", 13, FontWeight.Normal, K.soft, M, { maxLines: tight ? 1 : 2 }))
      : Column(m.background(K.box, RoundedCornerShape(16)).padding(12), { verticalArrangement: Arrangement.spacedBy(8, Alignment.CenterVertically), horizontalAlignment: Alignment.CenterHorizontally },
        Icon("checklist", M.size(20), { tint: K.ink }), say("Bugun nima muhim?", rs, FontWeight.Medium, K.ink, M, { maxLines: 2, textAlign: TextAlign.Center })));

    if (wide) return Surface({ color: K.ground, contentColor: K.ink }, Column(M.fillMaxSize(), Row(M.weight(1).fillMaxWidth(), headCol,
      n ? rows(boxed ? M.weight(1).fillMaxHeight().padding({ end: 16, top: 16, bottom: 12 }).background(K.box, RoundedCornerShape(16)).padding({ horizontal: 14, vertical: 4 }) : M.weight(1).fillMaxHeight().padding({ end: E, top: 12, bottom: 8 }), H - 14 - (boxed ? 36 : 20))
        : empty(M.weight(1).fillMaxHeight().padding({ end: 16, top: 16, bottom: 12 }))), level));
    return Surface({ color: K.ground, contentColor: K.ink }, Column(M.fillMaxSize(), headCol,
      n ? rows(M.weight(1).padding({ horizontal: E, top: padTop, bottom: padBottom }), bodyH)
        : empty(M.weight(1).fillMaxWidth().padding({ horizontal: bodyH < 90 ? E : 16, top: padTop, bottom: bodyH < 90 ? padBottom : 12 })), level));
  },
};
