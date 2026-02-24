
// Basic 2D Vector Math
export class Vector2 {
  constructor(public x: number, public y: number) {}

  add(v: Vector2): Vector2 {
    return new Vector2(this.x + v.x, this.y + v.y);
  }

  sub(v: Vector2): Vector2 {
    return new Vector2(this.x - v.x, this.y - v.y);
  }

  mul(scalar: number): Vector2 {
    return new Vector2(this.x * scalar, this.y * scalar);
  }

  div(scalar: number): Vector2 {
    return new Vector2(this.x / scalar, this.y / scalar);
  }

  mag(): number {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  }

  normalize(): Vector2 {
    const m = this.mag();
    if (m === 0) return new Vector2(0, 0);
    return this.div(m);
  }

  limit(max: number): Vector2 {
    if (this.mag() > max) {
      return this.normalize().mul(max);
    }
    return this;
  }

  distance(v: Vector2): number {
    return Math.sqrt(Math.pow(this.x - v.x, 2) + Math.pow(this.y - v.y, 2));
  }
}

// Boids Algorithm Helper
export const BoidRules = {
  separation: (boid: any, flock: any[], radius: number = 30): Vector2 => {
    let steer = new Vector2(0, 0);
    let count = 0;
    
    for (const other of flock) {
      if (other !== boid) {
        const d = boid.pos.distance(other.pos);
        if (d > 0 && d < radius) {
          const diff = boid.pos.sub(other.pos).normalize().div(d);
          steer = steer.add(diff);
          count++;
        }
      }
    }

    if (count > 0) {
      steer = steer.div(count);
      if (steer.mag() > 0) {
        steer = steer.normalize().mul(boid.maxSpeed).sub(boid.vel);
        steer = steer.limit(boid.maxForce);
      }
    }
    return steer;
  },

  alignment: (boid: any, flock: any[], radius: number = 50): Vector2 => {
    let sum = new Vector2(0, 0);
    let count = 0;
    
    for (const other of flock) {
      if (other !== boid) {
        const d = boid.pos.distance(other.pos);
        if (d > 0 && d < radius) {
          sum = sum.add(other.vel);
          count++;
        }
      }
    }

    if (count > 0) {
      sum = sum.div(count).normalize().mul(boid.maxSpeed);
      let steer = sum.sub(boid.vel).limit(boid.maxForce);
      return steer;
    }
    return new Vector2(0, 0);
  },

  cohesion: (boid: any, flock: any[], radius: number = 50): Vector2 => {
    let sum = new Vector2(0, 0);
    let count = 0;
    
    for (const other of flock) {
      if (other !== boid) {
        const d = boid.pos.distance(other.pos);
        if (d > 0 && d < radius) {
          sum = sum.add(other.pos);
          count++;
        }
      }
    }

    if (count > 0) {
      sum = sum.div(count);
      return BoidRules.seek(boid, sum);
    }
    return new Vector2(0, 0);
  },

  seek: (boid: any, target: Vector2): Vector2 => {
    const desired = target.sub(boid.pos).normalize().mul(boid.maxSpeed);
    const steer = desired.sub(boid.vel).limit(boid.maxForce);
    return steer;
  }
};
