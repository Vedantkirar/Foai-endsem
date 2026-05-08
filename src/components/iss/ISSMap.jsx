import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Rocket } from 'lucide-react';

// Custom ISS Icon
const issIcon = new L.Icon({
  iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/d0/International_Space_Station.svg',
  iconSize: [50, 50],
  iconAnchor: [25, 25],
  popupAnchor: [0, -25],
});

// Component to recenter map when ISS moves
const MapRecenter = ({ lat, lon }) => {
  const map = useMap();
  useEffect(() => {
    if (lat && lon) {
      map.setView([lat, lon], map.getZoom());
    }
  }, [lat, lon, map]);
  return null;
};

export const ISSMap = ({ positions }) => {
  const currentPos = positions[positions.length - 1];
  const polylinePositions = positions.map((p) => [p.lat, p.lon]);

  if (!currentPos) {
    return (
      <div className="h-[400px] w-full flex items-center justify-center bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse">
        <Rocket className="w-10 h-10 text-slate-400 animate-bounce" />
      </div>
    );
  }

  return (
    <div className="h-[400px] w-full rounded-xl overflow-hidden shadow-lg border border-slate-200 dark:border-slate-700 relative z-0">
      <MapContainer
        center={[currentPos.lat, currentPos.lon]}
        zoom={4}
        scrollWheelZoom={true}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapRecenter lat={currentPos.lat} lon={currentPos.lon} />
        <Marker position={[currentPos.lat, currentPos.lon]} icon={issIcon}>
          <Popup>
            <div className="text-center font-semibold">
              ISS Current Location <br />
              Lat: {currentPos.lat.toFixed(4)} <br />
              Lon: {currentPos.lon.toFixed(4)}
            </div>
          </Popup>
        </Marker>
        {polylinePositions.length > 1 && (
          <Polyline
            positions={polylinePositions}
            color="#aa3bff"
            weight={4}
            opacity={0.7}
            dashArray="10, 10"
          />
        )}
      </MapContainer>
    </div>
  );
};
