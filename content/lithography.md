---
id: lithography
title:
  zh: 光刻
  en: Lithography
location:
  stage: "06"
  label: 晶圆制造
status:
  code: prototype
  label: 概念原型
  reviewCode: pending_human_review
  reviewLabel: 待人工审核
scope:
  beforeExample: 这是帮助初学者建立因果关系的简化示意，以
  example: 正性光刻胶
  afterExample: 为例：被光照到的区域在显影时更容易被去除。
  caveat: 不代表全部光刻工艺
diagram:
  waferLabel: 晶圆
  simplifiedLabel: SIMPLIFIED SECTION
  openingLabel: 开口
relationsSummary: 设备负责成像，材料响应光，掩模携带图形，后续工艺改变材料。
steps:
  - id: "01"
    code: COAT
    title: 涂覆光刻胶
    description: 先在晶圆表面形成一层均匀的感光材料，给设计图形准备可被改变的载体。
    ariaLabel: 晶圆表面覆盖一层连续的正性光刻胶
    visualLabels:
      - 均匀胶层
  - id: "02"
    code: MASK + EXPOSURE
    title: 掩模与曝光
    description: 曝光设备让掩模版承载的明暗图形随光投射到胶层，决定哪些区域被照到。
    ariaLabel: 曝光设备让光穿过掩模版的透光区域，把图形投向光刻胶
    visualLabels:
      - 曝光设备 · 光 ↓
      - 掩模版：暗 / 透光 / 暗
  - id: "03"
    code: CHANGE
    title: 曝光改变显影行为
    description: 光先改变胶的溶解行为。以正性胶为例，曝光区域会在下一步更易溶解。
    ariaLabel: 正性光刻胶的曝光区域变得更容易被显影液去除
    visualLabels:
      - 曝光区：更易去除 ↓
      - 未曝光 · 保留
      - 曝光 · 显影时去除
  - id: "04"
    code: DEVELOP
    title: 显影留下胶图形
    description: 显影后得到图形化光刻胶，开口暴露出指定区域，交给后续工艺使用。
    ariaLabel: 显影去除正性光刻胶的曝光区域，留下有开口的图形化胶层
    visualLabels:
      - 显影液带走曝光区
output:
  label: 此时真正得到的结果
  title: 图形化光刻胶
  description: 它是后续工艺的选择窗口，不是已经刻好的硅结构。
relations:
  - kind: equipment
    label: 关键设备 / 01
    title: 光刻曝光设备
    description: 控制光与成像，把掩模版上的图形对准并投射到光刻胶。
  - kind: material
    label: 关键材料 / 02
    title: 光刻胶
    description: 对光产生响应，经过显影后成为可保护或暴露指定区域的胶图形。
  - kind: patternCarrier
    label: 图形载体 / 03
    title: 掩模 / 掩模版
    description: 携带设计图形，以透光与遮光区域决定曝光图形从哪里落下。
  - kind: nextProcess
    label: 常见下一步 / 04
    title: 刻蚀或离子注入
    description: 利用胶图形留下的开口选择加工区域，这时才进一步改变晶圆上的材料。
misconception:
  title: 别把曝光理解成“直接刻硅”
  description: 曝光改变的是光刻胶能否被显影液去除；刻蚀或离子注入等后续步骤才通过胶层开口处理指定区域。
sources:
  - organization: ASML
    title: Lithography principles
    url: https://www.asml.com/en/technology/lithography-principles
    accessedAt: "2026-07-27"
    supports: 支持：曝光系统、掩模 / 掩模版与图形投影关系。
  - organization: Cornell NanoScale Facility
    title: Photolithography
    url: https://www.cnfusers.cornell.edu/sites/default/files/Area-Resources/CNF%20Photolithography20.pdf
    accessedAt: "2026-07-27"
    supports: 支持：曝光改变胶、正性胶显影与后续图形转移。
  - organization: University of Houston Nanofabrication Facility
    title: Photolithography Guide
    url: https://uhnf.egr.uh.edu/pythography/photolithography-guide/
    accessedAt: "2026-07-27"
    supports: 支持：光刻胶、掩模、曝光与正性胶显影顺序。
---
光刻借助掩模版与曝光设备，把设计图形转移为晶圆表面的光刻胶图形；曝光只改变光刻胶后续显影的行为，并不会直接在硅中刻出结构。
