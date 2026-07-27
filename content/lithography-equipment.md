---
id: lithography-equipment
title:
  zh: 光刻曝光设备
  en: Lithography exposure system
location:
  label: 晶圆制造 / 光刻
status:
  code: prototype
  label: 概念原型
  reviewCode: pending_human_review
  reviewLabel: 待人工审核
distinction:
  processLabel: 工艺 / PROCESS
  processTitle: 光刻
  processDescription: 规定“把设计图形转移为光刻胶图形”这一制造过程要完成什么。
  connectorLabel: 曝光与成像由设备执行
  equipmentLabel: 工具 / TOOL
  equipmentTitle: 光刻曝光设备
  equipmentDescription: 组织光、图形、成像与晶圆定位，完成光刻流程中的曝光环节。
chainSummary: 光沿明确路径携带图形信息，最终选择性照到晶圆表面的光刻胶。
chain:
  - id: "01"
    kind: lightSource
    code: LIGHT SOURCE
    title: 光源
    description: 提供曝光所需的光，作为整条成像链的起点。
    ariaLabel: 光源产生曝光所需的光并把光送向掩模
    visualLabels:
      - 曝光所需的光
      - 光束输出 →
  - id: "02"
    kind: mask
    code: MASK / RETICLE
    title: 掩模 / 掩模版
    description: 承载需要转移的设计图形，让光获得选择性的图形信息。
    ariaLabel: 掩模承载设计图形并选择性调制经过的光
    visualLabels:
      - 设计图形
      - 选择性透光 / 反射 →
  - id: "03"
    kind: projectionOptics
    code: PROJECTION OPTICS
    title: 投影光学系统
    description: 收集带有图形信息的光，并将掩模图形成像到晶圆表面。
    ariaLabel: 投影光学系统把掩模图形成像并聚焦到晶圆表面
    visualLabels:
      - 掩模图形进入
      - 成像到晶圆表面 →
  - id: "04"
    kind: waferStageAndResist
    code: WAFER STAGE + RESIST
    title: 晶圆台及光刻胶
    description: 晶圆台承载、移动并对准晶圆；晶圆表面的光刻胶接收选择性曝光。
    ariaLabel: 晶圆台承载移动和对准晶圆，晶圆表面的光刻胶接收选择性曝光
    visualLabels:
      - 光刻胶：接收选择性曝光
      - 晶圆
      - 晶圆台：承载 · 移动 · 对准
conclusion:
  title: 曝光改变光刻胶，不是直接刻硅
  description: 设备把图形化的光送到光刻胶并改变其后续显影行为；真正去除或改变晶圆材料，需要后续刻蚀或离子注入等工艺。
sources:
  - organization: ASML
    title: Lithography principles
    url: https://www.asml.com/en/technology/lithography-principles
    accessedAt: "2026-07-27"
    supports: 支持：光源、掩模和投影光学系统把图形成像到感光晶圆的基本关系。
  - organization: ASML
    title: Mechanics & mechatronics
    url: https://www.asml.com/en/en/technology/lithography-principles/mechanics-and-mechatronics
    accessedAt: "2026-07-27"
    supports: 支持：晶圆台承载晶圆，并在曝光时完成移动和精确定位。
  - organization: Cornell NanoScale Facility
    title: Photolithography
    url: https://www.cnfusers.cornell.edu/sites/default/files/Area-Resources/CNF%20Photolithography20.pdf
    accessedAt: "2026-07-27"
    supports: 支持：曝光作用于光刻胶、改变其显影行为，而后续工艺才进行材料转移。
---
光刻是一项把设计图形转移为晶圆表面光刻胶图形的工艺；光刻曝光设备是其中执行曝光与成像环节的工具，它让光源、掩模、投影光学系统和晶圆台协同，把选择性曝光送到光刻胶。
