import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { ZONES, ZONE_TYPES } from "./zones";

export default function ZoneMap({ location, simulate, onSimulate }) {
  const elRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const simRef = useRef({ simulate, onSimulate });

  useEffect(() => {
    simRef.current = { simulate, onSimulate };
  }, [simulate, onSimulate]);

  useEffect(() => {
    const map = L.map(elRef.current).setView([23.7461, 90.3925], 13);
    mapRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    ZONES.forEach((z) => {
      const t = ZONE_TYPES[z.type];
      L.circle([z.lat, z.lng], {
        radius: z.radius,
        color: t.color,
        fillColor: t.color,
        fillOpacity: 0.25,
        weight: 2,
      })
        .addTo(map)
        .bindTooltip(`${t.icon} ${z.name} (${t.label})`);
    });

    map.on("click", (e) => {
      if (simRef.current.simulate) {
        simRef.current.onSimulate?.({
          latitude: e.latlng.lat,
          longitude: e.latlng.lng,
          accuracy: 5,
          updatedAt: new Date().toLocaleString(),
        });
      }
    });

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !location) return;
    const pos = [location.latitude, location.longitude];
    if (!markerRef.current) {
      markerRef.current = L.circleMarker(pos, {
        radius: 9,
        color: "#fff",
        weight: 3,
        fillColor: "#7838df",
        fillOpacity: 1,
      })
        .addTo(map)
        .bindTooltip("You are here");
      map.setView(pos, 15);
    } else {
      markerRef.current.setLatLng(pos);
      map.panTo(pos);
    }
  }, [location]);

  return <div ref={elRef} className="zone-map" />;
}