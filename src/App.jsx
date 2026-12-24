import { useState, useEffect, useRef } from 'react';

const ZONES = [
  {
    id: 'sy',
    city: 'SYDNEY',
    subtitle: 'SYDNEY SESSION',
    tz: 'Australia/Sydney',
    accent: '#4ade80',
    sessionLabel: '07:00 - 16:00',
    openHour: 7,
    closeHour: 16,
  },
  {
    id: 'tk',
    city: 'TOKYO',
    subtitle: 'TOKYO SESSION',
    tz: 'Asia/Tokyo',
    accent: '#60a5fa',
    sessionLabel: '09:00 - 18:00',
    openHour: 9,
    closeHour: 18,
  },
  {
    id: 'ld',
    city: 'LONDON',
    subtitle: 'LONDON SESSION',
    tz: 'Europe/London',
    accent: '#22d3ee',
    sessionLabel: '08:00 - 17:00',
    openHour: 8,
    closeHour: 17,
  },
  {
    id: 'ny',
    city: 'NEW YORK',
    subtitle: 'NEW YORK SESSION',
    tz: 'America/New_York',
    accent: '#fbbf24',
    sessionLabel: '08:00 - 17:00',
    openHour: 8,
    closeHour: 17,
  },
];

const COUNTRIES = [
  { name: 'India', tz: 'Asia/Kolkata' },
  { name: 'United States (New York)', tz: 'America/New_York' },
  { name: 'United States (Chicago)', tz: 'America/Chicago' },
  { name: 'United States (Los Angeles)', tz: 'America/Los_Angeles' },
  { name: 'United Kingdom', tz: 'Europe/London' },
  { name: 'Australia (Sydney)', tz: 'Australia/Sydney' },
  { name: 'Australia (Perth)', tz: 'Australia/Perth' },
  { name: 'Japan', tz: 'Asia/Tokyo' },
  { name: 'Canada (Toronto)', tz: 'America/Toronto' },
  { name: 'Canada (Vancouver)', tz: 'America/Vancouver' },
  { name: 'Germany', tz: 'Europe/Berlin' },
  { name: 'France', tz: 'Europe/Paris' },
  { name: 'Italy', tz: 'Europe/Rome' },
  { name: 'Spain', tz: 'Europe/Madrid' },
  { name: 'Switzerland', tz: 'Europe/Zurich' },
  { name: 'Netherlands', tz: 'Europe/Amsterdam' },
  { name: 'United Arab Emirates (Dubai)', tz: 'Asia/Dubai' },
  { name: 'Saudi Arabia', tz: 'Asia/Riyadh' },
  { name: 'Qatar', tz: 'Asia/Qatar' },
  { name: 'Singapore', tz: 'Asia/Singapore' },
  { name: 'Hong Kong', tz: 'Asia/Hong_Kong' },
  { name: 'China', tz: 'Asia/Shanghai' },
  { name: 'South Korea', tz: 'Asia/Seoul' },
  { name: 'Malaysia', tz: 'Asia/Kuala_Lumpur' },
  { name: 'Indonesia (Jakarta)', tz: 'Asia/Jakarta' },
  { name: 'Thailand', tz: 'Asia/Bangkok' },
  { name: 'Philippines', tz: 'Asia/Manila' },
  { name: 'Vietnam', tz: 'Asia/Ho_Chi_Minh' },
  { name: 'Pakistan', tz: 'Asia/Karachi' },
  { name: 'Bangladesh', tz: 'Asia/Dhaka' },
  { name: 'Sri Lanka', tz: 'Asia/Colombo' },
  { name: 'Nepal', tz: 'Asia/Kathmandu' },
  { name: 'New Zealand', tz: 'Pacific/Auckland' },
  { name: 'South Africa', tz: 'Africa/Johannesburg' },
  { name: 'Nigeria', tz: 'Africa/Lagos' },
  { name: 'Egypt', tz: 'Africa/Cairo' },
  { name: 'Kenya', tz: 'Africa/Nairobi' },
  { name: 'Turkey', tz: 'Europe/Istanbul' },
  { name: 'Russia (Moscow)', tz: 'Europe/Moscow' },
  { name: 'Brazil (São Paulo)', tz: 'America/Sao_Paulo' },
  { name: 'Argentina', tz: 'America/Argentina/Buenos_Aires' },
  { name: 'Mexico', tz: 'America/Mexico_City' },
  { name: 'Poland', tz: 'Europe/Warsaw' },
  { name: 'Sweden', tz: 'Europe/Stockholm' },
  { name: 'Norway', tz: 'Europe/Oslo' },
  { name: 'Denmark', tz: 'Europe/Copenhagen' },
  { name: 'Ireland', tz: 'Europe/Dublin' },
  { name: 'Portugal', tz: 'Europe/Lisbon' },
  { name: 'Greece', tz: 'Europe/Athens' },
  { name: 'Israel', tz: 'Asia/Jerusalem' },
];

