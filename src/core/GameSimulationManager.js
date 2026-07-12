import { EventBus } from "./EventBus.js";
import { FixedStepLoop } from "./FixedStepLoop.js";
import { MatchStateManager } from "./MatchStateManager.js";
import { ArenaBounds } from "./ArenaBounds.js";
import { OrbEntity } from "../entities/OrbEntity.js";
import { classLoadouts } from "../data/classLoadouts.js";
import { weaponConfigs } from "../data/weaponConfigs.js";
import { WeaponSystem } from "../systems/WeaponSystem.js";
import { PhysicsSystem } from "../systems/PhysicsSystem.js";
import { CollisionSystem } from "../systems/CollisionSystem.js";
import { CombatSystem } from "../systems/CombatSystem.js";
import { HealthSystem } from "../systems/HealthSystem.js";
import { ParticleRouter } from "../vfx/ParticleRouter.js";
import { BottomStatsPanel } from "../ui/BottomStatsPanel.js";
import { TrailRenderer } from "../vfx/TrailRenderer.js";
import { CameraShakeController } from "../ui/CameraShakeController.js";
import { SoundSystem } from "../systems/SoundSystem.js";

export class GameSimulationManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");

    this.world = {
      width: canvas.width,
      height: canvas.height,
      arena: new ArenaBounds(80, 50, 600),
      eventBus: new EventBus(),
      orbs: [],
      projectiles: [],
      hitboxes: [],
      tick: 0,
      time: 0,
      idCounter: 0,
      cameraShake: { time: 0, intensity: 0, offsetX: 0, offsetY: 0 },
      nextId: (prefix) => `${prefix}-${++this.world.idCounter}`,
    };

    this.match = new MatchStateManager(this.world.eventBus);
    this.weaponSystem = new WeaponSystem(weaponConfigs);
    this.physicsSystem = new PhysicsSystem();
    this.collisionSystem = new CollisionSystem();
    this.combatSystem = new CombatSystem(this.world);
    this.healthSystem = new HealthSystem();
    this.vfxSystem = new ParticleRouter(this.world);
    this.uiSystem = new BottomStatsPanel();
    this.trailRenderer = new TrailRenderer();
    this.cameraShake = new CameraShakeController(this.world);
    this.soundSystem = new SoundSystem(this.world);

    this.setupControls();
    this.spawnOrbs();
    this.match.start();

    this.loop = new FixedStepLoop((dt) => this.step(dt), () => this.render());
  }

  setupControls() {
    const rotateA = document.getElementById("weapon-rotate-a");
    const rotateB = document.getElementById("weapon-rotate-b");
    const reset = document.getElementById("reset-fight");

    rotateA?.addEventListener("click", () => this.rotateOrbWeapon(0));
    rotateB?.addEventListener("click", () => this.rotateOrbWeapon(1));
    reset?.addEventListener("click", () => this.resetFight());
  }

  rotateOrbWeapon(index) {
    const orb = this.world.orbs[index];
    if (!orb?.weaponLoadout?.controllers?.length) return;
    const [first, ...rest] = orb.weaponLoadout.controllers;
    orb.weaponLoadout.controllers = [...rest, first];
  }

  resetFight() {
    this.world.projectiles = [];
    this.world.hitboxes = [];
    this.world.time = 0;
    this.world.tick = 0;
    this.world.idCounter = 0;
    this.world.cameraShake = { time: 0, intensity: 0, offsetX: 0, offsetY: 0 };
    this.spawnOrbs();
    this.match.start();
  }

  spawnOrbs() {
    const arena = this.world.arena;
    const radius = 24;
    const positions = [
      { x: arena.left + 140, y: arena.top + 180 },
      { x: arena.right - 140, y: arena.bottom - 180 },
    ];

    this.world.orbs = classLoadouts.map((loadout, i) => {
      const weapons = loadout.weapons.map((type) => this.weaponSystem.createController(type));
      const orb = new OrbEntity({
        id: `orb-${i + 1}`,
        name: loadout.name,
        color: loadout.color,
        position: positions[i],
        radius,
        teamId: i + 1,
        stats: loadout.stats,
        weapons,
      });
      orb.physicsBody.velocity.x = i === 0 ? 90 : -90;
      orb.physicsBody.velocity.y = i === 0 ? 70 : -70;
      return orb;
    });
  }

  step(dt) {
    if (!this.match.isRunning()) return;
    this.world.tick += 1;
    this.world.time += dt;

    this.weaponSystem.update(dt, this.world);
    this.physicsSystem.update(dt, this.world);
    this.collisionSystem.update(this.world);

    const result = this.healthSystem.update(this.world);
    this.vfxSystem.update(dt, this.world);
    this.cameraShake.apply(dt);

    this.world.eventBus.flush();

    if (result) this.match.end(result.winner.id, result.loser.id, this.world.tick);
  }

  render() {
    const { ctx, world } = this;
    ctx.clearRect(0, 0, world.width, world.height);

    ctx.save();
    ctx.translate(world.cameraShake.offsetX, world.cameraShake.offsetY);
    this.renderArena();
    this.trailRenderer.renderOrbTrails(ctx, world);
    this.trailRenderer.renderProjectileTrails(ctx, world);
    this.weaponSystem.render(ctx, world, "behind");
    this.renderOrbs();
    this.weaponSystem.render(ctx, world, "front");
    this.renderProjectiles();
    this.vfxSystem.render(ctx, world);

    if (this.match.state === "ENDED") {
      ctx.fillStyle = "rgba(0,0,0,0.5)";
      ctx.fillRect(80, 250, 600, 120);
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 28px Inter, Arial";
      ctx.fillText(`Winner: ${this.match.winnerId}`, 380, 305);
    }
    ctx.restore();

    this.uiSystem.render(ctx, world);
  }

  renderArena() {
    const { ctx, world } = this;
    const a = world.arena;
    ctx.strokeStyle = "#5c8cff";
    ctx.lineWidth = 3;
    ctx.strokeRect(a.x, a.y, a.size, a.size);
  }

  renderOrbs() {
    const { ctx, world } = this;
    for (const orb of world.orbs) {
      ctx.fillStyle = orb.color;
      ctx.beginPath();
      ctx.arc(orb.position.x, orb.position.y, orb.physicsBody.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#08101e";
      ctx.font = "bold 17px Inter, Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(Math.round(orb.health.current), orb.position.x, orb.position.y + 1);
    }
  }

  renderProjectiles() {
    const { ctx, world } = this;
    for (const p of world.projectiles) {
      const angle = Math.atan2(p.velocity.y, p.velocity.x);
      const dir = { x: Math.cos(angle), y: Math.sin(angle) };
      const side = { x: -dir.y, y: dir.x };
      if (p.weaponType === "axe") {
        const handleStart = { x: p.position.x - dir.x * 12, y: p.position.y - dir.y * 12 };
        const handleEnd = { x: p.position.x + dir.x * 12, y: p.position.y + dir.y * 12 };
        ctx.strokeStyle = "#7f6751";
        ctx.lineWidth = 3.6;
        ctx.beginPath();
        ctx.moveTo(handleStart.x, handleStart.y);
        ctx.lineTo(handleEnd.x, handleEnd.y);
        ctx.stroke();

        const headBase = { x: handleEnd.x + dir.x * 2, y: handleEnd.y + dir.y * 2 };
        const headOuter = { x: headBase.x + dir.x * 13, y: headBase.y + dir.y * 13 };
        const headTop = { x: headBase.x + side.x * 11, y: headBase.y + side.y * 11 };
        const headBottom = { x: headBase.x - side.x * 11, y: headBase.y - side.y * 11 };
        ctx.fillStyle = "#cfd2d9";
        ctx.beginPath();
        ctx.moveTo(headBase.x, headBase.y);
        ctx.lineTo(headTop.x, headTop.y);
        ctx.lineTo(headOuter.x, headOuter.y);
        ctx.lineTo(headBottom.x, headBottom.y);
        ctx.closePath();
        ctx.fill();
      } else if (p.weaponType === "stasis") {
        ctx.fillStyle = "#ff66e0";
        ctx.beginPath();
        ctx.arc(p.position.x, p.position.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.weaponType === "bow") {
        const tail = { x: p.position.x - dir.x * 11, y: p.position.y - dir.y * 11 };
        const left = { x: p.position.x + side.x * 2.2, y: p.position.y + side.y * 2.2 };
        const right = { x: p.position.x - side.x * 2.2, y: p.position.y - side.y * 2.2 };
        const head = { x: p.position.x + dir.x * 11, y: p.position.y + dir.y * 11 };

        ctx.fillStyle = p.meta.arrowColor ?? "#ffdca8";
        ctx.beginPath();
        ctx.moveTo(tail.x, tail.y);
        ctx.lineTo(left.x, left.y);
        ctx.lineTo(head.x, head.y);
        ctx.lineTo(right.x, right.y);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "#ffeecf";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(tail.x, tail.y);
        ctx.lineTo(head.x, head.y);
        ctx.stroke();
      } else {
        ctx.fillStyle = "#4caeff";
        ctx.beginPath();
        ctx.arc(p.position.x, p.position.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  start() {
    this.loop.start();
  }
}
