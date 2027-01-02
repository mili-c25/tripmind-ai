"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import type { RoutineItem } from "./DayRoutine";

export default function DayMap({ plan }: { plan: RoutineItem[] }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: import("leaflet").Map | undefined;
    let cancelled = false;

    import("leaflet").then((L) => {
      const places = plan.flatMap((item) => (item.place ? [item.place] : []));
      if (cancelled || !box.current || !places.length) return;

      map = L.map(box.current, { scrollWheelZoom: false });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors",
      }).addTo(map);

      const points = places.map((p) => [p.lat, p.lon] as [number, number]);
      points.forEach((point, i) => {
        const icon = L.divIcon({
          className: "",
          iconSize: [28, 28],
          html: `<div style="width:28px;height:28px;border-radius:50%;background:#3D1F47;color:white;display:flex;align-items:center;justify-content:center">${i + 1}</div>`,
        });
        const label = document.createElement("span");
        label.textContent = places[i].name;
        L.marker(point, { icon }).bindPopup(label).addTo(map!);
      });

      L.polyline(points, { color: "#C2410C", dashArray: "6" }).addTo(map);
      map.fitBounds(points, { padding: [30, 30] });
    });

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [plan]);

  return <div ref={box} className="relative z-0 h-56 md:h-80 w-full rounded-2xl" />;
}