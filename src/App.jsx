import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { COUNTRY_DATA, BREAKDOWN, SERVICIOS, EFECTIVIDAD } from './data.js';
import {
  ORDER, FLAG, NAME, TABS, Icons,
  ARRIVAL_BANNER, DEPARTURE_BANNER,
  ENTRADA_CARDS, SALIDA_CARDS, ENTRADA_METRIC, SALIDA_METRIC, SERVICIOS_ROWS,
} from './config.jsx';
import './App.css';

const ROWS = COUNTRY_DATA.rows;
const CARDS = COUNTRY_DATA.cards;

/* ---------- helpers de lógica (portados del prototipo) ---------- */

// color del segmento atrasado: solo por % de atraso
function strictColor(atras, atrasH) {
  if (atrasH === 0 || atras === 0) return 'success';
  return atras > 40 ? 'danger' : 'warning';
}

function efecColor(pct) {
  if (pct >= 85) return 'var(--success)';
  if (pct >= 60) return 'var(--warning)';
  return 'var(--danger-fg)';
}

const esc = (s) => String(s);

// datos de una fila según la vista (país o "todos")
function rowData(mid, country) {
  const rec = ROWS[mid];
  if (!rec) return null;
  if (country === 'todos') {
    const c = rec.cons;
    const atrasPct = Math.round((c.atras_h * 100) / c.total);
    return { total: c.total, ontime: 100 - atrasPct, atras: atrasPct, atras_h: c.atras_h, ontime_h: c.total - c.atras_h };
  }
  return rec.per[country];
}

// tooltips de segmentos (verde / rojo) con explicación de SLA
function segTips(d) {
  const color = strictColor(d.atras, d.atras_h);
  const greenTip = d.ontime_h + ' de ' + d.total + ' herr. dentro del SLA (tiempo comprometido).';
  let redTip;
  if (color === 'danger') redTip = d.atras_h + ' de ' + d.total + ' herr. superaron el SLA. Atraso alto (' + d.atras + '%).';
  else redTip = d.atras_h + ' de ' + d.total + ' herr. superaron el SLA. Atraso moderado (' + d.atras + '%).';
  return { color, greenTip, redTip };
}

// cuello de botella por sección: marca la(s) fila(s) con más atrasadas
function computeBottlenecks(rowMids, country) {
  const hs = rowMids.map((mid) => {
    const d = rowData(mid, country);
    return { mid, h: d ? d.atras_h : 0 };
  });
  const maxH = Math.max(...hs.map((x) => x.h), 0);
  if (maxH <= 0) return new Set();
  return new Set(hs.filter((x) => x.h === maxH).map((x) => x.mid));
}

/* =================================================================
   Componente principal
   ================================================================= */
