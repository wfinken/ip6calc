export function SimpleNote({ content }) {
  if (!content) return null;
  return (
    <div className="note">
      <strong>{content.title}</strong>
      <p>{content.simple_explanation}</p>
    </div>
  );
}
