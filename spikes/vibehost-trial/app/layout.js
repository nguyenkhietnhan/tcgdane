export const metadata = { title: 'Vibe Host trial', robots: { index: false } };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
