import { u as defineModule } from "../vendor/react/react-runtime.js";
import { Wr as Quaternion, no as Vector3 } from "../vendor/three/core.js";

class RiderState {
  riderPosition = new Vector3();
  riderQuaternion = new Quaternion();
  rider = null;
  sim = null;
  data = {
    speed: 0, grounded: false, airborne: false, casper: false,
    grinding: false, launching: false, launchWay: new Vector3(0, 0, -1),
    launchLeft: Infinity, landIn: Infinity, switch: false,
  };

  publish(simulation) {
    this.sim = simulation;
    simulation.hud(this.data);
  }
}

export const hudModule = defineModule({ hud: () => riderState });
export const riderState = new RiderState();
