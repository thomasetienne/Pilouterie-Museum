import { qt as Group, ar as Mesh, O as BoxGeometry, or as MeshBasicMaterial } from '../../vendor/three/core.js';

export function makeGuideProps(stage) {
  const box = new BoxGeometry(1, 1, 1);
  const materials = new Map();
  const crate = new Group(), book = new Group();
  function piece(group, color, size, offset) {
    if (!materials.has(color)) materials.set(color, new MeshBasicMaterial({ color }));
    const mesh = new Mesh(box, materials.get(color));
    mesh.scale.set(...size);
    mesh.position.set(...offset);
    group.add(mesh);
  }
  piece(crate, '#997044', [.43,.25,.28], [0,0,0]);
  for (const x of [-.155,.155]) piece(crate,'#394e53',[.035,.265,.29],[x,0,0]);
  for (const sign of [-1,1]) {
    for (const z of [-.076,.076]) piece(crate,'#394e53',[.039,.028,.027],[sign*.23,-.055,z]);
    piece(crate,'#d7ad76',[.026,.028,.178],[sign*.246,-.055,0]);
  }
  piece(crate, '#ffe2a5', [.13,.075,.005], [0,.015,.142]);
  // Closed thickness of 16 mm leaves room between the thumb and the fingers.
  piece(book, '#ffe9bb', [.168,.258,.009], [0,0,0]);
  for (const z of [-.006,.006]) piece(book,'#20554e',[.181,.275,.003],[0,0,z]);
  piece(book, '#ab7ce0', [.031,.278,.016], [-.077,0,0]);
  for (const z of [-.008,.008]) piece(book,'#ffd353',[.103,.035,.002],[.012,.045,z]);
  stage.add(crate);
  return { crate, book, dispose() {
    stage.remove(crate);
    book.removeFromParent();
    box.dispose();
    for (const material of materials.values()) material.dispose();
  } };
}
