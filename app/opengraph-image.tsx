import { ImageResponse } from "next/og";

export const alt = "Sipway: buy a course once, watch it for life";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const SYMBOL =
    "M189.40 75.37 A62 62 0 1 0 128.00 146.00 A26 26 0 1 1 102.25 175.62 L66.60 180.63 A62 62 0 1 0 128.00 110.00 A26 26 0 1 1 153.75 80.38 Z";

export default function OpengraphImage() {
    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    background: "#181818",
                    color: "#ffffff",
                    padding: 80,
                }}
            >
                <svg width="93" height="159" viewBox="66 22 124 212">
                    <path d={SYMBOL} fill="#ffffff" />
                </svg>
                <div style={{ display: "flex", flexDirection: "column", fontSize: 88, fontWeight: 700, lineHeight: 1.05 }}>
                    <span>Buy a course once.</span>
                    <span>Watch it for life.</span>
                </div>
                <div style={{ display: "flex", fontSize: 32, color: "#9b9b9b" }}>Sipway · Online courses in Sri Lanka</div>
            </div>
        ),
        { ...size },
    );
}