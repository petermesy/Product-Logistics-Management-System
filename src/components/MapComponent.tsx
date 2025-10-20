import React from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Custom icons
const carIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/61/61168.png",
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

const shipmentIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  popupAnchor: [0, -28],
});

interface VehicleData {
  id: string;
  driverId?: string;
  driverName?: string;
  location: { latitude: number; longitude: number };
  assignedEmployees?: string[];
}

interface MapComponentProps {
  vehicles: VehicleData[];
}

const MapComponent: React.FC<MapComponentProps> = ({ vehicles }) => {
  // Center map on first vehicle or default location
  const defaultCenter: [number, number] = [9.0155, 38.7632]; // Example: Addis Ababa
  const firstVehicle = vehicles && vehicles.length > 0 ? vehicles[0] : null;
  const center: [number, number] =
    firstVehicle && firstVehicle.location
      ? [firstVehicle.location.latitude, firstVehicle.location.longitude]
      : defaultCenter;

  return (
    <MapContainer
      center={center}
      zoom={13}
      style={{ height: "100%", width: "100%" }}
      scrollWheelZoom={true}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap contributors"
      />
      {vehicles.map((vehicle) =>
        vehicle.location &&
        typeof vehicle.location.latitude === "number" &&
        typeof vehicle.location.longitude === "number" ? (
          <Marker
            key={vehicle.id}
            position={[vehicle.location.latitude, vehicle.location.longitude]}
            icon={carIcon}
          >
            <Popup>
              <div>
                <strong>Shipment/Vehicle ID:</strong> {vehicle.id}
                <br />
                {vehicle.driverName && (
                  <>
                    <strong>Driver:</strong> {vehicle.driverName}
                    <br />
                  </>
                )}
                <strong>Lat:</strong> {vehicle.location.latitude.toFixed(6)}
                <br />
                <strong>Lng:</strong> {vehicle.location.longitude.toFixed(6)}
              </div>
            </Popup>
          </Marker>
        ) : null
      )}
    </MapContainer>
  );
};

export default MapComponent;