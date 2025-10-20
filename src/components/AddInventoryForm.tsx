import { useState, useEffect } from "react";
import { inventoryApi } from "@/services/api";

const AddInventoryForm = ({ onCreated }: { onCreated?: () => void }) => {
  const [productId, setProductId] = useState("");
  const [locationId, setLocationId] = useState("");
  const [quantity, setQuantity] = useState(0);
  const [centers, setCenters] = useState<{ center_id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // Fetch distribution centers for the dropdown
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("http://localhost:5000/distribution-centers");
        const data = await res.json();
        setCenters(data);
      } catch {
        setCenters([]);
      }
    })();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      await inventoryApi.createInventory({ product_id: productId, location_id: locationId, quantity });
      setMessage("Inventory created successfully!");
      setProductId("");
      setLocationId("");
      setQuantity(0);
      if (onCreated) onCreated();
    } catch (err: any) {
      setMessage(err?.response?.data?.error || "Failed to create inventory");
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 p-4 border rounded">
      <div>
        <label className="block mb-1 font-medium">Product ID</label>
        <input
          value={productId}
          onChange={e => setProductId(e.target.value)}
          placeholder="Product ID"
          required
          className="border px-2 py-1 rounded w-full"
        />
      </div>
      <div>
        <label className="block mb-1 font-medium">Location</label>
        <select
          value={locationId}
          onChange={e => setLocationId(e.target.value)}
          required
          className="border px-2 py-1 rounded w-full"
        >
          <option value="">Select Location</option>
          {centers.map(dc => (
            <option key={dc.center_id} value={dc.center_id}>
              {dc.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block mb-1 font-medium">Quantity</label>
        <input
          type="number"
          value={quantity}
          onChange={e => setQuantity(Number(e.target.value))}
          placeholder="Quantity"
          required
          min={1}
          className="border px-2 py-1 rounded w-full"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="bg-blue-600 text-white px-4 py-2 rounded"
      >
        {loading ? "Creating..." : "Create Inventory"}
      </button>
      {message && <div className="mt-2 text-sm">{message}</div>}
    </form>
  );
};

export default AddInventoryForm;