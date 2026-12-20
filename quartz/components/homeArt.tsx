// Artwork for the home page card faces: CurvHul's curvature comb and the
// Firebrand Instruments circuit board. Both are plain SVG so they stay sharp.

const curve = "M40.0 20.0 L40.3 22.9 L40.6 25.8 L40.9 28.7 L41.2 31.7 L41.5 34.6 L41.9 37.5 L42.2 40.4 L42.5 43.3 L42.9 46.2 L43.2 49.1 L43.6 52.0 L44.0 54.9 L44.3 57.8 L44.7 60.7 L45.1 63.6 L45.5 66.5 L45.9 69.4 L46.3 72.3 L46.7 75.2 L47.1 78.1 L47.5 81.0 L48.0 83.9 L48.5 86.8 L49.0 89.7 L49.5 92.6 L50.1 95.5 L50.7 98.3 L51.3 101.2 L52.0 104.0 L52.8 106.8 L53.7 109.6 L54.7 112.4 L55.8 115.1 L57.0 117.8 L58.4 120.4 L59.8 122.9 L61.5 125.3 L63.2 127.7 L65.1 129.9 L67.2 132.0 L69.4 133.9 L71.7 135.7 L74.1 137.4 L76.6 138.9 L79.1 140.3 L81.8 141.6 L84.5 142.7 L87.2 143.7 L90.0 144.6 L92.8 145.5 L95.7 146.2 L98.5 146.9 L101.4 147.5 L104.2 148.1 L107.1 148.6 L110.0 149.2 L112.9 149.6 L115.8 150.1 L118.7 150.5 L121.6 151.0 L124.5 151.4 L127.4 151.8 L130.3 152.2 L133.2 152.6 L136.1 153.0 L139.0 153.4 L141.9 153.8 L144.8 154.1 L147.7 154.5 L150.6 154.8 L153.5 155.2 L156.4 155.6 L159.3 155.9 L162.2 156.3 L165.1 156.6 L168.0 157.0 L171.0 157.3 L173.9 157.7 L176.8 158.0 L179.7 158.4 L182.6 158.8 L185.5 159.2 L188.4 159.7 L191.3 160.2 L194.1 160.6 L197.0 161.2 L199.9 161.7 L202.8 162.3 L205.6 162.9 L208.5 163.5 L211.4 164.1 L214.2 164.7 L217.1 165.4 L219.9 166.1 L222.8 166.8 L225.6 167.4 L228.5 168.1 L231.3 168.8 L234.2 169.5"
const comb = "M40.0 20.0 L38.8 20.1 M40.6 25.8 L39.4 26.0 M41.2 31.7 L40.0 31.8 M41.9 37.5 L40.6 37.6 M42.5 43.3 L41.3 43.4 M43.2 49.1 L42.0 49.3 M44.0 54.9 L42.7 55.1 M44.7 60.7 L43.3 60.9 M45.5 66.5 L43.9 66.7 M46.3 72.3 L44.3 72.6 M47.1 78.1 L44.4 78.5 M48.0 83.9 L44.1 84.5 M49.0 89.7 L43.1 90.7 M50.1 95.5 L41.2 97.3 M51.3 101.2 L38.5 104.3 M52.8 106.8 L35.2 112.1 M54.7 112.4 L31.9 121.0 M57.0 117.8 L29.8 131.0 M59.8 122.9 L29.8 141.7 M63.2 127.7 L33.0 152.1 M67.2 132.0 L39.5 160.9 M71.7 135.7 L48.7 166.8 M76.6 138.9 L59.2 169.3 M81.8 141.6 L69.7 168.7 M87.2 143.7 L79.4 166.1 M92.8 145.5 L88.0 162.7 M98.5 146.9 L95.7 159.3 M104.2 148.1 L102.6 156.6 M110.0 149.2 L109.0 154.8 M115.8 150.1 L115.2 153.9 M121.6 151.0 L121.2 153.6 M127.4 151.8 L127.1 153.7 M133.2 152.6 L133.0 154.1 M139.0 153.4 L138.8 154.7 M144.8 154.1 L144.6 155.3 M150.6 154.8 L150.5 155.8 M156.4 155.6 L156.3 156.2 M162.2 156.3 L162.2 156.3 M168.0 157.0 L168.1 156.1 M173.9 157.7 L174.1 155.7 M179.7 158.4 L180.1 155.2 M185.5 159.2 L186.1 154.8 M191.3 160.2 L192.1 154.9 M197.0 161.2 L198.0 155.6 M202.8 162.3 L203.8 157.2 M208.5 163.5 L209.4 159.3 M214.2 164.7 L214.9 161.8 M219.9 166.1 L220.3 164.4 M225.6 167.4 L225.8 166.8 M231.3 168.8 L231.3 169.0"
const envelope = "M38.8 20.1 L39.1 23.0 L39.4 26.0 L39.7 28.9 L40.0 31.8 L40.3 34.7 L40.6 37.6 L41.0 40.5 L41.3 43.4 L41.6 46.3 L42.0 49.3 L42.3 52.2 L42.7 55.1 L43.0 58.0 L43.3 60.9 L43.6 63.8 L43.9 66.7 L44.1 69.7 L44.3 72.6 L44.4 75.6 L44.4 78.5 L44.3 81.5 L44.1 84.5 L43.7 87.6 L43.1 90.7 L42.2 93.9 L41.2 97.3 L39.9 100.7 L38.5 104.3 L36.9 108.1 L35.2 112.1 L33.5 116.4 L31.9 121.0 L30.6 125.8 L29.8 131.0 L29.4 136.3 L29.8 141.7 L31.0 147.0 L33.0 152.1 L35.9 156.8 L39.5 160.9 L43.8 164.2 L48.7 166.8 L53.8 168.4 L59.2 169.3 L64.5 169.3 L69.7 168.7 L74.7 167.6 L79.4 166.1 L83.9 164.4 L88.0 162.7 L92.0 160.9 L95.7 159.3 L99.2 157.9 L102.6 156.6 L105.9 155.6 L109.0 154.8 L112.1 154.2 L115.2 153.9 L118.2 153.6 L121.2 153.6 L124.2 153.6 L127.1 153.7 L130.0 153.9 L133.0 154.1 L135.9 154.4 L138.8 154.7 L141.7 155.0 L144.6 155.3 L147.6 155.6 L150.5 155.8 L153.4 156.0 L156.3 156.2 L159.3 156.3 L162.2 156.3 L165.2 156.2 L168.1 156.1 L171.1 155.9 L174.1 155.7 L177.1 155.4 L180.1 155.2 L183.1 154.9 L186.1 154.8 L189.1 154.8 L192.1 154.9 L195.1 155.2 L198.0 155.6 L200.9 156.3 L203.8 157.2 L206.6 158.2 L209.4 159.3 L212.2 160.5 L214.9 161.8 L217.6 163.1 L220.3 164.4 L223.0 165.6 L225.8 166.8 L228.5 167.9 L231.3 169.0 L234.1 169.9"

