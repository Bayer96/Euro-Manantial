"use client";

import { useMemo } from "react";
import { geoInterpolate, geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import world from "world-atlas/countries-110m.json";
import type { GeometryCollection, Topology } from "topojson-specification";
import { CurrencyCode } from "@/features/quote/rates";

const destinations: { currency: CurrencyCode; name: string; coordinates: [number, number] }[] = [
  { currency: "USD", name: "Estados Unidos", coordinates: [-74, 40] },
  { currency: "EUR", name: "España", coordinates: [-3.7, 40.4] },
  { currency: "MXN", name: "México", coordinates: [-99.1, 19.4] },
  { currency: "CAD", name: "Canadá", coordinates: [-75.7, 45.4] },
  { currency: "PEN", name: "Perú", coordinates: [-77, -12] },
  { currency: "AUD", name: "Australia", coordinates: [151.2, -33.9] },
  { currency: "BRL", name: "Brasil", coordinates: [-43.2, -22.9] },
  { currency: "GBP", name: "Reino Unido", coordinates: [-0.1, 51.5] },
  { currency: "DOP", name: "República Dominicana", coordinates: [-69.9, 18.5] },
  { currency: "CLP", name: "Chile", coordinates: [-70.7, -33.4] },
  { currency: "CHF", name: "Suiza", coordinates: [7.4, 46.9] },
  { currency: "ARS", name: "Argentina", coordinates: [-58.4, -34.6] },
];

interface DestinationMapProps {
  currency: CurrencyCode;
  onSelectCurrency: (currency: CurrencyCode) => void;
}

export function DestinationMap({ currency, onSelectCurrency }: DestinationMapProps) {
  const selected = destinations.find((item) => item.currency === currency) ?? destinations[0];
  const projection = useMemo(
    () => geoNaturalEarth1().fitSize([900, 480], feature(
      world as unknown as Topology,
      world.objects.countries as GeometryCollection,
    )),
    [],
  );
  const worldPath = useMemo(
    () => geoPath(projection)(feature(
      world as unknown as Topology,
      world.objects.countries as GeometryCollection,
    )) ?? "",
    [projection],
  );
  const routePath = useMemo(() => {
    const interpolate = geoInterpolate([-75.57, 6.25], selected.coordinates);
    const coordinates = Array.from({ length: 41 }, (_, index) => interpolate(index / 40));
    return geoPath(projection)({ type: "LineString", coordinates }) ?? "";
  }, [projection, selected.coordinates]);

  return (
    <div className="destination-map">
      <svg viewBox="0 0 900 480" role="img" aria-label={`Mapa de destinos. Seleccionado: ${selected.name}`}>
        <path className="destination-map__world" d={worldPath} />
        <path key={selected.currency} className="em-map-route" d={routePath} />
        <circle cx={projection([-75.57, 6.25])?.[0]} cy={projection([-75.57, 6.25])?.[1]} r="5" />
      </svg>
      <div className="destination-map__controls" aria-label="Seleccionar destino en el mapa">
        {destinations.map((item) => (
          <button
            type="button"
            key={item.currency}
            aria-pressed={item.currency === currency}
            onClick={() => onSelectCurrency(item.currency)}
          >
            {item.currency} · {item.name}
          </button>
        ))}
      </div>
    </div>
  );
}
