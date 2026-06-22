import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, Star, Clock, ArrowLeft, CheckCircle2 } from 'lucide-react';

const MOCK_STATION = {
  id: 1,
  name: "AutoSpa Premium",
  address: "Strada București nr. 10, Sector 1",
  rating: 4.8,
  services: [
    { id: 101, name: "Spălare Exterior Premium", price: 40, durationMinutes: 30 },
    { id: 102, name: "Spălare Interior & Exterior", price: 70, durationMinutes: 60 },
    { id: 103, name: "Curățare Tapițerie", price: 250, durationMinutes: 180 },
  ],
  timeSlots: [
    { id: 1, time: "10:00", isAvailable: false },
    { id: 2, time: "10:30", isAvailable: true },
    { id: 3, time: "11:00", isAvailable: true },
    { id: 4, time: "11:30", isAvailable: true },
    { id: 5, time: "14:00", isAvailable: true },
  ]
};

export const StationDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [selectedService, setSelectedService] = useState<number | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);

  const handleBooking = () => {
    console.log("Creare programare pentru:", {
      stationId: id,
      serviceId: selectedService,
      timeSlotId: selectedSlot
    });
    alert("Programare inițiată cu succes! (Status: PENDING)");
    navigate('/');
  };

  return (
    <div className="space-y-6">
      <button 
        onClick={() => navigate('/')}
        className="flex items-center text-sm font-medium text-gray-500 hover:text-gray-900"
      >
        <ArrowLeft className="h-4 w-4 mr-1" />
        Înapoi la listă
      </button>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{MOCK_STATION.name}</h1>
            <div className="flex items-center mt-2 text-gray-500">
              <MapPin className="h-5 w-5 mr-1" />
              <span>{MOCK_STATION.address}</span>
            </div>
          </div>
          <div className="flex items-center bg-blue-50 px-3 py-1.5 rounded-lg">
            <Star className="h-5 w-5 text-yellow-400 fill-current" />
            <span className="ml-1.5 text-lg font-bold text-blue-900">{MOCK_STATION.rating}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Alege Serviciul</h2>
            <div className="space-y-3">
              {MOCK_STATION.services.map(service => (
                <div 
                  key={service.id}
                  onClick={() => setSelectedService(service.id)}
                  className={`flex items-center justify-between p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    selectedService === service.id 
                      ? 'border-blue-600 bg-blue-50' 
                      : 'border-gray-100 hover:border-blue-200'
                  }`}
                >
                  <div>
                    <h3 className="font-semibold text-gray-900">{service.name}</h3>
                    <div className="flex items-center text-sm text-gray-500 mt-1">
                      <Clock className="h-4 w-4 mr-1" />
                      {service.durationMinutes} min
                    </div>
                  </div>
                  <div className="text-lg font-bold text-gray-900">
                    {service.price} RON
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 sticky top-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Alege Ora</h2>
            
            <div className="grid grid-cols-3 gap-2 mb-6">
              {MOCK_STATION.timeSlots.map(slot => (
                <button
                  key={slot.id}
                  disabled={!slot.isAvailable}
                  onClick={() => setSelectedSlot(slot.id)}
                  className={`py-2 px-1 text-sm font-medium rounded-md border text-center transition-all ${
                    !slot.isAvailable 
                      ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                      : selectedSlot === slot.id
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-blue-500'
                  }`}
                >
                  {slot.time}
                </button>
              ))}
            </div>

            <button
              disabled={!selectedService || !selectedSlot}
              onClick={handleBooking}
              className="w-full flex items-center justify-center rounded-md bg-green-600 py-3 px-4 text-white font-bold hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              <CheckCircle2 className="h-5 w-5 mr-2" />
              Confirmă Programarea
            </button>
            
            {(!selectedService || !selectedSlot) && (
              <p className="text-sm text-center text-gray-500 mt-3">
                * Selectează un serviciu și o oră pentru a continua.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};