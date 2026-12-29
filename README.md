# NL2Product

**NJU-LINK · 研究预览 / Research preview**

给 AI 一份自然语言需求，它能否设计出装得起来、接得通、用户能操作的整机？[浏览中文版](https://nju-link.github.io/AINativeRobo/?lang=zh) · [Explore in English](https://nju-link.github.io/AINativeRobo/?lang=en)

This bilingual research site explores whether AI agents can design complete, working products. The examples show different stages of development. They are not a public leaderboard, independent agent results or physical certification.

| Study             | What to try                                                                                                                                                                       | How to read it                                                                                                                                                                                |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **ARC · T05**     | Switch between the industrial design concept and test fixture. Rotate or explode the STEP assembly, select one of 23 recorded conditions, and scrub yaw, pitch, roll and current. | Retrospective development assessment D1: **52/100**, **10/20** valid product scenarios, overall **FAIL (0/1)**. Two disconnection controls and one untriggered undervoltage run are separate. |
| **ECHO · T03.03** | Inspect the PCB and wiring. Replay the seven actions and compare voice-coil currents at step 6.                                                                                   | Fixed-hardware study. Required resume failed. 61 earned, 3 lost, 36 unassessed.                                                                                                               |
| **MECH-02A**      | Compare visible and occluded tracking, joint poses and angular error.                                                                                                             | Controlled simulation with fault injection. A centered final pose alone can conceal a tracking failure.                                                                                       |

## T05 · What was actually tested?

首页稳定器是外观概念图。实际复评对象是三轴测试架、等效相机负载与裸板。记录来自开发联仿，未做独立 Agent 盲测。8 组异常退出和 1 组休眠在停驱后 1 秒内偏转超过项目的 10° 筛查线。竖装还发现了相机与托架的实体干涉。页面中的三维分解只是观察辅助，并不证明拆装路径可行。

The hero is an original visual concept, **not** the evaluated enclosure. The ARC viewer displays the simulated fixture from tessellated STEP parts. Poses follow recorded grip and encoder angles; displacements in exploded view are illustrative. The D1 checks identified nine unsupported stops and a 12,672 mm³ overlap in portrait orientation. The score comprises 52 earned points, 5 failed, 23 missing, 12 awaiting checks and 8 blocked. The shutdown and fit checks were added retrospectively.

## Run locally

Open `index.html` or run `python -m http.server 8080 --bind 127.0.0.1` from this directory. Use `?lang=zh` or `?lang=en`. No build, external CDN or simulation service required. GitHub Pages serves the root of `main`; keep `.nojekyll` and the relative assets.

- `field.js`: decorative orbital particles, paused off screen or with reduced motion. `viewer.js`: on-demand 3D assemblies with static fallbacks.
- `lab.js` + `assets/arc.js`: T05 display telemetry at 10 ms intervals with extra samples at events and extrema. Scores come from full-resolution offline analysis, not the displayed samples.
- `assets/records.js` and `assets/tracking.js`: speaker and robot simulation data. The site does not ship the engineering source, controller code or private verifier.

Third-party notices: [Three.js](assets/three.LICENSE.txt), [Space Grotesk](assets/space.LICENSE.txt), [Manrope](assets/manrope.LICENSE.txt).
