import type { Config } from "tailwindcss";

// Clinical teal light theme. The token names follow Material's roles, so
// every page picks the palette up from here; the style guide lives in
// design/style-guide.html.
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Page and surfaces
        background: "#F6F9F9",
        surface: "#F6F9F9",
        "surface-dim": "#EEF3F3",
        "surface-bright": "#FFFFFF",
        "surface-container-lowest": "#FFFFFF",
        "surface-container-low": "#FFFFFF",
        "surface-container": "#F0F5F5",
        "surface-container-high": "#E9F1F0",
        "surface-container-highest": "#E2ECEB",
        "surface-variant": "#E2ECEB",
        "surface-tint": "#0F9A95",
        "inverse-surface": "#0C2B2E",
        "inverse-on-surface": "#E6F6F4",

        // Text
        "on-background": "#0C2B2E",
        "on-surface": "#0C2B2E",
        "on-surface-variant": "#4A5F62",

        // Lines
        outline: "#6F8487",
        "outline-variant": "#D5E3E2",

        // Primary: deep teal for actions, teal for small text and links
        primary: "#0A4A4F",
        "on-primary": "#FFFFFF",
        "primary-container": "#0A4A4F",
        "on-primary-container": "#FFFFFF",
        "primary-fixed": "#0B6E6B",
        "primary-fixed-dim": "#14B8A6",
        "on-primary-fixed": "#FFFFFF",
        "on-primary-fixed-variant": "#0A4A4F",
        "inverse-primary": "#5EEAD4",

        // Secondary: mint tints for soft panels and icon tiles
        secondary: "#0E7C78",
        "on-secondary": "#FFFFFF",
        "secondary-container": "#E6F6F4",
        "on-secondary-container": "#0A4A4F",
        "secondary-fixed": "#0F9A95",
        "secondary-fixed-dim": "#C6E9E5",
        "on-secondary-fixed": "#0C2B2E",
        "on-secondary-fixed-variant": "#0B6E6B",

        // Tertiary: slate blue for the odd second accent
        tertiary: "#2F5F7F",
        "on-tertiary": "#FFFFFF",
        "tertiary-container": "#E3EEF6",
        "on-tertiary-container": "#1E4A66",
        "tertiary-fixed": "#E3EEF6",
        "tertiary-fixed-dim": "#2F5F7F",
        "on-tertiary-fixed": "#0C2B3E",
        "on-tertiary-fixed-variant": "#1E4A66",

        // Status
        error: "#B42318",
        "on-error": "#FFFFFF",
        "error-container": "#FDECEA",
        "on-error-container": "#7A1A12",

        // Warm accent used by ratings
        accent: "#B45309",

        // Named brand shades, for the landing page
        ink: "#0C2B2E",
        mint: "#E6F6F4",
        "mint-line": "#C6E9E5",
        "teal-band": "#0E7C78",
        "teal-glow": "#5EEAD4",
      },
      borderRadius: {
        DEFAULT: "0.5rem",
        lg: "0.75rem",
        xl: "1rem",
        "2xl": "1.5rem",
        "3xl": "1.75rem",
        full: "9999px",
      },
      spacing: {
        "margin-desktop": "64px",
        "margin-mobile": "16px",
        "container-max": "1280px",
        gutter: "24px",
        unit: "8px",
      },
      maxWidth: {
        "container-max": "1280px",
      },
      fontFamily: {
        "body-sm": ["var(--font-inter)", "Inter", "sans-serif"],
        "label-md": ["var(--font-inter)", "Inter", "sans-serif"],
        "body-md": ["var(--font-inter)", "Inter", "sans-serif"],
        // Display / headline sizes use Inter Tight.
        "headline-xl": ["var(--font-display)", "Inter Tight", "sans-serif"],
        "headline-lg-mobile": ["var(--font-display)", "Inter Tight", "sans-serif"],
        "headline-lg": ["var(--font-display)", "Inter Tight", "sans-serif"],
        display: ["var(--font-display)", "Inter Tight", "sans-serif"],
        mono: ["var(--font-inter)", "Inter", "sans-serif"],
        // Small uppercase labels.
        "label-caps": ["var(--font-inter)", "Inter", "sans-serif"],
        "data-tabular": ["var(--font-inter)", "Inter", "sans-serif"],
      },
      fontSize: {
        "body-sm": ["14px", { lineHeight: "20px", fontWeight: "400" }],
        "label-md": [
          "12px",
          { lineHeight: "16px", letterSpacing: "0.05em", fontWeight: "600" },
        ],
        "body-md": ["16px", { lineHeight: "24px", fontWeight: "400" }],
        "display-xl": [
          "68px",
          { lineHeight: "1.04", letterSpacing: "-0.035em", fontWeight: "500" },
        ],
        "headline-xl": [
          "44px",
          { lineHeight: "1.08", letterSpacing: "-0.03em", fontWeight: "500" },
        ],
        "headline-lg-mobile": [
          "30px",
          { lineHeight: "1.12", letterSpacing: "-0.025em", fontWeight: "500" },
        ],
        "headline-lg": [
          "32px",
          { lineHeight: "40px", letterSpacing: "-0.02em", fontWeight: "500" },
        ],
        "label-caps": [
          "13px",
          { lineHeight: "18px", letterSpacing: "0.01em", fontWeight: "600" },
        ],
        "data-tabular": ["14px", { lineHeight: "20px", fontWeight: "400" }],
      },
    },
  },
  plugins: [],
};

export default config;
