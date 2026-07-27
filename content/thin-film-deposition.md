---
id: thin-film-deposition
title:
  zh: 薄膜沉积
  en: Thin-film deposition
location:
  label: 晶圆制造循环 / 01 薄膜沉积
status:
  code: prototype
  label: 概念原型
  reviewCode: pending_human_review
  reviewLabel: 待人工审核
scope:
  title: 阅读范围
  description: 用一个理想化截面理解成膜物质到达晶圆表面、增加材料并形成供后续图形化使用的薄层。
  caveat: “连续薄层”只是概念化示意，不代表所有材料、表面和成膜方法都得到相同形貌，也不是通用工艺配方。
processTitle: 从待成膜表面，到交给光刻的位置选择
processSummary: 按 01 → 04 阅读；图示只表达“材料到达并留在表面”的核心方向，不展开设备、方法、材料或工艺参数。
layerLabels:
  incoming: 成膜物质
  film: 示意薄层
  pending: 薄层尚未形成
  wafer: 晶圆表面
  selection: 后续位置选择
connectors:
  - 成膜物质朝晶圆表面到达
  - 材料留在表面，形成概念化薄层
  - 薄层交给后续光刻建立位置选择
stages:
  - id: "01"
    kind: readySurface
    code: SURFACE READY
    title: 待成膜的晶圆表面
    description: 从尚未增加本示例薄层的晶圆表面开始，先确认材料将落到哪里。
    ariaLabel: 第01步，待成膜的晶圆表面，本示例薄层尚未增加
    materialState: base_only
  - id: "02"
    kind: materialArrival
    code: MATERIAL ARRIVES
    title: 成膜物质到达表面
    description: 成膜物质朝表面移动；当前示例只保留“物质到达”的概念，不表示具体设备或成膜方法。
    ariaLabel: 第02步，成膜物质从上方到达晶圆表面
    materialState: material_approaching_surface
  - id: "03"
    kind: thinLayer
    code: LAYER FORMS
    title: 理想化连续薄层形成
    description: 到达的材料留在表面，在概念示意中增加为一层连续薄层，作为后续加工对象。
    ariaLabel: 第03步，材料增加到晶圆表面并形成理想化连续薄层
    materialState: material_added_as_thin_layer
  - id: "04"
    kind: lithographyHandoff
    code: HAND OFF TO LITHOGRAPHY
    title: 交给光刻建立位置选择
    description: 薄层已经存在，但还没有所需图形；后续光刻用临时感光胶图形建立哪些位置继续加工的选择。
    ariaLabel: 第04步，已形成的薄层交给后续光刻建立位置选择
    materialState: thin_layer_ready_for_position_selection
concepts:
  deposition:
    code: adds_material
    title: 沉积：向表面增加材料
    description: 本示例中的沉积把成膜物质留在晶圆表面，结果是新增一层供后续加工使用的材料。
  result:
    code: thin_layer
    title: 结果：得到待图形化薄层
    description: 沉积结束不等于图形完成；得到的是等待后续位置选择和加工的薄层。
  lithography:
    code: selects_positions
    title: 光刻：建立选择位置
    description: 光刻主要把图形转成表面的临时胶图形，用覆盖区和开口区选择后续加工位置，并不等同于沉积材料。
  etching:
    code: removes_material
    title: 刻蚀：选择性去除材料
    description: 刻蚀沿已建立的选择位置移除材料，与沉积向表面增加材料的方向相反。
  photoresist:
    code: temporary_photosensitive_mask
    title: 光刻胶：临时感光掩蔽层
    description: 光刻胶承担临时感光与位置选择作用，不代表晶圆上的所有功能薄膜。
boundaryNotes:
  - 图中薄层厚度、颗粒大小和间距均为阅读示意，不按真实比例。
  - 不同材料和成膜方法可能得到不同表面形貌，不能由本图推导具体结果。
  - 当前页面不定义设备、材料、配方、参数或膜性能指标。
sources:
  - organization: ASML
    title: 6 crucial steps in semiconductor manufacturing
    url: https://www.asml.com/en/company/stories/2021/semiconductor-manufacturing-process-steps
    accessedAt: "2026-07-27"
    supports: 支持：沉积把导体、绝缘体或半导体材料的薄膜形成在晶圆上，使后续层能够被图形化；光刻胶、光刻和刻蚀是作用不同的后续步骤。
  - organization: Occupational Safety and Health Administration
    title: Semiconductor Device Fabrication
    url: https://www.osha.gov/semiconductors/silicon/device-fabrication
    accessedAt: "2026-07-27"
    supports: 支持：沉积是在晶圆表面增加材料层；光刻胶是感光材料，刻蚀则按光刻胶限定的图形移除材料层。
---
薄膜沉积在当前示例中是把成膜物质增加到晶圆表面，形成一层供后续加工使用的理想化薄层；这层材料仍需由光刻建立位置选择，才能在后续步骤中形成所需图形。
