import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Star, Search } from 'lucide-react';

interface StationMock {
  id: number;
  name: string;
  address: string;
  rating: number;
  reviewsCount: number;
  isOpen: boolean;
  imageUrl: string;
}

const MOCK_STATIONS: StationMock[] = [
  {
    id: 1,
    name: "AutoSpa Premium",
    address: "Strada București nr. 10, Sector 1",
    rating: 4.8,
    reviewsCount: 124,
    isOpen: true,
    imageUrl: "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 2,
    name: "EcoWash Express",
    address: "Bulevardul Unirii nr. 45, Sector 3",
    rating: 4.5,
    reviewsCount: 89,
    isOpen: true,
    imageUrl: "https://images.unsplash.com/photo-1601362840469-51e4d8d58785?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 3,
    name: "Night & Day Carwash",
    address: "Șoseaua Mihai Bravu nr. 210, Sector 2",
    rating: 4.2,
    reviewsCount: 56,
    isOpen: false,
    imageUrl: "https://images.unsplash.com/photo-1552930294-6b595f4c2974?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
  }
];

export const StationsPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const filteredStations = MOCK_STATIONS.filter(station => 
    station.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    station.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Găsește o spălătorie</h2>
          <p className="text-sm text-gray-500 mt-1">Alege din {MOCK_STATIONS.length} locații disponibile</p>
        </div>
        
        <div className="relative w-full sm:w-72">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            placeholder="Caută după nume sau adresă..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredStations.map((station) => (
          <div key={station.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-200">
            <div className="h-48 w-full relative">
              <img 
                src={station.imageUrl} 
                alt={station.name} 
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 right-3">
                <span className={`px-2.5 py-1 text-xs font-semibold rounded-full shadow-sm ${station.isOpen ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  {station.isOpen ? 'Deschis' : 'Închis'}
                </span>
              </div>
            </div>

            <div className="p-5">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-bold text-gray-900 truncate pr-2">{station.name}</h3>
                <div className="flex items-center bg-gray-50 px-2 py-1 rounded-md">
                  <Star className="h-4 w-4 text-yellow-400 fill-current" />
                  <span className="ml-1 text-sm font-medium text-gray-700">{station.rating}</span>
                </div>
              </div>

              <div className="flex items-start text-sm text-gray-500 mb-4">
                <MapPin className="h-4 w-4 mr-1.5 mt-0.5 flex-shrink-0" />
                <span className="line-clamp-2">{station.address}</span>
              </div>

              <button 
                onClick={() => navigate(`/stations/${station.id}`)}
                className="w-full mt-2 bg-blue-50 text-blue-600 font-semibold py-2 px-4 rounded-md hover:bg-blue-600 hover:text-white transition-colors duration-200"
              >
                Vezi Servicii & Rezervă
              </button>
            </div>
          </div>
        ))}
        
        {filteredStations.length === 0 && (
          <div className="col-span-full py-12 text-center text-gray-500">
            Nu am găsit nicio spălătorie care să se potrivească căutării tale.
          </div>
        )}
      </div>
    </div>
  );
};