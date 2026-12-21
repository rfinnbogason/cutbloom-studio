export const fontFiles = {
  Script:'pacifico', Bold:'lilita-one', Simple:'dm-sans',
  'Archivo Black':'archivo-black','Abril Fatface':'abril-fatface','Bebas Neue':'bebas-neue',
  Caveat:'caveat','Dancing Script':'dancing-script',Fredoka:'fredoka',Lobster:'lobster',
  Montserrat:'montserrat',Oswald:'oswald','Playfair Display':'playfair-display',
  Quicksand:'quicksand','Roboto Slab':'roboto-slab',Rubik:'rubik',Sacramento:'sacramento',
  'Space Mono':'space-mono',Anton:'anton'
}
export const fontNames = Object.keys(fontFiles)

const polygon = n => Array.from({length:n},(_,i)=>{
  const a=i*2*Math.PI/n
  return (i?'L':'M')+(50+48*Math.sin(a)).toFixed(2)+' '+(50-48*Math.cos(a)).toFixed(2)
}).join('')+'Z'
const circle=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>'
export const collections = {
  Nature: {
    Pine:'M50 0L73 31H63L85 57H73L99 85H58V100H42V85H1L27 57H15L37 31H27Z',
    Mountain:'M2 92L35 20L54 58L69 38L99 92Z',
    Cactus:'M43 98V71H25Q10 71 10 56V31Q10 18 22 18V50H43V13Q43 1 55 1Q67 1 67 13V62H79V37Q90 29 94 41V67Q94 78 81 78H67V98Z',
    Mushroom:'M4 53Q5 8 50 7Q95 8 96 53H63L69 91Q50 101 31 91L37 53Z',
    Tulip:'M12 15L37 31L50 7L63 31L88 15Q90 58 54 62V96H46V62Q10 58 12 15Z',
    Cloud:'M19 80A18 18 0 0 1 13 45Q16 22 39 25Q57 1 78 26Q92 30 90 50A17 17 0 0 1 83 80Z',
    Raindrop:'M50 1Q87 49 87 64A37 36 0 1 1 13 64Q13 49 50 1Z',
    Wave:'M2 78Q21 32 50 30Q84 24 98 62Q77 45 65 64Q87 65 98 82H2Z'
  },
  Wildlife: {
    Paw:circle(23,31,12)+circle(43,19,12)+circle(65,19,12)+circle(84,34,12)+'<path d="M20 76Q20 63 39 49Q50 39 61 49Q81 62 81 76Q81 94 60 86Q50 81 40 86Q20 94 20 76Z"/>',
    Cat:'M10 12L36 33H64L90 12L94 60Q94 94 50 94Q6 94 6 60Z',
    Rabbit:circle(49,66,31)+'<ellipse cx="34" cy="27" rx="10" ry="25"/><ellipse cx="63" cy="27" rx="10" ry="25"/>',
    Fish:'M2 50Q30 9 67 39L97 20V80L67 61Q30 91 2 50Z',
    Butterfly:'M48 41Q24 -8 6 15Q-9 35 27 51Q2 59 10 81Q21 100 47 65L47 91H53V65Q79 100 90 81Q98 59 73 51Q109 35 94 15Q76 -8 52 41Z',
    Bird:'M2 71L29 58Q27 31 51 39Q59 12 80 26L98 39L79 46Q73 90 24 82Z',
    Whale:'M4 55Q24 13 61 46L78 47Q75 26 72 22L86 28L100 23Q98 51 79 60Q60 95 22 83Q3 76 4 55Z'
  },
  Celebration: {
    Balloon:'M50 3C10 3 7 61 45 72L40 79H48Q60 88 49 98H56Q66 86 54 79H60L55 72C93 61 90 3 50 3Z',
    Gift:'M8 42H46V94H8ZM54 42H92V94H54ZM3 25H46V37H3ZM54 25H97V37H54ZM50 25Q6 24 22 6Q35 -6 50 18Q65 -6 78 6Q94 24 50 25Z',
    Crown:'M7 18L30 40L50 8L70 40L93 18L83 79H17ZM17 84H83V93H17Z',
    Bow:'M44 38Q12 9 4 24V68Q12 81 44 59L26 92L41 85L50 66L59 85L74 92L56 59Q88 81 96 68V24Q88 9 56 38Z',
    Tag:'M3 34L37 4H96V74L62 98ZM70 23A7 7 0 1 1 70 37A7 7 0 1 1 70 23Z',
    Candle:'M33 48H67V97H33ZM50 2Q78 43 50 43Q25 43 50 2Z',
    Confetti:'M8 9H20V21H8ZM67 4L91 11L86 23L62 16ZM24 45L41 58L33 69L16 55ZM72 63H90V81H72ZM5 77L16 90L7 98L0 87Z'
  },
  Labels: {
    Badge:'M8 12H92V70L50 96L8 70Z',
    Banner:'M2 25H98L83 50L98 75H2L17 50Z',
    Flag:'M8 8H16V97H8ZM22 10H94L75 34L94 58H22Z',
    Ticket:'M4 20H96V39A11 11 0 0 0 96 61V80H4V61A11 11 0 0 0 4 39Z',
    Bookmark:'M27 3H73V97L50 76L27 97Z',
    Frame:'M3 3H97V97H3ZM13 13V87H87V13Z',
    Ring:'M50 1A49 49 0 1 1 50 99A49 49 0 1 1 50 1ZM50 16A34 34 0 1 0 50 84A34 34 0 1 0 50 16Z'
  },
  Geometry: {
    Pentagon:polygon(5),Hexagon:polygon(6),Heptagon:polygon(7),Octagon:polygon(8),Decagon:polygon(10),
    Arrow:'M2 34H55V12L99 50L55 88V66H2Z',
    Chevron:'M8 15L50 48L92 15V50L50 84L8 50Z',
    Check:'M5 50L18 37L39 59L83 14L97 28L39 87Z',
    Semicircle:'M2 75A48 48 0 0 1 98 75Z',
    Capsule:'<rect x="2" y="24" width="96" height="52" rx="26"/>',
    Cross:'M20 6L50 36L80 6L94 20L64 50L94 80L80 94L50 64L20 94L6 80L36 50L6 20Z'
  }
}