const MS_PER_DEGREE = {
  second: 60_000 / 360,
  minute: 3_600_000 / 360,
  hour: 43_200_000 / 360,
};

function getTimeData(date, zone, use24Hour) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: zone.tz,
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(date);

  const getPart = (type) => Number(parts.find((p) => p.type === type)?.value || 0);
  const hour24 = getPart('hour') % 24;
  const minute = getPart('minute');
  const second = getPart('second');

  const pad = (n) => String(n).padStart(2, '0');
  let digitalTime = `${pad(hour24)}:${pad(minute)}:${pad(second)}`;
  let period = '';

  if (!use24Hour) {
    period = hour24 >= 12 ? 'PM' : 'AM';
    const hour12 = hour24 % 12 || 12;
    digitalTime = `${pad(hour12)}:${pad(minute)}:${pad(second)}`;
  }

  const tzAbbr =
    new Intl.DateTimeFormat('en-US', {
      timeZone: zone.tz,
      timeZoneName: 'short',
    })
      .formatToParts(date)
      .find((p) => p.type === 'timeZoneName')?.value || '';

  const offset =
    new Intl.DateTimeFormat('en-US', {
      timeZone: zone.tz,
      timeZoneName: 'shortOffset',
    })
      .formatToParts(date)
      .find((p) => p.type === 'timeZoneName')?.value || '';

  const tzLabel = tzAbbr && tzAbbr !== offset ? `${tzAbbr} • ${offset}` : offset;

  let status = '';
  let statusClass = 'closed';
  if (zone.openHour !== undefined) {
    const isOpen = hour24 >= zone.openHour && hour24 < zone.closeHour;
    const isOpeningSoon = hour24 === zone.openHour - 1;
    status = 'CLOSED';
    if (isOpen) {
      status = 'OPEN';
      statusClass = 'open';
    } else if (isOpeningSoon) {
      status = 'OPENING SOON';
      statusClass = 'soon';
    }
  }

  return { hour24, minute, second, digitalTime, period, tzLabel, status, statusClass };
}

function getAngleDeg(svgEl, clientX, clientY) {
  const rect = svgEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const rad = Math.atan2(clientY - cy, clientX - cx);
  return ((rad * 180) / Math.PI + 90 + 360) % 360;
}

function shortestAngleDelta(prev, next) {
  let diff = next - prev;
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  return diff;
}

