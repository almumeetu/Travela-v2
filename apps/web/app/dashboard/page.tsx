'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api, formatBDT, fmtDate, User, roleColor } from '../../lib/api';

interface RoomType { id: string; name: string; basePrice: number; capacity: number; availableRooms: number; totalRooms: number; }
interface Property { id: string; name: string; location: string; city: string; type: string; rating: number; roomTypes: RoomType[]; pricingConfig?: { commissionType: string; commissionValue: number } | null; }
interface Booking {
  id: string; bookingCode: string; status: string; nights: number; guests: number;
  checkIn: string; checkOut: string; totalAmount: number; subtotal: number; discount: number; serviceFee: number;
  property: { id: string; name: string; city: string }; roomType: { id: string; name: string };
  guest?: { id: string; name: string; email: string; phone: string };
}
interface KycReview { id: string; status: string; nidFullName: string; nidNumber: string; createdAt: string; user: { id: string; name: string; email: string; phone: string }; }
interface AdminUser { id: string; name: string; email: string; phone: string; role: string; isActive: boolean; createdAt: string; }

const STATUS_BADGE: Record<string, string> = {
  PENDING: 'badge-amber', CONFIRMED: 'badge-blue', CHECKED_IN: 'badge-green',
  COMPLETED: 'badge-slate', CANCELLED: 'badge-red',
};

