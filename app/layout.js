import "./globals.css";
import Nav from "../components/Nav";

export const metadata = {
  title: "Task Manager",
  description: "Task management system - frontend"
};

export default function RootLayout({ children }) {
  // This is a server component by default.
  // We include Nav which is a client component (it handles client-side rendering).
  return (
    <html lang="en">
      <body>
        <Nav />
        <main className="container py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
