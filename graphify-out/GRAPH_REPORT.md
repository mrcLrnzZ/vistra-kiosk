# Graph Report - vistra-kiosk  (2026-12-30)

## Corpus Check
- 45 files · ~15,355 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: .css 4, (none) 1)

## Summary
- 329 nodes · 607 edges · 20 communities (16 shown, 4 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 14 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4e6c4553`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- sensorService.js
- package.json
- index.js
- HealthCheckScreen.jsx
- temp_index_repo.js
- gestureStore.js
- context-mode
- SummaryScreen.jsx
- 01MasterPlan.md
- context-mode — MANDATORY routing rules
- 2026-07-20 - Workflow Planning & UI/UX Refinement: Instructions and Tutorial
- VISTRA Health Kiosk
- fetch-gesture-model.mjs
- SensorDemo.jsx
- sensors.js
- scripts
- interpreter.js

## God Nodes (most connected - your core abstractions)
1. `HealthCheckScreen()` - 19 edges
2. `useGestureActions()` - 15 edges
3. `App()` - 14 edges
4. `react` - 13 edges
5. `speak()` - 12 edges
6. `clsx` - 11 edges
7. `context-mode — MANDATORY routing rules` - 11 edges
8. `stopSpeaking()` - 10 edges
9. `scripts` - 8 edges
10. `CameraBar()` - 8 edges

## Surprising Connections (you probably didn't know these)
- `Gestures` --references--> `useGestureActions()`  [INFERRED]
  README.md → src/gestures/gestureStore.js
- `camera()` --calls--> `createInterpreter()`  [EXTRACTED]
  tests/interpreter.test.js → src/gestures/interpreter.js
- `App()` --calls--> `CameraBar()`  [EXTRACTED]
  src/App.jsx → src/gestures/CameraBar.jsx
- `App()` --calls--> `GestureDock()`  [EXTRACTED]
  src/App.jsx → src/gestures/GestureDock.jsx
- `App()` --calls--> `HealthCheckScreen()`  [EXTRACTED]
  src/App.jsx → src/screens/HealthCheckScreen.jsx

## Import Cycles
- None detected.

## Communities (20 total, 4 thin omitted)

### Community 0 - "sensorService.js"
Cohesion: 0.11
Nodes (23): assess(), formatFeetInches(), getBmi(), LIMITS, VITAL_LABELS, BMI_BANDS, BmiScale(), HEADLINES (+15 more)

### Community 1 - "package.json"
Cohesion: 0.06
Nodes (43): dependencies, clsx@^2.1.1, @mediapipe/tasks-vision@^0.10.35, qrcode.react@^4.2.0, react@^19.2.7, react-dom@^19.2.7, @supabase/supabase-js@^2.112.4, tailwind-merge@^3.6.0 (+35 more)

### Community 2 - "index.js"
Cohesion: 0.10
Nodes (27): cors, dotenv, express, serialport, app, belongsToOtherCommand(), connectArduino(), cors (+19 more)

### Community 3 - "HealthCheckScreen.jsx"
Cohesion: 0.14
Nodes (20): react, App(), AmbientBackground(), glow(), GestureTutorial(), STEPS, IdleGuard(), Warning() (+12 more)

### Community 4 - "temp_index_repo.js"
Cohesion: 0.20
Nodes (8): context-mode@^1.0.169, context-mode, ctx, fs, path, repoRoot, shouldIndex(), walk()

### Community 5 - "gestureStore.js"
Cohesion: 0.11
Nodes (31): CameraBar(), cameraMessage(), BONES, drawHand(), findModel(), GestureCamera(), GestureDock(), HOW (+23 more)

### Community 6 - "context-mode"
Cohesion: 0.22
Nodes (8): command, enabled, environment, type, OPENCODE, mcp, context-mode, $schema

### Community 7 - "SummaryScreen.jsx"
Cohesion: 0.21
Nodes (19): lucide-react@^1.24.0, clsx, lucide-react, DEMO_MS, GuideStage(), Choices(), MeasurementStage(), PulseMark() (+11 more)

### Community 8 - "01MasterPlan.md"
Cohesion: 0.08
Nodes (25): 1. Welcome Screen, 2. Instructions, 3. Measurement Mode, Current Decisions, Current Development Phase, Current Machine Workflow, Hardware Overview, Measurement Order (+17 more)

### Community 11 - "context-mode — MANDATORY routing rules"
Cohesion: 0.11
Nodes (17): BLOCKED — do NOT attempt, context-mode — MANDATORY routing rules, ctx commands, curl / wget — BLOCKED, Direct web fetching — BLOCKED, File reading (for analysis), graphify, grep / search (large results) (+9 more)

### Community 12 - "2026-07-20 - Workflow Planning & UI/UX Refinement: Instructions and Tutorial"
Cohesion: 0.29
Nodes (6): 2026-07-20 - Workflow Planning & UI/UX Refinement: Instructions and Tutorial, Remaining questions or issues:, Suggested next steps:, VISTRA Context Progress & Development Log, What was improved:, Why it was changed:

### Community 13 - "VISTRA Health Kiosk"
Cohesion: 0.33
Nodes (5): Adding the weight sensor, Gestures, Run it, VISTRA Health Kiosk, Where things are

### Community 16 - "SensorDemo.jsx"
Cohesion: 0.22
Nodes (10): Arm(), FindSensor(), HeightPole(), Monitor(), OpenHand(), PressingHand(), Rings(), SCENES (+2 more)

### Community 17 - "sensors.js"
Cohesion: 0.33
Nodes (8): HAND, HeartOxygenIcon(), HeightIcon(), Icon(), TemperatureIcon(), WeightIcon(), COLORS, SENSORS

### Community 18 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, dev, lint, preview, server, setup:gestures, test

### Community 19 - "interpreter.js"
Cohesion: 0.38
Nodes (4): createInterpreter(), HOLD_GESTURES, NAVIGATION, camera()

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `HealthCheckScreen.jsx` to `sensorService.js`, `package.json`, `gestureStore.js`, `SummaryScreen.jsx`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **Should `sensorService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.11083743842364532 - nodes in this community are weakly interconnected._
- **Why does `clsx` connect `SummaryScreen.jsx` to `sensorService.js`, `package.json`, `HealthCheckScreen.jsx`, `gestureStore.js`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06290471785383904 - nodes in this community are weakly interconnected._
- **Why does `context-mode` connect `temp_index_repo.js` to `package.json`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `index.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0960591133004926 - nodes in this community are weakly interconnected._
- **Should `HealthCheckScreen.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1354723707664884 - nodes in this community are weakly interconnected._