import React, { useState } from 'react';
import { Store, Plus, MapPin, Edit, Trash2 } from 'lucide-react';

// Mock data bazat pe entitatea WashStation din backend
const MOCK_OWNED_STATIONS = [
  {
    id: 1,
    name: "AutoSpa Premium",
    address: "Strada București nr. 10, Sector 1",
    totalBookings: 15,
    revenue: 1250
  }
];

export const OwnerStationsPage = () => {
  const [stations, setStations] = useState(MOCK_OWNED_STATIONS);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newStationName, setNewStationName] = useState('');
  const [newStationAddress, setNewStationAddress] = useState('');

  const handleAddStation = (e: React.FormEvent) => {
    e.preventDefault();
    const newStation = {
      id: Date.now(),
      name: newStationName,
      address: newStationAddress,
      totalBookings: 0,
      revenue: 0
    };
    setStations([...stations, newStation]);
    setNewStationName('');
    setNewStationAddress('');
    setShowAddForm(false);
    alert('Spălătorie adăugată cu succes!');
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Ești sigur că vrei să ștergi această spălătorie?')) {
      setStations(stations.filter(s => s.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Spălătoriile Mele</h1>
          <p className="text-sm text-gray-500 mt-1">Gestionează locațiile tale (Panou Proprietar)</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4 mr-2" />
          Adaugă Locație
        </button>
      </div>

      {showAddForm && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-blue-100 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Adaugă o spălătorie nouă</h2>
          <form onSubmit={handleAddStation} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nume Spălătorie</label>
              <input
                type="text"
                required
                value={newStationName}
                onChange={(e) => setNewStationName(e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="Ex: Super Wash"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Adresă</label>
              <input
                type="text"
                required
                value={newStationAddress}
                onChange={(e) => setNewStationAddress(e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="Ex: Str. Lalelelor nr. 12"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
              >
                Anulează
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-md"
              >
                Salvează
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stations.map(station => (
          <div key={station.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-50 text-blue-600">
                  <Store className="w-5 h-5" />
                </div>
                <div className="flex gap-2">
                  <button className="text-gray-400 hover:text-blue-600 transition-colors">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(station.id)} className="text-gray-400 hover:text-red-600 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-1">{station.name}</h3>
              <div className="flex items-start text-sm text-gray-500 mb-6">
                <MapPin className="h-4 w-4 mr-1.5 mt-0.5 flex-shrink-0" />
                <span className="line-clamp-2">{station.address}</span>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 border-t border-gray-100 pt-4">
              <div>
                <p className="text-xs text-gray-500 font-medium uppercase">Programări</p>
                <p className="text-lg font-bold text-gray-900">{station.totalBookings}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium uppercase">Venit total</p>
                <p className="text-lg font-bold text-green-600">{station.revenue} RON</p>
              </div>
            </div>
          </div>
        ))}

        {stations.length === 0 && (
          <div className="col-span-full text-center py-12 bg-white rounded-xl border border-gray-100">
            <Store className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">Nu deții nicio spălătorie momentan.</p>
          </div>
        )}
      </div>
    </div>
  );
};