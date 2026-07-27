---
id: photomask
title:
  zh: 掩模 / 掩模版
  en: Photomask / Reticle
location:
  label: 晶圆制造 / 光刻
status:
  code: prototype
  label: 概念原型
  reviewCode: pending_human_review
  reviewLabel: 待人工审核
scope:
  title: 阅读范围
  description: 这里用五个固定位置追踪设计图形如何变成光刻胶上的选择性曝光。
  caveat: 这是帮助初学者理解的简化透射式示意，不代表EUV等所有光刻系统。
mappingSummary: 从上到下沿同一列阅读，每个位置的透光状态决定光能否继续到达光刻胶。
mappingTitle: 同一组位置，四层映射
positionAxisLabel: 固定位置
positionLabels:
  - P1
  - P2
  - P3
  - P4
  - P5
stateLabels:
  target: 目标位置
  background: 非目标
  clear: 透光
  opaque: 遮光
  passed: 光通过 ↓
  blocked: 光被阻挡 ×
  exposed: 接收曝光
  unexposed: 未曝光
connectors:
  - 图形编码到掩模 ↓
  - 曝光设备负责对准和成像 ↓
  - 通过的光到达对应胶面位置 ↓
stages:
  - id: "01"
    kind: designTarget
    code: DESIGN TARGET
    title: 设计目标位置
    description: 先指定希望由光携带的图形位置，本示意选择 P2 和 P4。
    ariaLabel: 设计目标位于P2和P4，其他位置为非目标
    states:
      - background
      - target
      - background
      - target
      - background
  - id: "02"
    kind: maskLayout
    code: PHYSICAL CARRIER
    title: 掩模透光 / 遮光布局
    description: 掩模版把目标编码为透光区，把其余位置编码为遮光区。
    ariaLabel: 掩模版P2和P4透光，P1、P3和P5遮光
    states:
      - opaque
      - clear
      - opaque
      - clear
      - opaque
  - id: "03"
    kind: passedLight
    code: SELECTIVE LIGHT
    title: 通过掩模后的光
    description: 在当前透射式示意中，只有透光位置让光继续传播，遮光位置阻挡光。
    ariaLabel: 光只通过P2和P4，在P1、P3和P5被阻挡
    states:
      - blocked
      - passed
      - blocked
      - passed
      - blocked
  - id: "04"
    kind: resistExposure
    code: RESIST EXPOSURE
    title: 光刻胶曝光位置
    description: 经设备对准和成像后，光刻胶在P2和P4接收曝光，其余位置未曝光。
    ariaLabel: 光刻胶P2和P4接收曝光，P1、P3和P5未曝光
    states:
      - unexposed
      - exposed
      - unexposed
      - exposed
      - unexposed
roleBoundary:
  title: 图形载体、成像工具与感光材料不是同一角色
  description: 掩模版承载物理图形，曝光设备负责对准和成像，光刻胶接收曝光；掩模版既不是曝光设备，也不是最终芯片结构。
sources:
  - organization: University of Houston Nanofabrication Facility
    title: Photomask
    url: https://uhnf.egr.uh.edu/pythography/photolithography-guide/photomask/
    accessedAt: "2026-07-27"
    supports: 支持：掩模版包含透明与不透明图形，透明区域允许光通过并曝光下方感光膜。
  - organization: Washington University in St. Louis
    title: Microfabrication Technology
    url: https://imse.washu.edu/facilities/fabrication-techniques.html
    accessedAt: "2026-07-27"
    supports: 支持：物理掩模控制基底曝光区域，光经掩模开口照到光刻胶。
  - organization: ASML
    title: Lithography principles
    url: https://www.asml.com/en/technology/lithography-principles
    accessedAt: "2026-07-27"
    supports: 支持：掩模或掩模版承载待打印图形，曝光系统的光学部分将图形成像并聚焦到感光晶圆。
---
掩模版是曝光环节中的物理图形载体：设计图形被编码为透光与遮光区域，使通过掩模后的光具有选择性的位置分布，再由曝光设备对准并成像到光刻胶；掩模版本身既不是曝光设备，也不是最终芯片结构。
