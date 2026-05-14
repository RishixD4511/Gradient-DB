import './globals.css';

export const metadata = {
  title: 'Gradient CDN | High-Performance Image Hosting',
  description: 'Secure, permanent image links for the Gradient ecosystem.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
