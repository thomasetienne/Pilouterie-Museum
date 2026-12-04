import { buildDirections } from './pathfinder.js';
import { buildCurve } from './route-curve.js';

let heights, obstacles, field, generation;
self.onmessage = ({ data }) => {
  if (data.heights) {
    heights = data.heights;
    obstacles = data.obstacles;
  } else if (data.targets) {
    generation = data.request;
    const { next, owner } = buildDirections(heights, data.targets, obstacles);
    field = next;
    self.postMessage({ request: generation, owner }, [owner.buffer]);
  } else if (data.request === generation && data.start) {
    const points = buildCurve(data.start, field, heights, obstacles);
    self.postMessage({ request: generation, points, ownerIndex: data.ownerIndex });
  }
};
