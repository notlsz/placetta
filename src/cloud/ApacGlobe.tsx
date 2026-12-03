/* The Asia Pacific icon (founder, 2026-12-03: "create custom icon like airbnb for asia pacific"). The region has no
   flag of its own, so it gets an object, drawn the way Airbnb draws its icons: a small glossy desk globe on a brass
   stand, lit from the top left, turned to the region.

   The coastlines are real: Natural Earth's 110m land (the world-atlas package), simplified, projected orthographically
   with the globe turned to 122°E 4°N and tipped 14° on its stand, specks and Antarctica left out. The land sits a
   hair above the sea (the same shape again, darker, offset down and right). Drawn on a 64 grid so it holds at 16px
   and at 300. */
export function ApacGlobe({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <defs>
      <radialGradient id="ap-sea" cx="34%" cy="28%" r="80%"><stop offset="0" stopColor="#BDEEFF"/><stop offset=".38" stopColor="#62C3FF"/><stop offset=".78" stopColor="#2D8DF2"/><stop offset="1" stopColor="#1B5DCB"/></radialGradient>
      <linearGradient id="ap-land" x1=".15" y1="0" x2=".75" y2="1"><stop offset="0" stopColor="#D2F792"/><stop offset=".55" stopColor="#8EDC5E"/><stop offset="1" stopColor="#4FBF55"/></linearGradient>
      <radialGradient id="ap-shade" cx="33%" cy="27%" r="82%"><stop offset=".55" stopColor="#0A2A6E" stopOpacity="0"/><stop offset=".86" stopColor="#0A2A6E" stopOpacity=".26"/><stop offset="1" stopColor="#081F58" stopOpacity=".5"/></radialGradient>
      <radialGradient id="ap-glow" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#fff" stopOpacity=".7"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></radialGradient>
      <linearGradient id="ap-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE29A"/><stop offset=".5" stopColor="#F6B243"/><stop offset="1" stopColor="#CC7C1F"/></linearGradient>
      <linearGradient id="ap-base" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F3AA3C"/><stop offset="1" stopColor="#B96A17"/></linearGradient>
      <path id="ap-l" d="M9,28.6L9,29.3L9.1,33.1L8.8,33L8.6,31.7L8.6,31L8.5,29.4L8.7,28.9L8.9,27.9ZM38.6,37.1L39.1,37.7L38.9,39.2L39.5,39.9L39.5,40.7L40,41.9L39.7,42.8L38.8,43.9L38.2,44.3L36.9,45.4L35.5,45.6L34,45L34,44.4L33.2,43.9L33.9,43.3L33,43.7L32.7,42.9L31.9,42.3L30,42.1L29,42.4L27.7,42.2L27,42.3L26.1,41.8L26.4,41.2L26.1,39.7L26.1,38.3L26.5,37.4L29.2,37.2L30.4,36.2L32.2,35.6L32.6,36.1L33.8,35.5L34.6,35.5L34.6,35.1L36.2,36L35.4,36.7L36.5,38.1L37.1,38.2L37.7,37.4L38,36.4L38.6,35.8ZM36.4,31.3L36.7,32.3L38,31.9L40.2,33.3L41.1,35.7L41.7,36.3L40.6,36L39.8,34.8L38.8,35.3L38,34.7L37,34.5L37.5,34.2L37.4,33.3L35.9,32.2L35,30.8L35.8,30.8ZM33.1,29.4L32.6,29.7L30.9,29.3L31.5,31.9L31.2,31.8L30.6,30.6L30.4,31.7L30,31.5L30,30.4L31.3,29L32.5,29.5ZM24.6,30.3L23.5,29.3L22.6,26.4L21.7,24.8L22.5,24.9L23.4,26.5L24.4,27.7L24.5,28.8L24.9,29.2ZM30.1,28.5L29.7,29.5L29.2,29.7L28.8,30.6L27.8,30L26.6,29.6L26.4,28.5L26.8,27.5L27.4,27.8L30.3,26.3L31,27.1L30,27.8ZM41.2,16.7L41,17.4L40,17.4L39.5,17.7L39.3,17.2L37.9,17.1L38.2,17.5L37.9,18.1L37.4,17.2L38.5,16.7L39.5,16.9L40.8,16.2L41,15.2L41.3,15.2L41.5,16ZM19,8.9L17.8,9.8L17.7,10.1L18.1,10.2L18.7,9.7L19.2,9.1L19.5,9.2L19.8,8.5L20.2,8.1L20.7,8.1L21.3,7.7L21.2,7.6L20.4,7.8L20,8ZM15.1,10.9L15.2,10.9L15.1,11.1L16.5,9.8L16.8,9.5L16.6,9.6L16.8,9.4L16.8,9.4L17.4,8.9L18.1,8.4L18.2,8.4L18.3,8.3L18.3,8.3L18.6,8.2L18.3,8.6L18.6,8.5L19,8.2L19.7,7.5L20.5,7.2L20.2,7.2L19.8,7.5L19.4,7.6L19.9,7.3L20.2,7.1L19.6,7.4L19.2,7.7L19.2,7.7L19.9,7.3L20.6,6.9L21.4,6.5L22.1,6.1L22.9,5.8L23.7,5.5L24.5,5.2L25.2,5L25.2,5L25.6,4.9L25.5,4.9L25.5,4.9L26.4,4.7L27.2,4.5L27.2,4.5L27.5,4.4L27.8,4.4L27.8,4.4L28.6,4.2L29.4,4.1L29.7,4.1L29.7,4.1L30,4.1L30,4.1L29.6,4.2L29.1,4.3L28.7,4.4L28.2,4.5L27.9,4.5L28.1,4.4L27.2,4.6L27,4.7L27.5,4.6L27.3,4.6L27.7,4.6L28.3,4.6L29,4.4L29,4.5L28.3,4.6L28.8,4.6L29.5,4.6L29.3,4.6L29.8,4.7L29.7,4.8L30.3,4.7L30.4,4.8L30.3,5.1L30.5,5L31.2,4.8L32.1,4.7L32.2,4.8L31.7,4.9L31,5.1L30.9,5.2L30,5.3L30,5.4L30.8,5.3L31.8,4.9L32.7,5L32.7,5.1L33.1,5L33.8,5.1L34.1,5L34.8,5.1L35.1,5.2L35.6,5.3L35.8,5.2L36.5,5.5L36.7,5.7L36.1,5.7L36.5,6L36.7,6L37.1,6.2L37.6,6.3L37.6,6.2L38.2,6.4L38.2,6.6L38.6,6.9L38.7,6.7L39.6,7L39.6,6.8L40.7,7.1L41.3,7.5L42,7.6L42.5,8L43.2,8.1L43.5,8.3L43.3,8L44.2,8.3L44.4,8.4L44.4,8.4L45.4,8.9L45.6,9L46,9.2L46,9.3L46.2,9.6L45.7,9.3L45.3,9.2L45.5,9.4L45.5,9.4L45.4,9.5L46,9.9L45.7,10.2L45.6,10.6L45.3,10.4L45,10.6L44.6,10.5L44.6,10.9L44.9,11.1L45.2,11.9L44.9,12L44.7,12.9L43.9,11.5L43.8,10.8L44,10.8L44.4,10.1L44.3,9.7L44,10.2L43.6,9.8L43.3,9.8L43.1,10.2L43.3,10.4L42.7,10.3L42.6,10.1L40.9,9.9L39.6,10.7L40.3,11.1L40.7,11.1L41,11.5L40.9,12.8L39.5,14.1L38.7,14L37.1,14.8L37.6,16L37.4,16.6L36.4,16.6L36.6,15.4L36.1,15.2L36.1,14.5L35,14.6L35.4,14L33.9,14.4L34.8,15.4L34,15.8L34.7,17.2L34.6,17.9L32.8,19.5L31.6,19.9L29.5,20L28.7,19.6L27.3,20.3L28,22.1L27.7,23.6L25.8,24.4L25.9,23.9L25.3,22.7L24.5,22L23.7,23.2L23.9,24.4L24.7,25.7L24.4,27.2L23.7,26.4L23.5,24.3L23.2,23.8L23.8,22.6L24,20.3L23.2,20.6L22.8,20.4L23.2,19.5L23,17.6L22.5,17.8L21.4,17.6L20.4,18.2L18.4,19.1L17.4,21.2L16.4,21.9L16.2,21.4L16.6,18.5L17.4,16.4L16.8,16.4L16.9,15.8L16.9,14.5L15.9,14.3L15.4,13.8L15.6,13.3L15.2,13.4L15.2,12.8L15.7,12L15.4,11.9L14.8,12.7L14.2,14.1L14.5,14.1L15.4,13.5L15.1,14L15,15.1L13.9,16.1L13.1,16.6L12.6,16.8L12.4,17L11.6,17.4L10.9,17.7L11.7,16.1L12.5,14.4L12.8,13.9L14.2,12L14.4,11.8L12.6,14.1L11.8,15.3L11.3,16.3L10.9,17.8L10.6,18.5L11.6,18.3L10.5,20.2L9.7,21.6L9.1,22.5L8.7,23.5L8.3,25.1L8.2,26.9L8.2,28.6L8.2,29.4L8.1,29.7L8.1,30.5L8.3,31.5L8.4,32.4L8.4,32.6L8.4,32.6L8.3,31.8L8.2,30.9L8.1,30.1L8,29.3L8,28.4L8,27.6L8,26.8L8.1,25.9L8.2,25.1L8.3,24.3L8.4,23.4L8.6,22.6L8.8,21.8L9,21L9.3,20.2L9.6,19.4L9.9,18.6L10.2,17.9L10.6,17.1L11,16.4L11.4,15.7L11.9,14.9L12.3,14.3L12.8,13.6L13.3,12.9L13.9,12.3L14.4,11.6L15,11ZM18.5,8.2L18.3,8.3L18.3,8.3L18.3,8.3ZM48.7,10.8L48.6,10.7L48.4,10.5L48.7,10.8L48.9,11.1L48.4,10.6L48.8,11L48.9,11.2L49.6,12.1L49.6,12.6L49.5,12.1L49.2,11.6L48.8,11.2L48.9,11.4L48.2,11L47.6,10.5L47.2,10L47.2,9.8L46.9,9.5L46.8,9.6L46.2,9.3L46.1,9.1L46.4,9.2L45.6,8.7L45,8.2L44.8,7.9L45.2,8.1L45.4,8.1L45.3,8.1L45.6,8.2L45.6,8.2L46.3,8.7L47,9.2L47.6,9.8L48.2,10.3Z"/>
      <clipPath id="ap-ball"><circle cx="32" cy="28" r="24"/></clipPath>
      </defs>
      <ellipse cx="32" cy="61.6" rx="14" ry="2" fill="#10244F" opacity=".14"/>
      <path d="M21.5 58.6a10.5 2.9 0 0 0 21 0v1.7a10.5 2.9 0 0 1-21 0z" fill="url(#ap-base)"/>
      <ellipse cx="32" cy="58.6" rx="10.5" ry="2.9" fill="url(#ap-gold)"/>
      <path d="M30.3 54.1h3.4l.9 4.6a4.4 1.3 0 0 1-5.2 0z" fill="url(#ap-base)"/>
      <path d="M42.00 3.24A26.7 26.7 0 0 1 22.00 52.76" fill="none" stroke="url(#ap-gold)" strokeWidth="2.7" strokeLinecap="round"/>
      <path d="M45.86 5.82A26.15 26.15 0 0 1 56.57 36.94" fill="none" stroke="#FFF3CF" strokeOpacity=".75" strokeWidth=".7" strokeLinecap="round"/>
      <circle cx="32" cy="28" r="24" fill="url(#ap-sea)"/>
      <g clipPath="url(#ap-ball)">
      <use href="#ap-l" transform="translate(.55 .8)" fill="#2F9A4E" stroke="#2F9A4E" strokeWidth="1.1" strokeLinejoin="round"/>
      <use href="#ap-l" fill="url(#ap-land)" stroke="url(#ap-land)" strokeWidth="1.1" strokeLinejoin="round"/>
      </g>
      <circle cx="32" cy="28" r="24" fill="url(#ap-shade)"/>
      <path d="M10.2 31A21.8 21.8 0 0 1 36 6.2" fill="none" stroke="#fff" strokeOpacity=".32" strokeWidth=".8" strokeLinecap="round"/>
      <ellipse cx="22.5" cy="16.5" rx="10.5" ry="6.6" fill="url(#ap-glow)" transform="rotate(-32 22.5 16.5)"/>
      <ellipse cx="20.6" cy="14.4" rx="3.6" ry="1.7" fill="#fff" opacity=".85" transform="rotate(-34 20.6 14.4)"/>
      <circle cx="42.00" cy="3.24" r="1.9" fill="url(#ap-gold)"/><circle cx="22.00" cy="52.76" r="1.9" fill="url(#ap-gold)"/>
    </svg>
  );
}
