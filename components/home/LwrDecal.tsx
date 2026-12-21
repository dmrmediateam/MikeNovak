import { MAP_VIEWBOX, mapRegions } from "@/content/lwr-map";

/* Faint line drawing of the Lakewood Ranch community map, used as a decal
   behind white sections. Each outline draws itself in once the parent gets
   .animated (scroll reveal); purely decorative. */
export default function LwrDecal({ className = "" }: { className?: string }) {
  return (
    <svg className={`lwr-decal reveal ${className}`} viewBox={MAP_VIEWBOX} aria-hidden="true" focusable="false">
      {mapRegions.map((r, i) => (
        <path key={r.key} d={r.d} pathLength={1} style={{ ["--i" as string]: i }} />
      ))}
    </svg>
  );
}
