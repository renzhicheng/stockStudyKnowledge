---
id: system-integration
title:
  zh: 芯片进入终端设备
  en: System integration
location:
  label: 一颗芯片的诞生 / 10 系统集成
endpoint:
  code: ten_stage_route_endpoint
  label: 十阶段路线终点
  description: 本页是“一颗芯片的诞生”十阶段路线的终点，不再提供下一阶段入口。
status:
  code: prototype
  label: 概念原型
  reviewCode: pending_human_review
  reviewLabel: 待人工审核
scope:
  title: 阅读范围
  description: 从上一阶段已经形成当前测试记录、具有外部端子的封装芯片出发，理解它如何成为电路板或模组及完整终端系统中的一个组成部分。
  caveat: 只表达通用连接、供电、信号、数据和软硬件协作关系，不展开具体终端架构、装联工艺、接口协议、操作系统实现、系统认证或出货流程。
processTitle: 封装芯片经板级连接和软硬件协作形成终端功能
processSummary: 按 01 → 04 阅读；编号、文字、箭头、外部端子、板级轮廓和软硬件汇合共同表达方向，不把颜色作为唯一信息。
diagramLabels:
  packagedChip: 具有外部端子的封装芯片
  externalTerminals: 外部端子
  circuitBoardOrModule: 电路板或模组
  power: 电源
  necessarySignals: 必要信号
  otherDevices: 其他器件
  dataExchange: 双向数据交换
  hardware: 硬件系统
  software: 软件
  terminalFunction: 终端功能
connectors:
  - 封装芯片进入系统集成位置 →
  - 外部端子连接电路板或模组 →
  - 获得电源和必要信号，与其他器件交换数据 →
stages:
  - id: "01"
    kind: packagedChipEntry
    code: PACKAGED CHIP
    title: 封装芯片进入系统集成
    description: 当前对象已经完成封装并具有外部端子；它不是完整晶圆、未封装裸片或仍在芯片制造中的对象。
    ariaLabel: 第01步，一个具有外部端子的封装芯片进入系统集成，但尚未连接到电路板或模组
    objectState: packaged_chip_entering_system_integration
    connectionState: not_connected
    powerSignalState: not_supplied
    collaborationState: chip_only_not_complete_device
    functionState: not_formed
  - id: "02"
    kind: boardModuleConnection
    code: BOARD / MODULE
    title: 外部端子连接电路板或模组
    description: 封装芯片通过外部端子连接到电路板或模组；芯片与承载、供电和连接其他器件的板或模组仍是不同层级的对象。
    ariaLabel: 第02步，封装芯片的外部端子向下连接到电路板或模组
    objectState: packaged_chip_on_circuit_board_or_module
    connectionState: external_terminals_to_board_or_module
    powerSignalState: connection_ready
    collaborationState: chip_and_board_or_module_distinct
    functionState: not_formed
  - id: "03"
    kind: poweredDataExchange
    code: POWER / SIGNAL / DATA
    title: 获得电源和信号并交换数据
    description: 电路板或模组向芯片提供运行所需的电源与必要信号，芯片通过连接与存储、接口等其他器件双向交换数据。
    ariaLabel: 第03步，电源和必要信号通过板级连接进入封装芯片，芯片与其他器件双向交换数据
    objectState: packaged_chip_within_hardware_system
    connectionState: active_board_or_module_connection
    powerSignalState: power_and_necessary_signals_to_chip
    collaborationState: chip_exchanges_data_with_other_devices
    functionState: hardware_capabilities_available
  - id: "04"
    kind: hardwareSoftwareFunction
    code: HARDWARE + SOFTWARE
    title: 软硬件协作呈现终端功能
    description: 软件调度和使用芯片及其他硬件提供的能力，硬件执行相应工作；二者共同呈现终端功能，芯片只是完整设备中的一个组成部分。
    ariaLabel: 第04步，硬件系统和软件共同汇合，形成终端设备可使用的功能
    objectState: packaged_chip_as_one_part_of_terminal_system
    connectionState: integrated_hardware_connections
    powerSignalState: operating_power_signals_and_data
    collaborationState: hardware_and_software_cooperate
    functionState: terminal_function_presented
boundaries:
  - code: chip_not_board_or_module
    title: 芯片不等于电路板或模组
    description: 封装芯片通过外部端子连接到板或模组；板或模组还承载供电、走线和其他器件，两者不能互换。
  - code: chip_not_complete_terminal_device
    title: 芯片不等于完整终端设备
    description: 一颗芯片本身不是完整手机、汽车或服务器；终端功能来自芯片、其他硬件和软件的共同工作。
  - code: final_test_not_system_validation
    title: 成品测试不等于系统验证
    description: 第 09 阶段记录封装器件的当前电气测试结果；系统集成后仍可能需要板级和整机验证，本页不宣称这些验证已经完成。
  - code: integration_not_chip_manufacturing
    title: 系统集成不是继续制造芯片
    description: 本页从已经封装的芯片开始，不再进行晶圆制造、切割或封装，也不把板级装联描述为芯片制造步骤。
  - code: no_system_certification_or_shipping_claim
    title: 路线终点不等于认证或出货批准
    description: 抵达十阶段概念路线终点只说明芯片已成为系统的一部分，不代表完整设备已经通过系统验证、认证或获得出货批准。
sources:
  - organization: Intel
    title: How to Choose a Gaming Motherboard
    url: https://www.intel.com/content/www/us/en/gaming/resources/how-to-choose-a-motherboard.html
    accessedAt: "2026-07-27"
    supports: 支持：主板是连接处理器与其他硬件的电路板，分配电源，并通过插槽、走线和芯片组让处理器与存储、扩展设备及外设通信。
  - organization: IBM
    title: What is an operating system?
    url: https://www.ibm.com/think/topics/operating-systems
    accessedAt: "2026-07-27"
    supports: 支持：操作系统软件管理计算机硬件和应用，协调硬件与软件，并为应用执行、设备交互和用户任务提供环境。
---
封装芯片进入终端设备，不是芯片单独变成手机、汽车或服务器：它先通过外部端子连接电路板或模组，获得电源和必要信号并与其他器件交换数据，再由硬件与软件协作呈现终端功能。
