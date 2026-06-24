import React, { useState } from 'react';
import { Container } from '../components/layout';
import { Button, Card, Input, Modal, Spinner } from '../components/ui';
import { useAuth, useAvailableSlots, useCreateBooking, useStations } from '../hooks';
import { Service, WashStation } from '../types';

type BookingTarget = { station: WashStation; service: Service };

const StationsPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [search, setSearch] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [expanded, setExpanded] = useState<number | null>(null);
  const [booking, setBooking] = useState<BookingTarget | null>(null);
  const [date, setDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const { data: stations = [], isLoading, isError } = useStations(activeSearch);
  const createBooking = useCreateBooking();

  const { data: slots = [], isFetching: slotsFetching } = useAvailableSlots(
    booking?.station.id,
    date || undefined,
    booking?.service.id
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveSearch(search);
  };

  const openBooking = (station: WashStation, service: Service) => {
    if (!isAuthenticated) {
      alert('Trebuie să fii autentificat pentru a face o rezervare.');
      return;
    }
    setBooking({ station, service });
    setDate('');
    setSelectedSlot('');
    setSuccessMsg('');
    createBooking.reset();
  };

  const handleDateChange = (newDate: string) => {
    setDate(newDate);
    setSelectedSlot('');
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!booking || !date || !selectedSlot) return;
    const startTime = `${date}T${selectedSlot}:00`;
    createBooking.mutate(
      { serviceId: booking.service.id, startTime },
      {
        onSuccess: () => {
          setSuccessMsg(`Rezervare creată pentru ${booking.service.name} la ${booking.station.name}!`);
        },
      }
    );
  };

  const today = new Date().toISOString().split('T')[0];

  const bookingError = (() => {
    if (!createBooking.error) return null;
    const err = createBooking.error as any;
    return err?.message || err?.error || 'Eroare la rezervare.';
  })();

  return (
    <div className="min-h-screen">
      {/* Header */}
      <section className="bg-white border-b py-8">
        <Container>
          <h1 className="text-3xl font-bold mb-2">Spălătorii auto</h1>
          <p className="text-sm text-gray-500 mb-6">
            {stations.length} {stations.length === 1 ? 'spălătorie disponibilă' : 'spălătorii disponibile'}
          </p>
          <form onSubmit={handleSearch} className="flex gap-3 max-w-lg">
            <Input
              placeholder="Caută după nume sau adresă..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1"
            />
            <Button type="submit" variant="primary">Caută</Button>
          </form>
        </Container>
      </section>

      {/* List */}
      <section className="py-10">
        <Container>
          {isLoading ? (
            <div className="flex justify-center py-16"><Spinner size="lg" /></div>
          ) : isError ? (
            <p className="text-center text-red-600">Eroare la încărcarea spălătoriilor.</p>
          ) : stations.length === 0 ? (
            <p className="text-center text-gray-500 py-16">
              {activeSearch ? `Niciun rezultat pentru „${activeSearch}".` : 'Nicio spălătorie disponibilă.'}
            </p>
          ) : (
            <div className="space-y-4">
              {stations.map((station) => (
                <Card key={station.id} className="overflow-hidden">
                  {/* Station header */}
                  <div
                    className="flex items-start justify-between cursor-pointer"
                    onClick={() => setExpanded(expanded === station.id ? null : station.id)}
                  >
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-xl font-semibold text-gray-900">{station.name}</h3>
                        {station.activePromotions && station.activePromotions.length > 0 && station.activePromotions.map(p => (
                          <span key={p.id} className="inline-flex items-center gap-1 bg-orange-100 text-orange-700 text-xs font-semibold px-2.5 py-1 rounded-full border border-orange-200">
                            🏷 -{p.discountPercent}% {p.title}
                          </span>
                        ))}
                      </div>
                      {station.address && (
                        <p className="text-sm text-gray-500 mt-1">📍 {station.address}</p>
                      )}
                      <p className="text-sm text-gray-400 mt-1">
                        {station.services.length} {station.services.length === 1 ? 'serviciu' : 'servicii'}
                      </p>
                    </div>
                    <span className="text-gray-400 text-xl select-none">
                      {expanded === station.id ? '▲' : '▼'}
                    </span>
                  </div>

                  {/* Services list */}
                  {expanded === station.id && (
                    <div className="mt-5 border-t border-gray-100 pt-5">
                      {station.services.length === 0 ? (
                        <p className="text-sm text-gray-500">Niciun serviciu adăugat încă.</p>
                      ) : (
                        <div className="divide-y divide-gray-100">
                          {station.services.map((svc) => (
                            <div key={svc.id} className="py-3 flex items-center justify-between gap-4">
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-gray-900">{svc.name}</p>
                                {svc.description && (
                                  <p className="text-xs text-gray-500 mt-0.5">{svc.description}</p>
                                )}
                                <p className="text-xs text-gray-400 mt-0.5">⏱ {svc.durationMinutes} min</p>
                              </div>
                              <div className="flex items-center gap-3 shrink-0">
                                <span className="font-semibold text-blue-700">{svc.price} RON</span>
                                <Button
                                  size="sm"
                                  variant="primary"
                                  onClick={() => openBooking(station, svc)}
                                >
                                  Rezervă
                                </Button>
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
        </Container>
      </section>

      {/* Booking modal */}
      <Modal
        isOpen={!!booking}
        onClose={() => setBooking(null)}
        title="Rezervare serviciu"
        size="lg"
      >
        {booking && (
          <form onSubmit={handleBookingSubmit} className="space-y-5">
            {/* Info summary */}
            <div className="rounded-lg bg-blue-50 border border-blue-200 p-4 space-y-1 text-sm">
              <p><span className="font-medium">Spălătorie:</span> {booking.station.name}</p>
              {booking.station.address && (
                <p><span className="font-medium">Adresă:</span> {booking.station.address}</p>
              )}
              <p><span className="font-medium">Serviciu:</span> {booking.service.name}</p>
              <p><span className="font-medium">Preț:</span> {booking.service.price} RON</p>
              <p><span className="font-medium">Durată:</span> {booking.service.durationMinutes} minute</p>
            </div>

            {successMsg ? (
              <>
                <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                  {successMsg}
                </div>
                <div className="flex justify-end pt-2">
                  <Button type="button" variant="primary" onClick={() => setBooking(null)}>Închide</Button>
                </div>
              </>
            ) : (
              <>
                {bookingError && (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {bookingError}
                  </div>
                )}

                {/* Date picker */}
                <Input
                  label="Alege data"
                  type="date"
                  min={today}
                  value={date}
                  onChange={(e) => handleDateChange(e.target.value)}
                  required
                />

                {/* Slot picker */}
                {date && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">
                      Alege ora (10:00 – 18:00, din 30 în 30 de minute)
                    </p>

                    {slotsFetching ? (
                      <div className="flex justify-center py-6">
                        <Spinner size="md" />
                      </div>
                    ) : slots.length === 0 ? (
                      <p className="text-sm text-gray-500 text-center py-4">
                        Nicio oră disponibilă pentru data aleasă.
                      </p>
                    ) : (
                      <>
                        {/* Legend */}
                        <div className="flex gap-4 mb-3 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <span className="inline-block w-3 h-3 rounded bg-green-100 border border-green-300" />
                            Disponibil
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="inline-block w-3 h-3 rounded bg-red-100 border border-red-200" />
                            Rezervat
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="inline-block w-3 h-3 rounded bg-blue-600" />
                            Selectat
                          </span>
                        </div>

                        <div className="grid grid-cols-4 gap-2">
                          {slots.map((slot) => {
                            const isSelected = selectedSlot === slot.time;
                            return (
                              <button
                                key={slot.time}
                                type="button"
                                disabled={!slot.available}
                                onClick={() => slot.available && setSelectedSlot(slot.time)}
                                className={[
                                  'py-2.5 rounded-lg text-sm font-semibold transition-all',
                                  !slot.available
                                    ? 'bg-red-50 text-red-300 border border-red-100 cursor-not-allowed line-through'
                                    : isSelected
                                    ? 'bg-blue-600 text-white border border-blue-700 shadow-md scale-105'
                                    : 'bg-green-50 text-green-800 border border-green-200 hover:bg-green-100 hover:border-green-400 cursor-pointer',
                                ].join(' ')}
                              >
                                {slot.time}
                              </button>
                            );
                          })}
                        </div>
                      </>
                    )}
                  </div>
                )}

                <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                  <Button type="button" variant="ghost" onClick={() => setBooking(null)}>Anulează</Button>
                  <Button
                    type="submit"
                    variant="primary"
                    isLoading={createBooking.isPending}
                    disabled={!date || !selectedSlot}
                  >
                    Confirmă rezervarea
                  </Button>
                </div>
              </>
            )}
          </form>
        )}
      </Modal>
    </div>
  );
};

export default StationsPage;
