# NL2Product · NJU-LINK

[中文主页](https://nju-link.github.io/AINativeRobo/?lang=zh) · [English site](https://nju-link.github.io/AINativeRobo/?lang=en)

**从一份说明书，到一件完整产品。**

NL2Product 研究一个问题：给 AI 一份用自然语言写成的产品说明书，它能否据此做出一件符合要求、可以使用的产品？我们的目标是让 AI 设计外观和机械结构，完成电路与 PCB、布线、固件和用户交互，再将各部分装配成整机，按说明书逐项验收。

以 [ROAM 离线导航器](https://nju-link.github.io/AINativeRobo/?lang=zh#process) 为例，说明书要求使用者戴着手套也能单手保存路标，重启后仍能查看。要满足这条要求，设计者既要考虑按键位置、主板和排线，也要考虑固件何时提示保存成功，以及写入中断后如何恢复。

## 应用场景 · Applications

| 产品领域 / Sector                               | 概念产品 / Concepts                                                                                                                  |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| 家居与家电 · Home & appliances                  | MORA 半自动咖啡机 / espresso machine · HALO 配重工作灯 / counterbalanced task light                                                  |
| 个人与户外电子 · Personal & outdoor electronics | ROAM 离线导航器 / offline trail navigator                                                                                            |
| 具身机器人 · Embodied robotics                  | TALO 移动操作机器人 / mobile manipulator                                                                                             |
| 科研仪器 · Scientific instruments               | LUMA 光学检测台 / optical inspection station · VENTO 桌面风洞 / benchtop wind tunnel · FLEX 三点弯曲试验机 / three-point bend tester |
| 工业装备 · Industrial equipment                 | KERN 桌面数控铣床 / desktop CNC mill                                                                                                 |
| 车辆与交通 · Vehicles & transport               | SONA 电动多用途车 / electric multipurpose vehicle                                                                                    |
| 动力系统 · Power systems                        | AXON 民航涡扇发动机 / civil turbofan engine                                                                                          |
| 航空航天 · Aerospace                            | NOVA 民用运载火箭 / civil launch vehicle                                                                                             |

八个领域按交付产品划分。例如，单独交付的发动机归入动力系统，整车归入车辆与交通，整箭归入航空航天。网站展示的是研究设想和原创概念渲染，不代表 AI 已独立完成设计、产品已制造或通过验证。

## From a specification to a complete product

Can AI turn a written product specification into a working product? NL2Product aims to bring industrial design, mechanical engineering, PCB layout, wiring, firmware and user interaction together in a single assembly. The starting specification also defines how the finished product should be tested.

Explore [eight sectors](https://nju-link.github.io/AINativeRobo/?lang=en#gallery), [follow a waypoint save through the ROAM navigator](https://nju-link.github.io/AINativeRobo/?lang=en#process), or [review the proposed acceptance checks](https://nju-link.github.io/AINativeRobo/?lang=en#vision). These eleven designs are illustrative concepts, not manufactured or validated products or evidence of autonomous design.

## Local preview

Open `index.html` or run `python -m http.server 8080 --bind 127.0.0.1` from this directory. GitHub Pages serves the repository root. No build step, remote fonts, API or simulation service is required.

The site uses [Space Grotesk](assets/space.LICENSE.txt) and [Manrope](assets/manrope.LICENSE.txt). The product views, close-ups and exploded view are original Blender renders for this site.
