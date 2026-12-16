/** An unlocked article. `html` is escaped and built on the server. */
export default function ArticleView({ html }: { html: string }) {
  return (
    <div
      style={{ textAlign: 'left', color: 'white', fontSize: '1rem', lineHeight: 1.7, display: 'grid', gap: '1rem' }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
