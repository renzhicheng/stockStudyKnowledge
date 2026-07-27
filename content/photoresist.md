---
id: photoresist
title:
  zh: 光刻胶
  en: Photoresist
location:
  label: 晶圆制造 / 光刻
status:
  code: prototype
  label: 概念原型
  reviewCode: pending_human_review
  reviewLabel: 待人工审核
scope:
  title: 阅读范围
  description: 这里用同一组曝光位置，对照两类光刻胶在显影后的基本保留结果。
  caveat: 这是帮助初学者理解基本行为的简化表达，不代表所有材料体系和工艺条件。
behavior:
  exposureLabel: "01 / EXPOSURE"
  exposureTitle: 曝光改变溶解行为
  exposureDescription: 光照先改变光刻胶之后面对显影液时更易溶解还是更易保留。
  developmentLabel: "02 / DEVELOPMENT"
  developmentTitle: 显影形成临时胶图形
  developmentDescription: 显影液选择性去除更易溶解的区域，留下可保护或暴露后续加工位置的胶图形。
pattern:
  title: 同一曝光图形
  description: 两种胶都让第 2、4 区域曝光，再比较显影结果。
  exposedLabel: 曝光区 ↓
  unexposedLabel: 未曝光区
  retainedLabel: 保留
  removedLabel: 去除 ↓
  developmentDirectionLabel: 显影 ↓
  regions:
    - unexposed
    - exposed
    - unexposed
    - exposed
    - unexposed
comparisonSummary: 相同曝光位置，因光刻胶类型不同而得到相反的保留结果。
comparisons:
  - id: positive
    kind: positive
    code: POSITIVE TONE
    title: 正性光刻胶
    exposureBehavior: 曝光区域变得更易被显影液去除。
    resultStatement: 曝光区域去除，未曝光区域保留。
    ariaLabel: 正性光刻胶显影后，曝光的第2和第4区域去除，未曝光区域保留
    results:
      - retained
      - removed
      - retained
      - removed
      - retained
  - id: negative
    kind: negative
    code: NEGATIVE TONE
    title: 负性光刻胶
    exposureBehavior: 曝光区域通常变得更不易被显影液去除。
    resultStatement: 曝光区域通常保留，未曝光区域去除。
    ariaLabel: 负性光刻胶显影后，曝光的第2和第4区域保留，未曝光区域去除
    results:
      - removed
      - retained
      - removed
      - retained
      - removed
output:
  title: 显影得到的是临时胶图形
  description: 它在后续加工中充当选择窗口或保护层，之后通常还会被去除；光刻胶本身不是最终芯片结构。
sources:
  - organization: Stanford Nanofabrication Facility
    title: Developers
    url: https://snfguide.stanford.edu/guide/chemicals/developers
    accessedAt: "2026-07-27"
    supports: 支持：显影会去除正性胶的曝光区域，或负性胶中受光保护的未曝光区域。
  - organization: Washington University in St. Louis
    title: Microfabrication Technology
    url: https://imse.washu.edu/facilities/fabrication-techniques.html
    accessedAt: "2026-07-27"
    supports: 支持：光刻胶是感光薄膜；正性胶曝光区溶解，负性胶曝光区在显影后保留。
  - organization: Cornell NanoScale Facility
    title: Photolithography
    url: https://www.cnfusers.cornell.edu/sites/default/files/Area-Resources/CNF%20Photolithography20.pdf
    accessedAt: "2026-07-27"
    supports: 支持：光刻胶涂覆于基底表面，经曝光和显影选择性保留或去除，用于保护或暴露后续加工区域。
---
光刻胶是涂覆在晶圆表面的感光材料；曝光会改变它在显影液中的溶解行为，显影后留下临时胶图形，用来保护或暴露后续加工区域，而不是构成最终芯片结构。
