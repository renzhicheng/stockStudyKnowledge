---
id: etching
title:
  zh: 刻蚀
  en: Etching
location:
  label: 晶圆制造 / 光刻之后
status:
  code: prototype
  label: 概念原型
  reviewCode: pending_human_review
  reviewLabel: 待人工审核
scope:
  title: 阅读范围
  description: 这里用五个固定截面位置追踪图形化光刻胶怎样决定下层材料的去除位置。
  caveat: 这是帮助初学者理解的理想化选择性刻蚀示意，不代表全部材料、设备和工艺条件。
mappingTitle: 同一组截面位置，四层映射
mappingSummary: 从上到下沿同一列阅读，胶层开口让下层材料暴露，并在当前理想化示意中对应材料去除位置。
positionAxisLabel: 固定截面位置
positionLabels:
  - P1
  - P2
  - P3
  - P4
  - P5
stateLabels:
  covered: 胶覆盖
  opening: 胶开口
  protected: 未暴露
  exposed: 材料暴露
  shielded: 受胶保护
  etching: 刻蚀 ↓
  retained: 材料保留
  removed: 材料去除
connectors:
  - 胶层开口暴露对应下层材料 ↓
  - 刻蚀作用沿开口指向材料 ↓
  - 理想化结果：暴露位置被去除 ↓
stages:
  - id: "01"
    kind: resistPattern
    code: PATTERNED RESIST
    title: 刻蚀前的图形化光刻胶
    description: 显影后的胶层在 P1、P3 和 P5 覆盖材料，在 P2 和 P4 留出开口。
    ariaLabel: 光刻胶覆盖P1、P3和P5，在P2和P4形成开口
    states:
      - covered
      - opening
      - covered
      - opening
      - covered
  - id: "02"
    kind: materialExposure
    code: MATERIAL EXPOSURE
    title: 下层材料的暴露位置
    description: 胶层开口使 P2 和 P4 的下层材料暴露，覆盖位置仍由光刻胶临时保护。
    ariaLabel: 下层材料在P2和P4暴露，P1、P3和P5未暴露
    states:
      - protected
      - exposed
      - protected
      - exposed
      - protected
  - id: "03"
    kind: etchDirection
    code: ETCH DIRECTION
    title: 刻蚀作用方向
    description: 当前理想化示意只把向下的刻蚀作用标在胶层开口对应的位置。
    ariaLabel: 刻蚀作用沿P2和P4向下，其他位置受光刻胶保护
    states:
      - shielded
      - etching
      - shielded
      - etching
      - shielded
  - id: "04"
    kind: materialResult
    code: MATERIAL RESULT
    title: 刻蚀后的材料结果
    description: P2 和 P4 的材料被去除，P1、P3 和 P5 的材料保留，形成与胶层开口对应的图形。
    ariaLabel: 刻蚀后P2和P4材料去除，P1、P3和P5材料保留
    states:
      - retained
      - removed
      - retained
      - removed
      - retained
roleBoundary:
  title: 曝光掩模版与刻蚀保护层不是同一角色
  description: 物理掩模版在曝光时帮助把设计图形成像到光刻胶；显影后的图形化光刻胶在刻蚀时充当临时保护层。最终形成图形的是下层材料，光刻胶不是最终材料结构。
nextStep:
  label: NEXT CONCEPT
  title: 继续：去胶与清洗
  description: 刻蚀完成后，临时光刻胶还在材料上方；下一步观察它被移除、残留被清理，而材料图形保持不变。
  action: 继续：去胶与清洗
sources:
  - organization: Georgia Institute of Technology
    title: Microfabrication — Etch
    url: https://sums.gatech.edu/articles/ProEtch
    accessedAt: "2026-07-27"
    supports: 支持：刻蚀选择性去除晶圆表面材料，图形化光刻胶可作为掩蔽材料保护下层。
  - organization: Arizona State University NanoFab
    title: Lithography and etching
    url: https://cores.research.asu.edu/semiconductor-device-processing/nanofab/capabilities/lithography/
    accessedAt: "2026-07-27"
    supports: 支持：剩余光刻胶可充当保护层，刻蚀去除未受光刻胶保护区域的上层材料。
---
刻蚀是选择性去除材料的加工过程：显影后的图形化光刻胶具有覆盖区和开口区，并在刻蚀时充当临时保护层；开口暴露下方材料，在当前理想化示意中使对应位置被去除，而胶层覆盖位置的材料保留。
