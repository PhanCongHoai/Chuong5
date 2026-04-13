export function ObjectCard({ title, subtitle, children }) {
  return (
    <article className="object-card">
      <div className="object-card-head">
        <div>
          <h3>{title}</h3>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
      </div>
      <div className="field-grid">{children}</div>
    </article>
  );
}
