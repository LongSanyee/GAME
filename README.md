# GAME - 2D Physics Autobattler (JavaScript)

This repository now contains a runnable modular JavaScript implementation of the `game_architecture.md` design for a 2D physics-based autonomous autobattler.

## Run

From repository root:

```bash
cd /home/runner/work/GAME/GAME
python3 -m http.server 4173
```

Open `http://localhost:4173` in a browser.

## Gameplay loop

- A closed square arena is simulated at fixed timestep (60 Hz).
- Exactly two orb entities spawn with autonomous movement/float/bounce physics.
- Weapon systems run continuously until one orb reaches 0 HP.
- Match winner is shown when state transitions to `ENDED`.

## Architecture overview

`src/` is split by responsibilities:

- `core/`: fixed loop, event bus, match state, arena, simulation manager
- `components/`: `PhysicsBody`, `Health`, `Hurtbox`, `StatBlock`, `Team`, `WeaponLoadout`, `Trail`
- `entities/`: orb and projectile entities
- `systems/`: physics, collision, combat, health, weapon, vfx, ui
- `weapons/`: `Bladesman`, `Stasis`, `Axe`, `Stick` controllers
- `projectiles/`: dagger/axe/beam projectile classes
- `ui/` and `vfx/`: bottom panel, camera shake, trails, particle routing
- `data/`: weapon/loadout/vfx configs

## Implemented weapons

- **Bladesman**: orbiting sword with tick damage and fan sweep trail
- **Stasis**: dagger burst, freeze in stasis, multiply pattern, then homing release
- **Axe**: explicit boomerang state flow (`READY -> THROWN_OUTBOUND -> BOUNCING -> RETURNING -> CAUGHT -> COOLDOWN`), wall bounce reflection, return/catch events, `+CATCH`
- **Stick**: rapid beam-orb stream with low per-hit damage and slight knockback

## Event-driven sync

Typed events are emitted and consumed for gameplay/UI/VFX decoupling:

- Hit/damage/health-change events
- Weapon state changes and projectile spawned events
- Axe lifecycle events (`AxeBounceEvent`, `AxeReturnStartedEvent`, `AxeCatchEvent`)
- Floating text, particle burst, screen shake, match ended

## UI and feedback

- Integer health displayed in each orb center
- Floating damage numbers spawned at hit point
- Neon particle burst on impacts
- Weapon/orb trails (including smoky axe trail and sword fan sweep)
- Bottom live stats panel: damage, spin speed, attack speed, axe cooldown, charge %, bounces
- Camera shake on heavy impacts (especially axe)

## Controls

No player controls are required: simulation is autonomous.

## Known limitations

- Rendering uses HTML5 Canvas primitives (no sprite assets).
- Physics is deterministic-ish for one browser runtime but not lockstep-network deterministic.
