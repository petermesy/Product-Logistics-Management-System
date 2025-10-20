import { useEffect, useState, useMemo } from "react";
import io from "socket.io-client";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import MapComponent from "@/components/MapComponent";
import Header from "@/components/Header";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const CustomerDashboard = ({ customerId }: { customerId: string }) => {
  const [shipments, setShipments] = useState([]);
  const [driverLocations, setDriverLocations] = useState<{ [shipmentId: string]: { latitude: number; longitude: number } }>({});

  // Fetch shipments assigned to this customer
  useEffect(() => {
    if (!customerId) return;
    axios
      .get(`${API_URL}/api/shipments/customer/${customerId}`)
      .then(res => setShipments(res.data))
      .catch(() => setShipments([]));
  }, [customerId]);

  // Listen for live driver location updates
  useEffect(() => {
    if (!shipments.length) return;
    const socket = io(API_URL);

    // Join all shipment rooms for this customer
    shipments.forEach(shipment => {
      socket.emit("joinRoom", `shipment_${shipment.shipment_id}`);
    });

    socket.on("driverLocationUpdate", (data) => {
      setDriverLocations(prev => ({
        ...prev,
        [data.shipmentId]: { latitude: data.latitude, longitude: data.longitude }
      }));
    });

    return () => socket.disconnect();
  }, [shipments]);

  // Combine shipment data with live driver locations
  const shipmentsWithLocation = useMemo(
    () =>
      shipments.map(item => ({
        ...item,
        driverLocation: driverLocations[item.shipment_id] || null,
      })),
    [shipments, driverLocations]
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <Header />
      <div className="container mx-auto py-8 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Customer Dashboard</CardTitle>
            <CardDescription>
              Track your shipments and see your driver's live location
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6">
              {shipmentsWithLocation.length === 0 ? (
                <Card>
                  <CardContent className="p-6 text-center">
                    <p className="text-slate-600">No shipments assigned.</p>
                  </CardContent>
                </Card>
              ) : (
                shipmentsWithLocation.map((item) => (
                  <Card key={item.shipment_id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">{item.product_id}</CardTitle>
                          <CardDescription className="flex items-center gap-2 mt-1">
                            Shipment ID: {item.shipment_id}
                          </CardDescription>
                        </div>
                        <span className="font-medium">{item.status}</span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <div>
                            <span className="font-medium">From:</span> {item.from_location}
                          </div>
                          <div>
                            <span className="font-medium">To:</span> {item.to_location}
                          </div>
                          <div>
                            <span className="font-medium">Driver:</span> {item.driver?.username || "N/A"}
                          </div>
                          <div>
                            <span className="font-medium">Quantity:</span> {item.quantity}
                          </div>
                          {item.driverLocation && (
                            <div className="mt-2 text-xs text-slate-500">
                              <span className="font-medium">Driver Location:</span>{" "}
                              Lat: {item.driverLocation.latitude.toFixed(6)}, Lng: {item.driverLocation.longitude.toFixed(6)}
                            </div>
                          )}
                        </div>
                        <div>
                          <div style={{ height: 200 }}>
                            <MapComponent
                              vehicles={
                                item.driverLocation
                                  ? [
                                      {
                                        id: item.shipment_id,
                                        driverId: item.driver_id,
                                        driverName: item.driver?.username,
                                        location: item.driverLocation,
                                        assignedEmployees: [],
                                      },
                                    ]
                                  : []
                              }
                            />
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CustomerDashboard;