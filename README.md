# Orb Arena

**JavaScript · Canvas 2D · Real-time simulation**

Vanguard brings a spinning blade and a returning axe. Hexcore fires beams and releases bursts of suspended daggers. Both move and fight autonomously until one runs out of health.

<p align="center"><img src="docs/images/arena.webp" width="680" alt="Vanguard and Hexcore exchanging projectiles in the arena, with live combat statistics below"></p>

## Run locally

From the repository root, start a local HTTP server. The game uses browser modules and has no package installation step.

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open [the arena](http://127.0.0.1:4173/) in a browser. The match starts automatically.

| Control | Effect |
| --- | --- |
| Rotate Vanguard Weapon | Move the first controller to the back of Vanguard’s loadout |
| Rotate Hexcore Weapon | Reorder Hexcore’s controllers in the same way |
| Reset Fight | Spawn a fresh pair of opponents and restart the match |

## Follow a frame

The [fixed-step loop](src/core/FixedStepLoop.js) advances the simulation at 60 updates per second. [GameSimulationManager](src/core/GameSimulationManager.js) coordinates movement, attacks, collisions, health and drawing. The [event bus](src/core/EventBus.js) carries combat events to the visual and audio systems.

## Change the matchup

Start with [classLoadouts.js](src/data/classLoadouts.js). Replace `"axe"` with `"stasis"` in Vanguard’s weapons array, save and refresh to see how two dagger bursts interact.

- [Weapon configuration](src/data/weaponConfigs.js) holds tuning values.
- [Weapon controllers](src/weapons) implement the attack patterns.
- [BottomStatsPanel](src/ui/BottomStatsPanel.js) displays each side’s combat statistics.
