import { CanvasTexture, Group, Mesh, NearestFilter, Sprite, SpriteMaterial, type BufferGeometry, type MeshBasicMaterial, type Object3D } from "three";
import { AVATAR_VOXEL_SIZE, SHIRT_PRINT_VOXEL_SIZE, buildAvatar } from "./avatar";
import { CSA_LINEUP_RADIUS } from "./data";
import { gridGeometry } from "./mesh";
import { overlapsOnMove } from "./roommate";
import { Grid, hash3, shade, type Color } from "./voxel";
import { AVATAR_SCALE, type Vec } from "./world";

type Hairstyle = "taper-fade" | "tousled" | "fluffy" | "straight" | "waves" | "long-waves" | "curtains" | "side-part" | "cropped-fringe";
type Member = {
  name: string; hair: Hairstyle; scale?: number; hairColor?: Color; dyedEnds?: Color;
  skin?: Color; chain?: boolean; hoops?: boolean; shorts?: boolean;
};

const member = (name: string, hair: Hairstyle, style: Omit<Member, "name" | "hair"> = {}): Member => ({ name, hair, ...style });

const departments = [
  { name: "Guests", color: 0xbb9cd9, members: [
    member("Rain Li", "fluffy", { hairColor: 0x2d252c }),
    member("Lucas Xue", "cropped-fringe", { scale: 1.06, hairColor: 0x201e1e, skin: 0xe6c7ab, shorts: true }),
  ] },
  { name: "Marketing", color: 0xf3b8cd, members: [
    member("Tanya Mai", "straight", { scale: 0.94 }), member("Ava Cheh", "waves", { scale: 0.95 }),
    member("Amelie Hu", "waves", { scale: 0.82, hairColor: 0x241f22, dyedEnds: 0x79543d }),
  ] },
  { name: "Graphics", color: 0xbda8f4, members: [
    member("Harry Yang", "tousled", { scale: 1.02 }), member("Sarah Gao", "straight", { scale: 0.94 }),
    member("Melissa Zhang", "waves", { scale: 0.97 }),
  ] },
  { name: "Finance", color: 0xffc690, members: [
    member("Callista Chan", "straight", { scale: 0.94 }), member("Michael Tan", "tousled"),
    member("Jason Zhuang", "taper-fade", { hairColor: 0x302722 }),
  ] },
  { name: "Presidents", color: 0xffda98, members: [
    member("Selina Lim", "waves", { scale: 0.94, hairColor: 0x262226, hoops: true }),
    member("Gloria Huang", "long-waves", { scale: 0.96, hairColor: 0x4c362f }),
  ] },
  { name: "Productions", color: 0x8fdaf5, members: [
    member("Kevin Li", "side-part", { scale: 1.14, hairColor: 0x32272a }),
    member("William Wang", "tousled", { hairColor: 0x252020, chain: true }),
    member("Lydia Zheng", "straight", { scale: 0.79, hairColor: 0x634938 }),
    member("Zoie Mao", "waves", { scale: 0.92 }), member("Xinge Xu", "tousled"),
    member("Nuo Zhang", "cropped-fringe", { scale: 0.94, hairColor: 0x352933 }),
    member("Jeffrey Ban", "cropped-fringe"),
  ] },
  { name: "Events", color: 0xe8a6a8, members: [
    member("Daniel Su", "side-part", { hairColor: 0x2b2420, skin: 0xefd2ba }),
    member("Cassidy Lee", "waves", { scale: 0.93 }), member("Jessica Zhang", "straight", { scale: 0.96 }),
  ] },
  { name: "Member Relations", color: 0x9bdfc4, members: [
    member("Aleena Liu", "straight", { scale: 0.95 }), member("Kate Chen", "waves", { scale: 0.92 }),
    member("Ray Shen", "cropped-fringe", { hairColor: 0x634733 }),
  ] },
  { name: "Senior Advisors", color: 0xf3caaf, members: [
    member("Luca Fukuyo", "straight", { hairColor: 0x2c2221 }), member("Vincent Zheng", "curtains", { hairColor: 0x252021 }),
    member("Tony Zhang", "tousled", { hairColor: 0x292325 }), member("Jiayi Hong", "cropped-fringe", { hairColor: 0x342927 }),
    member("Austin Sun", "curtains", { hairColor: 0x2a2224 }), member("Tiffany Zhao", "long-waves", { hairColor: 0x6a4f3b }),
    member("Zong Xie", "tousled", { hairColor: 0x49362d }),
  ] },
] as const;

type Guest = Member & Vec & { angle: number; yaw: number; scale: number };

