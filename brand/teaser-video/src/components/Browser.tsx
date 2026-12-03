import React from "react";
import { F } from "../brand/tokens";

/** A plain browser window. The bar carries a page title, never an address. */
export const Browser: React.FC<{
  w: number;
  h: number;
  title: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ w, h, title, children, style }) => (
  <div
    style={{
      position: "absolute",
      width: w,
      height: h + 52,
      borderRadius: 16,
      overflow: "hidden",
      background: "#15181C",
      boxShadow: "0 60px 120px -40px rgba(0,0,0,.8), 0 0 0 1px rgba(255,255,255,.12)",
      ...style,
    }}
  >
    <div style={{ height: 52, display: "flex", alignItems: "center", padding: "0 20px", gap: 9 }}>
      {[0, 1, 2].map((d) => (
        <div key={d} style={{ width: 12, height: 12, borderRadius: 6, background: "rgba(255,255,255,.2)" }} />
      ))}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: F.sans,
          fontSize: 17,
          letterSpacing: "0.005em",
          color: "rgba(255,255,255,.66)",
        }}
      >
        {title}
      </div>
    </div>
    <div style={{ position: "relative", width: w, height: h, overflow: "hidden" }}>{children}</div>
  </div>
);
