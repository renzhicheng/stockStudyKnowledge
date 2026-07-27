---
id: metrology-inspection
title:
  zh: 量测与检查
  en: Metrology & inspection
location:
  label: 晶圆制造循环 / 05 量测与检查
status:
  code: prototype
  label: 概念原型
  reviewCode: pending_human_review
  reviewLabel: 待人工审核
scope:
  title: 阅读范围
  description: 用同一层等待确认的对象，理解量测和检查如何并列取得两类证据，再把结果记录并与预期比较。
  caveat: 第 05 节点只是简化循环中的观察位置；真实量测和检查可能分布在晶圆制造的多个环节。
relationTitle: 同一个待确认对象，两类并列观察
relationSummary: 从中央对象同时向左右阅读；A 与 B 是可能并列使用的观察活动，不是固定的“先量测、再检查”配方。
commonInput:
  code: layer_waiting_for_confirmation
  label: 共同输入
  title: 当前层等待确认
  description: 当前层已经完成本轮加工与清理，图形、位置和表面状态等待观察证据。
  ariaLabel: 共同输入，当前层等待确认，量测与检查从同一个对象并列展开
split:
  presentation: parallel
  label: 同位并列观察，不表示先后顺序
  ariaLabel: 量测与检查是从同一对象展开的两个并列分支，不是固定串行步骤
branches:
  - kind: metrology
    marker: A
    roleCode: quantitative_evidence
    questionCode: value_and_deviation
    evidenceCode: comparable_values
    title: 量测
    question: 数值是多少、偏差多大？
    description: 获得尺寸、位置或表面状态等可比较的数值证据。
    evidenceLabel: 输出 · 可记录、可比较的数值
    ariaLabel: 量测分支，回答数值是多少、偏差多大，产生可比较的数值证据
  - kind: inspection
    marker: B
    roleCode: anomaly_evidence
    questionCode: possible_anomaly_location
    evidenceCode: located_observations
    title: 检查
    question: 哪里可能存在异常？
    description: 发现并定位异常、颗粒或图形缺陷等现象。
    evidenceLabel: 输出 · 异常现象与可能位置
    ariaLabel: 检查分支，回答哪里可能存在异常，产生异常现象与可能位置证据
convergence:
  code: record_compare_support_judgment
  label: 证据汇合
  title: 记录并与预期比较
  description: 两类结果被记录并与预期比较，为继续、关注或进一步处理提供依据；本页不自动作出这些决定。
  ariaLabel: 量测和检查结果汇合，记录并与预期比较，为后续判断提供依据
  outcomes:
    - code: continue
      label: 继续
    - code: attention
      label: 关注
    - code: further_handling
      label: 进一步处理
boundaries:
  - code: does_not_auto_fix
    title: 证据不会自动修复晶圆
    description: 量测和检查只产生观察证据，不会自行改变或修复晶圆上的结构。
  - code: not_auto_release_rework_yield
    title: 不是自动处置系统
    description: 当前页面不执行自动放行、返工或良率判断，也不提供真实规格阈值和控制规则。
  - code: not_electrical_final_reliability_test
    title: 不等同于最终测试
    description: 本页不等同于晶圆电性测试、成品测试或可靠性测试。
  - code: may_occur_across_process_steps
    title: 真实观察分布在多个环节
    description: 真实量测和检查可能穿插于多个制造环节，第 05 节点只是本简化循环中的观察位置。
sources:
  - organization: ASML
    title: Measuring accuracy — Lithography principles
    url: https://www.asml.com/en/technology/lithography-principles/measuring-accuracy
    accessedAt: "2026-07-27"
    supports: 支持：量测在晶圆标记位置取得套刻等生产参数数据；检查用于定位和分析单个缺陷，两类数据可共同支持制造过程分析。
  - organization: KLA
    title: 2024 Conflict Minerals Report — Appendix B Product Overview
    url: https://ir.kla.com/sec-filings/all-sec-filings/content/0000319201-25-000015/ex101cy24.htm
    accessedAt: "2026-07-27"
    supports: 支持：检查与复查工具用于识别、定位和分析图形化或未图形化晶圆上的缺陷；量测系统用于测量图形尺寸、膜厚、层间对准、图形位置和表面形貌等属性。
---
量测与检查都从同一个待确认对象取得证据：量测主要回答“数值是多少、偏差多大”，检查主要回答“哪里可能存在异常”；两类结果汇合后被记录并与预期比较，为后续判断提供依据，但不会自动修复晶圆或替代处置决定。
