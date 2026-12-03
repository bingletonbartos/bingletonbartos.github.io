// Stand-in for @tanstack/react-router in the static (no-build, no-server) bundle.
// The pages only use <Link to="..."> and createFileRoute(...), so a few lines cover them.
// Routes live in the URL hash (#/play) so they work from file:// and on any static host with no rewrite rules.
export function Link({ to, children, ...rest }) {
  return (
    <a href={`#${to}`} {...rest}>
      {children}
    </a>
  );
}

export const createFileRoute = () => (options) => ({ options });
