---
id: final-testing
title:
  zh: 成品测试
  en: Final testing
location:
  label: 一颗芯片的诞生 / 09 成品测试
status:
  code: prototype
  label: 概念原型
  reviewCode: pending_human_review
  reviewLabel: 待人工审核
scope:
  title: 阅读范围
  description: 从一个已经封装并具有外部端子的器件出发，理解测试接口如何建立连接、测试系统如何输入电信号并读取响应，再形成当前测试结果。
  caveat: 只表达封装后成品电气测试的通用信号方向，不提供真实测试程序、接口结构、阈值、参数、分档或生产处置。
processTitle: 封装器件通过外部端子连接、响应并留下当前结果
processSummary: 按 01 → 04 阅读；编号、文字、箭头、接口位置和结构轮廓共同表达方向，不把颜色作为唯一信息。
diagramLabels:
  packagedDevice: 具有外部端子的封装器件
  externalTerminals: 外部端子
  testInterface: 测试接口
  testSystem: 测试系统
  inputSignal: 输入电信号 ↓
  returnedResponse: ↑ 返回响应
  measuredResponse: 测量并记录响应
  currentResult: 当前测试结果
connectors:
  - 封装器件进入成品测试位置 →
  - 外部端子与测试接口建立电气连接 →
  - 测试系统输入信号，器件返回响应 →
stages:
  - id: "01"
    kind: packagedDeviceEntry
    code: PACKAGED DEVICE
    title: 封装器件进入成品测试
    description: 当前对象已经具有保护结构和外部端子，不再是完整晶圆、未封装裸片或等待切割的对象。
    ariaLabel: 第01步，一个具有保护结构和外部端子的封装器件进入成品测试
    objectState: packaged_device_with_external_terminals
    connectionState: not_connected
    signalState: not_applied
    responseState: not_observed
    resultState: unrecorded
  - id: "02"
    kind: interfaceConnection
    code: CONNECT INTERFACE
    title: 外部端子连接测试接口
    description: 封装器件的外部端子与测试接口对准并建立电气连接，使测试系统能够通过封装端子访问器件。
    ariaLabel: 第02步，封装器件的外部端子向下连接通用测试接口
    objectState: packaged_device_with_external_terminals
    connectionState: external_terminals_connected_to_test_interface
    signalState: not_applied
    responseState: not_observed
    resultState: unrecorded
  - id: "03"
    kind: signalExchange
    code: APPLY & RETURN
    title: 输入信号并返回响应
    description: 测试系统经测试接口和外部端子向器件输入电信号，器件的响应再沿相反方向返回测试系统。
    ariaLabel: 第03步，电信号从测试系统经接口和外部端子进入封装器件，器件响应沿相反方向返回
    objectState: packaged_device_with_external_terminals
    connectionState: active_test_connection
    signalState: test_system_to_device_through_external_terminals
    responseState: device_to_test_system_through_external_terminals
    resultState: response_observed_not_recorded
  - id: "04"
    kind: resultRecord
    code: MEASURE & RECORD
    title: 测量响应并记录当前结果
    description: 返回响应被测量并与当前测试预期进行比较，随后记录为这颗封装器件的当前测试结果。
    ariaLabel: 第04步，测试系统测量封装器件返回的响应，与当前预期比较并记录测试结果
    objectState: packaged_device_with_external_terminals
    connectionState: test_connection_complete
    signalState: test_complete
    responseState: response_measured_and_compared
    resultState: current_test_result_recorded
boundaries:
  - code: post_package_not_wafer_test
    title: 与切割前晶圆测试不同
    description: 晶圆测试面对未切割晶圆上的裸片；本页面对已经封装、具有外部端子的单颗器件，不使用晶圆探针。
  - code: electrical_test_not_reliability_validation
    title: 不等同于完整可靠性验证
    description: 本页只表达成品电气测试的通用关系，不展开老化、温度循环、寿命或其他可靠性验证。
  - code: result_not_automatic_shipping_approval
    title: 形成结果不等于自动获准出货
    description: 当前测试只形成测量和记录；页面不执行自动放行、分档、返工、报废或出货决策。
  - code: not_terminal_device_validation
    title: 不等同于终端设备验证
    description: 当前对象仍是单颗封装器件，不代表它已经进入第 10 阶段终端设备，也不验证完整系统。
  - code: packaged_object_remains_packaged
    title: 测试不会把对象变回晶圆
    description: 四个步骤中的对象始终是具有保护结构和外部端子的封装器件，测试只建立连接并取得电气结果。
sources:
  - organization: Advantest
    title: What Is ATE (Automated Test Equipment)?
    url: https://www.advantest.com/en/semiconductor-basics/automated-test-equipment/
    accessedAt: "2026-07-27"
    supports: 支持：封装后成品测试使用测试接口把器件连接到测试机；测试机向器件施加电信号，并比较器件返回的电信号。
  - organization: Intel
    title: How Silicon Die Become Chip Packages
    url: https://newsroom.intel.com/tech101/how-silicon-die-become-chip-packages
    accessedAt: "2026-07-27"
    supports: 支持：裸片进入具有保护和连接能力的封装后仍需接受电气测试；电气测试、可靠性相关压力测试和系统平台验证是可区分的阶段。
---
成品测试从具有外部端子的封装器件开始：器件连接测试接口后，测试系统输入电信号并读取返回响应，再将测量和比较得到的信息记录为当前测试结果。
