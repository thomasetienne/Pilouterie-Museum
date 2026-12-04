import { readPngPixels } from "./png-pixels.js";

export const loadLoadingAtlas = () =>
  readPngPixels("/assets/textures/atlases/chargement.png", 1024, 1888, 1);
export const loadScreenFontAtlas = () =>
  readPngPixels("/assets/textures/atlases/police-ecrans.png", 1024, 1024, 1);
export const loadPatternAtlas = () => readPngPixels("/assets/textures/atlases/motifs-rgba.png", 256, 512, 4);
