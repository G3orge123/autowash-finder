import React, { useState } from 'react';
import { Container } from '../components/layout';
import { Badge, Button, Card, Input, Modal, Spinner } from '../components/ui';
import {
  useAuth, useMyStations, useCreateStation, useAddService,
  useUpdateService, useOwnerBookings, useStationPromotions, useAddPromotion, useDeletePromotion,
} from '../hooks';
import { Promotion, WashStation } from '../types';

type Tab = 'servicii' | 'rezervari' | 'promotii';

type BadgeVariant = 'primary' | 'success' | 'warning' | 'danger' | 'gray';
const statusVariant = (s: string): BadgeVariant =>
  ({ PENDING: 'warning', CONFIRMED: 'success', COMPLETED: 'primary', CANCELLED: 'danger' } as any)[s] ?? 'gray';
const statusLabel = (s: string) =>
  ({ PENDING: 'În așteptare', CONFIRMED: 'Confirmat', COMPLETED: 'Finalizat', CANCELLED: 'Anulat' } as any)[s] ?? s;

// ── Inline price editor component ──────────────────────────────────────────
const InlineEdit: React.FC<{
  label: string; value: string | number; type?: string; unit?: string;
  onSave: (v: string) => void; saving?: boolean;
}> = ({ label, value, type = 'text', unit, onSave, saving }) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value));

  const commit = () => { onSave(draft); setEditing(false); };
  const cancel = () => { setDraft(String(value)); setEditing(false); };

  if (editing) {
    return (
      <div className="flex items-center gap-1">
        <input
          type={type}
          step={type === 'number' ? '0.01' : undefined}
          min={type === 'number' ? '0' : undefined}
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') cancel(); }}
          autoFocus
          className="w-24 border border-blue-400 rounded px-2 py-0.5 text-sm focus:outline-none"
        />
        {unit && <span className="text-xs text-gray-400">{unit}</span>}
        <button onClick={commit} disabled={saving} className="text-green-600 hover:text-green-800 text-xs font-bold">✓</button>
        <button onClick={cancel} className="text-gray-400 hover:text-gray-600 text-xs">✕</button>
      </div>
    );
  }
  return (
    <button
      onClick={() => { setDraft(String(value)); setEditing(true); }}
      title={`Editează ${label}`}
      className="group flex items-center gap-1 text-left"
    >
      <span className="font-semibold text-blue-700">{value}{unit ? ` ${unit}` : ''}</span>
      <span className="text-gray-300 group-hover:text-blue-400 text-xs transition">✏</span>
    </button>
  );
};

