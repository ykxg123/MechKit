# MechKit 版本对比 / Release notes

## v0.3.0-beta.1 · 六个模块 / Six tools

| 功能 | v0.2.0-beta.1 | v0.3.0-beta.1 |
| --- | --- | --- |
| 直齿轮 | 静态图与速比 | 可播放、暂停和继续，显示两轮转速 |
| 六角螺栓 | 无 | ISO 4017 粗牙，M3 至 M24 中的 13 个规格 |
| 孔轴配合 | 无 | H7 配 f7、h6、n6、p6，公称直径大于 3 至 50 mm（含） |
| 历史 | 刷新后重置 | 手动保存最近 30 条，支持恢复、删除 |
| 夹爪、轴承、单位换算 | 支持 | 保留原模型，新增保存功能 |

**试算 / Try it**

1. 齿轮选 20 / 32 齿，输入 120 rpm。金色标记反向运动，从动轮 −75 rpm。Animation is slowed for visibility.
2. M10 粗牙对应螺距 1.5 mm，对边宽 16 mm，公称头高 6.4 mm。
3. Ø20 H7/h6 间隙 0–34 µm。换 n6 得 −28 至 +6 µm，换 p6 得 −35 至 −1 µm。Negative clearance indicates interference.
4. 保存算例，改动参数，再从历史点击原记录。History is local to the browser and may be temporary when storage is unavailable.

[查看源码变化 / Compare](https://github.com/ykxg123/MechKit/compare/v0.2.0-beta.1...v0.3.0-beta.1)

## v0.2.0-beta.1 · 偏心夹持 / Offset gripper

在居中工件基础上新增偏心、左右独立间隙和固定或自由滑动两种约束。默认几何下偏心 +8 mm、指令 100%，固定时左隙 16 mm，自由滑动时两侧均为零。No force or friction model.

## v0.1.0 · 初版 / Initial release

平行夹爪、直齿轮、轴承寿命、单位换算，中英文切换与浏览器打印。Four tools with bilingual UI and browser printing.
