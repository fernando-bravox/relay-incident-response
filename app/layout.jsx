import "./style.css";
export const metadata = { title: "Relay · Incident response" };
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
