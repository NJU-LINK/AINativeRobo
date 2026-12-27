# AINativeRobo · NL2Hardware

**研究预览 / Research preview** &nbsp; · &nbsp; NJU-LINK

给 AI 一份产品需求，它能否设计出装得起来、接得通、用户能操作的整机？这个双语展示站介绍整机设计评测方法，以及两个仍处在开发阶段的案例。

Can an AI agent turn a product brief into hardware that fits together, connects correctly and works for its users? This site presents our evaluation approach and two development cases.

| Prototype | What you can inspect | Scope |
| --- | --- | --- |
| **RIFT C4** · T04.2 | 3D assembly, exploded parts, camera and wheel clearance | Enclosure reference design, not an end-to-end trial |
| **ECHO** · T03.03 | Interactive assembly, seven-step voice-coil current replay, six evaluation dimensions | Fixed-hardware diagnostic; a mandatory resume check failed |

## Local preview / 本地预览

Open `index.html` directly, or serve this directory with `python -m http.server 8080 --bind 127.0.0.1`. Add `?lang=en` or `?lang=zh` to select a language. No build step or external API is needed. The 3D viewer loads its display meshes on demand. If WebGL or decompression is unavailable, the exploded render is shown instead.

直接打开 `index.html` 即可。右上角切换中英文。三维模型支持旋转、缩放、点选、灰模和分解。音箱曲线来自已记录的联合仿真，不是实时硬件测量。网页不包含工程源文件、参考固件、判题器或隐藏测试。

## GitHub Pages

Source: **Deploy from a branch → `main` → `/(root)`**. Keep `.nojekyll` and the `assets/` directory at the root. Static links are relative so the same files work under a project URL.

## Components

- `index.html`, `style.css`, `app.js` — bilingual content, responsive layout and interaction
- `field.js` — particle field, reduced motion and visibility controls
- `viewer.js`, `assets/*-mesh.js` — CAD-derived display meshes, not editable or manufacturing-ready parts
- `assets/records.js` — plotted current traces and summary data for T03.03

Third-party notices: [Three.js](assets/three.LICENSE.txt), [Space Grotesk](assets/space.LICENSE.txt), [Manrope](assets/manrope.LICENSE.txt).
