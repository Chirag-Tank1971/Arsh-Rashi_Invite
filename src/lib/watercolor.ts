/**
 * SVG filter recipes for painting in watercolour (as strings, for SVG markup and data: URLs).
 *
 * wash(): a fill becomes a wash. Its edge is roughened (turbulence + displacement), pigment
 * pools along that edge (the wash minus a blur of itself, laid back as a darker copy), it is
 * blotched (low-frequency noise) and gets faint paper grain. Darkening uses a darker copy laid
 * over the wash, so an opaque fill stays opaque.
 *
 * ink(): a line becomes a brushed gilt line: a slightly wavering edge and uneven density.
 */

export const wash = (id: string, seed: number, rough: number, pool: number, blot = 0.7, soft = 0, freq = 0.045) => `
<filter id="${id}" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">
  <feGaussianBlur in="SourceGraphic" stdDeviation="${soft}" result="s"/>
  <feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="3" seed="${seed}" result="n"/>
  <feDisplacementMap in="s" in2="n" scale="${rough}" xChannelSelector="R" yChannelSelector="G" result="d"/>
  <feGaussianBlur in="d" stdDeviation="1.3" result="b"/>
  <feComposite in="d" in2="b" operator="arithmetic" k1="0" k2="1" k3="-1" k4="0" result="rim"/>
  <feComponentTransfer in="rim" result="rimA"><feFuncA type="linear" slope="${pool}"/></feComponentTransfer>
  <feComponentTransfer in="d" result="dark">
    <feFuncR type="linear" slope=".62"/><feFuncG type="linear" slope=".6"/><feFuncB type="linear" slope=".66"/>
  </feComponentTransfer>
  <feComposite in="dark" in2="rimA" operator="in" result="pooled"/>
  <feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="2" seed="${seed + 7}" result="m"/>
  <feColorMatrix in="m" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${blot} 0 0 0 ${-blot * 0.38}" result="bm"/>
  <feComposite in="dark" in2="bm" operator="in" result="blots"/>
  <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="${seed + 3}" result="g"/>
  <feColorMatrix in="g" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  .3 0 0 0 -.12" result="gw"/>
  <feComposite in="gw" in2="d" operator="in" result="grain"/>
  <feMerge><feMergeNode in="d"/><feMergeNode in="blots"/><feMergeNode in="pooled"/><feMergeNode in="grain"/></feMerge>
</filter>`;

export const ink = (id: string, seed: number, rough = 1.6, freq = 0.09) => `
<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="2" seed="${seed}" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="${rough}" xChannelSelector="R" yChannelSelector="G" result="d"/>
  <feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="${seed + 5}" result="m"/>
  <feColorMatrix in="m" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.2 0 0 0 .25" result="dens"/>
  <feComposite in="d" in2="dens" operator="in"/>
</filter>`;
