const PLAIN_TAGS = /^<(\/?)(p|h1|h2|h3|ul|ol|li|strong|em|s|code|pre|blockquote|br|hr|a)\b/i;

/**
 * Makes the admin editor's HTML safe to show: only formatting tags survive, rebuilt
 * without their attributes (a link keeps a web or email address).
 */
export function safeArticleHtml(html: string): string {
  return html
    .split(/(<[^<>]*>)/)
    .map((part, index) => {
      if (index % 2 === 0) return part.replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const match = part.match(PLAIN_TAGS);
      if (!match) return '';
      const [, closing, name] = match;
      const tag = name.toLowerCase();
      if (tag === 'a' && !closing) {
        const href = part.match(/href="((?:https?:\/\/|mailto:)[^"<>]*)"/i)?.[1];
        return href ? `<a href="${href}" rel="noopener noreferrer">` : '<a>';
      }
      return `<${closing}${tag}>`;
    })
    .join('');
}