export const CombArt = () => (
  <svg class="jb-art" viewBox="15 5 240 180" preserveAspectRatio="xMidYMid meet" role="img" aria-label="A hull section with its curvature comb">
    <path d={comb} fill="none" stroke="#3f8f5c" stroke-width="0.8" />
    <path d={envelope} fill="none" stroke="#3f8f5c" stroke-width="0.8" />
    <path d={curve} fill="none" stroke="#8be0a8" stroke-width="2.2" stroke-linecap="round" />
  </svg>
)

const gold = "#c9a032"
const pin = "#d6b048"
const silk = "#e8e8e8"
const mono = "Inconsolata, monospace"

export const PcbArt = () => (
  <svg class="jb-art" viewBox="0 0 320 210" preserveAspectRatio="xMidYMid meet" role="img" aria-label="A Raspberry Pi Pico on a black circuit board, wired to a small LCD and three buttons">
    <rect x="2" y="2" width="316" height="206" rx="8" fill="#0d0d0d" stroke="#2e2e2e" />
    <circle cx="14" cy="14" r="5" fill="none" stroke={gold} stroke-width="2" />
    <circle cx="306" cy="14" r="5" fill="none" stroke={gold} stroke-width="2" />
    <circle cx="14" cy="196" r="5" fill="none" stroke={gold} stroke-width="2" />
    <circle cx="306" cy="196" r="5" fill="none" stroke={gold} stroke-width="2" />
    <rect x="20" y="22" width="190" height="96" rx="3" fill="#161616" stroke="#333333" />
    <rect x="30" y="32" width="170" height="76" fill="#9db53a" />
    <text x="38" y="52" font-family={mono} font-size="14" fill="#1b260a">FIREBRAND</text>
    <text x="38" y="68" font-family={mono} font-size="14" fill="#1b260a">INSTRUMENTS</text>
    <text x="38" y="84" font-family={mono} font-size="14" fill="#1b260a">&gt; sensor tree</text>
    <text x="38" y="100" font-family={mono} font-size="14" fill="#1b260a">&gt; Pico inside_</text>
    <line x1="40" y1="130" x2="200" y2="130" stroke={gold} stroke-width="5" stroke-dasharray="3 5" />
    <path d="M232 50 H210 M232 60 H210 M232 70 H210 M232 80 H210" fill="none" stroke={gold} stroke-width="1.4" opacity="0.8" />
    <path d="M232 136 H89 V168 M232 146 H63 V168 M232 156 H37 V168" fill="none" stroke={gold} stroke-width="1.4" opacity="0.8" />
    <rect x="232" y="24" width="64" height="160" rx="3" fill="#1e5c37" />
    <rect x="252" y="16" width="24" height="12" rx="2" fill="#b9b9b9" />
    <line x1="235" y1="30" x2="235" y2="180" stroke={pin} stroke-width="4" stroke-dasharray="3 4.5" />
    <line x1="293" y1="30" x2="293" y2="180" stroke={pin} stroke-width="4" stroke-dasharray="3 4.5" />
    <rect x="250" y="92" width="28" height="28" fill="#141414" />
    <text x="264" y="152" font-family={mono} font-size="10" fill={silk} text-anchor="middle">PICO</text>
    <rect x="30" y="168" width="14" height="14" fill="#222222" stroke="#555555" />
    <rect x="56" y="168" width="14" height="14" fill="#222222" stroke="#555555" />
    <rect x="82" y="168" width="14" height="14" fill="#222222" stroke="#555555" />
    <text x="37" y="197" font-family={mono} font-size="8" fill={silk} text-anchor="middle">SW1</text>
    <text x="63" y="197" font-family={mono} font-size="8" fill={silk} text-anchor="middle">SW2</text>
    <text x="89" y="197" font-family={mono} font-size="8" fill={silk} text-anchor="middle">SW3</text>
    <text x="120" y="182" font-family={mono} font-size="8" fill={silk}>FIREBRAND INSTRUMENTS</text>
    <text x="120" y="194" font-family={mono} font-size="8" fill={silk}>REV A</text>
  </svg>
)
