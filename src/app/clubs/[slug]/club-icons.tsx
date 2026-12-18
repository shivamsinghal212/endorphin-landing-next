// Inline SVG symbol defs for the club page.
// Rendered once at the top of the club page; referenced via <use href="#id"/>.

export function ClubIcons() {
  return (
    <svg width={0} height={0} style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <symbol id="i-whatsapp" viewBox="0 0 24 24">
          <path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.174.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.521-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.304-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0 0 20.463 3.488" />
        </symbol>
        <symbol id="i-instagram" viewBox="0 0 24 24">
          <path fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" d="M12 2.5h0c3.4 0 4.3 0 5.3.2 1.2.3 2 .8 2.9 1.7.9.9 1.4 1.7 1.7 2.9.2 1 .2 1.9.2 5.3h0c0 3.4 0 4.3-.2 5.3-.3 1.2-.8 2-1.7 2.9-.9.9-1.7 1.4-2.9 1.7-1 .2-1.9.2-5.3.2h0c-3.4 0-4.3 0-5.3-.2-1.2-.3-2-.8-2.9-1.7-.9-.9-1.4-1.7-1.7-2.9-.2-1-.2-1.9-.2-5.3h0c0-3.4 0-4.3.2-5.3.3-1.2.8-2 1.7-2.9.9-.9 1.7-1.4 2.9-1.7 1-.2 1.9-.2 5.3-.2Z" />
          <circle cx="12" cy="12" r="4.25" fill="none" stroke="currentColor" strokeWidth="1.75" />
          <circle cx="17.6" cy="6.5" r="1.1" fill="currentColor" />
        </symbol>
        <symbol id="i-strava" viewBox="0 0 24 24">
          <path fill="currentColor" d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169" />
        </symbol>
        <symbol id="i-share" viewBox="0 0 24 24">
          <path fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" d="M12 3v13M7 8l5-5 5 5M5 14v5a2 2 0 002 2h10a2 2 0 002-2v-5" />
        </symbol>
        <symbol id="i-verified" viewBox="0 0 24 24">
          <path fill="currentColor" d="M12 0l2.4 2.1 3.1-.5 1 3 2.9 1.3-.5 3.1L23 12l-2.1 2.4.5 3.1-3 1-1.3 2.9-3.1-.5L12 23l-2.4-2.1-3.1.5-1-3L2.6 17.1l.5-3.1L1 12l2.1-2.4-.5-3.1 3-1 1.3-2.9 3.1.5L12 0z" />
          <path fill="#fff" d="M10.6 15.4l-3.2-3.2 1.4-1.4 1.8 1.8 5-5 1.4 1.4z" />
        </symbol>
        <symbol id="i-pin" viewBox="0 0 24 24">
          <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
          <circle fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" cx="12" cy="9.5" r="2.5" />
        </symbol>
        <symbol id="i-people" viewBox="0 0 24 24">
          <circle fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" cx="9" cy="8" r="3.5" />
          <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.900 1.900 6.5 5.5M16 4.800a3.5 3.5 0 0 1 0 6.400M18.5 14.900c1.700.8 2.700 2.400 3 5.100" />
        </symbol>
        <symbol id="i-lock" viewBox="0 0 24 24">
          <rect fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" x="5" y="11" width="14" height="9" rx="2.5" />
          <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M8 11V8a4 4 0 0 1 8 0v3" />
        </symbol>
        <symbol id="i-check" viewBox="0 0 24 24">
          <path fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" d="m5 12.5 4.5 4.5L19 7.5" />
        </symbol>
        <symbol id="i-shoe" viewBox="0 0 24 24">
          <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M2.5 18v-4l4.5-2 2.5-5 3.5 1.200-1.200 3.800 6.200 2.800c2 .9 3.5 1.700 3.5 3.200H2.5z" />
        </symbol>
        <symbol id="i-route" viewBox="0 0 24 24">
          <circle fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" cx="6" cy="18" r="2.5" />
          <circle fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" cx="18" cy="6" r="2.5" />
          <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M8.5 18H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.5" />
        </symbol>
        <symbol id="i-tag" viewBox="0 0 24 24">
          <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M11.2 3.5H5a1.5 1.5 0 0 0-1.5 1.5v6.2a2 2 0 0 0 .6 1.4l7.3 7.3a2 2 0 0 0 2.8 0l5.7-5.7a2 2 0 0 0 0-2.8l-7.3-7.3a2 2 0 0 0-1.4-.6Z" />
          <circle fill="currentColor" cx="8" cy="8" r="1.3" />
        </symbol>
        <symbol id="i-cal" viewBox="0 0 24 24">
          <rect fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" x="4" y="5.5" width="16" height="15" rx="3" />
          <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M4 10.5h16M8.5 3.5v4M15.5 3.5v4" />
        </symbol>
        <symbol id="i-photos" viewBox="0 0 24 24">
          <rect fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" x="3" y="6" width="14" height="14" rx="2.5" />
          <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M7 6V5.5A1.5 1.5 0 0 1 8.5 4H19a2 2 0 0 1 2 2v10.5a1.5 1.5 0 0 1-1.5 1.5H17M3 16l4-4 4 4 2-2 4 4" />
        </symbol>
        <symbol id="i-phone" viewBox="0 0 24 24">
          <rect fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" x="7" y="2.5" width="10" height="19" rx="2.5" />
          <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M11 18.5h2" />
        </symbol>
        <symbol id="i-chev-left" viewBox="0 0 24 24">
          <path fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" d="M15 6l-6 6 6 6" />
        </symbol>
        <symbol id="i-chev-right" viewBox="0 0 24 24">
          <path fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" d="M9 6l6 6-6 6" />
        </symbol>
        <symbol id="i-arrow-right" viewBox="0 0 24 24">
          <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
        </symbol>
        <symbol id="i-close" viewBox="0 0 24 24">
          <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6L6 18" />
        </symbol>
        <symbol id="i-apple" viewBox="0 0 24 24">
          <path fill="currentColor" d="M16.462 11.913c-.023-2.292 1.873-3.39 1.957-3.443-1.064-1.554-2.72-1.768-3.309-1.792-1.411-.143-2.752.832-3.468.832-.718 0-1.82-.811-2.995-.789-1.54.023-2.96.896-3.752 2.27-1.6 2.77-.41 6.86 1.153 9.104.765 1.103 1.676 2.338 2.866 2.293 1.149-.046 1.584-.744 2.972-.744 1.387 0 1.779.744 2.992.722 1.236-.024 2.019-1.121 2.779-2.227.876-1.275 1.237-2.516 1.26-2.58-.028-.012-2.417-.927-2.442-3.675M14.172 4.872c.634-.77 1.065-1.841.947-2.9-.917.036-2.029.611-2.686 1.381-.589.68-1.104 1.777-.965 2.823 1.028.08 2.07-.523 2.704-1.304" />
        </symbol>
        <symbol id="i-google-play" viewBox="0 0 24 24">
          <path fill="currentColor" d="M3.5 2.6c-.3.2-.5.5-.5.9v17c0 .4.2.7.5.9l9.6-9.4L3.5 2.6zm10.8 10.5 2.7 2.7-13.4 7.6 10.7-10.3zm2.7-4.1-2.7 2.7L4 1.4l13.4 7.6h-.4zm4.1 1.8c.6.3 1 .9 1 1.5s-.4 1.2-1 1.5l-3.1 1.8-3-3 3-3 3.1 1.8c.6.3 1 .9 1 1.5s-.4 1.2-1 1.5l-3.1 1.8-3-3 3-3 3.1 1.8z" />
        </symbol>
      </defs>
    </svg>
  );
}
