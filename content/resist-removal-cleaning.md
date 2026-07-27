---
id: resist-removal-cleaning
title:
  zh: 去胶与清洗
  en: "Resist removal & cleaning"
location:
  label: 晶圆制造 / 刻蚀之后
status:
  code: prototype
  label: 概念原型
  reviewCode: pending_human_review
  reviewLabel: 待人工审核
scope:
  title: 阅读范围
  description: 这里沿用刻蚀页的五个固定截面位置，连续观察临时光刻胶、示意残留和材料图形。
  caveat: 这是帮助初学者理解的理想化顺序，不代表所有材料、去胶方法、清洗方法或实际配方。
mappingTitle: 同一材料图形，四个连续状态
mappingSummary: 从上到下沿同一列阅读：去胶和清洗会移除临时覆盖物与示意残留，但不会恢复或改写已经刻出的材料图形。
positionAxisLabel: 固定截面位置
positionLabels:
  - P1
  - P2
  - P3
  - P4
  - P5
layerLabels:
  resist: 临时光刻胶
  residue: 示意残留
  material: 下层材料
stateLabels:
  resistPresent: 胶仍在
  resistAbsent: 胶已移除
  residuePresent: 有残留
  residueAbsent: 已清理
  retained: 材料保留
  removed: 材料已去除
connectors:
  - 去胶：移除已经完成使命的临时光刻胶 ↓
  - 清洗：处理简化表示的表面残留 ↓
  - 材料图形保持不变，准备后续工艺 ↓
stages:
  - id: "01"
    kind: afterEtch
    code: AFTER ETCH
    title: 刻蚀完成
    description: P1、P3 和 P5 的材料保留，其上仍有临时光刻胶；P2 和 P4 的材料已经去除。
    ariaLabel: 刻蚀完成后P1、P3和P5材料保留且上方仍有光刻胶，P2和P4材料已去除，表面显示简化残留
    resistStates:
      - resistPresent
      - resistAbsent
      - resistPresent
      - resistAbsent
      - resistPresent
    residueStates:
      - residuePresent
      - residuePresent
      - residuePresent
      - residuePresent
      - residuePresent
    materialStates:
      - retained
      - removed
      - retained
      - removed
      - retained
  - id: "02"
    kind: afterStrip
    code: AFTER RESIST REMOVAL
    title: 去胶后
    description: 已经完成保护使命的光刻胶从所有位置消失，材料的保留与去除位置没有改变。
    ariaLabel: 去胶后P1至P5均无光刻胶，仍有简化残留，材料图形保持P1、P3、P5保留和P2、P4已去除
    resistStates:
      - resistAbsent
      - resistAbsent
      - resistAbsent
      - resistAbsent
      - resistAbsent
    residueStates:
      - residuePresent
      - residuePresent
      - residuePresent
      - residuePresent
      - residuePresent
    materialStates:
      - retained
      - removed
      - retained
      - removed
      - retained
  - id: "03"
    kind: afterClean
    code: AFTER CLEAN
    title: 清洗后
    description: 清洗处理示意中的表面残留；它不会把 P2 和 P4 已经去除的材料恢复出来。
    ariaLabel: 清洗后P1至P5均无光刻胶和示意残留，材料图形仍为P1、P3、P5保留和P2、P4已去除
    resistStates:
      - resistAbsent
      - resistAbsent
      - resistAbsent
      - resistAbsent
      - resistAbsent
    residueStates:
      - residueAbsent
      - residueAbsent
      - residueAbsent
      - residueAbsent
      - residueAbsent
    materialStates:
      - retained
      - removed
      - retained
      - removed
      - retained
  - id: "04"
    kind: processReady
    code: PROCESS READY
    title: 准备后续工艺
    description: 临时光刻胶和示意残留均已移除，已经刻出的材料图形保持原状并等待后续加工。
    ariaLabel: 准备后续工艺时P1至P5均无光刻胶和示意残留，材料图形保持不变
    resistStates:
      - resistAbsent
      - resistAbsent
      - resistAbsent
      - resistAbsent
      - resistAbsent
    residueStates:
      - residueAbsent
      - residueAbsent
      - residueAbsent
      - residueAbsent
      - residueAbsent
    materialStates:
      - retained
      - removed
      - retained
      - removed
      - retained
roleBoundary:
  title: 刻蚀、去胶与清洗改变的对象不同
  description: 刻蚀改变下层材料结构；去胶移除已经完成使命的临时光刻胶；清洗处理简化表示的表面残留或污染物。去胶和清洗都不会恢复已经去除的材料。
sources:
  - organization: Occupational Safety and Health Administration
    title: Semiconductor Device Fabrication
    url: https://www.osha.gov/semiconductors/silicon/device-fabrication
    accessedAt: "2026-07-27"
    supports: 支持：刻蚀后光刻胶已完成使命，需要从材料表面移除；去胶完成后冲洗可去除剩余化学物或胶材料。
  - organization: Stanford Nanofabrication Facility
    title: Resist Removal
    url: https://nanoguide.stanford.edu/guide/equipment/purpose/cleaning/resist-removal
    accessedAt: "2026-07-27"
    supports: 支持：光刻胶可以从基底移除；对胶残留敏感的流程可组合去胶与清洗步骤。
---
刻蚀之后，图形化光刻胶已经完成临时保护使命：去胶把它从表面移除，清洗处理简化表示的残留或污染物；这两个动作不会把已经去除的材料恢复出来，P1、P3、P5 保留而 P2、P4 已去除的材料图形始终保持不变。
