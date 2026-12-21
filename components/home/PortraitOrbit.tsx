/* Circular headshot with a slowly turning text ring and a thin navy ring that
   draws itself in on reveal. The photo is a 1200px square crop (webp + jpg). */
export default function PortraitOrbit({ name, ring }: { name: string; ring: string }) {
  // Repeat the phrase so it wraps the full circle evenly
  const text = `${ring} · `.repeat(2);
  return (
    <figure className="orbit reveal">
      <svg className="orbit__text" viewBox="0 0 400 400" aria-hidden="true">
        <defs>
          <path id="orbit-path" d="M200,200 m-182,0 a182,182 0 1,1 364,0 a182,182 0 1,1 -364,0" />
        </defs>
        <text>
          <textPath href="#orbit-path" textLength="1140" lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
      </svg>
      <svg className="orbit__ring" viewBox="0 0 400 400" aria-hidden="true">
        <circle cx="200" cy="200" r="164" pathLength={1} />
      </svg>
      <div className="orbit__photo">
        <picture>
          <source srcSet="/photos/mike-novak-circle.webp" type="image/webp" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/photos/mike-novak-circle.jpg" alt={name} width={1200} height={1200} loading="lazy" decoding="async" />
        </picture>
      </div>
    </figure>
  );
}
