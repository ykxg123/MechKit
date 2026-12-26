# MechKit 0.2.0-beta.1

中文 / English · Offline mechanical design exercises. Open MechKit.html locally in a modern browser. Choose EN to switch language. No dependencies, telemetry, accounts or network requests. To export the current calculation, choose Print / PDF and save as PDF. Values are kept only until reload.

## 使用
直接用浏览器打开 MechKit.html。各模块可单独重置。切换工具会保留当前输入，刷新页面后清空。导出报告会暂停演示并展开计算过程，在系统打印窗口选择另存为 PDF。若背景未显示，请在打印设置启用背景图形。

## 可复现实例和限制

- 平行夹爪默认采用居中固定工件和等行程模型。默认最大开口 100 mm，单侧行程 40 mm，工件 40 mm。35% 指令时开口 72 mm、单侧间隙 16 mm。75% 时接触，继续提高指令不会穿透。若行程改为 20 mm，即使指令达到 100% 仍有单侧间隙 10 mm。仅做平移几何演示，不含实际装配、驱动时序、摩擦或受力。
- 标准直齿轮副采用 20°、无变位、齿顶高系数 1、顶隙系数 0.25。m=2，20/32 齿时中心距 52 mm，速比取正值 1.6。简化齿形仅供观察比例，不可用于加工。页面限定 18–120 齿。
- 轴承按基本额定寿命计算。C 与 P 均为 kN，请先依据厂家目录确定当量动载荷。球轴承 C=20、P=4、1500 rpm 时为 125 百万转，约 1388.89 h。忽略润滑、污染、安装、冲击和变载影响。参考 SKF Rolling bearings, Basic rating life, p.91 https://cdn.skfmediahub.skf.com/api/public/0901d196802809de/pdf_preview_medium/Rolling_bearings_-_17000_1_EN_pdf_preview_medium.pdf#page=91
- 单位换算覆盖长度、力、扭矩、压力和转速。1 in = 25.4 mm，1 kgf = 9.80665 N，1 Hz 表示每秒一转。结果显示有舍入。

Educational estimates only. The simplified schematic is not a CAD model. Verify loads, clearances, safety factors and manufacturer limits separately.

## 开发 / Development

Edit index.html, style.css, app.js and core.js. Open index.html to run from source. Use Python 3.9+ for bundling and Node.js 18+ for tests. No package installation needed.

    node test.js
    node smoke.js
    python build.py

test.js checks baseline calculations and offset scenarios. smoke.js checks application logic with a minimal simulated DOM. Manually check layout, playback and PDF pagination in the target browser before distribution.

## Examples and limitations

| Tool | Inputs | Expected output |
| --- | --- | --- |
| Parallel gripper | 100 mm opening, 40 mm stroke per jaw, 40 mm part | Contact at 75% command, 30 mm travel per jaw |
| Spur gears | Module 2 mm, 20 and 32 teeth | 52 mm center distance, 1.6 ratio |
| Ball bearing | 20 kN rating, 4 kN equivalent load, 1500 rpm | 125 million revolutions, about 1389 hours |
| Units | 1 inch | 25.4 mm |

The gripper models fixed or frictionless sliding parts with symmetric jaws and cannot determine holding force. Gear outlines are illustrative. Bearing life assumes constant load and speed at 90% reliability. This software does not check the suitability of a design for production.

## 反馈 / Feedback

请在 Issues 中写明工具名称、输入值及单位、预期结果、实际结果和浏览器版本。请勿上传个人或保密项目数据。

For a bug report, include the tool, inputs with units, expected and actual outputs, and browser version. Omit private data.

## 许可 / License

[MIT](LICENSE) · Copyright 2026 ykxg123

## 偏心实验 / Offset experiment

保持初始开口 100 mm、单侧行程 40 mm、工件宽度 40 mm，输入偏心 +8 mm，闭合指令调到 100%。右爪在 55% 先接触。固定模式左隙 16 mm，开口 56 mm。切换自由滑动后，75% 时工件居中，开口 40 mm。改成 −8 mm 可反向验证。每帧从初始偏心重新求解，反向播放不模拟松开后的工件运动。

For W=100, S=40, B=40 and offset +8 mm the right jaw touches at 55%. Fixed mode stops there with 16 mm left clearance. A frictionless, freely sliding part reaches the center at 75%. Reverse playback retraces the commanded positions without simulating release dynamics.
