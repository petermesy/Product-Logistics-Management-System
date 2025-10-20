import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { io, Socket } from "socket.io-client";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import MapComponent from "@/components/MapComponent";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header"; // <-- Add this import


const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (x: number) => (x * Math.PI) / 180;
  const R = 6371000; // meters
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

const DriverDashboard = ({ driverId }) => {
  const { toast } = useToast();
  const [shipments, setShipments] = useState([]);
  const [location, setLocation] = useState<{ latitude: number; longitude: number; accuracy?: number; speed?: number; altitude?: number } | null>(null);
  const [isUpdatingLocation, setIsUpdatingLocation] = useState(false);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [customerLocations, setCustomerLocations] = useState<{ [id: string]: { latitude: number, longitude: number, timestamp?: string } }>({});
  const [notifiedCustomers, setNotifiedCustomers] = useState<{ [id: string]: boolean }>({});

  // Fetch assigned shipments for this driver
  useEffect(() => {
    if (!driverId) return;
    axios
      .get(`${API_URL}/api/shipments/driver/${driverId}`)
      .then(res => setShipments(res.data))
      .catch(() => setShipments([]));
  }, [driverId]);

  // Socket.io: join shipment rooms and listen for customer location updates
  useEffect(() => {
    if (!shipments.length) return;
    const socketInstance = io(API_URL);
    shipments.forEach(shipment => {
      socketInstance.emit("joinRoom", `shipment_${shipment.shipment_id}`);
    });
    socketInstance.on("customerLocationUpdate", (data) => {
      setCustomerLocations((prev) => ({
        ...prev,
        [data.customerId]: {
          latitude: data.latitude,
          longitude: data.longitude,
          timestamp: data.timestamp,
        }
      }));
    });
    setSocket(socketInstance);
    return () => {
      shipments.forEach(shipment => {
        socketInstance.emit("leaveRoom", `shipment_${shipment.shipment_id}`);
      });
      socketInstance.disconnect();
    };
  }, [shipments]);

  // Proximity notification effect (driver to customer)
  useEffect(() => {
    if (!location || !customerLocations) return;
    Object.entries(customerLocations).forEach(([customerId, custLoc]) => {
      if (!custLoc.latitude || !custLoc.longitude) return;
      const distance = haversineDistance(
        location.latitude, location.longitude,
        custLoc.latitude, custLoc.longitude
      );
      if (distance < 50 && !notifiedCustomers[customerId]) {
        toast({
          title: "Approaching Customer",
          description: `You are within ${Math.round(distance)} meters of customer ${customerId}`,
          variant: "success",
        });
        setNotifiedCustomers((prev) => ({ ...prev, [customerId]: true }));
      }
      if (distance >= 50 && notifiedCustomers[customerId]) {
        setNotifiedCustomers((prev) => ({ ...prev, [customerId]: false }));
      }
    });
  }, [location, customerLocations, notifiedCustomers, toast]);

  // Send location to backend and emit via socket
  const sendLocation = () => {
    if (!navigator.geolocation) {
      toast({
        title: "Geolocation Error",
        description: "Geolocation is not supported by your browser.",
        variant: "destructive",
      });
      return;
    }
    setIsUpdatingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy, speed, altitude } = pos.coords;
        setLocation({ latitude, longitude, accuracy, speed, altitude });
        // Emit to socket for all shipments
        shipments.forEach(shipment => {
          socket?.emit("driverLocationUpdate", {
            shipmentId: shipment.shipment_id,
            latitude,
            longitude,
            timestamp: new Date().toISOString(),
          });
        });
        setIsUpdatingLocation(false);
      },
      (err) => {
        toast({
          title: "Location Error",
          description: "Could not get your current location: " + err.message,
          variant: "destructive",
        });
        setIsUpdatingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Auto-update location every 30 seconds
  useEffect(() => {
    if (!socket || !shipments.length) return;
    sendLocation(); // Send once on mount
    const interval = setInterval(sendLocation, 30000);
    return () => clearInterval(interval);
    // eslint-disable-next-line
  }, [socket, shipments]);

  // Prepare data for MapComponent
  const vehicleData = useMemo(() => {
    if (!location) return [];
    return shipments.map(s => ({
      id: s.shipment_id,
      driverId: s.driver_id,
      driverName: s.driver?.username,
      location: location,
      assignedEmployees: [], // You can add assigned employees if needed
    }));
  }, [shipments, location]);

  const customerLocationsArray = useMemo(() => {
    return Object.entries(customerLocations).map(([id, loc]) => ({
      id,
      latitude: loc.latitude,
      longitude: loc.longitude,
      timestamp: loc.timestamp,
    }));
  }, [customerLocations]);

  return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <Header />
    <div className="container mx-auto py-8 space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="text-2xl">Driver Dashboard</CardTitle>
            <CardDescription>
              Your assigned shipments and live location sharing
            </CardDescription>
          </div>
          <Button onClick={sendLocation} disabled={isUpdatingLocation}>
            {isUpdatingLocation ? "Updating..." : "Update Location"}
          </Button>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg overflow-hidden border mb-6" style={{ height: 400 }}>
            <MapComponent
              vehicles={vehicleData}
              driverLocation={location || undefined}
              employeeLocations={customerLocationsArray}
              isDriver={true}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="shadow-none border">
              <CardContent className="py-4">
                <div className="font-semibold mb-2">Assigned Shipments</div>
                <ul className="list-disc ml-5">
                  {shipments.length > 0 ? (
                    shipments.map((s) => (
                      <Card key={s.shipment_id}>
                        <b>Product:</b> {s.product_id} <br />
                        <b>From:</b> {s.from_location} <br />
                        <b>To:</b> {s.to_location} <br />
                        <b>Customer:</b> {s.customer?.username || "N/A"} <br />
                        <b>Status:</b> {s.status} <br />
                        <b>Quantity:</b> {s.quantity}
                      </Card>
                    ))
                  ) : (
                    <li>No shipments assigned</li>
                  )}
                </ul>
              </CardContent>
            </Card>
            <Card className="shadow-none border">
              <CardContent className="py-4">
                <div className="font-semibold mb-2">Current Location</div>
                {location ? (
                  <>
                    <div className="text-sm">
                      Lat: {location.latitude.toFixed(6)}, Lng: {location.longitude.toFixed(6)}
                    </div>
               
                  </>
                ) : (
                  <div className="text-sm">Location not available</div>
                )}
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
    </div>
  );
};

export default DriverDashboard;