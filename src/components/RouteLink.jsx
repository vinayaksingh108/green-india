import { go } from '../hooks/useHash';

export default function RouteLink({ href, onClick, children, ...props }) {
  const handleClick = (event) => {
    if (!event.defaultPrevented && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      go(href.replace(/^#\/?/, ''));
    }
    onClick?.(event);
  };

  return <a {...props} href={href} onClick={handleClick}>{children}</a>;
}