const spacing = 10.4, sectionGap = 4.5;
const count = departments.reduce((sum, { members }) => sum + members.length, 0);
const arcLength = (count - 1) * spacing + (departments.length - 1) * sectionGap;
const onArc = (angle: number, radius: number): Vec => ({ x: radius * Math.sin(angle), z: -radius * Math.cos(angle) });

export const CSA_DEPARTMENTS = (() => {
  let offset = -arcLength / 2;
  return departments.map(({ name, color, members }) => {
    const guests: Guest[] = members.map(profile => {
      const angle = offset / CSA_LINEUP_RADIUS;
      offset += spacing;
      return { ...profile, ...onArc(angle, CSA_LINEUP_RADIUS), angle, yaw: -angle, scale: profile.scale ?? 1 };
    });
    offset += sectionGap;
    return { name, color, guests };
  });
})();

export const CSA_GUESTS = CSA_DEPARTMENTS.flatMap(({ guests }) => guests);

export function buildCsaGuest(guest: Guest) {
  if (guest.name === "Xinge Xu") return buildAvatar(18, "csa");
  const base = guest.hairColor ?? 0x242022;
  const skin = guest.skin ?? 0xf8e1d0;
  const { dyedEnds } = guest;
  const parts = buildAvatar(18, "csa", { hair: base, skin: guest.skin, skinDark: guest.skin && shade(guest.skin, 0.91), shorts: guest.shorts ?? false });
  const { head, torso } = parts;
  const strand = (x: number, y: number, z: number) => {
    const tone = dyedEnds !== undefined && y < -1 - 8 * hash3(Math.floor(x / 2), 0, Math.floor(z / 2)) ? dyedEnds : base;
    return shade(tone, 0.81 + hash3(x, y, z) * 0.21 + ((x + z) % 3 === 0 ? 0.2 : 0));
  };
  const hair = guest.hair;
  if (hair) {
    const wavy = hair === "waves" || hair === "long-waves", long = hair === "straight" || wavy;
    const curtains = hair === "curtains";
    const sidePart = hair === "side-part", cropped = hair === "cropped-fringe", fade = hair === "taper-fade", fluffy = hair === "fluffy";
    const fringeLengths = [0, 1, 1, 2, 4, 2, 0, 1, 0, 2, 4, 1, 0, 1, 3, 2, 1, 0];
    for (let x = -9; x < 9; x++) for (let z = -8; z <= 8; z++) {
      const rim = (x + 0.5) ** 2 / (cropped ? 81 : fluffy ? 106 : 93) + (z + 0.5) ** 2 / (fluffy ? 98 : 85);
      if (rim > 1.13) continue;
      const tuft = fluffy ? Math.round(1.7 + Math.sin(x * 0.88 + z * 0.44) + Math.cos(z * 0.93 - x * 0.21)) :
        hair === "tousled" || cropped ? Math.floor(hash3(x, 17, z) * 3) : 0;
      const part = hair !== "tousled" && !cropped && !fluffy && (sidePart ? x === 3 : x === -1 || x === 0) && z > -3;
      const top = (fluffy ? 17 : 14) + Math.round((1 - rim) * (long ? 3 : fluffy ? 6 : 4)) + tuft - (part ? 2 : 0);
      const bang = long ? (Math.abs(x + 0.5) < 4 ? 12 : 8)
        : curtains ? 8 + Math.max(0, 5 - 2 * Math.abs(Math.abs(x + 0.5) - 1.5))
        : sidePart ? 8 + Math.max(0, 5 - Math.abs(x - 2))
        : cropped ? 9 + fringeLengths[x + 9]
        : fluffy ? 9 + Math.round(Math.cos(x * 1.15) * 1.5)
        : hair === "tousled" ? 9 + (x * x + 1) % 4 : 8 + Math.max(0, 4 - Math.abs(x));
      const bottom = z > 5 ? bang : Math.abs(x + 0.5) > 7 && !cropped && !fade ? 8 : 12;
      if (z >= 6 && bottom > 8) for (let y = 8; y < bottom; y++) {
        if (head.get(x, y, z) === base) head.set(x, y, z, skin);
      }
      head.box(x, bottom, z, 1, Math.max(0, top - bottom + 1), 1, strand);
    }
    if (fade) {
      const fadeBand = [skin, 0xc5a196, 0x947a74, 0x61514e, 0x483b37, base];
      for (let y = 1; y < 12; y++) {
        const color = fadeBand[Math.max(0, Math.min(fadeBand.length - 1, y - 5))];
        for (const x of [-8, 7]) for (let z = -7; z <= 2; z++) {
          head.set(x, y, z, color).set(x + (x < 0 ? 1 : -1), y, z, color);
        }
        for (let x = -7; x < 7; x++) head.set(x, y, -8, color);
      }
      for (const x of [-9, 8]) {
        head.box(x, 3, -1, 1, 4, 4, skin).set(x, 5, 1, 0xdec0b4);
        head.set(x, 4, 2, 0xc8f0ff).set(x < 0 ? x - 1 : x + 1, 4, 2, 0xf8fdff);
      }
    }
    if (sidePart) {
      for (const x of [-8, 7]) head.box(x, 0, 6, 1, 2, 2, -1);
      head.box(-3, 0, 7, 6, 1, 1, 0xa75f53).set(-4, 1, 7, 0xa75f53).set(3, 1, 7, 0xa75f53);
    }
    if (long) {
      const length = hair === "long-waves" ? 24 : wavy ? 16 : 20;
      for (let y = -length; y < 13; y++) {
        const tip = y + length, wave = wavy ? Math.round(Math.sin(y * 0.34) * 1.3) : 0;
        const width = Math.min(15, 7 + tip * 2);
        head.box(-Math.floor(width / 2), y, -9, width, 1, y > 0 ? 5 : 3, strand);
        for (const side of [-1, 1]) {
          const trim = side < 0 && wavy ? 2 : 0;
          if (tip >= trim + 1) {
            const x = side * (7 + wave) - (side < 0 ? 2 : 0);
            head.box(x, y, -5, tip < 5 ? 2 : 3, 1, tip < 5 ? 7 : 10, strand);
          }
        }
      }
    }
  }
  if (guest.hoops) for (const x of [-10, 9]) {
    head.set(x, 4, 4, 0xe0d2c9).set(x, 3, 5, 0xffefdc).set(x, 2, 4, 0xbfabb1);
  }
  if (guest.chain) {
    const high = (parts.shoulder - parts.hip) * 2;
    for (let x = -4; x <= 3; x++) torso.set(x, high - 2 + Math.floor(Math.abs(x + 0.5) / 2), 3, x % 2 ? 0xbfc0c7 : 0xe1ded7);
  }
  if (guest.name === "Rain Li") csaHeadphones(head);
  return parts;
}