// ── Promotions sub-panel for one station ───────────────────────────────────
const PromotionsPanel: React.FC<{ station: WashStation }> = ({ station }) => {
  const { data: promotions = [], isLoading } = useStationPromotions(station.id);
  const addPromotion = useAddPromotion();
  const deletePromotion = useDeletePromotion();
  const [showForm, setShowForm] = useState(false);
  const today = new Date().toISOString().split('T')[0];
  const [form, setForm] = useState({ title: '', discountPercent: '', startDate: today, endDate: '' });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addPromotion.mutate(
      {
        stationId: station.id,
        data: {
          title: form.title,
          discountPercent: Number(form.discountPercent),
          startDate: form.startDate,
          endDate: form.endDate,
        },
      },
      { onSuccess: () => { setShowForm(false); setForm({ title: '', discountPercent: '', startDate: today, endDate: '' }); } }
    );
  };

  return (
    <div className="mt-4 border-t border-gray-100 pt-4">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-semibold text-gray-700">Promoții — {station.name}</h4>
        <Button size="sm" variant="primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Anulează' : '+ Promoție'}
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="bg-gray-50 rounded-lg p-4 mb-4 space-y-3 border border-gray-200">
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Titlu promoție</label>
              <input
                required
                placeholder="ex: Weekend discount"
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Reducere (%)</label>
              <input
                required type="number" min="1" max="100"
                placeholder="ex: 20"
                value={form.discountPercent}
                onChange={e => setForm(f => ({ ...f, discountPercent: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Data start</label>
              <input
                required type="date" min={today}
                value={form.startDate}
                onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Data final</label>
              <input
                required type="date" min={form.startDate || today}
                value={form.endDate}
                onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="submit" variant="primary" size="sm" isLoading={addPromotion.isPending}>
              Salvează promoția
            </Button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="flex justify-center py-4"><Spinner size="sm" /></div>
      ) : promotions.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-3">Nicio promoție creată.</p>
      ) : (
        <div className="space-y-2">
          {promotions.map((p: Promotion) => (
            <div key={p.id} className={`flex items-center justify-between rounded-lg px-4 py-3 border ${p.active ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
              <div>
                <p className="font-medium text-gray-900 text-sm">{p.title}</p>
                <p className="text-xs text-gray-500">{p.startDate} → {p.endDate}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className={`text-lg font-bold ${p.active ? 'text-green-700' : 'text-gray-400'}`}>
                  -{p.discountPercent}%
                </span>
                {p.active && <Badge label="Activă" variant="success" />}
                <button
                  onClick={() => deletePromotion.mutate({ stationId: station.id, promoId: p.id })}
                  className="text-red-400 hover:text-red-600 text-xs font-medium"
                >
                  Șterge
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ── Main Dashboard ──────────────────────────────────────────────────────────
const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { data: stations = [], isLoading, isError } = useMyStations();
  const { data: ownerBookings = [], isLoading: bookingsLoading } = useOwnerBookings();
  const createStation = useCreateStation();
  const addService = useAddService();
  const updateService = useUpdateService();

  const [tab, setTab] = useState<Tab>('servicii');
  const [stationOpen, setStationOpen] = useState(false);
  const [stationForm, setStationForm] = useState({ name: '', address: '', latitude: '', longitude: '' });
  const [serviceOpen, setServiceOpen] = useState(false);
  const [targetStation, setTargetStation] = useState<WashStation | null>(null);
  const [serviceForm, setServiceForm] = useState({ name: '', description: '', price: '', durationMinutes: '' });
  const [expanded, setExpanded] = useState<number | null>(null);
  const [promoStation, setPromoStation] = useState<WashStation | null>(null);

  const handleCreateStation = (e: React.FormEvent) => {
    e.preventDefault();
    createStation.mutate(
      {
        name: stationForm.name,
        address: stationForm.address,
        latitude: stationForm.latitude ? Number(stationForm.latitude) : undefined,
        longitude: stationForm.longitude ? Number(stationForm.longitude) : undefined,
      },
      { onSuccess: () => { setStationOpen(false); setStationForm({ name: '', address: '', latitude: '', longitude: '' }); createStation.reset(); } }
    );
  };

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetStation) return;
    addService.mutate(
      { stationId: targetStation.id, data: { name: serviceForm.name, description: serviceForm.description || undefined, price: Number(serviceForm.price), durationMinutes: Number(serviceForm.durationMinutes) } },
      { onSuccess: () => { setServiceOpen(false); setTargetStation(null); } }
    );
  };

  const handleUpdateField = (stationId: number, serviceId: number, field: string, value: string) => {
    const update: Record<string, any> = {};
    if (field === 'price') update.price = Number(value);
    else if (field === 'durationMinutes') update.durationMinutes = Number(value);
    else update[field] = value;
    updateService.mutate({ stationId, serviceId, data: update });
  };

  const tabClass = (t: Tab) =>
    `px-5 py-2.5 text-sm font-medium rounded-lg transition-all ${tab === t ? 'bg-blue-600 text-white shadow' : 'text-gray-600 hover:bg-gray-100'}`;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <section className="border-b bg-white py-8">
        <Container>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">Panou proprietar</p>
              <h1 className="mt-1 text-3xl font-bold text-gray-900">Dashboard</h1>
              {user?.email && <p className="mt-1 text-sm text-gray-500">{user.email}</p>}
            </div>
            <Button variant="primary" onClick={() => { setStationOpen(true); createStation.reset(); }}>
              + Adaugă spălătorie
            </Button>
          </div>
        </Container>
      </section>

      <section className="py-8">
        <Container>
          {/* Summary cards */}
          <div className="grid gap-4 md:grid-cols-3 mb-8">
            <Card>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Spălătorii</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">{stations.length}</p>
            </Card>
            <Card>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Total servicii</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">
                {stations.reduce((sum, s) => sum + s.services.length, 0)}
              </p>
            </Card>
            <Card>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Total rezervări</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">{ownerBookings.length}</p>
            </Card>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-6 bg-white rounded-xl p-1.5 w-fit shadow-sm border border-gray-100">
            <button className={tabClass('servicii')} onClick={() => setTab('servicii')}>Servicii & Stații</button>
            <button className={tabClass('rezervari')} onClick={() => setTab('rezervari')}>
              Rezervări {ownerBookings.length > 0 && <span className="ml-1 bg-blue-100 text-blue-700 text-xs px-1.5 py-0.5 rounded-full">{ownerBookings.length}</span>}
            </button>
            <button className={tabClass('promotii')} onClick={() => setTab('promotii')}>Promoții</button>
          </div>

          {/* ── TAB: Servicii ── */}
          {tab === 'servicii' && (
            <div>
              {isLoading ? (
                <div className="flex justify-center py-16"><Spinner size="lg" /></div>
              ) : isError ? (
                <p className="text-center text-red-600">Eroare la încărcarea spălătoriilor.</p>
              ) : stations.length === 0 ? (
                <Card><p className="text-center text-gray-500 py-10">Nu ai nicio spălătorie. Apasă „+ Adaugă spălătorie".</p></Card>
              ) : (
                <div className="space-y-4">
                  {stations.map((station) => (
                    <Card key={station.id}>
                      <div className="flex items-start justify-between cursor-pointer" onClick={() => setExpanded(expanded === station.id ? null : station.id)}>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{station.name}</h3>
                          {station.address && <p className="text-sm text-gray-500 mt-0.5">📍 {station.address}</p>}
                          <p className="text-xs text-gray-400 mt-1">{station.services.length} {station.services.length === 1 ? 'serviciu' : 'servicii'}</p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <Button size="sm" variant="primary" onClick={(e) => { e.stopPropagation(); setTargetStation(station); setServiceForm({ name: '', description: '', price: '', durationMinutes: '' }); addService.reset(); setServiceOpen(true); }}>
                            + Serviciu
                          </Button>
                          <span className="text-gray-400 text-lg select-none">{expanded === station.id ? '▲' : '▼'}</span>
                        </div>
                      </div>

                      {expanded === station.id && (
                        <div className="mt-5 border-t border-gray-100 pt-5">
                          <h4 className="text-sm font-semibold text-gray-700 mb-1">Servicii — <span className="text-gray-400 font-normal text-xs">Click pe preț sau durată pentru a edita instant</span></h4>
                          {station.services.length === 0 ? (
                            <p className="text-sm text-gray-500 mt-3">Niciun serviciu. Apasă „+ Serviciu".</p>
                          ) : (
                            <div className="divide-y divide-gray-100">
                              {station.services.map((svc) => (
                                <div key={svc.id} className="py-3 flex items-center justify-between gap-4">
                                  <div className="flex-1 min-w-0">
                                    <p className="font-medium text-gray-900">{svc.name}</p>
                                    {svc.description && <p className="text-xs text-gray-500 mt-0.5">{svc.description}</p>}
                                    <div className="flex items-center gap-4 mt-1">
                                      <InlineEdit
                                        label="durată"
                                        value={svc.durationMinutes}
                                        type="number"
                                        unit="min"
                                        onSave={v => handleUpdateField(station.id, svc.id, 'durationMinutes', v)}
                                        saving={updateService.isPending}
                                      />
                                    </div>
                                  </div>
                                  <div className="shrink-0">
                                    <InlineEdit
                                      label="preț"
                                      value={svc.price}
                                      type="number"
                                      unit="RON"
                                      onSave={v => handleUpdateField(station.id, svc.id, 'price', v)}
                                      saving={updateService.isPending}
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── TAB: Rezervări ── */}
          {tab === 'rezervari' && (
            <div>
              {bookingsLoading ? (
                <div className="flex justify-center py-16"><Spinner size="lg" /></div>
              ) : ownerBookings.length === 0 ? (
                <Card><p className="text-center text-gray-500 py-10">Nicio rezervare la spălătoriile tale încă.</p></Card>
              ) : (
                <div className="space-y-3">
                  {ownerBookings.map((b) => (
                    <Card key={b.id}>
                      <div className="flex items-start justify-between gap-4 flex-wrap">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-semibold text-gray-900">{b.stationName}</p>
                            <span className="text-gray-300">·</span>
                            <p className="text-sm text-gray-600">{b.serviceName}</p>
                          </div>
                          <div className="mt-1.5 flex flex-wrap gap-4 text-xs text-gray-500">
                            <span>
                              👤 {b.customerName || b.customerEmail}
                              {b.customerName && b.customerEmail && ` (${b.customerEmail})`}
                            </span>
                            <span>
                              📅 {new Date(b.startTime).toLocaleDateString('ro-RO', { day: '2-digit', month: 'short', year: 'numeric' })}
                              {' '}la{' '}
                              {new Date(b.startTime).toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            <span>⏱ {b.durationMinutes} min</span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2 shrink-0">
                          <Badge label={statusLabel(b.status)} variant={statusVariant(b.status)} />
                          <span className="font-bold text-blue-700">{b.price} RON</span>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── TAB: Promoții ── */}
          {tab === 'promotii' && (
            <div>
              {stations.length === 0 ? (
                <Card><p className="text-center text-gray-500 py-10">Adaugă mai întâi o spălătorie.</p></Card>
              ) : (
                <div className="space-y-4">
                  {stations.map((station) => (
                    <Card key={station.id}>
                      <PromotionsPanel station={station} />
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}
        </Container>
      </section>

      {/* Add station modal */}
      <Modal isOpen={stationOpen} onClose={() => setStationOpen(false)} title="Adaugă spălătorie" size="lg">
        <form onSubmit={handleCreateStation} className="space-y-5">
          {createStation.error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {(createStation.error as any)?.message || 'Eroare la creare.'}
            </div>
          )}
          <Input label="Nume spălătorie" value={stationForm.name} onChange={e => setStationForm(f => ({ ...f, name: e.target.value }))} required />
          <Input label="Adresă" value={stationForm.address} onChange={e => setStationForm(f => ({ ...f, address: e.target.value }))} required />
          <div className="grid gap-4 md:grid-cols-2">
            <Input label="Latitudine (opțional)" type="number" step="any" value={stationForm.latitude} onChange={e => setStationForm(f => ({ ...f, latitude: e.target.value }))} />
            <Input label="Longitudine (opțional)" type="number" step="any" value={stationForm.longitude} onChange={e => setStationForm(f => ({ ...f, longitude: e.target.value }))} />
          </div>
          <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
            <Button type="button" variant="ghost" onClick={() => setStationOpen(false)}>Anulează</Button>
            <Button type="submit" variant="primary" isLoading={createStation.isPending}>Salvează</Button>
          </div>
        </form>
      </Modal>

      {/* Add service modal */}
      <Modal isOpen={serviceOpen} onClose={() => setServiceOpen(false)} title={`Adaugă serviciu — ${targetStation?.name ?? ''}`} size="lg">
        <form onSubmit={handleAddService} className="space-y-5">
          {addService.error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {(addService.error as any)?.message || 'Eroare la adăugare.'}
            </div>
          )}
          <Input label="Nume serviciu" value={serviceForm.name} onChange={e => setServiceForm(f => ({ ...f, name: e.target.value }))} required />
          <Input label="Descriere (opțional)" value={serviceForm.description} onChange={e => setServiceForm(f => ({ ...f, description: e.target.value }))} />
          <div className="grid gap-4 md:grid-cols-2">
            <Input label="Preț (RON)" type="number" step="0.01" min="0.01" value={serviceForm.price} onChange={e => setServiceForm(f => ({ ...f, price: e.target.value }))} required />
            <Input label="Durată (minute)" type="number" min="1" value={serviceForm.durationMinutes} onChange={e => setServiceForm(f => ({ ...f, durationMinutes: e.target.value }))} required />
          </div>
          <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
            <Button type="button" variant="ghost" onClick={() => setServiceOpen(false)}>Anulează</Button>
            <Button type="submit" variant="primary" isLoading={addService.isPending}>Adaugă serviciu</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Dashboard;