function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('staybd_token');
}
function getUser(): User | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('staybd_user');
  return raw ? JSON.parse(raw) : null;
}

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Guest state
  const [myBookings, setMyBookings] = useState<Booking[]>([]);
  const [kycStatus, setKycStatus] = useState<string | null>(null);
  const [kycForm, setKycForm] = useState({ nidNumber: '', nidFullName: '', address: '' });
  const [bookingMsg, setBookingMsg] = useState('');

  // Owner state
  const [myProps, setMyProps] = useState<Property[]>([]);
  const [ownerBookings, setOwnerBookings] = useState<Booking[]>([]);

  // Admin state
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [kycList, setKycList] = useState<KycReview[]>([]);
  const [allBookings, setAllBookings] = useState<Booking[]>([]);

  const load = useCallback(async () => {
    const u = getUser();
    if (!u) { router.push('/login'); return; }
    setUser(u);
    const token = getToken();
    if (!token) { router.push('/login'); return; }
    setLoading(true);
    setError('');
    try {
      if (u.role === 'GUEST') {
        const [bk, kyc] = await Promise.all([
          api<Booking[]>('/bookings/mine', { token, query: { guestId: u.id } }),
          api<any>('/kyc/me', { token, query: { guestId: u.id } }).catch(() => null),
        ]);
        setMyBookings(bk);
        setKycStatus(kyc?.status ?? null);
      } else if (u.role === 'OWNER') {
        const [props, bks] = await Promise.all([
          api<Property[]>('/properties/mine', { token, query: { ownerId: u.id } }),
          api<Booking[]>('/bookings/owner', { token, query: { ownerId: u.id } }),
        ]);
        setMyProps(props);
        setOwnerBookings(bks);
      } else if (u.role === 'ADMIN' || u.role === 'SUPER_ADMIN') {
        const [users, kyc, bks] = await Promise.all([
          api<AdminUser[]>('/users', { token }),
          api<KycReview[]>('/kyc', { token }),
          api<Booking[]>('/bookings/owner', { token, query: { ownerId: '' } }),
        ]);
        setAdminUsers(users);
        setKycList(kyc);
        setAllBookings(bks);
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => { load(); }, [load]);

  const logout = () => {
    localStorage.removeItem('staybd_token');
    localStorage.removeItem('staybd_user');
    router.push('/login');
  };

  const submitKyc = async () => {
    if (!user || !kycForm.nidNumber || !kycForm.nidFullName) { setBookingMsg('Fill NID number and full name'); return; }
    try {
      await api('/kyc/submit', { method: 'POST', token: getToken()!, query: { guestId: user.id }, body: kycForm });
      setBookingMsg('✅ KYC submitted — awaiting admin approval');
      load();
    } catch (e: any) { setBookingMsg('⚠️ ' + e.message); }
  };

  const reviewKyc = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      await api(`/kyc/${id}/review`, { method: 'PATCH', token: getToken()!, query: { adminId: user!.id }, body: { status } });
      load();
    } catch (e: any) { setError(e.message); }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      await api(`/bookings/${id}/status`, { method: 'PATCH', token: getToken()!, body: { status }, query: { role: user!.role } });
      load();
    } catch (e: any) { setError(e.message); }
  };

  const toggleUserActive = async (id: string) => {
    try {
      await api(`/users/${id}/role`, { method: 'PATCH', token: getToken()!, body: { role: 'GUEST' } });
    } catch (e: any) { setError(e.message); }
  };

  if (loading) return <div className="wrap"><div className="card empty"><h3>Loading dashboard...</h3></div></div>;

  return (
    <>
      <nav className="nav">
        <div className="brand">🏨 StayBd<span className="dot">.</span></div>
        <div className="links">
          <Link href="/">Explore</Link>
          <span className="small" style={{ color: '#94a3b8' }}>{user?.name}</span>
          <button onClick={logout}>Logout</button>
        </div>
      </nav>
      <main className="wrap">
        <div className="row" style={{ marginBottom: 4 }}>
          <h1 className="page-title">Dashboard</h1>
          <span className={`badge ${roleColor(user?.role || 'GUEST')}`}>{user?.role}</span>
        </div>
        <p className="page-sub">Welcome back, {user?.name} · {user?.phone}</p>

        {error && <div className="card card-pad" style={{ color: '#991b1b', marginBottom: 16 }}>⚠️ {error}</div>}

        {/* ---- GUEST ---- */}
        {user?.role === 'GUEST' && (
          <>
            <div className="stat-grid">
              <div className="card stat"><div className="k">Total Bookings</div><div className="v">{myBookings.length}</div></div>
              <div className="card stat"><div className="k">Active</div><div className="v">{myBookings.filter(b => ['PENDING','CONFIRMED','CHECKED_IN'].includes(b.status)).length}</div></div>
              <div className="card stat"><div className="k">Total Spent</div><div className="v">{formatBDT(myBookings.reduce((s, b) => s + b.totalAmount, 0))}</div></div>
              <div className="card stat"><div className="k">KYC</div><div className="v">{kycStatus || 'Not submitted'}</div></div>
            </div>

            <h2 className="section-title">KYC Verification</h2>
            <div className="card card-pad" style={{ marginBottom: 22 }}>
              {kycStatus === 'APPROVED' ? (
                <div className="badge badge-green">✅ KYC Approved — you can book</div>
              ) : kycStatus === 'PENDING' ? (
                <div className="badge badge-amber">⏳ KYC under review — booking blocked until approved</div>
              ) : (
                <>
                  <p className="muted" style={{ marginBottom: 12 }}>KYC is required to book. Submit your NID details (demo).</p>
                  <div className="grid grid-2">
                    <div className="field"><label className="label">NID Number</label><input className="input" value={kycForm.nidNumber} onChange={e => setKycForm({ ...kycForm, nidNumber: e.target.value })} /></div>
                    <div className="field"><label className="label">Full Name (as on NID)</label><input className="input" value={kycForm.nidFullName} onChange={e => setKycForm({ ...kycForm, nidFullName: e.target.value })} /></div>
                  </div>
                  <div className="field"><label className="label">Address</label><input className="input" value={kycForm.address} onChange={e => setKycForm({ ...kycForm, address: e.target.value })} /></div>
                  <button className="btn btn-gold" onClick={submitKyc}>Submit KYC</button>
                </>
              )}
              {bookingMsg && <div className="muted" style={{ marginTop: 10 }}>{bookingMsg}</div>}
            </div>

            <h2 className="section-title">My Bookings</h2>
            {myBookings.length === 0 ? (
              <div className="card empty"><h3>No bookings yet</h3><p><Link href="/">Browse properties to book →</Link></p></div>
            ) : (
              <div className="card">
                <table className="table">
                  <thead><tr><th>Code</th><th>Property</th><th>Room</th><th>Dates</th><th>Total</th><th>Status</th></tr></thead>
                  <tbody>
                    {myBookings.map(b => (
                      <tr key={b.id}>
                        <td className="mono">{b.bookingCode}</td>
                        <td>{b.property.name}<div className="muted">{b.property.city}</div></td>
                        <td>{b.roomType.name}</td>
                        <td>{fmtDate(b.checkIn)} → {fmtDate(b.checkOut)}<div className="muted">{b.nights} night(s) · {b.guests} guest(s)</div></td>
                        <td><strong>{formatBDT(b.totalAmount)}</strong><div className="muted">+{formatBDT(b.serviceFee)} fee</div></td>
                        <td><span className={`badge ${STATUS_BADGE[b.status] || 'badge-slate'}`}>{b.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {/* ---- OWNER ---- */}
        {user?.role === 'OWNER' && (
          <>
            <div className="stat-grid">
              <div className="card stat"><div className="k">My Properties</div><div className="v">{myProps.length}</div></div>
              <div className="card stat"><div className="k">Room Types</div><div className="v">{myProps.reduce((s, p) => s + p.roomTypes.length, 0)}</div></div>
              <div className="card stat"><div className="k">Bookings</div><div className="v">{ownerBookings.length}</div></div>
              <div className="card stat"><div className="k">Revenue</div><div className="v">{formatBDT(ownerBookings.filter(b => b.status !== 'CANCELLED').reduce((s, b) => s + b.totalAmount, 0))}</div></div>
            </div>

            <h2 className="section-title">My Properties</h2>
            <div className="grid grid-2" style={{ marginBottom: 22 }}>
              {myProps.map(p => (
                <div key={p.id} className="card card-pad">
                  <div className="row"><strong style={{ color: '#0d2b52' }}>{p.name}</strong><span className="badge badge-blue">{p.type}</span></div>
                  <div className="muted">📍 {p.location}, {p.city} · ★ {p.rating}</div>
                  <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {p.roomTypes.map(r => (
                      <div key={r.id} className="row" style={{ justifyContent: 'space-between', padding: '8px 10px', background: '#f8fafc', borderRadius: 8 }}>
                        <div>
                          <strong>{r.name}</strong>
                          <div className="muted">{formatBDT(r.basePrice)}/night · {r.capacity} guests</div>
                        </div>
                        <div className="row">
                          <span className={`badge ${r.availableRooms > 0 ? 'badge-green' : 'badge-red'}`}>{r.availableRooms}/{r.totalRooms} avail</span>
                          <button className="btn btn-outline btn-sm" onClick={() => { const next = r.availableRooms + 1 <= r.totalRooms ? r.availableRooms + 1 : 0; api(`/properties/rooms/${r.id}/availability`, { method: 'POST', token: getToken()!, query: { ownerId: user.id }, body: { available: next } }).then(load); }}>+1</button>
                          <button className="btn btn-outline btn-sm" onClick={() => { const next = Math.max(0, r.availableRooms - 1); api(`/properties/rooms/${r.id}/availability`, { method: 'POST', token: getToken()!, query: { ownerId: user.id }, body: { available: next } }).then(load); }}>−1</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <h2 className="section-title">Incoming Bookings</h2>
            {ownerBookings.length === 0 ? (
              <div className="card empty"><h3>No bookings yet</h3></div>
            ) : (
              <div className="card">
                <table className="table">
                  <thead><tr><th>Code</th><th>Property</th><th>Room</th><th>Guest</th><th>Dates</th><th>Total</th><th>Status</th><th>Action</th></tr></thead>
                  <tbody>
                    {ownerBookings.map(b => (
                      <tr key={b.id}>
                        <td className="mono">{b.bookingCode}</td>
                        <td>{b.property.name}</td>
                        <td>{b.roomType.name}</td>
                        <td>{b.guest?.name || '—'}</td>
                        <td>{fmtDate(b.checkIn)} → {fmtDate(b.checkOut)}</td>
                        <td><strong>{formatBDT(b.totalAmount)}</strong></td>
                        <td><span className={`badge ${STATUS_BADGE[b.status] || 'badge-slate'}`}>{b.status}</span></td>
                        <td>
                          <div className="row">
                            {['CONFIRMED','CHECKED_IN','COMPLETED'].includes(b.status) && b.status !== 'COMPLETED' && (
                              <button className="btn btn-sm btn-gold" onClick={() => updateStatus(b.id, b.status === 'CONFIRMED' ? 'CHECKED_IN' : 'COMPLETED')}>{b.status === 'CONFIRMED' ? 'Check-in' : 'Complete'}</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {/* ---- ADMIN / SUPER_ADMIN ---- */}
        {(user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN') && (
          <>
            <div className="stat-grid">
              <div className="card stat"><div className="k">Users</div><div className="v">{adminUsers.length}</div></div>
              <div className="card stat"><div className="k">KYC Pending</div><div className="v">{kycList.filter(k => k.status === 'PENDING').length}</div></div>
              <div className="card stat"><div className="k">KYC Approved</div><div className="v">{kycList.filter(k => k.status === 'APPROVED').length}</div></div>
              <div className="card stat"><div className="k">Bookings</div><div className="v">{allBookings.length}</div></div>
            </div>

            <h2 className="section-title">KYC Review (NID-sensitive — reviewers only)</h2>
            {kycList.length === 0 ? (
              <div className="card empty"><h3>No KYC submissions</h3></div>
            ) : (
              <div className="card" style={{ marginBottom: 22 }}>
                <table className="table">
                  <thead><tr><th>User</th><th>NID</th><th>Status</th><th>Submitted</th><th>Action</th></tr></thead>
                  <tbody>
                    {kycList.map(k => (
                      <tr key={k.id}>
                        <td>{k.user.name}<div className="muted">{k.user.phone}</div></td>
                        <td><div className="mono">{k.nidNumber}</div><div className="muted">{k.nidFullName}</div></td>
                        <td><span className={`badge ${STATUS_BADGE[k.status] || 'badge-slate'}`}>{k.status}</span></td>
                        <td>{fmtDate(k.createdAt)}</td>
                        <td>
                          {k.status === 'PENDING' && (
                            <div className="row">
                              <button className="btn btn-sm btn-gold" onClick={() => reviewKyc(k.id, 'APPROVED')}>Approve</button>
                              <button className="btn btn-sm btn-outline" onClick={() => reviewKyc(k.id, 'REJECTED')}>Reject</button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <h2 className="section-title">All Users</h2>
            <div className="card" style={{ marginBottom: 22 }}>
              <table className="table">
                <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th></tr></thead>
                <tbody>
                  {adminUsers.map(u => (
                    <tr key={u.id}>
                      <td><strong>{u.name}</strong></td>
                      <td>{u.email}</td>
                      <td className="mono">{u.phone}</td>
                      <td><span className={`badge ${roleColor(u.role)}`}>{u.role}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2 className="section-title">All Bookings</h2>
            {allBookings.length === 0 ? (
              <div className="card empty"><h3>No bookings</h3></div>
            ) : (
              <div className="card">
                <table className="table">
                  <thead><tr><th>Code</th><th>Property</th><th>Guest</th><th>Total</th><th>Status</th></tr></thead>
                  <tbody>
                    {allBookings.map(b => (
                      <tr key={b.id}>
                        <td className="mono">{b.bookingCode}</td>
                        <td>{b.property.name}</td>
                        <td>{b.guest?.name || '—'}</td>
                        <td>{formatBDT(b.totalAmount)}</td>
                        <td><span className={`badge ${STATUS_BADGE[b.status] || 'badge-slate'}`}>{b.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
}
