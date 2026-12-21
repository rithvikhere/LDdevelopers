import { ImageResponse } from "next/og";

export const alt = "Lakshmi Builders & Developers — House Construction in Hosur & Bengaluru";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Branded OpenGraph preview card for WhatsApp, Instagram, Facebook, X, and search shares. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px",
          background: "linear-gradient(135deg, #CADCAE 0%, #D9E8C4 55%, #B8CEA0 100%)",
          color: "#212121",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top row */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "16px",
                backgroundColor: "#212121",
                color: "#F5F7F0",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "30px",
                fontWeight: 700,
              }}
            >
              LD
            </div>
            <div style={{ fontSize: "24px", fontWeight: 600, letterSpacing: "0.02em" }}>
              Lakshmi Builders &amp; Developers
            </div>
          </div>

          <div
            style={{
              padding: "10px 20px",
              borderRadius: "999px",
              backgroundColor: "#212121",
              color: "#D3ECCD",
              fontSize: "18px",
              fontWeight: 600,
            }}
          >
            Hosur &amp; Bengaluru
          </div>
        </div>

        {/* Center headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "960px" }}>
          <div
            style={{
              fontSize: "76px",
              fontWeight: 800,
              lineHeight: 1.02,
              letterSpacing: "-0.03em",
              color: "#1B211B",
              display: "flex",
              flexWrap: "wrap",
            }}
          >
            <span>Your Land. Your Vision. </span>
            <span style={{ color: "#C95E09" }}>Our Expertise.</span>
          </div>
          <div style={{ fontSize: "28px", color: "#343D33", fontWeight: 500 }}>
            Houses · Duplexes · Luxury Villas · Commercial · Plots from 1,200 sq.ft
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid rgba(33,33,33,0.16)",
            paddingTop: "24px",
            fontSize: "22px",
            color: "#343D33",
            fontWeight: 600,
          }}
        >
          <span>lddevelopers.in</span>
          <span style={{ color: "#06923E" }}>Turnkey Design &amp; Construction</span>
        </div>
      </div>
    ),
    size
  );
}
