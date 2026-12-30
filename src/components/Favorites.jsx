export function Favorites({ favorites, onLoad, onRemove }) {
  if (favorites.length === 0) return null;
  return (
    <section className="favorites" aria-labelledby="favorites-title">
      <h2 id="favorites-title">Saved</h2>
      <ul>
        {favorites.map((item, index) => {
          const name = `${item.address}/${item.cidr}`;
          return (
            <li key={`${name}-${index}`}>
              <button type="button" onClick={() => onLoad(item)}>{name}</button>
              <button type="button" className="remove" aria-label={`Remove ${name}`} onClick={() => onRemove(index)}>×</button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
