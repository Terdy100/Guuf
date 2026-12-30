/**
 * GUUF Velcro Lab — built-in removable patch designs.
 * Add a new object here to make another Velcro design available in the patch tray.
 */
window.GUUF_VELCRO_PATCHES = [
    {
        id: 'guuf-mark',
        name: 'GUUF Mark',
        shape: 'square',
        svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          '<rect x="3" y="3" width="74" height="74" rx="18" fill="#D7FF5A"/>' +
          '<rect x="8" y="8" width="64" height="64" rx="14" fill="none" stroke="#161614" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.55"/>' +
          '<path d="M43 25c-9.5 0-17 7.5-17 17s7.5 17 17 17c5.8 0 10.9-2.9 14-7.3" fill="none" stroke="#161614" stroke-width="5" stroke-linecap="round"/>' +
          '<path d="M47 42h11v10" fill="none" stroke="#161614" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<circle cx="61" cy="27" r="3.2" fill="#161614"/>' +
          '</svg>'
    },
    {
        id: 'star',
        name: 'Accra Star',
        shape: 'square',
        svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          '<circle cx="40" cy="40" r="37" fill="#FF6A3D"/>' +
          '<circle cx="40" cy="40" r="31" fill="none" stroke="#F6F3EE" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.75"/>' +
          '<path d="M40 14 46 34 66 40 46 46 40 66 34 46 14 40 34 34Z" fill="#F6F3EE"/>' +
          '</svg>'
    },
    {
        id: 'bolt',
        name: 'Vibe Bolt',
        shape: 'square',
        svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          '<circle cx="40" cy="40" r="37" fill="#161614"/>' +
          '<circle cx="40" cy="40" r="31" fill="none" stroke="#D7FF5A" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.8"/>' +
          '<path d="M46 12 23 43h14l-5 25 25-32H42Z" fill="#D7FF5A"/>' +
          '</svg>'
    },
    {
        id: 'accra',
        name: 'ACCRA Tag',
        shape: 'wide',
        svg: '<svg viewBox="0 0 116 56" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          '<rect x="2" y="2" width="112" height="52" rx="14" fill="#161614"/>' +
          '<rect x="7" y="7" width="102" height="42" rx="10" fill="none" stroke="#D7FF5A" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.75"/>' +
          '<text x="58" y="36" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-size="23" font-weight="800" letter-spacing="3" fill="#D7FF5A">ACCRA</text>' +
          '</svg>'
    },
    {
        id: 'smile',
        name: 'Good Vibe',
        shape: 'square',
        svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          '<circle cx="40" cy="40" r="37" fill="#D7FF5A"/>' +
          '<circle cx="40" cy="40" r="31" fill="none" stroke="#161614" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.6"/>' +
          '<circle cx="29" cy="33" r="3.8" fill="#161614"/>' +
          '<circle cx="51" cy="33" r="3.8" fill="#161614"/>' +
          '<path d="M25 47c4 9 26 9 30 0" fill="none" stroke="#161614" stroke-width="4.5" stroke-linecap="round"/>' +
          '</svg>'
    },
    {
        id: 'crown',
        name: 'Crown',
        shape: 'square',
        svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          '<circle cx="40" cy="40" r="37" fill="#161614"/>' +
          '<circle cx="40" cy="40" r="31" fill="none" stroke="#FF6A3D" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.8"/>' +
          '<path d="M18 52 21 28l12 10 7-16 7 16 12-10 3 24Z" fill="#FF6A3D"/>' +
          '<rect x="19" y="54" width="42" height="5" rx="2" fill="#D7FF5A"/>' +
          '</svg>'
    },
    {
        id: 'number',
        name: '01 / 100',
        shape: 'square',
        svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          '<circle cx="40" cy="40" r="37" fill="#F6F3EE"/>' +
          '<circle cx="40" cy="40" r="31" fill="none" stroke="#161614" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.65"/>' +
          '<text x="40" y="43" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-size="28" font-weight="800" fill="#161614">01</text>' +
          '<text x="40" y="57" text-anchor="middle" font-family="DM Sans, sans-serif" font-size="10" font-weight="700" letter-spacing="2" fill="#FF6A3D">/ 100</text>' +
          '</svg>'
    },
    {
        id: 'vibe',
        name: 'Carry Your Vibe',
        shape: 'wide',
        svg: '<svg viewBox="0 0 116 56" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          '<rect x="2" y="2" width="112" height="52" rx="14" fill="#D7FF5A"/>' +
          '<rect x="7" y="7" width="102" height="42" rx="10" fill="none" stroke="#161614" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.6"/>' +
          '<text x="58" y="25" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-size="13" font-weight="800" letter-spacing="1.5" fill="#161614">CARRY YOUR</text>' +
          '<text x="58" y="41" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-size="15" font-weight="800" letter-spacing="2" fill="#161614">VIBE</text>' +
          '</svg>'
    },
    {
        id: 'flame',
        name: 'Fire',
        shape: 'square',
        svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          '<circle cx="40" cy="40" r="37" fill="#FF6A3D"/>' +
          '<circle cx="40" cy="40" r="31" fill="none" stroke="#161614" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.6"/>' +
          '<path d="M43 13c3 12-9 16-9 27 0 4 2 7 5 9-3-6 1-11 6-14 7 7 11 13 11 20 0 10-8 17-17 17s-17-7-17-17c0-13 12-22 21-42Z" fill="#F6F3EE"/>' +
          '</svg>'
    },
    {
        id: 'heart',
        name: 'Love Accra',
        shape: 'square',
        svg: '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          '<circle cx="40" cy="40" r="37" fill="#F6F3EE"/>' +
          '<circle cx="40" cy="40" r="31" fill="none" stroke="#FF6A3D" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.75"/>' +
          '<path d="M40 60C25 49 17 41 17 31c0-7 5-12 12-12 5 0 9 3 11 7 2-4 6-7 11-7 7 0 12 5 12 12 0 10-8 18-23 29Z" fill="#FF6A3D"/>' +
          '</svg>'
    }
];