function CountryDropdown({ selected, onSelect }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapperRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const filtered = COUNTRIES.filter((c) =>
    c.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="country-picker" ref={wrapperRef}>
      <button
        type="button"
        className="picker-button"
        onClick={() => setOpen((o) => !o)}
      >
        <span>{selected.name}</span>
        <span>{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="picker-menu">
          <input
            type="text"
            className="picker-search"
            placeholder="Search country..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
          <div className="picker-list">
            {filtered.length > 0 ? (
              filtered.map((country) => (
                <button
                  key={country.name}
                  type="button"
                  className={`picker-option ${
                    country.name === selected.name ? 'selected' : ''
                  }`}
                  onClick={() => {
                    onSelect(country);
                    setOpen(false);
                    setQuery('');
                  }}
                >
                  <span>{country.name}</span>
                </button>
              ))
            ) : (
              <div className="picker-empty">No country found</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function SessionClock({ zone, data, isPreview, onStartDrag, onDrag, onEndDrag, footer }) {
  const svgRef = useRef(null);
  const { hour24, minute, second, digitalTime, period, tzLabel, status, statusClass } = data;

  const secondAngle = second * 6;
  const minuteAngle = minute * 6 + second * 0.1;
  const hourAngle = (hour24 % 12) * 30 + minute * 0.5;

 const handlePointerDown = (e, hand) => {
    e.preventDefault();
    e.stopPropagation();
    const svg = svgRef.current;
    if (!svg) return;
    svg.setPointerCapture(e.pointerId);
    onStartDrag(hand, getAngleDeg(svg, e.clientX, e.clientY));
  };

  const handlePointerMove = (e) => {
    if (!svgRef.current) return;
    onDrag(getAngleDeg(svgRef.current, e.clientX, e.clientY));
  };

  const handlePointerUp = (e) => {
    if (svgRef.current?.hasPointerCapture(e.pointerId)) {
      svgRef.current.releasePointerCapture(e.pointerId);
    }
    onEndDrag();
  };

  return (
    <div className="clock-card">
      <div className="city-header">
        <div className="city-name">{zone.city}</div>
        <div className="city-sub">{zone.subtitle}</div>
      </div>

      <div className="dial-ring">
        <svg
          ref={svgRef}
          viewBox="0 0 220 220"
          className="clock-svg"
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <defs>
            <radialGradient id={`dial-${zone.id}`} cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="65%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#020617" />
            </radialGradient>
            <filter id={`glow-${zone.id}`} x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation={isPreview ? '5.5' : '4'} result="blur1" />
              <feGaussianBlur stdDeviation={isPreview ? '2.5' : '1.8'} result="blur2" />
              <feMerge>
                <feMergeNode in="blur1" />
                <feMergeNode in="blur2" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* 1. Outer glow only (drawn behind the opaque dial face) */}
          <circle
            cx="110"
            cy="110"
            r="96"
            fill="none"
            stroke={zone.accent}
            strokeWidth={isPreview ? '4.5' : '3.5'}
            filter={`url(#glow-${zone.id})`}
            opacity={isPreview ? '0.75' : '0.45'}
          />

          {/* 2. Opaque dial face blocks glow from entering inside */}
          <circle cx="110" cy="110" r="96" fill={`url(#dial-${zone.id})`} />

          {/* 3. Sharp outer border ring */}
          <circle
            cx="110"
            cy="110"
            r="96"
            fill="none"
            stroke={zone.accent}
            strokeWidth={isPreview ? '3' : '2.4'}
          />

          {/* Tick marks */}
          {Array.from({ length: 60 }).map((_, i) => {
            const isHour = i % 5 === 0;
            return (
              <line
                key={i}
                x1="110"
                y1={isHour ? '20' : '18'}
                x2="110"
                y2={isHour ? '28' : '22'}
                stroke={isHour ? '#cbd5e1' : '#334155'}
                strokeWidth={isHour ? '2.2' : '1'}
                strokeLinecap="round"
                transform={`rotate(${i * 6} 110 110)`}
              />
            );
          })}

          {/* Small hour numbers (1 - 12) */}
          {Array.from({ length: 12 }).map((_, i) => {
            const num = i + 1;
            const angleRad = (num * 30 * Math.PI) / 180;
            const r = 72;
            const x = 110 + r * Math.sin(angleRad);
            const y = 110 - r * Math.cos(angleRad);
            return (
              <text
                key={num}
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="central"
                fill="rgba(226, 232, 240, 0.85)"
                fontSize="11"
                fontWeight="500"
                fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
                pointerEvents="none"
              >
                {num}
              </text>
            );
          })}

          {/* Hour hand */}
          <g transform={`rotate(${hourAngle} 110 110)`} className="hand-hit">
            <line
              x1="110" y1="118" x2="110" y2="62"
              stroke="transparent" strokeWidth="18" strokeLinecap="round"
            onPointerDown={(e) => handlePointerDown(e, 'hour')}
            />
            <line
              x1="110" y1="116" x2="110" y2="64"
              stroke="#f1f5f9" strokeWidth="4.5" strokeLinecap="round"
              pointerEvents="none"
            />
          </g>

          {/* Minute hand */}
          <g transform={`rotate(${minuteAngle} 110 110)`} className="hand-hit">
            <line
              x1="110" y1="122" x2="110" y2="38"
              stroke="transparent" strokeWidth="16" strokeLinecap="round"
             onPointerDown={(e) => handlePointerDown(e, 'minute')}
            />
            <line
              x1="110" y1="120" x2="110" y2="40"
              stroke="#e2e8f0" strokeWidth="3" strokeLinecap="round"
              pointerEvents="none"
            />
          </g>

          {/* Second hand */}
          <g transform={`rotate(${secondAngle} 110 110)`} className="hand-hit">
            <line
              x1="110" y1="126" x2="110" y2="30"
              stroke="transparent" strokeWidth="14" strokeLinecap="round"
              onPointerDown={(e) => handlePointerDown(e, 'second')}
            />
            <line
              x1="110" y1="124" x2="110" y2="32"
              stroke={zone.accent} strokeWidth="1.6" strokeLinecap="round"
              pointerEvents="none"
            />
          </g>

          {/* Center pin */}
          <circle cx="110" cy="110" r="4" fill={zone.accent} />
          <circle cx="110" cy="110" r="1.6" fill="#020617" />
        </svg>
      </div>

      {/* Digital readout outside below the dial */}
      <div className="digital-box">
        <span className="digital-time" style={{ color: zone.accent }}>
          {digitalTime}
        </span>
        {period && <span className="digital-period">{period}</span>}
      </div>

      <div className="tz-pill">{tzLabel}</div>

      {footer ? (
        footer
      ) : (
        <>
          <div className={`status-pill ${statusClass}`}>{status}</div>
          <div className="session-hours">{zone.sessionLabel}</div>
        </>
      )}
    </div>
  );
}

export default function App() {
  const [displayTime, setDisplayTime] = useState(() => Date.now());
  const [isPreview, setIsPreview] = useState(false);
  const [use24Hour, setUse24Hour] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [customCountry, setCustomCountry] = useState(COUNTRIES[0]);

  const dragRef = useRef({
    active: false,
    hand: null,
    lastAngle: 0,
    anchorTime: 0,
    offsetMs: 0,
  });

  useEffect(() => {
    const id = setInterval(() => {
      if (!dragRef.current.active) {
        setDisplayTime(Date.now());
      }
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const handleZoomIn = () =>
    setZoom((z) => Math.min(1.4, Number((z + 0.1).toFixed(1))));
  const handleZoomOut = () =>
    setZoom((z) => Math.max(0.6, Number((z - 0.1).toFixed(1))));

  const handleStartDrag = (hand, angle) => {
    dragRef.current = {
      active: true,
      hand,
      lastAngle: angle,
      anchorTime: displayTime,
      offsetMs: 0,
    };
    setIsPreview(true);
  };

  const handleDrag = (angle) => {
    const d = dragRef.current;
    if (!d.active || !d.hand) return;
    const deltaDeg = shortestAngleDelta(d.lastAngle, angle);
    d.lastAngle = angle;
    d.offsetMs += deltaDeg * MS_PER_DEGREE[d.hand];
    setDisplayTime(d.anchorTime + d.offsetMs);
  };

  const handleEndDrag = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    dragRef.current.hand = null;
    dragRef.current.offsetMs = 0;
    setIsPreview(false);
    setDisplayTime(Date.now());
  };

  const currentDate = new Date(displayTime);

  const customZone = {
    id: 'custom',
    city: customCountry.name.split(' (')[0],
    subtitle: 'CUSTOM CLOCK',
    tz: customCountry.tz,
    accent: '#a78bfa',
  };

  return (
    <div className="page">
      <div className="page-inner" style={{ zoom }}>
        <div className="header">
          <div>
            <h1 className="app-title">Abhi Time Forex</h1>
            <p className="hint">
              Drag any clock hand to compare times across all cities. Release to return to live time.
            </p>
          </div>

          <div className="header-controls">
            <div className="zoom-controls" role="group" aria-label="Zoom controls">
              <button
                type="button"
                className="zoom-btn"
                onClick={handleZoomOut}
                disabled={zoom <= 0.6}
                title="Zoom out (like Ctrl -)"
                aria-label="Zoom out"
              >
                −
              </button>
              <span className="zoom-label">{Math.round(zoom * 100)}%</span>
              <button
                type="button"
                className="zoom-btn"
                onClick={handleZoomIn}
                disabled={zoom >= 1.4}
                title="Zoom in (like Ctrl +)"
                aria-label="Zoom in"
              >
                +
              </button>
            </div>

            <div className="format-toggle" role="group" aria-label="Time format">
              <button
                type="button"
                className={`format-btn ${!use24Hour ? 'active' : ''}`}
                onClick={() => setUse24Hour(false)}
              >
                12H
              </button>
              <button
                type="button"
                className={`format-btn ${use24Hour ? 'active' : ''}`}
                onClick={() => setUse24Hour(true)}
              >
                24H
              </button>
            </div>

            <span className={`mode-badge ${isPreview ? 'preview' : ''}`}>
              {isPreview ? 'Previewing' : 'Live'}
            </span>
          </div>
        </div>

        <div className="clocks-row">
          {ZONES.map((zone) => (
            <SessionClock
              key={zone.id}
              zone={zone}
              data={getTimeData(currentDate, zone, use24Hour)}
              isPreview={isPreview}
              onStartDrag={handleStartDrag}
              onDrag={handleDrag}
              onEndDrag={handleEndDrag}
            />
          ))}

          <SessionClock
            zone={customZone}
            data={getTimeData(currentDate, customZone, use24Hour)}
            isPreview={isPreview}
            onStartDrag={handleStartDrag}
            onDrag={handleDrag}
            onEndDrag={handleEndDrag}
            footer={
              <CountryDropdown
                selected={customCountry}
                onSelect={setCustomCountry}
              />
            }
          />
        </div>
      </div>
    </div>
  );
}