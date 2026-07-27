---
id: wafer-fabrication-cycle
title:
  zh: 晶圆制造循环
  en: Wafer fabrication cycle
location:
  label: 一颗芯片的诞生 / 06 晶圆制造
status:
  code: prototype
  label: 概念原型
  reviewCode: pending_human_review
  reviewLabel: 待人工审核
scope:
  title: 阅读范围
  description: 用六个节点理解一层材料从形成、图形化、选择加工到检查，并在下一层需要时重新开始的简化关系。
  caveat: 这是帮助初学者建立整体关系的静态模型，不是晶圆厂的固定流程配方。
cycleTitle: 一层完成检查，再为下一层回到起点
cycleSummary: 按 01 → 06 阅读；第 03 步在同一位置分成两种可能加工分支，完成所选分支后再继续，最后通过 06 → 01 回环表示后续层重复。
boundaryNotes:
  - 实际流程会随器件、材料和层次变化。
  - 不是每一层都执行完全相同的步骤。
  - CMP、退火等工艺可能按具体结构插入。
  - 当前页面不定义真实晶圆厂配方或固定制造合同。
connectors:
  - 形成可被图形化的表面 ↓
  - 光刻窗口交给该层需要的加工分支 ↓
  - 完成所选分支后，移除临时掩蔽并按需清理 ↓
  - 清理后确认图形与表面状态 ↓
  - 根据下一层需要决定是否回环 ↓
stages:
  - id: "01"
    kind: thinFilm
    code: BUILD
    title: 薄膜沉积
    description: 在晶圆表面形成这一层需要的材料，为后续图形化和选择加工准备连续表面。
    target: /thin-film-deposition
    linkLabel: 进入薄膜沉积 30 秒理解
  - id: "02"
    kind: lithography
    code: PATTERN
    title: 光刻形成选择窗口
    description: 光刻把设计图形转成晶圆表面的临时胶图形，用覆盖区和开口区选择后续加工位置。
    target: /lithography
    linkLabel: 进入光刻 30 秒理解
  - id: "03"
    kind: processingChoice
    code: CHOOSE ONE PATH
    title: 选择这一层的加工方式
    description: 根据这一层的目的选择其中一种加工方式；两条分支处于同一位置，不表示先刻蚀再离子注入。
    presentation: parallel
    branchLabel: 同一加工位置的两种可能分支
    branches:
      - kind: etching
        title: 刻蚀分支
        description: 沿光刻开口选择性移除材料，形成所需结构。
        target: /etching
        linkLabel: 进入刻蚀示例
      - kind: ionImplantation
        title: 离子注入分支
        description: 沿掩蔽层开口把离子引入选定区域，改变材料性质但不移除材料。
        target: /ion-implantation
        linkLabel: 进入离子注入示例
  - id: "04"
    kind: cleanup
    code: REMOVE TEMPORARY MASK
    title: 移除临时掩蔽并按需清理
    description: 所选加工完成后，临时掩蔽层不再承担保护或选择作用，需要按当前工艺处理和清理。
    target: /resist-removal-cleaning
    linkLabel: 浏览去胶与清洗示例
    linkNote: 当前仅沿刻蚀分支实现的可浏览示例，不代表全部离子注入后处理。
  - id: "05"
    kind: inspection
    code: CHECK
    title: 量测与检查
    description: 检查这一层的图形、位置和表面状态，为是否继续后续层提供判断依据。
    target: /metrology-inspection
    linkLabel: 进入量测与检查 30 秒理解
  - id: "06"
    kind: repeat
    code: NEXT LAYER
    title: 根据下一层需要重复
    description: 一次循环只处理当前层的部分制造关系；后续层需要新的材料与图形时，再从新的沉积和图形化开始。
    staticNote: 回环节点 · 当前不提供详情入口
loop:
  from: repeat
  to: thinFilm
  label: 06 → 01：下一层需要新的材料与图形时，回到薄膜沉积开始下一轮。
  ariaLabel: 从第06步根据下一层需要重复，返回第01步薄膜沉积
sources:
  - organization: ASML
    title: How microchips are made
    url: https://www.asml.com/en/technology/all-about-microchips/how-microchips-are-made
    accessedAt: "2026-07-27"
    supports: 支持：微芯片通过在硅晶圆上构建多层互连图形形成，不同层的图形尺寸和光刻需求会变化。
  - organization: Intel
    title: From Sand to Silicon — The Making of a Chip
    url: https://community.intel.com/t5/Blogs/Intel/We-Are-Intel/From-Sand-to-Silicon-The-Making-of-a-Chip/post/1334092
    accessedAt: "2026-07-27"
    supports: 支持：晶圆制造包含数百个受控步骤并形成多层图形化材料；页面示例覆盖光刻、离子注入、刻蚀与光刻胶移除。
---
晶圆制造不是一次完成整个芯片：材料形成和光刻建立选择窗口后，根据当前层目的选择刻蚀或离子注入等加工路径，再处理临时掩蔽、清理并检查；后续层需要新的材料和图形时，会开始下一轮简化循环。
