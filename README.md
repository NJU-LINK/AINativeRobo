# AINativeRobo · NL2Hardware

**NJU-LINK · 研究预览 / Research preview**

给 AI 一份产品需求，它能否设计出装得起来、接得通、用户能操作的整机？本站展示三类硬件案例，区分了 Agent 自主提交、出题侧工业设计参考和受控的联合仿真实验。

Can an AI agent turn a product brief into hardware that fits together, connects correctly and works for its users? Explore three case studies, one agent pilot and the draft six-dimensional evaluation protocol. This is a research preview, not a public leaderboard or a physical certification.

| Study | What to try | Reading the result |
| --- | --- | --- |
| **Inspection rover · T04.1** | Expand the agent trial below the catalog. Select V1–V4 and scrub the P1 trajectory. | Four revisions of one submission, **not** four trials. Five overlapping harness pairs were identified in a subsequent geometry check. No formal product score. |
| **RIFT C4 · T04.2** | Rotate the CAD point cloud, explode the enclosure, pan the optical head, and drag across the two clay renders. | Author-side enclosure reference, not an agent trial. Ten geometry checks do not establish complete system performance. |
| **ECHO · T03.03** | Inspect the PCB and wiring, then replay seven actions. Compare the two voice-coil currents at step 6. | Fixed-hardware diagnostic. A required resume action failed. 61 points earned, 3 lost, 36 not assessed. |
| **MECH-02A** | Switch between clear and occluded tracking. Scrub the joint poses and angular error together. | Controlled simulation with fault injection and repeats. The final centered pose alone would miss a tracking failure. |

## Preview / 预览

Open `index.html` directly or run `python -m http.server 8080 --bind 127.0.0.1` from this directory. No build, CDN, runtime secret, model API or simulation server is required. Use `?lang=zh` or `?lang=en` to override the saved language. All asset URLs are relative to the page.

直接打开 `index.html`，右上角切换中英文。首屏点云可拖动、分解或暂停。下滚进入案例后，拖动模型旋转，点选部件，放大后用滚轮或双指缩放。音箱分解时隐藏了线束，机内接线请看后舱图片或合拢后的三维模型。分解位移是说明性展示，不代表碰撞验证过的拆装路径。

## Data and rendering

- `field.js` and `assets/scan.js`: 202,368 sampled CAD points, 18 component groups. The decorative drifting points are not sensor readings. The scene pauses when off screen and respects reduced motion.
- `viewer.js`, `assets/*-mesh.js`: quantized display geometry loaded on approach. If WebGL or gzip decompression is unavailable the site shows pre-rendered imagery instead.
- `assets/pilot.js`: position samples from the public trial P1 at 100 ms intervals, replayed at 4×. No hidden scenario definitions are included.
- `assets/records.js`: recorded voice-coil current, checkpoint values and the T03.03 evaluation breakdown. `assets/tracking.js`: paired pan, tilt and angular error samples at 10 ms intervals for MECH-02A. These are **recorded simulations**, not live measurements.
- `index.html`, `style.css`, `app.js`: bilingual case studies, evidence views and controls. The page contains no engineering source files, firmware or private test oracle.

## GitHub Pages

Deploy from a branch → `main` → `/(root)`. Keep `.nojekyll` in the root and retain the `assets/` directory. No external services are needed.

Third-party notices: [Three.js](assets/three.LICENSE.txt), [Space Grotesk](assets/space.LICENSE.txt), [Manrope](assets/manrope.LICENSE.txt).
