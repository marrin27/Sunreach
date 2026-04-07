import "./globals.css";
import "../src/shared/styles/index.css";

export const metadata = {
  title: "App Noticias",
  description: "Aplicación de noticias",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
