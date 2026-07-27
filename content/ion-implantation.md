---
id: ion-implantation
title:
  zh: 离子注入
  en: Ion implantation
location:
  label: 晶圆制造 / 光刻之后
status:
  code: prototype
  label: 概念原型
  reviewCode: pending_human_review
  reviewLabel: 待人工审核
scope:
  title: 阅读范围
  description: 沿用光刻与刻蚀示例的 P1–P5 固定截面位置，观察晶圆表面掩蔽层怎样选择离子进入的位置。
  caveat: 这是理想化位置示意，不代表注入设备、参数、元素、深度或后续退火流程。
mappingTitle: 只穿过开口，材料仍然存在
mappingSummary: 从上到下沿同一列阅读：P2、P4 接收离子并形成示意注入区域，P1、P3、P5 被掩蔽层阻挡；所有位置的晶圆材料始终连续存在。
positionAxisLabel: 固定截面位置
positionLabels:
  - P1
  - P2
  - P3
  - P4
  - P5
layerLabels:
  mask: 表面掩蔽层
  ion: 离子方向
  implant: 表面下方
  material: 晶圆材料
stateLabels:
  covered: 掩蔽覆盖
  opening: 掩蔽开口
  notApplied: 尚未注入
  blocked: 离子被阻挡
  entering: 离子向下进入
  entered: 离子已经进入
  unimplanted: 未注入
  implanted: 示意注入区域
  present: 材料连续存在
connectors:
  - 离子束朝向晶圆表面，覆盖区阻挡、开口区放行 ↓
  - 离子只在 P2、P4 进入表面下方 ↓
  - 注入区域形成，但晶圆材料没有被移除 ↓
stages:
  - id: "01"
    kind: maskPattern
    code: SURFACE MASK
    title: 掩蔽层留下选择窗口
    description: 晶圆表面的掩蔽层覆盖 P1、P3、P5，并在 P2、P4 留出开口。
    ariaLabel: 注入前表面掩蔽层覆盖P1、P3和P5，在P2和P4留下开口，所有位置的晶圆材料都存在
    maskStates:
      - covered
      - opening
      - covered
      - opening
      - covered
    ionStates:
      - notApplied
      - notApplied
      - notApplied
      - notApplied
      - notApplied
    implantStates:
      - unimplanted
      - unimplanted
      - unimplanted
      - unimplanted
      - unimplanted
    materialStates:
      - present
      - present
      - present
      - present
      - present
  - id: "02"
    kind: ionPath
    code: ION PATH
    title: 离子被选择性放行
    description: 离子在 P1、P3、P5 被覆盖层阻挡，只沿 P2、P4 的开口向晶圆进入。
    ariaLabel: 离子在P1、P3和P5被阻挡，在P2和P4沿开口向下进入，晶圆材料没有缺口
    maskStates:
      - covered
      - opening
      - covered
      - opening
      - covered
    ionStates:
      - blocked
      - entering
      - blocked
      - entering
      - blocked
    implantStates:
      - unimplanted
      - unimplanted
      - unimplanted
      - unimplanted
      - unimplanted
    materialStates:
      - present
      - present
      - present
      - present
      - present
  - id: "03"
    kind: implantedRegions
    code: BELOW SURFACE
    title: 选定位置形成注入区域
    description: P2、P4 的表面下方出现示意注入区域，P1、P3、P5 保持未注入。
    ariaLabel: P2和P4的表面下方形成示意注入区域，P1、P3和P5未注入，所有位置材料仍在
    maskStates:
      - covered
      - opening
      - covered
      - opening
      - covered
    ionStates:
      - blocked
      - entered
      - blocked
      - entered
      - blocked
    implantStates:
      - unimplanted
      - implanted
      - unimplanted
      - implanted
      - unimplanted
    materialStates:
      - present
      - present
      - present
      - present
      - present
  - id: "04"
    kind: materialContinuity
    code: MATERIAL REMAINS
    title: 材料保持连续
    description: 注入改变 P2、P4 选定区域的材料性质，但不会像刻蚀那样移除晶圆材料。
    ariaLabel: 离子注入后P2和P4具有示意注入区域，P1、P3和P5未注入，P1至P5的晶圆材料全部连续存在
    maskStates:
      - covered
      - opening
      - covered
      - opening
      - covered
    ionStates:
      - blocked
      - entered
      - blocked
      - entered
      - blocked
    implantStates:
      - unimplanted
      - implanted
      - unimplanted
      - implanted
      - unimplanted
    materialStates:
      - present
      - present
      - present
      - present
      - present
roleBoundary:
  title: 刻蚀去除材料，离子注入改变性质
  description: 刻蚀通过移除选定位置的材料形成结构；离子注入把离子引入选定区域，改变当地的电学或材料性质，而晶圆材料仍然存在。
maskBoundary:
  title: 曝光掩模版不等于注入掩蔽层
  description: 物理掩模版在曝光时携带并投影图形；晶圆表面的注入掩蔽层则在离子到达晶圆时覆盖或开放具体位置。
nextBoundary:
  title: 注入结果不是已经完成的器件
  description: 实际注入后的材料通常还需要退火等后续处理；本页只停留在理想化注入区域，不展开或链接退火流程。
sources:
  - organization: Intel
    title: From Sand to Silicon — The Making of a Chip
    url: https://community.intel.com/t5/Blogs/Intel/We-Are-Intel/From-Sand-to-Silicon-The-Making-of-a-Chip/post/1334092
    accessedAt: "2026-07-27"
    supports: 支持：离子嵌入未被图形化光刻胶覆盖的位置，在选定区域改变硅的导电性质。
  - organization: Occupational Safety and Health Administration
    title: Semiconductor Device Fabrication
    url: https://www.osha.gov/semiconductors/silicon/device-fabrication
    accessedAt: "2026-07-27"
    supports: 支持：掩蔽可限定注入图形，离子注入改变晶圆精确区域的导电特性，之后通常还有退火处理。
---
离子注入利用晶圆表面的掩蔽层选择位置：离子在覆盖区被阻挡，只从开口进入材料表面下方，在选定区域形成示意注入区域并改变材料性质；它不会像刻蚀那样移除晶圆材料。
