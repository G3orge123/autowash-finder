import React from 'react';
import { Container } from '../components/layout';
import { Badge, Card, Spinner } from '../components/ui';
import { useUserBookings, useUserStats } from '../hooks';

type BadgeVariant = 'primary' | 'success' | 'warning' | 'danger' | 'gray';

const statusVariant = (s: string): BadgeVariant =>
  ({ PENDING: 'warning', CONFIRMED: 'success', COMPLETED: 'primary', CANCELLED: 'danger' } as any)[s] ?? 'gray';

const statusLabel = (s: string) =>
  ({ PENDING: 'În așteptare', CONFIRMED: 'Confirmat', COMPLETED: 'Finalizat', CANCELLED: 'Anulat' } as any)[s] ?? s;

const fmt = (n: number) => n.toFixed(2);

const BookingsPage: React.FC = () => {
  const { data: bookings = [], isLoading, isError } = useUserBookings();
  const { data: stats } = useUserStats();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <section className="bg-white border-b py-8">
        <Container>
          <h1 className="text-3xl font-bold text-gray-900">Rezervările mele</h1>
          <p className="mt-1 text-sm text-gray-500">{bookings.length} rezervări în total</p>
        </Container>
      </section>

      <section className="py-10">
        <Container className="space-y-8">
          {/* Statistics */}
          {stats && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Statistici cheltuieli</h2>
              <div className="grid gap-4 md:grid-cols-4">
                <Card>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Total cheltuit</p>
                  <p className="mt-2 text-2xl font-bold text-blue-700">{fmt(stats.totalSpent)} RON</p>
                  <p className="text-xs text-gray-400 mt-1">{stats.totalBookings} rezervări</p>
                </Card>
                <Card>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Luna aceasta</p>
                  <p className="mt-2 text-2xl font-bold text-green-700">{fmt(stats.spentThisMonth)} RON</p>
                  <p className="text-xs text-gray-400 mt-1">{stats.bookingsThisMonth} rezervări</p>
                </Card>
                <Card>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Săptămâna aceasta</p>
                  <p className="mt-2 text-2xl font-bold text-purple-700">{fmt(stats.spentThisWeek)} RON</p>
                  <p className="text-xs text-gray-400 mt-1">{stats.bookingsThisWeek} rezervări</p>
                </Card>
                <Card>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Medie / rezervare</p>
                  <p className="mt-2 text-2xl font-bold text-orange-600">{fmt(stats.averagePerBooking)} RON</p>
                  <p className="text-xs text-gray-400 mt-1">pe rezervare finalizată</p>
                </Card>
              </div>

              {/* Monthly chart */}
              {stats.spentByMonth && Object.keys(stats.spentByMonth).length > 0 && (
                <Card className="mt-4">
                  <h3 className="text-sm font-semibold text-gray-700 mb-4">Cheltuieli lunare (ultimele 6 luni)</h3>
                  <div className="flex items-end gap-2 h-28">
                    {Object.entries(stats.spentByMonth).map(([month, amount]) => {
                      const max = Math.max(...Object.values(stats.spentByMonth), 1);
                      const pct = Math.round((amount / max) * 100);
                      return (
                        <div key={month} className="flex-1 flex flex-col items-center gap-1">
                          <span className="text-xs font-medium text-gray-700">{amount > 0 ? `${amount}` : ''}</span>
                          <div className="w-full bg-blue-100 rounded-t" style={{ height: `${Math.max(pct, 4)}%` }}>
                            <div className="w-full h-full bg-blue-500 rounded-t" />
                          </div>
                          <span className="text-xs text-gray-400 text-center leading-tight">{month}</span>
                        </div>
                      );
                    })}
                  </div>
                </Card>
              )}

              {/* Status breakdown */}
              {stats.bookingsByStatus && (
                <Card className="mt-4">
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">Rezervări după status</h3>
                  <div className="flex flex-wrap gap-3">
                    {Object.entries(stats.bookingsByStatus).map(([status, count]) => (
                      <div key={status} className="flex items-center gap-2">
                        <Badge label={statusLabel(status)} variant={statusVariant(status)} />
                        <span className="text-sm font-semibold text-gray-700">{String(count)}</span>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>
          )}

          {/* Bookings list */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Istoricul rezervărilor</h2>
            {isLoading ? (
              <div className="flex justify-center py-12"><Spinner size="lg" /></div>
            ) : isError ? (
              <p className="text-center text-red-600">Eroare la încărcarea rezervărilor.</p>
            ) : bookings.length === 0 ? (
              <Card>
                <p className="text-center text-gray-500 py-8">
                  Nicio rezervare încă. Caută o spălătorie și rezervă un serviciu!
                </p>
              </Card>
            ) : (
              <div className="space-y-3">
                {bookings.map((b) => (
                  <Card key={b.id}>
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900">{b.stationName}</p>
                        {b.stationAddress && (
                          <p className="text-xs text-gray-400 mt-0.5">📍 {b.stationAddress}</p>
                        )}
                        <p className="text-sm text-gray-600 mt-1">{b.serviceName}</p>
                        <div className="flex flex-wrap gap-4 mt-2 text-xs text-gray-500">
                          <span>
                            📅{' '}
                            {new Date(b.startTime).toLocaleDateString('ro-RO', {
                              day: '2-digit',
                              month: 'long',
                              year: 'numeric',
                            })}{' '}
                            ·{' '}
                            {new Date(b.startTime).toLocaleTimeString('ro-RO', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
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
        </Container>
      </section>
    </div>
  );
};

export default BookingsPage;
