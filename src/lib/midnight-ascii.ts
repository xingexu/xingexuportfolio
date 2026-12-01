const letterforms = [
  [
    "#######", "#######", "....##.", "...##..", "..##...", ".##....", "######.", "#######",
  ],
  [
    ".#####.", ".#####.", "..###..", "..###..", "..###..", "..###..", ".#####.", ".#####.",
  ],
  [
    "##...##", "###..##", "####.##", "##.####", "##..###", "##...##", "##...##", "##...##",
  ],
  [
    ".#####.", "#######", "##.....", "##.....", "##.####", "##...##", "#######", ".#####.",
  ],
  [
    "#######", "#######", "##.....", "######.", "######.", "##.....", "#######", "#######",
  ],
  [
    "######.", "#######", "##...##", "##...##", "######.", "####...", "##.###.", "##..###",
  ],
];

const rowOrder = [0, 0, 1, 2, 2, 3, 3, 4, 4, 5, 6, 7, 7];
const wordmark = rowOrder.map(row => letterforms.map(letter => letter[row].replaceAll(".", " ")).join(" "));
const glyphs = "@#%&+*/=<>:;";

function noise(x: number, y: number, seed = 0) {
  let value = Math.imul(x + 7919, 374761393) + Math.imul(y + 5119, 668265263) + Math.imul(seed, 2246822519);
  value = Math.imul(value ^ (value >>> 13), 1274126177);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
}

export function renderWordmark(frame = 0, energized = false) {
  const head = (frame * 3) % 94;
  return wordmark.map((row, y) => {
    let line = "";
    for (let x = 0; x < row.length; x++) {
      for (let i = 0; i < 2; i++) {
        if (row[x] === " ") {
          line += " ";
          continue;
        }
        const column = x * 2 + i;
        const inSweep = energized && Math.abs(column - head) <= 12;
        const still = noise(column, y, 20);
        const changing = noise(column, y, frame);
        const cell = inSweep ? glyphs[Math.floor(changing * glyphs.length)]
          : still > 0.68 ? glyphs[Math.floor(changing * 8)]
          : still > 0.28 ? "#" : "@";
        line += cell;
      }
    }
    return line;
  }).join("\n");
}

export function renderNightField() {
  const width = 216, height = 68;
  const stars: string[] = [], skyline: string[] = [], foreground: string[] = [];
  for (let y = 0; y < height; y++) {
    let sky = "", ridge = "", ground = "";
    for (let x = 0; x < width; x++) {
      const spread = x / (width - 1), n = noise(x, y), nx = spread * 2 - 1;
      const contour = 41 - Math.abs(nx) * 12
        - 10 * Math.exp(-((spread - 0.19) ** 2) / 0.0048)
        - 11 * Math.exp(-((spread - 0.84) ** 2) / 0.0043)
        - 2.3 * Math.sin(x * 0.36) - 3.1 * Math.sin(x * 0.14);
      const lowerRidge = 53 - 7.3 * Math.sin(spread * 12) + 2.6 * Math.cos(x * 0.21);
      const ellipse = Math.hypot((x - 111 + (y - 20) * 1.05) / 81, (y - 20 + (x - 111) * 0.11) / 16.1);
      const star = n > 0.983 ? (n > 0.997 ? "+" : ".") : " ";
      sky += Math.abs(ellipse - 1) < 0.028 && n > 0.27 && y < contour ? (n > 0.74 ? "+" : "·")
        : y < contour + 1 ? star : " ";
      const drop = y - contour;
      const face = Math.sin(x * 0.6 + y * 0.84) + Math.cos(x * 0.097 - y * 0.43);
      const mountainPalette = "   .:;/^xX#";
      ridge += drop >= 0 && y < lowerRidge + 5
        ? drop < 1.1 ? (face > 0.5 ? "^" : "/")
          : mountainPalette[Math.min(10, Math.floor(Math.max(0, 3 + face * 1.2 + n * 4.4 - drop * 0.24)))]
        : " ";
      const vanishing = (x - width * 0.49) / Math.max(1, y - 41);
      const gridLine = Math.abs(vanishing - Math.round(vanishing)) < 0.045 || [52, 56, 61, 67].includes(y);
      ground += y > lowerRidge
        ? gridLine ? (n > 0.4 ? "-" : ".") : n > 0.81 ? ":" : n > 0.54 ? "." : " "
        : " ";
    }
    stars.push(sky.trimEnd());
    skyline.push(ridge.trimEnd());
    foreground.push(ground.trimEnd());
  }
  return { stars: stars.join("\n"), skyline: skyline.join("\n"), foreground: foreground.join("\n") };
}
