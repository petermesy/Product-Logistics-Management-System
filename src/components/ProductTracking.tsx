import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { QrCode, Search, MapPin, Package, Clock, Truck } from "lucide-react";
import io from "socket.io-client";
import MapComponent from "./MapComponent";
import { useShipments } from "@/hooks/useShipments";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const ProductTracking = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [searchBarcode, setSearchBarcode] = useState("");
  const { data: shipments, isLoading } = useShipments();
  const [liveLocations, setLiveLocations] = useState<{
    [shipmentId: string]: { latitude: number; longitude: number };
  }>({});

  // useEffect(() => {
  //   const socket = io(API_URL);
  //   socket.on("driverLocationUpdate", (data) => {
  //     setLiveLocations((prev) => ({
  //       ...prev,
  //       [data.shipmentId]: { latitude: data.latitude, longitude: data.longitude }
  //     }));
  //   });
  //   return () => socket.disconnect();
  // }, []);
  useEffect(() => {
    const socket = io(API_URL);

    // Join all shipment rooms
    if (shipments) {
      shipments.forEach((item) => {
        socket.emit("joinRoom", `shipment_${item.shipment_id || item.id}`);
      });
    }

    socket.on("driverLocationUpdate", (data) => {
      setLiveLocations((prev) => ({
        ...prev,
        [data.shipmentId]: {
          latitude: data.latitude,
          longitude: data.longitude,
        },
      }));
    });

    return () => socket.disconnect();
  }, [shipments]);
  // Combine shipment data with live locations
  const shipmentsWithLocation =
    shipments?.map((item) => ({
      ...item,
      liveLocation: liveLocations[item.shipment_id || item.id], // Use shipment_id or id
    })) || [];

  const handleSearch = () => {
    // Optionally implement barcode search if needed
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Delivered":
        return "bg-emerald-100 text-emerald-700";
      case "In Transit":
        return "bg-blue-100 text-blue-700";
      case "Processing":
        return "bg-amber-100 text-amber-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  // Filter by search term (product name, id, or barcode)
  const filteredData = shipmentsWithLocation.filter(
    (item) =>
      item.product_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.shipment_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.barcode?.includes(searchTerm)
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-slate-600">Loading shipments...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search and Scan Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5 text-blue-600" />
            Product Tracking
          </CardTitle>
          <CardDescription>
            Search by product ID, shipment ID, or barcode for real-time tracking
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
              <Input
                placeholder="Enter product ID, shipment ID, or barcode..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                onKeyPress={(e) => e.key === "Enter" && handleSearch()}
              />
            </div>
            <Button onClick={handleSearch} className="flex items-center gap-2">
              <Search className="h-4 w-4" />
              Search
            </Button>
            <Button className="flex items-center gap-2">
              <QrCode className="h-4 w-4" />
              Scan QR Code
            </Button>
          </div>

          {/* Live Map of all shipments */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-blue-600" />
                All Shipments Live Map
              </CardTitle>
              <CardDescription>
                Real-time locations of all shipments in transit
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div style={{ height: 400 }}>
                <MapComponent
                  vehicles={shipmentsWithLocation.map((item) => ({
                    id: item.shipment_id || item.id,
                    driverId: item.driver_id,
                    driverName: item.driver?.username,
                    location: item.liveLocation || {
                      latitude: 0,
                      longitude: 0,
                    },
                    assignedEmployees: [],
                  }))}
                />
              </div>
            </CardContent>
          </Card>
        </CardContent>
      </Card>

      {/* Tracking Results */}
      <div className="grid gap-6">
        {filteredData.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-slate-600">
                {searchTerm
                  ? "No shipments found matching your search."
                  : "No shipment tracking data available from backend."}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredData.map((item) => (
            <Card
              key={item.shipment_id || item.id}
              className="hover:shadow-lg transition-shadow"
            >
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{item.product_id}</CardTitle>
                    <CardDescription className="flex items-center gap-2 mt-1">
                      <Package className="h-4 w-4" />
                      Shipment ID: {item.shipment_id}
                    </CardDescription>
                  </div>
                  <Badge className={getStatusColor(item.status)}>
                    {item.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Location Info */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <MapPin className="h-5 w-5 text-emerald-600" />
                      <div>
                        <p className="font-medium text-slate-800">
                          From Location
                        </p>
                        <p className="text-sm text-slate-600">
                          {item.from_location || "N/A"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Truck className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="font-medium text-slate-800">
                          To Location
                        </p>
                        <p className="text-sm text-slate-600">
                          {item.to_location || "N/A"}
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 text-sm text-slate-600">
                      <div>
                        <span className="font-medium">Driver:</span>{" "}
                        {item.driver?.username || "N/A"}
                        {item.liveLocation && (
                          <span className="block text-xs text-slate-500 ml-2">
                            Lat: {item.liveLocation.latitude.toFixed(6)}, Lng:{" "}
                            {item.liveLocation.longitude.toFixed(6)}
                          </span>
                        )}
                      </div>
                      <div>
                        <span className="font-medium">Customer:</span>{" "}
                        {item.customer?.username || "N/A"}
                      </div>
                    </div>
                  </div>

                  {/* Progress & Barcode */}
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="font-medium">Quantity</span>
                        <span className="text-blue-600">
                          {item.quantity || 0}
                        </span>
                      </div>
                      {/* You can add more shipment details here */}
                    </div>
                    <div className="p-3 bg-slate-50 rounded-lg">
                      <p className="text-sm font-medium text-slate-700 mb-1">
                        Barcode
                      </p>
                      <p className="font-mono text-lg text-slate-800">
                        {item.barcode || "No barcode"}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        View Details
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        Update Status
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default ProductTracking;
