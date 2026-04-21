import "../src/shared/styles/index.css";
import Providers from "./providers";

export const metadata = {
  title: "App Noticias",
  description: "Noticias",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
