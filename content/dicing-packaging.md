---
id: dicing-packaging
title:
  zh: 切割与封装
  en: Dicing & packaging
location:
  label: 一颗芯片的诞生 / 08 切割与封装
status:
  code: prototype
  label: 概念原型
  reviewCode: pending_human_review
  reviewLabel: 待人工审核
scope:
  title: 阅读范围
  description: 跟随一颗满足当前晶圆测试条件的目标裸片，理解它如何从完整晶圆分离，再进入具有承载、对外连接和保护结构的基础封装器件。
  caveat: 只表达单颗裸片的通用对象变化；不指定引线键合、倒装、封装类型、材料、设备或生产参数。
processTitle: 从晶圆上的目标位置，到等待成品测试的封装器件
processSummary: 按 01 → 05 阅读；对象标签、操作文字、方向箭头、相对位置和结构轮廓共同表达变化，颜色不是唯一信息。
diagramLabels:
  intactWafer: 完整晶圆
  selectedPosition: 测试记录对应位置
  dicingStreet: 晶圆切割道
  separatedDie: 单颗裸片
  packageCarrier: 基础封装承载结构
  externalTerminal: 外部端子
  neutralConnection: 通用电气连接
  protectiveStructure: 基础保护结构
  finalTest: 等待第 09 阶段成品测试
connectors:
  - 测试记录帮助确定进入后续处理的目标位置 →
  - 沿切割道分离后，得到单颗裸片 →
  - 单颗裸片被固定到基础封装承载结构 →
  - 裸片与外部端子建立通用电气连接 →
stages:
  - id: "01"
    kind: targetSelection
    code: LOCATE TARGET
    title: 根据晶圆测试记录识别目标位置
    description: 晶圆测试记录帮助确定哪些裸片位置进入后续处理；当前对象仍位于完整晶圆上，这项记录不是完整可靠性保证。
    ariaLabel: 第01步，根据晶圆测试记录，在完整晶圆上识别进入后续处理的目标裸片位置
    objectState: target_position_on_intact_wafer
    dicingState: not_started
    attachmentState: not_started
    connectionState: not_started
    protectionState: not_started
    finalTestState: not_started
  - id: "02"
    kind: waferDicing
    code: DICE WAFER
    title: 沿晶圆切割道分离裸片
    description: 切割沿裸片之间的晶圆切割道进行，把目标裸片从完整晶圆及相邻裸片中分离出来。
    ariaLabel: 第02步，沿裸片之间的晶圆切割道切割完整晶圆，使目标裸片进入分离过程
    objectState: wafer_during_dicing
    dicingState: along_dicing_streets_to_separate_dies
    attachmentState: not_started
    connectionState: not_started
    protectionState: not_started
    finalTestState: not_started
  - id: "03"
    kind: separatedDie
    code: ATTACH DIE
    title: 单颗裸片进入固定位置
    description: 已分离的单颗裸片被移动并固定到基础封装承载结构，为后续建立外部连接提供稳定承载。
    ariaLabel: 第03步，已从晶圆分离的单颗裸片向下移动并固定到基础封装承载结构
    objectState: single_separated_die
    dicingState: die_separated
    attachmentState: die_fixed_to_package_carrier
    connectionState: not_started
    protectionState: not_started
    finalTestState: not_started
  - id: "04"
    kind: externalConnection
    code: CONNECT OUTWARD
    title: 建立裸片到外部端子的连接
    description: 在已固定裸片与封装外部端子之间建立通用电气连接，让裸片能够通过封装与外部电路交换信号。
    ariaLabel: 第04步，已固定裸片与基础封装外部端子之间建立双向通用电气连接
    objectState: die_fixed_on_package_carrier
    dicingState: complete
    attachmentState: die_fixed_to_package_carrier
    connectionState: die_to_package_external_terminals
    protectionState: not_started
    finalTestState: not_started
  - id: "05"
    kind: protectedPackage
    code: PROTECT & HAND OFF
    title: 形成保护结构，等待成品测试
    description: 基础保护结构包围并保护已连接裸片，形成具有外部连接的封装器件；它仍需进入第 09 阶段成品测试。
    ariaLabel: 第05步，保护结构包围已连接裸片并保留外部端子，形成等待封装后成品测试的器件
    objectState: packaged_device_with_external_connection_and_protection
    dicingState: complete
    attachmentState: die_fixed_to_package_carrier
    connectionState: die_to_package_external_terminals
    protectionState: protective_structure_formed
    finalTestState: waiting_for_packaged_device_final_test
boundaries:
  - code: wafer_test_guides_selection_not_reliability
    title: 测试记录帮助选定对象
    description: 晶圆测试结果帮助确定进入后续处理的裸片位置，但当前结果不等于完整可靠性保证。
  - code: dicing_separates_die
    title: 切割负责分离裸片
    description: 切割沿晶圆切割道把裸片从完整晶圆和相邻裸片中分离，不承担封装保护或电气连接。
  - code: packaging_carries_protects_connects
    title: 封装负责承载、保护和连接
    description: 基础封装结构固定裸片、提供保护，并在裸片与外部端子之间建立电气连接。
  - code: packaging_does_not_repair
    title: 封装不会修复裸片
    description: 封装改变裸片的承载、保护和连接状态，不会把未通过测试的裸片自动修复为合格器件。
  - code: neutral_interconnect
    title: 连接方式保持中性
    description: 图中的电气连接仅表示裸片到外部端子的通路，不代表引线键合、倒装或其他确定技术。
  - code: final_test_next_stage
    title: 下一阶段仍是成品测试
    description: 封装完成只得到等待测试的器件，不代表已经通过成品测试；第 09 阶段继续保持后续步骤。
sources:
  - organization: Intel
    title: What are Semiconductors?
    url: https://newsroom.intel.com/tech101/what-are-semiconductors
    accessedAt: "2026-07-27"
    supports: 支持：晶圆经切割成为单颗裸片，满足当前条件的裸片进入组装；封装保护裸片并在芯片与电路板之间形成电气连接，之后仍有测试。
  - organization: Samsung Semiconductor
    title: Packaging process that protects semiconductors
    url: https://semiconductor.samsung.com/support/tools-resources/fabrication-process/eight-essential-semiconductor-fabrication-processes-part-9-packaging-to-protect-the-chips-from-external-elements/
    accessedAt: "2026-07-27"
    supports: 支持：沿划片线切割晶圆得到单颗裸片，裸片被固定到承载结构；封装为裸片提供对外信号通路并保护其免受外部环境影响。
---
切割与封装把晶圆测试记录对应的目标裸片沿切割道从完整晶圆分离，随后将单颗裸片固定、建立到外部端子的通用电气连接并形成保护结构，得到仍需接受封装后成品测试的器件。