export default function App() {
  const [country, setCountry] = useState('todos');
  const [switching, setSwitching] = useState(false); // cross-fade

  // tooltip de segmento (manipulado por DOM directo vía tipRef)
  const tipRef = useRef(null);

  // panel comparación por país (hover) — solo en "todos"
  const [countryPanel, setCountryPanel] = useState(null); // {html-data, left, top}
  const panelRef = useRef(null);
  const panelHideTimer = useRef(null);

  // panel de efectividad (click)
  const [efecPanel, setEfecPanel] = useState(null); // {metric, left, top}
  const efecRef = useRef(null);
  const efecBlockRefs = useRef({});

  const isTodos = country === 'todos';

  // cuello de botella por sección (ENTRADA / SALIDA), recalculado por país
  const bottlenecks = useMemo(() => {
    const entrada = computeBottlenecks(
      ENTRADA_CARDS.flatMap((c) => c.rows), country
    );
    const salida = computeBottlenecks(
      SALIDA_CARDS.flatMap((c) => c.rows), country
    );
    return new Set([...entrada, ...salida]);
  }, [country]);

  /* ---------- cambio de país con cross-fade ---------- */
  const selectCountry = useCallback((c) => {
    if (switching || c === country) {
      if (c !== country) setCountry(c);
      return;
    }
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    hideCountryPanel();
    hideEfec();
    if (reduce) { setCountry(c); return; }
    setSwitching(true);
    setTimeout(() => {
      setCountry(c);
      setSwitching(false);
    }, 170);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [switching, country]);

  /* ---------- tooltip de segmento (DOM directo, sin re-render) ---------- */
  const showTip = useCallback((e, text, kind) => {
    const tipEl = tipRef.current;
    if (!tipEl) return;
    const r = e.currentTarget.getBoundingClientRect();
    tipEl.textContent = text;
    tipEl.className = kind + ' show';
    tipEl.setAttribute('aria-hidden', 'false');
    const tw = tipEl.offsetWidth, th = tipEl.offsetHeight, margin = 8;
    const cx = r.left + r.width / 2;
    let left = cx - tw / 2;
    left = Math.max(margin, Math.min(left, window.innerWidth - tw - margin));
    let top = r.top - th - 10;
    let below = false;
    if (top < margin) { top = r.bottom + 10; below = true; }
    tipEl.classList.toggle('below', below);
    const arrowX = Math.max(12, Math.min(cx - left, tw - 12)) - 5;
    tipEl.style.setProperty('--arrow-x', arrowX + 'px');
    tipEl.style.left = Math.round(left) + 'px';
    tipEl.style.top = Math.round(top) + 'px';
  }, []);

  const hideTip = useCallback(() => {
    const tipEl = tipRef.current;
    if (!tipEl) return;
    tipEl.classList.remove('show');
    tipEl.setAttribute('aria-hidden', 'true');
  }, []);

  // ocultar tooltip al hacer scroll
  useEffect(() => {
    const onScroll = () => hideTip();
    window.addEventListener('scroll', onScroll, true);
    return () => window.removeEventListener('scroll', onScroll, true);
  }, [hideTip]);

  /* ---------- panel de comparación por país ---------- */
  const hideCountryPanel = useCallback(() => setCountryPanel(null), []);

  const showCountryPanel = useCallback((anchorEl, kind, mid) => {
    if (country !== 'todos') return;
    clearTimeout(panelHideTimer.current);
    const ref = anchorEl.getBoundingClientRect();
    const pw = 320, ph = 240, m = 12, gap = 16;
    const rightSpace = window.innerWidth - ref.right - gap;
    const leftSpace = ref.left - gap;
    let left;
    if (rightSpace >= pw + m) left = ref.right + gap;
    else if (leftSpace >= pw + m) left = ref.left - gap - pw;
    else left = rightSpace >= leftSpace ? window.innerWidth - pw - m : m;
    let top = ref.top + ref.height / 2 - ph / 2;
    top = Math.max(m, Math.min(top, window.innerHeight - ph - m));
    setCountryPanel({ kind, mid, left, top });
  }, [country]);

  const scheduleHidePanel = useCallback(() => {
    panelHideTimer.current = setTimeout(hideCountryPanel, 160);
  }, [hideCountryPanel]);

  useEffect(() => {
    const onScroll = () => hideCountryPanel();
    window.addEventListener('scroll', onScroll, true);
    return () => window.removeEventListener('scroll', onScroll, true);
  }, [hideCountryPanel]);

  /* ---------- panel de efectividad ---------- */
  const hideEfec = useCallback(() => setEfecPanel(null), []);

  const toggleEfec = useCallback((metric, blockEl) => {
    setEfecPanel((cur) => {
      if (cur && cur.metric === metric) return null; // toggle cerrar
      const a = blockEl.getBoundingClientRect();
      const pw = 560, ph = 380, m = 12, gap = 16;
      const leftSpace = a.left - gap, rightSpace = window.innerWidth - a.right - gap;
      let left;
      if (leftSpace >= pw + m) left = a.left - gap - pw;
      else if (rightSpace >= pw + m) left = a.right + gap;
      else left = Math.max(m, (window.innerWidth - pw) / 2);
      let top = a.top + a.height / 2 - ph / 2;
      top = Math.max(m, Math.min(top, window.innerHeight - ph - m));
      return { metric, left, top };
    });
    hideCountryPanel();
  }, [hideCountryPanel]);

  // cerrar efectividad al hacer click fuera, scroll, o Escape
  useEffect(() => {
    const onClick = (e) => {
      if (efecPanel && efecRef.current && !efecRef.current.contains(e.target) && !e.target.closest('.efec-block')) {
        hideEfec();
      }
    };
    const onScroll = () => hideEfec();
    const onKey = (e) => {
      if (e.key === 'Escape') { hideEfec(); hideCountryPanel(); }
    };
    document.addEventListener('click', onClick);
    window.addEventListener('scroll', onScroll, true);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      window.removeEventListener('scroll', onScroll, true);
      document.removeEventListener('keydown', onKey);
    };
  }, [efecPanel, hideEfec, hideCountryPanel]);

  /* ---------- navegación por teclado de tabs ---------- */
  const tabRefs = useRef([]);
  const onTabKey = (e, idx) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const next = e.key === 'ArrowRight' ? (idx + 1) % TABS.length : (idx - 1 + TABS.length) % TABS.length;
      tabRefs.current[next] && tabRefs.current[next].focus();
      selectCountry(TABS[next].country);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      selectCountry(TABS[idx].country);
    }
  };

  return (
    <div className={'app' + (switching ? ' view-switching' : '') + (isTodos ? ' view-todos' : '')}>
      {/* ===== SIDEBAR ===== */}
      <aside className="sidebar">
        <div className="logo"><span className="dot" />W</div>
        <div className="sb-divider" />
        <nav className="sb-list">
          <div className="sb-btn active" title="Dashboard">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>
          </div>
          <div className="sb-divider" style={{ margin: '6px 0', width: 52 }} />
          <div className="sb-btn" title="Recepción"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="9" /></svg></div>
          <div className="sb-btn" title="Inventario">{Icons.boxOut}</div>
          <div className="sb-btn" title="Dispositivos"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="4" width="18" height="12" rx="1.5" /><path d="M8 20h8" /></svg></div>
          <div className="sb-divider" style={{ margin: '6px 0', width: 52 }} />
          <div className="sb-btn" title="Salida"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="9" /></svg></div>
          <div className="sb-btn" title="Reportes"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 7l8-4 8 4v10l-8 4-8-4V7z" /></svg></div>
        </nav>
        <div className="sb-footer"><div className="sb-avatar" /></div>
      </aside>

      {/* ===== MAIN ===== */}
      <div className="main">
        <header className="topbar"><h1>Inventario</h1></header>
        <main className="content">
          <div className="board">
            {/* ===== TABS ===== */}
            <div className="tabs-wrap" role="tablist">
              {TABS.map((t, i) => (
                <div
                  key={t.country}
                  ref={(el) => (tabRefs.current[i] = el)}
                  className={'tab' + (country === t.country ? ' tab-sel' : '')}
                  role="tab"
                  data-country={t.country}
                  aria-selected={country === t.country}
                  tabIndex={country === t.country ? 0 : -1}
                  onClick={() => selectCountry(t.country)}
                  onKeyDown={(e) => onTabKey(e, i)}
                >
                  {t.flag && <span className="flag">{t.flag}</span>}
                  <span className="lbl">{t.label}</span>
                  <span className="underline" />
                </div>
              ))}
            </div>

            {/* ===== PANEL BLANCO ===== */}
            <div className="panel">
              {/* ENTRADA */}
              <div className="section-head">{Icons.warehouseIn}<h2>ENTRADA</h2></div>
              <div className="section-block">
                <ArrivalBanner />
                <div className="card-row">
                  {ENTRADA_CARDS.map((card) => (
                    <BarCard
                      key={card.title} card={card} country={country}
                      bottlenecks={bottlenecks}
                      showTip={showTip} hideTip={hideTip}
                      showCountryPanel={showCountryPanel} scheduleHidePanel={scheduleHidePanel}
                      isTodos={isTodos}
                    />
                  ))}
                  <MetricCard
                    def={ENTRADA_METRIC} country={country} isTodos={isTodos}
                    showCountryPanel={showCountryPanel} scheduleHidePanel={scheduleHidePanel}
                    toggleEfec={toggleEfec} efecOpen={efecPanel && efecPanel.metric === ENTRADA_METRIC.efec}
                    blockRef={(el) => (efecBlockRefs.current[ENTRADA_METRIC.efec] = el)}
                  />
                </div>
              </div>

              {/* Servicios pendientes (terciario) */}
              <div className="svc-block">
                <div className="svcB">
                  <div className="head">
                    <span className="svc-icon">{Icons.config}</span>
                    <div><h3>Servicios pendientes</h3><p>Configuraciones que aún no se completan</p></div>
                  </div>
                  <div className="inner">
                    {SERVICIOS_ROWS.map((r) => {
                      const rec = SERVICIOS[r.key];
                      const n = isTodos ? rec.cons : rec.per[country];
                      return (
                        <div className="r" key={r.key}>
                          <div className="num"><span>{n}</span><span className="u">{r.unit}</span></div>
                          <div className="lbl">{r.label}<span className="sub">{r.sub}</span></div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="section-divider" />

              {/* SALIDA */}
              <div className="section-head">{Icons.boxOut}<h2>SALIDA</h2></div>
              <div className="section-block">
                <DepartureBanner />
                <div className="card-row">
                  {SALIDA_CARDS.map((card) => (
                    <BarCard
                      key={card.title} card={card} country={country}
                      bottlenecks={bottlenecks}
                      showTip={showTip} hideTip={hideTip}
                      showCountryPanel={showCountryPanel} scheduleHidePanel={scheduleHidePanel}
                      isTodos={isTodos}
                    />
                  ))}
                  <MetricCard
                    def={SALIDA_METRIC} country={country} isTodos={isTodos}
                    showCountryPanel={showCountryPanel} scheduleHidePanel={scheduleHidePanel}
                    toggleEfec={toggleEfec} efecOpen={efecPanel && efecPanel.metric === SALIDA_METRIC.efec}
                    blockRef={(el) => (efecBlockRefs.current[SALIDA_METRIC.efec] = el)}
                  />
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* ===== TOOLTIP DE SEGMENTO (DOM-driven) ===== */}
      <div ref={tipRef} id="seg-tooltip" role="tooltip" aria-hidden="true" />

      {/* ===== PANEL COMPARACIÓN POR PAÍS ===== */}
      <div
        ref={panelRef}
        id="country-panel"
        role="dialog"
        aria-label="Comparación por país"
        className={countryPanel ? 'show' : ''}
        style={countryPanel ? { left: countryPanel.left, top: countryPanel.top } : undefined}
        onMouseEnter={() => clearTimeout(panelHideTimer.current)}
        onMouseLeave={hideCountryPanel}
      >
        {countryPanel && (
          <CountryPanelContent panel={countryPanel} onGoto={selectCountry} />
        )}
      </div>

      {/* ===== PANEL EFECTIVIDAD ===== */}
      <div
        ref={efecRef}
        id="efec-panel"
        role="dialog"
        aria-label="Efectividad últimos 3 días"
        className={efecPanel ? 'show' : ''}
        style={efecPanel ? { left: efecPanel.left, top: efecPanel.top } : undefined}
      >
        {efecPanel && <EfecPanelContent metric={efecPanel.metric} country={country} />}
      </div>
    </div>
  );
}

/* =================================================================
   Sub-componentes
   ================================================================= */

function IconChip({ name, className = 'soft' }) {
  return <div className={'icon-chip ' + className}>{Icons[name]}</div>;
}

function ArrivalBanner() {
  const B = ARRIVAL_BANNER;
  return (
    <section className="banner">
      <div className="banner-title">
        <div className="icon-chip">{Icons.clock}</div>
        <div className="txt"><h2>{B.title}</h2><p>{B.subtitle}</p></div>
      </div>
      <div className="pill-row">
        {B.groups.map((g, gi) => (
          <div className={'pill-group' + (g.fixed ? ' fixed' : '')} key={gi}>
            {g.metrics.map((m, mi) => (
              <div className={'metric' + (m.divide ? ' divide' : '')} key={mi}>
                <div className="metric-ico">{Icons[m.icon]}</div>
                <div className="metric-body">
                  <div className="metric-eyebrow">{m.eyebrow}</div>
                  <div className="metric-value"><b>{m.value}</b><b>{m.unit}</b></div>
                  <div className="metric-note">{m.note}</div>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

function DepartureBanner() {
  const B = DEPARTURE_BANNER;
  return (
    <section className="banner departure">
      <div className="banner-title">
        <div className="icon-chip">{Icons.clock}</div>
        <div className="txt"><h2>{B.title}</h2><p>{B.subtitle}</p></div>
      </div>
      <div className="pill-group fixed">
        {B.metrics.map((m, mi) => (
          <div className="metric" key={mi}>
            <div className="metric-ico">{Icons[m.icon]}</div>
            <div className="metric-body">
              <div className="metric-eyebrow">{m.eyebrow}</div>
              <div className="metric-value"><b>{m.value}</b><b>{m.unit}</b></div>
              <div className="metric-note">{m.note}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function BarCard({ card, country, bottlenecks, showTip, hideTip, showCountryPanel, scheduleHidePanel, isTodos }) {
  return (
    <div className="card wide">
      <div className="card-head">
        <IconChip name={card.icon} />
        <div className="txt"><h3>{card.title}</h3><p>{card.desc}</p></div>
      </div>
      <div className="card-inner">
        {card.rows.map((mid) => (
          <BarRow
            key={mid} mid={mid} country={country}
            bottleneck={bottlenecks.has(mid)}
            showTip={showTip} hideTip={hideTip}
            showCountryPanel={showCountryPanel} scheduleHidePanel={scheduleHidePanel}
            isTodos={isTodos}
          />
        ))}
      </div>
    </div>
  );
}

function BarRow({ mid, country, bottleneck, showTip, hideTip, showCountryPanel, scheduleHidePanel, isTodos }) {
  const rowRef = useRef(null);
  const rec = ROWS[mid];
  const d = rowData(mid, country);
  if (!d) return null;
  const { color, greenTip, redTip } = segTips(d);
  const bd = (BREAKDOWN[mid] && (BREAKDOWN[mid][country] || BREAKDOWN[mid].todos)) || null;

  const onEnter = () => {
    if (isTodos) {
      const card = rowRef.current.closest('.card');
      showCountryPanel(card, 'row', mid);
    }
  };

  return (
    <div
      ref={rowRef}
      className={'bar-row' + (bottleneck ? ' bottleneck' : '')}
      data-mid={mid}
      onMouseEnter={onEnter}
      onMouseLeave={scheduleHidePanel}
    >
      <div className="bar-head">
        <div className="bar-title">
          <span className="lbl">
            {rec.label}
            <span className="warn-ico" style={{ display: bottleneck ? '' : 'none' }}>&#9888;</span>
          </span>
          <span className="sub">{d.total} herramientas</span>
        </div>
        <div className="progress">
          {d.atras === 0 ? (
            <div className="seg success" data-kind="success" style={{ flex: 100 }}
              onMouseEnter={(e) => showTip(e, greenTip, 'success')}
              onMouseLeave={hideTip} />
          ) : (
            <>
              <div className="seg success" data-kind="success" style={{ flex: d.ontime }}
                onMouseEnter={(e) => showTip(e, greenTip, 'success')}
                onMouseLeave={hideTip} />
              <div className={'seg ' + color} data-kind={color} style={{ flex: d.atras }}
                onMouseEnter={(e) => showTip(e, redTip, color)}
                onMouseLeave={hideTip} />
            </>
          )}
        </div>
        <div className="bar-right">
          <span className="lbl">{d.atras_h}/{d.total}</span>
          <span className="sub">Atrasada ({d.atras}%)</span>
        </div>
      </div>
      <div className="accordion">
        <div className="accordion-inner">
          <div className="submetrics">
            {bd && (
              <>
                <div className="subrow">
                  <span>{bd.ord_total} Órdenes:</span>
                  <span>{bd.ords.sp} Stock Propio</span><span className="sep" />
                  <span>{bd.ords.bh} Buy &amp; Hold</span><span className="sep" />
                  <span>{bd.ords.pa} Parada</span>
                </div>
                <div className="subrow">
                  <span>{bd.serv_total} Servicio:</span>
                  <span>{bd.servs.off} Offboarding</span><span className="sep" />
                  <span>{bd.servs.diag} Diagnóstico</span><span className="sep" />
                  <span>{bd.servs.pa} Parada</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Gauge({ pct }) {
  const C = 2 * Math.PI * 15.5;
  const filled = (C * pct) / 100;
  const col = efecColor(pct);
  return (
    <div className="gauge">
      <svg viewBox="0 0 36 36">
        <circle cx="18" cy="18" r="15.5" fill="none" stroke="#F1F1F1" strokeWidth="5" />
        <circle className="gauge-arc" cx="18" cy="18" r="15.5" fill="none" stroke={col} strokeWidth="5"
          strokeLinecap="round" strokeDasharray={`${filled.toFixed(1)} ${(C - filled).toFixed(1)}`} />
      </svg>
      <div className="val" style={{ color: pct >= 85 ? 'var(--success)' : 'var(--content-default)' }}>{pct}%</div>
    </div>
  );
}

function MetricCard({ def, country, isTodos, showCountryPanel, scheduleHidePanel, toggleEfec, efecOpen, blockRef }) {
  const cardRef = useRef(null);
  const rec = CARDS[def.mid];
  const n = isTodos ? rec.cons : rec.per[country];
  const serie = EFECTIVIDAD[def.efec] && EFECTIVIDAD[def.efec][country];
  const hoy = serie ? serie[serie.length - 1].ef : 0;

  const onEnter = () => { if (isTodos) showCountryPanel(cardRef.current, 'card', def.mid); };

  const onEfec = (e) => {
    e.stopPropagation();
    toggleEfec(def.efec, e.currentTarget);
  };
  const onEfecKey = (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleEfec(def.efec, e.currentTarget); }
  };

  return (
    <div ref={cardRef} className="card metric-card efec-hidden" data-mid={def.mid}>
      <div className="mc-block compare" onMouseEnter={onEnter} onMouseLeave={scheduleHidePanel}>
        <IconChip name={def.icon} />
        <div className="big" dangerouslySetInnerHTML={{ __html: `${n} herr.<br>${rec.label}` }} />
        <div className="desc">{def.desc}</div>
      </div>
      <div className="mc-divider" />
      <div
        ref={blockRef}
        className="mc-block efec-block"
        data-efec={def.efec}
        role="button" tabIndex={0}
        aria-label={`Ver efectividad de ${def.efec}, últimos 3 días`}
        onClick={onEfec}
        onKeyDown={onEfecKey}
      >
        <Gauge pct={hoy} />
        <div className="big">De efectividad</div>
        <div className="desc">{def.efecDesc}</div>
        <div className="efec-cta">Ver últimos 3 días</div>
      </div>
    </div>
  );
}

/* ---- contenido del panel de comparación por país ---- */
function CountryPanelContent({ panel, onGoto }) {
  if (panel.kind === 'row') {
    const rec = ROWS[panel.mid];
    return (
      <>
        <div className="cp-head"><b>{rec.label}</b> — por país</div>
        {ORDER.map((c) => {
          const p = rec.per[c];
          const color = p.atras > 40 ? 'danger' : 'warning';
          return (
            <div className="cp-row" key={c} onClick={() => onGoto(c)}>
              <span className="cp-flag">{FLAG[c]}</span>
              <span className="cp-name">{NAME[c]}<span className="cp-sub2">{p.total} herr.</span></span>
              <span className="cp-bar">
                {p.atras === 0 ? (
                  <div className="cp-seg success" style={{ flex: 100 }} />
                ) : (
                  <>
                    <div className="cp-seg success" style={{ flex: p.ontime }} />
                    <div className={'cp-seg ' + color} style={{ flex: p.atras }} />
                  </>
                )}
              </span>
              <span className="cp-count">
                <span className="c1">{p.atras_h}/{p.total}</span>
                <span className="c2">Atrasada ({p.atras}%)</span>
              </span>
            </div>
          );
        })}
      </>
    );
  }
  // kind === 'card'
  const rec = CARDS[panel.mid];
  return (
    <>
      <div className="cp-head"><b>{rec.label}</b> — por país</div>
      {ORDER.map((c) => {
        const n = rec.per[c];
        const pct = Math.round((n * 100) / rec.cons);
        return (
          <div className="cp-row" key={c} onClick={() => onGoto(c)}>
            <span className="cp-flag">{FLAG[c]}</span>
            <span className="cp-name">{NAME[c]}</span>
            <span className="cp-bar">
              <div className="cp-seg success" style={{ flex: pct }} />
              <div className="cp-seg" style={{ flex: 100 - pct, background: 'transparent' }} />
            </span>
            <span className="cp-count"><span className="c1">{n}</span><span className="c2">herr.</span></span>
          </div>
        );
      })}
    </>
  );
}

/* ---- contenido del panel de efectividad (3 días) ---- */
function EfecPanelContent({ metric, country }) {
  const serie = EFECTIVIDAD[metric] && EFECTIVIDAD[metric][country];
  if (!serie) return null;
  const proc = metric === 'inventariar' ? 'inventariar' : 'alistar';
  const C = 2 * Math.PI * 15.5;
  return (
    <>
      <div className="ep-head"><b>Efectividad de {proc}</b> — últimos 3 días</div>
      <div className="ep-days">
        {serie.map((d, i) => {
          const isToday = i === serie.length - 1;
          const col = efecColor(d.ef);
          const filled = ((C * d.ef) / 100).toFixed(1);
          const rest = (C - (C * d.ef) / 100).toFixed(1);
          return (
            <div className={'ep-day' + (isToday ? ' today' : '')} key={i}>
              <div className="d-label">{d.label}</div>
              <div className="d-gauge">
                <svg viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="15.5" fill="none" stroke="#F1F1F1" strokeWidth="5" />
                  <circle cx="18" cy="18" r="15.5" fill="none" stroke={col} strokeWidth="5"
                    strokeLinecap="round" strokeDasharray={`${filled} ${rest}`} />
                </svg>
                <div className="d-val" style={{ color: col }}>{d.ef}%</div>
              </div>
              <div className="d-stages-title">Atrasadas por etapa</div>
              <div className="d-stages">
                {d.etapas.map((e, ei) => {
                  const isBn = e.nombre === d.cuello;
                  return (
                    <div className={'d-stage' + (isBn ? ' bn' : '')} key={ei}>
                      <span className="s-name">{e.nombre}{isBn && <span className="s-warn"> &#9888;</span>}</span>
                      <span className="s-count">{e.atras}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <div className="ep-foot">
        La efectividad es la proporción de herramientas que completaron el proceso a tiempo. En rojo, la etapa que fue cuello de botella ese día (más herramientas atrasadas).
      </div>
    </>
  );
}
