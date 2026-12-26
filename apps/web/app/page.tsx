'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, formatBDT, fmtDate, User } from '../lib/api';

interface Room {
  id: string;
  name: string;
  basePrice: number;
  capacity: number;
  availableRooms: number;
}
interface Property {
  id: string;
  name: string;
  location: string;
  city: string;
  type: string;
  rating: number;
  amenities: string[];
  roomTypes: Room[];
  pricingConfig?: { commissionType: string; commissionValue: number } | null;
}

function Nav({ user, onLogout }: { user: User | null; onLogout: () => void }) {
  return (
    <nav className="nav">
      <div className="brand">🏨 StayBd<span className="dot">.</span></div>
      <div className="links">
        <Link href="/" className="active">Explore</Link>
        {user ? (
          <>
            <Link href="/dashboard">Dashboard</Link>
            <span className="small" style={{ color: '#94a3b8', padding: '0 6px' }}>{user.name}</span>
            <button onClick={onLogout}>Logout</button>
          </>
        ) : (
          <Link href="/login">Login</Link>
        )}
      </div>
    </nav>
  );
}

export default function Home() {
  const [props, setProps] = useState<Property[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    api<Property[]>('/properties').then(setProps).catch((e) => setError(e.message));
    const raw = localStorage.getItem('staybd_user');
    if (raw) setUser(JSON.parse(raw));
  }, []);

  const logout = () => {
    localStorage.removeItem('staybd_token');
    localStorage.removeItem('staybd_user');
    setUser(null);
    window.location.href = '/';
  };

  const filtered = props.filter((p) =>
    !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <Nav user={user} onLogout={logout} />
      <main className="wrap">
        <h1 className="page-title">Find Your Next Stay</h1>
        <p className="page-sub">Discover homes, villas, resorts & apartments across Bangladesh</p>

        <div className="card card-pad" style={{ marginBottom: 22 }}>
          <div className="row">
            <input
              className="input grow"
              placeholder="Search by property name or location (e.g. Cox's Bazar)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Link href={user ? '/dashboard' : '/login'} className="btn btn-gold">
              {user ? 'My Dashboard' : 'Book Now →'}
            </Link>
          </div>
        </div>

        {error && <div className="card card-pad" style={{ color: '#991b1b', marginBottom: 16 }}>⚠️ {error}</div>}

        {filtered.length === 0 && !error && (
          <div className="card empty"><h3>Loading properties...</h3><p>Fetching from the API</p></div>
        )}

        <div className="grid grid-3">
          {filtered.map((p) => (
            <div key={p.id} className="card prop-card">
              <div className="prop-img">{p.name.slice(0, 1)}</div>
              <div className="prop-body">
                <div className="row">
                  <span className="prop-name">{p.name}</span>
                  <span className="right rating">★ {p.rating || '—'}</span>
                </div>
                <div className="prop-loc">📍 {p.location}, {p.city}</div>
                <div className="badge badge-blue">{p.type}</div>
                <div className="prop-meta">
                  {(Array.isArray(p.amenities) ? p.amenities : JSON.parse(p.amenities || '[]')).slice(0, 4).map((a) => <span key={a} className="badge badge-slate">{a}</span>)}
                </div>
                <div className="prop-price">
                  <div>
                    <span className="amt">{p.roomTypes.length ? formatBDT(Math.min(...p.roomTypes.map(r => r.basePrice))) : '—'}</span>
                    <span className="per"> / night</span>
                  </div>
                  <span className="muted">{p.roomTypes.length} room type{p.roomTypes.length !== 1 ? 's' : ''}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 40 }}>
          <h2 className="section-title">How StayBd Works</h2>
          <div className="grid grid-3">
            <div className="card card-pad">
              <div style={{ fontSize: 26 }}>🔍</div>
              <h3 style={{ color: '#0d2b52', margin: '8px 0 4px' }}>For Guests</h3>
              <p className="muted">Search → Explore → Compare → Book → Pay → Stay → Review</p>
            </div>
            <div className="card card-pad">
              <div style={{ fontSize: 26 }}>🏠</div>
              <h3 style={{ color: '#0d2b52', margin: '8px 0 4px' }}>For Hosts</h3>
              <p className="muted">Register → List Property → Manage Availability → Receive Bookings → Earn Money</p>
            </div>
            <div className="card card-pad">
              <div style={{ fontSize: 26 }}>🛡️</div>
              <h3 style={{ color: '#0d2b52', margin: '8px 0 4px' }}>For Admins</h3>
              <p className="muted">Manage → Monitor → Verify → Control → Analyze → Grow</p>
            </div>
          </div>
        </div>
      </main>
      <footer style={{ textAlign: 'center', padding: 24, color: '#94a3b8', fontSize: 13 }}>
        StayBd Demo · Built with Next.js + NestJS + Prisma · {new Date().getFullYear()}
      </footer>
    </>
  );
}
