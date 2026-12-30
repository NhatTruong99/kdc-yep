import { MathUtils, Vector3 } from 'three';

const ease = (a, b, time) => MathUtils.smoothstep(time, a, b);
// Integral of smoothstep velocity, including the constant-speed tail.
function ramp(t, duration) {
  if (t <= 0) return 0;
  if (t >= duration) return t - duration / 2;
  const u = t / duration;
  return duration * u ** 3 * (1 - u / 2);
}

export class VehicleController {
  constructor(spline, path, kind) {
    this.spline = spline;
    this.path = path;
    this.kind = kind;
    this.coach = kind === 'coast' || kind === 'diamond';
    this.state = { position: new Vector3() };
  }

  distanceAt(time) {
    const { start, speed, gate, stop } = this.path;
    const t = time - start;
    if (this.coach) {
      const crossing = this.kind === 'coast' ? 58.84 - start : 3;
      const progress = Math.min(1, t / crossing);
      const after = Math.max(0, t - crossing);
      const crossingSpeed = 2.4 * gate / crossing;
      return gate * (.3 * progress + .7 * progress ** 3) + 15 * after
        + (crossingSpeed - 15) * (1 - Math.exp(-3.5 * after)) / 3.5;
    }
    if (stop) return 10 * (t - ramp(t, stop[0] - start) + ramp(time - stop[1], 1.45));
    if (this.kind === 'entrance') return t * speed + 6 * ramp(t - 4, 2);
    if (time < 279) return t * speed;
    const elapsed = Math.min(time - 279, 5 / 3);
    return (279 - start) * speed + 12 * elapsed - 3.6 * elapsed ** 2 + 28 * ease(285.77, 288, time);
  }

  laneAt(time) {
    if (this.coach) return .11 * Math.sin((time - this.path.start) * 2.1);
    if (this.kind !== 'tunnel') return 0;
    const elapsed = time - this.path.start;
    if (elapsed < 9) return 1.72 * ease(0, 3.2, elapsed) * (1 - ease(5.5, 9, elapsed));
    if (elapsed < 18) return -1.95 * ease(9, 12.9, elapsed) * (1 - ease(15, 18, elapsed));
    if (elapsed < 27) return .29 * Math.sin((elapsed - 18) * Math.PI * 2 / 9) ** 3;
    return 0;
  }

  sample(time) {
    const state = this.state;
    state.distance = this.distanceAt(time);
    state.speed = Math.max(0, (this.distanceAt(time + .001) - this.distanceAt(time - .001)) * 500);
    state.lane = this.laneAt(time);
    state.yaw = this.spline.yaw(state.distance);
    state.turn = this.spline.yaw(state.distance + 9) - state.yaw
      - (this.laneAt(time + .18) - this.laneAt(time - .18)) * .22;
    state.bob = .009 * Math.sin(state.distance * 1.3) + .003 * Math.sin(state.distance * 3.7);
    this.spline.point(state.distance, state.lane, state.bob, state.position);
    return state;
  }
}