function csaHeadphones(head: Grid) {
  for (const side of [-1, 1]) {
    const x = side < 0 ? -12 : 8, shell = side < 0 ? x : x + 3;
    head.box(x, 5, -4, 4, 8, 8, 0x26242e).box(x + 1, 4, -3, 2, 10, 6, 0x413b4a);
    head.box(shell, 6, -3, 1, 6, 6, 0xa5a5bd).box(shell, 7, -2, 1, 4, 4, 0x5f5671);
    head.set(shell, 7, 3, 0x87dec9);
    for (let y = 12; y <= 25; y++) {
      const curve = Math.max(0, y - 20);
      head.box(side < 0 ? -11 + curve : 9 - curve, y, -2, 2, 1, 4, y > 19 ? 0x736b83 : 0x494457);
    }
  }
  return head.box(-6, 25, -2, 12, 2, 4, 0x4a4255).box(-4, 27, -1, 8, 1, 2, 0x8f809b);
}

function makePlaque(text: string, color: Color, heading = false) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 224;
  canvas.height = heading ? 44 : 36;
  const ink = canvas.getContext("2d");
  if (!ink) return null;
  ink.fillStyle = heading ? "#241b2e" : "#211925";
  ink.fillRect(0, 0, canvas.width, canvas.height);
  ink.fillStyle = "#" + color.toString(16).padStart(6, "0");
  ink.fillRect(0, canvas.height - 4, canvas.width, 4);
  if (heading) ink.fillRect(0, 0, canvas.width, 2);
  ink.fillStyle = heading ? "#fff7e9" : "#fff";
  ink.textAlign = "center";
  ink.textBaseline = "middle";
  ink.font = heading ? "700 21px monospace" : "600 22px monospace";
  ink.fillText(text, canvas.width / 2, (canvas.height - 3) / 2, canvas.width - 18);
  const texture = new CanvasTexture(canvas);
  texture.minFilter = texture.magFilter = NearestFilter;
  const material = new SpriteMaterial({ map: texture, depthWrite: false, transparent: true });
  const sprite = new Sprite(material);
  const width = heading ? 22 : 12;
  sprite.scale.set(width, width * canvas.height / canvas.width, 1);
  return { sprite, dispose: () => { material.dispose(); texture.dispose(); } };
}

