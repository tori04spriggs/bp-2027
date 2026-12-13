/*countdown/clock, dates */
/*UPDATE COMMENTS ___________________________ */
(function () {
    // C = the settings from config.js; BD = the shared toolbox every file adds to
    const C = window.BDAY, BD = window.BD = window.BD || {};
    // $('#id') finds one element on the page
    const $ = (s, r) => (r || document).querySelector(s);
    // $$('.class') finds all matching elements, as a list
    const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
    // Makes text safe to put inside HTML (so a quote or < can't break the page)
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    // Share those helpers with the other files
    BD.$ = $; BD.$$ = $$; BD.esc = esc;
    // Shortcut to the paper's name and tagline
    const P = C.paper || {};

    /* ---------- storage ---------- */

    const KEY = 'bt' + C.year + '_';

    BD.KEY = KEY;

    BD.store = {

        get(k, d) { try { const v = localStorage.getItem(KEY + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },

        set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) { } }
    };

    const store = BD.store;

    /* ---------- clock  ---------- */

    const qs = new URLSearchParams(location.search);

    let offset = 0;

    if (qs.get('now')) { const t = new Date(qs.get('now')); if (!isNaN(t)) offset = t - Date.now(); }

    BD.now = () => new Date(Date.now() + offset);

    //when the countdown ends
    const unlockAt = new Date(C.unlockAt);
    const sentAt = C.sentAt ? new Date(C.sentAt) : new Date(unlockAt - 3 * 864e5);
    const tz = C.timeZone || 'America/New_York';

    BD.tz = tz;

    const ampm = s => s.replace(/\s?AM/, ' a.m.').replace(/\s?PM/, ' p.m.');

    BD.fmtTime = d => ampm(d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: tz }));
    BD.fmtDay = d => d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', timeZone: tz });
    BD.fmtLong = d => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: tz });
    BD.fmtDate = d => d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: tz });

    const at = (date, time) => new Date(date + 'T' + (time || '00:00') + ':00' + (C.utcOffset || '-05:00'));

    BD.fill = s => String(s).replace(/\{name\}/g, C.name).replace(/\{age\}/g, C.age);

    /* ---------- masthead text ---------- */

    function paintToday() { const t = BD.now(); $$('[data-today]').forEach(e => e.textContent = BD.fmtLong(t)); }

    function mast() {

        $$('[data-paper]').forEach(e => e.textContent = P.name || 'The Birthday Post');
        $$('[data-tagline]').forEach(e => e.textContent = P.tagline || '');
        $$('[data-weather]').forEach(e => e.textContent = P.weather || '');
        document.title = P.name || 'The Birthday Post';
        paintToday();
    }

    mast();

    setInterval(paintToday, 60000);

    /* ----------    screens   ---------- */

    BD.screen = null;

    function show(id) { $$('.screen').forEach(s => s.classList.toggle('on', s.id === id)); BD.screen = id; window.scrollTo(0, 0); }

    /* ---------- 1. COUNTDOWN ---------- */
    function countdown() {
        show('countdown');
        const tips = ['Developing: four days of plans, revealed one at a time.', 'Still under embargo: the where. Not under embargo: bring good shoes.', 'Coming up: a crossword, a cake and a lot of numbers.', 'Weather: cold outside. Warm inside. Bring layers.'];
        let ti = 0; const tip = $('#cdTip'); tip.textContent = tips[0];
        $('#cdWhen').textContent = BD.fmtLong(unlockAt) + ' · ' + BD.fmtTime(unlockAt);
        const pad = n => String(n).padStart(2, '0');
        let timer = 0, tipT = 0;
        const upd = () => {
            const ms = unlockAt - BD.now();
            if (ms <= 0) { stop(); return; }
            const s = Math.floor(ms / 1000);
            $('#cdD').textContent = pad(Math.floor(s / 86400)); $('#cdH').textContent = pad(Math.floor(s % 86400 / 3600));
            $('#cdM').textContent = pad(Math.floor(s % 3600 / 60)); $('#cdS').textContent = pad(s % 60);
        };

        const start = () => { clearInterval(timer); clearInterval(tipT); upd(); timer = setInterval(upd, 1000); tipT = setInterval(() => { tip.style.opacity = 0; setTimeout(() => { ti = (ti + 1) % tips.length; tip.textContent = tips[ti]; tip.style.opacity = 1; }, 400); }, 6000); };
        const stop = () => { clearInterval(timer); clearInterval(tipT); document.removeEventListener('visibilitychange', vis); };
        const vis = () => { if (document.hidden) { clearInterval(timer); clearInterval(tipT); } else start(); };   // nothing runs while her phone is locked

        document.addEventListener('visibilitychange', vis);

        BD._stopCountdown = stop;
        // G
        o
        start();
    }

    /* ---------- boot ---------- */
    //shows the countdown
    countdown();
})();
