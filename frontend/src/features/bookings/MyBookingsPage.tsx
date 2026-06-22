import React, { useState } from 'react';
import { Calendar, Clock, MapPin, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

// Mock data bazat pe entitatea Booking și BookingStatus din backend
const MOCK_BOOKINGS = [
  {
    id: 1,
    stationName: "AutoSpa Premium",
    address: "Strada București nr. 10, Sector 1",
    serviceName: "Spălare Exterior Premium",
    date: "2026-06-25",
    time: "10:30",
    totalPrice: 40,
    status: "CONFIRMED" // PENDING, CONFIRMED, CANCELLED, COMPLETED
  },
  {
    id: 2,
    stationName: "EcoWash Express",
    address: "Bulevardul Unirii nr. 45, Sector 3",
    serviceName: "Spălare Interior & Exterior",
    date: "2026-06-28",
    time: "14:00",
    totalPrice: 70,
    status: "PENDING"
  },
  {
    id: 3,
    stationName: "Night & Day Carwash",
    address: "Șoseaua Mihai Bravu nr. 210, Sector 2",
    serviceName: "Curățare Tapițerie",
    date: "2026-05-15",
    time: "09:00",
    totalPrice: 250,
    status: "COMPLETED"
  }
];

const StatusBadge = ({ status }: { status: string }) => {
  switch (status) {
    case 'CONFIRMED':
      return <span className="flex items-center text-sm font-medium text-green-700 bg-green-50 px-3 py-1 rounded-full border border-green-200"><CheckCircle className="w-4 h-4 mr-1.5" /> Confirmat</span>;
    case 'PENDING':
      return <span className="flex items-center text-sm font-medium text-yellow-700 bg-yellow-50 px-3 py-1 rounded-full border border-yellow-200"><AlertCircle className="w-4 h-4 mr-1.5" /> În așteptare</span>;
    case 'CANCELLED':
      return <span className="flex items-center text-sm font-medium text-red-700 bg-red-50 px-3 py-1 rounded-full border border-red-200"><XCircle className="w-4 h-4 mr-1.5" /> Anulat</span>;
    case 'COMPLETED':
      return <span className="flex items-center text-sm font-medium text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200"><CheckCircle className="w-4 h-4 mr-1.5" /> Finalizat</span>;
    default:
      return null;
  }
};

export const MyBookingsPage = () => {
  const [filter, setFilter] = useState<'ALL' | 'UPCOMING' | 'PAST'>('ALL');

  const filteredBookings = MOCK_BOOKINGS.filter(booking => {
    if (filter === 'ALL') return true;
    if (filter === 'UPCOMING') return ['PENDING', 'CONFIRMED'].includes(booking.status);
    if (filter === 'PAST') return ['COMPLETED', 'CANCELLED'].includes(booking.status);
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Rezervările Mele</h1>
          <p className="text-sm text-gray-500 mt-1">Gestionează programările tale la spălătorii</p>
        </div>

        <div className="flex bg-white rounded-lg shadow-sm border border-gray-200 p-1">
          {(['ALL', 'UPCOMING', 'PAST'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                filter === f 
                  ? 'bg-blue-50 text-blue-700' 
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              {f === 'ALL' ? 'Toate' : f === 'UPCOMING' ? 'Viitoare' : 'Trecute'}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filteredBookings.map(booking => (
          <div key={booking.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all hover:shadow-md">
            
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-3">
                <h3 className="text-lg font-bold text-gray-900">{booking.stationName}</h3>
                <StatusBadge status={booking.status} />
              </div>
              
              <div className="flex items-center text-sm text-gray-500">
                <MapPin className="h-4 w-4 mr-1.5" />
                {booking.address}
              </div>
              
              <div className="inline-block bg-gray-50 px-3 py-1.5 rounded-md text-sm font-medium text-gray-700 border border-gray-100">
                {booking.serviceName}
              </div>
            </div>

            <div className="flex flex-row md:flex-col items-center md:items-end justify-between w-full md:w-auto border-t md:border-t-0 border-gray-100 pt-4 md:pt-0 gap-4">
              <div className="text-left md:text-right">
                <div className="flex items-center text-gray-900 font-semibold mb-1">
                  <Calendar className="h-4 w-4 mr-1.5 text-blue-600" />
                  {booking.date}
                </div>
                <div className="flex items-center text-gray-600 text-sm">
                  <Clock className="h-4 w-4 mr-1.5 text-blue-600" />
                  {booking.time}
                </div>
              </div>
              
              <div className="text-xl font-bold text-gray-900">
                {booking.totalPrice} RON
              </div>
            </div>

          </div>
        ))}

        {filteredBookings.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
            <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">Nu ai nicio rezervare în această categorie.</p>
          </div>
        )}
      </div>
    </div>
  );
};