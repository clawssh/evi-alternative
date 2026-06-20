import "@/app/globals.css";

export const metadata = {
  title: "Evi",
  description: "A modern assistant workspace for conversations, tasks, and context.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
