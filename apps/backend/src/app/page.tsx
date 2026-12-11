export default function BackendHomePage() {
  return (
    <main
      style={{
        fontFamily: "system-ui, sans-serif",
        maxWidth: 680,
        margin: "4rem auto",
        padding: "2rem",
        borderRadius: "12px",
        border: "1px solid #e2e8f0",
      }}
    >
      <h1 style={{ marginBottom: "0.75rem" }}>CloudSoft Pro — Backend API</h1>
      <p style={{ color: "#475569", marginBottom: "1.5rem" }}>
        خادم واجهة البرمجة (Next.js + MongoDB) يعمل بنجاح.
      </p>
      <ul style={{ lineHeight: 2 }}>
        <li>
          <a href="/api/health">فحص حالة الخادم (/api/health)</a>
        </li>
        <li>
          <a href="/api/docs">توثيق API التفاعلي (/api/docs)</a>
        </li>
        <li>
          <a href="/api/openapi.json">مخطط OpenAPI (/api/openapi.json)</a>
        </li>
      </ul>
    </main>
  );
}