export function makeCsaParty(material: MeshBasicMaterial) {
  const group = new Group(), geometries: BufferGeometry[] = [], plaques: NonNullable<ReturnType<typeof makePlaque>>[] = [];
  group.name = "CSA department lineup";
  const pickables: Object3D[] = [];
  const nameTags: { guest: Guest; sprite: Sprite }[] = [];
  const mesh = (grid: Grid, size = 1) => {
    const geometry = gridGeometry(grid, [0, 0, 0], 0.02, size);
    geometries.push(geometry);
    return new Mesh(geometry, material);
  };

  const ribbons = new Grid();
  for (const { name, color, guests } of CSA_DEPARTMENTS) {
    const section = new Group();
    section.name = name;
    group.add(section);
    const start = guests[0].angle, end = guests[guests.length - 1].angle;
    const heading = makePlaque(name.toUpperCase(), color, true);
    if (heading) {
      const { x, z } = onArc((start + end) / 2, CSA_LINEUP_RADIUS + 2);
      heading.sprite.position.set(x, 33, z);
      heading.sprite.name = `${name} sign`;
      section.add(heading.sprite);
      pickables.push(heading.sprite);
      plaques.push(heading);
    }
    for (let angle = start - 0.034; angle <= end + 0.034; angle += 0.005) {
      const { x, z } = onArc(angle, CSA_LINEUP_RADIUS - 6);
      ribbons.set(Math.round(x), 0, Math.round(z), color);
    }
    for (const guest of guests) {
      const parts = buildCsaGuest(guest);
      const avatar = new Group();
      avatar.name = guest.name;
      avatar.position.set(guest.x, 0, guest.z);
      avatar.rotation.y = guest.yaw;
      avatar.scale.setScalar(AVATAR_SCALE * guest.scale);
      section.add(avatar);
      const part = (grid: Grid, x: number, y: number) => {
        const object = mesh(grid, AVATAR_VOXEL_SIZE);
        object.position.set(x, y, 0);
        avatar.add(object);
        return object;
      };
      const torso = part(parts.torso, 0, parts.hip);
      if (parts.shirtPrint) torso.add(mesh(parts.shirtPrint, SHIRT_PRINT_VOXEL_SIZE));
      part(parts.head, 0, parts.shoulder + 2).name = "Head";
      part(parts.armL, -parts.shoulderX, parts.shoulder + 1);
      part(parts.armR, parts.shoulderX, parts.shoulder + 1);
      part(parts.legL, 0, parts.hip);
      part(parts.legR, 0, parts.hip);
      const linksToRain = guest.name === "Rain Li";
      avatar.traverse(object => {
        if (object instanceof Mesh) {
          if (linksToRain) object.userData.csaRainLink = true;
          pickables.push(object);
        }
      });
      const tag = makePlaque(guest.name, color);
      if (tag) {
        const top = parts.shoulder + 2 + (parts.head.bounds().maxY + 1) * AVATAR_VOXEL_SIZE;
        const at = onArc(guest.angle, CSA_LINEUP_RADIUS - 2);
        tag.sprite.position.set(at.x, top * avatar.scale.y + 2, at.z);
        tag.sprite.name = `${guest.name} name tag`;
        tag.sprite.visible = false;
        if (linksToRain) tag.sprite.userData.csaRainLink = true;
        nameTags.push({ guest, sprite: tag.sprite });
        section.add(tag.sprite);
        pickables.push(tag.sprite);
        plaques.push(tag);
      }
    }
  }
  const ribbon = mesh(ribbons);
  ribbon.name = "Department floor markers";
  ribbon.scale.y = 0.035;
  group.add(ribbon);
  const rain = CSA_GUESTS.find(guest => guest.name === "Rain Li");
  return {
    group, pickables,
    nearRain: (player: Vec) => !!rain && Math.hypot(player.x - rain.x, player.z - rain.z) <= 11,
    blocks: (from: Vec, to: Vec, radius: number) =>
      CSA_GUESTS.some(guest => overlapsOnMove(from, to, guest, radius + 3.8 * guest.scale)),
    updateLabels(player: Vec) {
      let closest: Sprite | undefined, limit = 14;
      for (const { guest, sprite } of nameTags) {
        sprite.visible = false;
        const distance = Math.hypot(player.x - guest.x, player.z - guest.z);
        if (distance < limit) { closest = sprite; limit = distance; }
      }
      if (closest) closest.visible = true;
    },
    dispose() {
      geometries.forEach(geometry => geometry.dispose());
      plaques.forEach(tag => tag.dispose());
    },
  };
}
