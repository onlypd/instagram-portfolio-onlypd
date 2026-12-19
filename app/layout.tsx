import "lenis/dist/lenis.css";
import "@fontsource/anton/latin-400.css";
import "@fontsource/space-grotesk/latin-700.css";
import "@fontsource/space-grotesk/latin-500.css";
import "@fontsource/permanent-marker/latin-400.css";
import "./style.css";
export const metadata = {
  title: "OnlyPD — Voice Artist & Developer",
  description:
    "One guy. Many voices. Explore character performances, mimicry and collaborations by OnlyPD.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
