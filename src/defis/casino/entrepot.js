import { A as BufferAttribute } from "../../vendor/three/core.js";
import { FACADE } from "./architecture.js";

// Removing the authored logistics node leaves its baked cargo bays in the beach batches.
// Trim only triangles contained in the replaced building, above the promenade.
export function libererEmpriseCasino(level) {
  if (level.userData.casinoEmpriseLiberee) return;
  level.userData.casinoEmpriseLiberee = true;
  const left = FACADE.x - FACADE.width / 2 - 0.02;
  const right = FACADE.x + FACADE.width / 2 + 0.02;
  const back = FACADE.z - FACADE.depth - 0.07;
  const front = FACADE.z + 0.07;
  const aboveGround = FACADE.y - 0.08;
  const roof = FACADE.y + FACADE.height + 0.28;

  for (const batch of level.children) {
    if (!batch.userData.skatepark_uber && !batch.userData.skatepark_decals) continue;
    batch.traverse(mesh => {
      const geometry = mesh.geometry;
      const position = geometry?.getAttribute("position");
      const source = geometry?.getIndex()?.array;
      if (!position || !source) return;

      const inside = vertex => {
        const x = position.getX(vertex), y = position.getY(vertex), z = position.getZ(vertex);
        return x >= left && x <= right && y >= aboveGround && y <= roof && z >= back && z <= front;
      };
      const kept = new source.constructor(source.length);
      let count = 0;
      for (let i = 0; i < source.length; i += 3) {
        const a = source[i], b = source[i + 1], c = source[i + 2];
        if (inside(a) && inside(b) && inside(c)
          && Math.max(position.getY(a), position.getY(b), position.getY(c)) > FACADE.y + 0.08) continue;
        kept[count++] = a;
        kept[count++] = b;
        kept[count++] = c;
      }
      if (count < source.length) geometry.setIndex(new BufferAttribute(kept.slice(0, count), 1));
    });
  }
}
