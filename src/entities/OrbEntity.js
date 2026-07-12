import { PhysicsBody } from "../components/PhysicsBody.js";
import { Health } from "../components/Health.js";
import { Hurtbox } from "../components/Hurtbox.js";
import { StatBlock } from "../components/StatBlock.js";
import { Team } from "../components/Team.js";
import { WeaponLoadout } from "../components/WeaponLoadout.js";
import { Trail } from "../components/Trail.js";
import { vec2 } from "../utils/vector2.js";

export class OrbEntity {
  constructor({ id, name, color, position, radius, teamId, stats, weapons }) {
    this.id = id;
    this.name = name;
    this.color = color;
    this.position = { ...position };
    this.physicsBody = new PhysicsBody({ radius, velocity: vec2() });
    this.health = new Health(100);
    this.hurtbox = new Hurtbox(radius);
    this.statBlock = new StatBlock(stats);
    this.team = new Team(teamId);
    this.weaponLoadout = new WeaponLoadout(weapons);
    this.trail = new Trail(26, `${color}66`);
  }
}
