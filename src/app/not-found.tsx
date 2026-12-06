import Link from "next/link";

// only for paths outside /nl and /en
export default function GlobalNotFound() {
  return (
    <html lang="nl">
      <body
        style={{ fontFamily: "Georgia, serif", background: "#ffffff", color: "#141210", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0 }}
      >
        <div style={{ textAlign: "center" }}>
          <h1 style={{ fontWeight: 400, fontSize: "2.5rem" }}>404</h1>
          <Link href="/" style={{ color: "#8f6600" }}>
            Huurbaken
          </Link>
        </div>
      </body>
    </html>
  );
}
