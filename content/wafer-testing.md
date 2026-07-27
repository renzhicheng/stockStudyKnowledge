---
id: wafer-testing
title:
  zh: 晶圆测试
  en: Wafer testing
location:
  label: 一颗芯片的诞生 / 07 晶圆测试
status:
  code: prototype
  label: 概念原型
  reviewCode: pending_human_review
  reviewLabel: 待人工审核
scope:
  title: 阅读范围
  description: 用一颗仍在完整晶圆上的裸片，理解探针建立连接、测试机施加并读取电信号，再把当前结果记入简化晶圆图的关系。
  caveat: 只表达切割前晶圆探针测试的概念方向，不提供真实测试程序、向量、阈值、电气参数或生产处置。
processTitle: 晶圆尚未切割，先取得每颗裸片的电气响应
processSummary: 按 01 → 04 阅读；编号、文字、箭头、探针符号和晶圆图纹理共同表达状态，不把颜色作为唯一信息。
diagramLabels:
  wafer: 完整晶圆
  die: 裸片
  currentDie: 当前裸片
  probe: 探针
  tester: 测试系统
  appliedSignal: 施加电信号 →
  returnedResponse: ← 读取响应
  recorded: 记录到对应位置
connectors:
  - 完整晶圆移动到探针接触位置 ↓
  - 建立电气连接后，施加信号并读取响应 ↓
  - 当前裸片的测试结果被记录到简化晶圆图 ↓
stages:
  - id: "01"
    kind: intactWafer
    code: WAFER INTACT
    title: 多颗裸片仍在完整晶圆上
    description: 制造完成的多颗裸片仍共同位于一片未切割晶圆上，当前还没有分离为单颗芯片。
    ariaLabel: 第01步，完整未切割晶圆上排列着多颗裸片
    waferState: intact_uncut
    probeState: not_contacting
    signalState: not_applied
    resultState: unrecorded
  - id: "02"
    kind: probeContact
    code: PROBE CONTACT
    title: 探针接触当前裸片
    description: 探针接触当前裸片的测试连接位置，在测试机与这颗裸片之间建立电气连接。
    ariaLabel: 第02步，探针从上方接触完整晶圆上的当前裸片测试连接位置
    waferState: intact_uncut
    probeState: contacting_current_die
    signalState: not_applied
    resultState: unrecorded
  - id: "03"
    kind: electricalTest
    code: "APPLY & READ"
    title: 施加电信号并读取响应
    description: 测试系统经探针把电信号送入当前裸片，并从同一电气连接读取裸片返回的响应。
    ariaLabel: 第03步，电信号从测试系统经探针进入当前裸片，裸片响应返回测试系统
    waferState: intact_uncut
    probeState: contacting_current_die
    signalState: tester_to_die_and_response_back
    resultState: response_observed
  - id: "04"
    kind: waferMapRecord
    code: RECORD RESULT
    title: 当前结果记录到简化晶圆图
    description: 当前裸片的测试结果被关联到晶圆上的对应位置，为之后的切割和后续处理提供记录依据。
    ariaLabel: 第04步，当前测试结果记录到简化晶圆图中的对应裸片位置
    waferState: intact_uncut
    probeState: contact_complete
    signalState: test_complete
    resultState: recorded_to_simplified_wafer_map
waferMap:
  title: 简化晶圆图 · 当前测试结果记录
  description: 方格位置对应仍在晶圆上的裸片；符号仅演示当前测试状态如何被记录。
  currentCell: D07
  legend:
    passed: 通过当前测试
    pending: 未通过或待处理
    unrecorded: 尚未记录
    current: 当前记录位置
  cells:
    - passed
    - passed
    - pending
    - unrecorded
    - passed
    - passed
    - current_pass
    - unrecorded
    - pending
    - passed
    - passed
    - unrecorded
    - unrecorded
    - pending
    - passed
    - unrecorded
boundaries:
  - code: metrology_inspection_vs_electrical_test
    title: 与量测和检查不同
    description: 量测与检查主要取得尺寸、位置、表面或缺陷证据；晶圆测试则向裸片施加电信号并读取电气响应。
  - code: before_dicing_and_packaging
    title: 发生在切割和封装之前
    description: 当前测试对象仍是完整晶圆上的裸片，完成本阶段后才进入切割和封装。
  - code: final_test_after_packaging
    title: 成品测试位于封装之后
    description: 成品测试面向已经封装的器件，与这里的切割前晶圆测试不是同一阶段。
  - code: not_full_reliability_guarantee
    title: 当前通过不等于完整可靠性保证
    description: 通过当前测试只代表本次测试得到相应结果，不能替代封装后测试或完整可靠性验证。
  - code: does_not_auto_fix
    title: 测试结果不会自动修复裸片
    description: 测试产生电气响应和记录，本页不执行修复、返工、放行或其他生产处置。
  - code: not_production_data
    title: 不是实际生产数据
    description: 晶圆图中的位置和状态完全用于概念演示，不能作为真实制造记录。
  - code: not_physical_ink_mark
    title: 不代表物理墨点标记
    description: 方格符号表示数据记录关系，不表示在裸片表面实际留下墨点或其他物理标记。
  - code: not_automatic_yield_release_disposition
    title: 不是自动良率或处置系统
    description: 简化晶圆图不计算良率，也不自动执行放行、筛除、返工或后续处置。
sources:
  - organization: Advantest
    title: What Is ATE (Automated Test Equipment)?
    url: https://www.advantest.com/en/semiconductor-basics/automated-test-equipment/
    accessedAt: "2026-07-27"
    supports: 支持：晶圆测试在切割前进行；探针接触晶圆上每颗裸片的电极，测试机施加电信号并比较返回的电气响应；封装后成品测试属于不同阶段。
  - organization: Advantest
    title: Prober
    url: https://www.advantest.com/en/products/component-test-system/prober/
    accessedAt: "2026-07-27"
    supports: 支持：探针设备用于晶圆级半导体测试，并可依据测试结果形成晶圆位置映射。
  - organization: Intel
    title: Transistors to Transformations — From Sand to Circuits
    url: https://www.intel.com/content/dam/www/public/us/en/documents/corporate-information/museum-transistors-to-transformations-brochure.pdf
    accessedAt: "2026-07-27"
    supports: 支持：晶圆加工完成后先测试晶圆上的每颗裸片，再切割晶圆；裸片依据晶圆分选响应进入封装，封装后的处理器还会接受成品测试。
---
晶圆测试是在晶圆尚未切割时，用探针连接晶圆上的裸片，由测试系统施加电信号并读取响应，再把当前结果记录到晶圆位置映射中，为切割和后续处理提供依据。
