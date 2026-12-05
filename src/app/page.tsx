export default function Home() {
  return (
    <main className="page-shell">
      <section className="welcome-card" aria-labelledby="welcome-title">
        <p className="eyebrow">JIRKA NIKKEI · HUARAZ</p>
        <h1 id="welcome-title">Kenji empieza aquí.</h1>
        <p className="intro">
          La base técnica está preparada. La carta se mostrará cuando el equipo
          de Jirka valide y publique sus platos.
        </p>
        <p className="status-pill" role="status">
          Entorno de desarrollo · Catálogo sin publicar
        </p>
      </section>
    </main>
  );
}
