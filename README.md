# 半导体视觉百科原型

当前项目包含产业链一级总图、芯片诞生十阶段总览、“晶圆制造循环总览”、“薄膜沉积 30 秒理解”、“光刻 30 秒理解”、“光刻曝光设备”、“光刻胶正负性对照”、“掩模版图形传递”、“刻蚀材料图形”、“去胶与清洗”、“离子注入”、“量测与检查 30 秒理解”、“晶圆测试 30 秒理解”、“切割与封装 30 秒理解”、“成品测试 30 秒理解”和“芯片进入终端设备 30 秒理解”知识样例。页面知识内容处于待人工审核状态。

## 本地运行

环境要求：Node.js 22.13 或更高版本。

```bash
npm install
npm run dev
```

浏览器打开终端显示的本地地址（默认 `http://localhost:3000/`）。

## 验证

```bash
npm test
npm run build
npm run lint
```

`npm test` 会执行生产构建，验证十六个页面及导航，并证明十四份知识内容更新会进入对应页面；缺失字段、薄膜沉积方向错误、错误的正负胶方向、错误的掩模位置映射、错误的刻蚀截面映射、去胶清洗状态回退、离子注入位置错配、量测检查职责颠倒、晶圆测试顺序或信号方向错误、切割封装对象状态错误、成品测试对象或信号方向错误、系统集成对象或协作关系错误，以及晶圆制造循环关系错误都会阻止构建。

## 编辑光刻内容

只修改 [`content/lithography.md`](content/lithography.md)：

- `---` 之间是当前光刻样例专用的 YAML 元数据，包含标题、状态、四步流程、四类关系和来源；
- `---` 之后的 Markdown 正文是页面顶部的核心定义；
- 保存后运行 `npm run build`，构建成功即可在 `/lithography` 看到更新，不需要清理数据库或执行迁移。

正常构建会先校验页面真正使用的字段。若内容不完整，命令会以非成功状态停止，并给出类似以下错误：

```text
Invalid lithography content "content/lithography.md": title.en is required and must be a non-empty string
```

错误中的文档路径和字段名就是修改入口。修复内容后重新运行同一个构建命令即可。

## 编辑光刻曝光设备内容

只修改 [`content/lithography-equipment.md`](content/lithography-equipment.md)：

- YAML 元数据包含页面标题、工艺与工具的区别、四段设备作用链、审核状态和来源；
- Markdown 正文是页面顶部的核心定义；
- 作用链必须保持 `01` 至 `04` 的既定顺序；
- 保存后运行 `npm run build`，构建成功即可在 `/lithography-equipment` 看到更新。

校验失败时，错误会明确指向该文档及问题字段，例如：

```text
Invalid lithography equipment content "content/lithography-equipment.md": chain must contain exactly four ordered items
```

修复文档并重新执行 `npm run build` 即可恢复，不需要数据库清理或内容迁移。

## 编辑光刻胶内容

只修改 [`content/photoresist.md`](content/photoresist.md)：

- YAML 元数据包含标题、简化范围、曝光与显影说明、同一曝光图形、正负性胶结果、审核状态和来源；
- Markdown 正文是页面顶部的核心定义；
- `comparisons` 必须保持正性胶在前、负性胶在后，且 `results` 必须与 `pattern.regions` 的曝光位置对应；
- 保存后运行 `npm run build`，构建成功即可在 `/photoresist` 看到更新。

若缺少比较对象或配置了错误的保留/去除方向，构建会停止并明确指出文档和原因，例如：

```text
Invalid photoresist content "content/photoresist.md": comparisons[0].results has the wrong retention/removal direction for positive photoresist
```

修复该内容文档并重新执行 `npm run build` 即可恢复。

## 编辑刻蚀内容

只修改 [`content/etching.md`](content/etching.md)：

- YAML 元数据包含标题、理想化范围、五个固定截面位置、四层映射、角色边界、审核状态和来源；
- Markdown 正文是页面顶部的核心定义；
- `stages` 必须保持“图形化光刻胶 → 材料暴露 → 刻蚀方向 → 材料结果”的顺序；
- 每个位置必须满足“胶开口＝材料暴露＝刻蚀作用＝材料去除”，胶覆盖位置则必须保留材料；
- 保存后运行 `npm run build`，构建成功即可在 `/etching` 看到更新。

若胶层开口与材料去除位置不一致，构建会停止并明确指出具体位置，例如：

```text
Invalid etching content "content/etching.md": mapping mismatch at P2: etch direction positions must match removed material positions
```

修复该内容文档并重新执行 `npm run build` 即可恢复。

## 编辑去胶与清洗内容

只修改 [`content/resist-removal-cleaning.md`](content/resist-removal-cleaning.md)：

- YAML 元数据包含标题、理想化范围、五个固定截面位置、四个连续阶段、三层状态、审核状态和来源；
- Markdown 正文是页面顶部的核心定义；
- `stages` 必须保持“刻蚀完成 → 去胶后 → 清洗后 → 准备后续工艺”的顺序；
- 每个阶段都必须保持 P1、P3、P5 材料保留，P2、P4 材料已去除；
- 去胶后所有 `resistStates` 必须为 `resistAbsent`，清洗后所有 `residueStates` 必须为 `residueAbsent`；
- 保存后运行 `npm run build`，构建成功即可在 `/resist-removal-cleaning` 看到更新。

若去胶后仍有胶、清洗后仍有示意残留，或材料图形发生变化，构建会停止并明确指出阶段和位置，例如：

```text
Invalid resist removal and cleaning content "content/resist-removal-cleaning.md": material mapping mismatch at P2 in afterEtch: material must remain removed
```

修复该内容文档并重新执行 `npm run build` 即可恢复。

## 编辑离子注入内容

只修改 [`content/ion-implantation.md`](content/ion-implantation.md)：

- YAML 元数据包含标题、理想化范围、五个固定截面位置、四个连续阶段、四层状态、审核状态和来源；
- Markdown 正文是页面顶部的核心定义；
- `stages` 必须保持“掩蔽层图形 → 离子路径 → 注入区域 → 材料连续”的顺序；
- P1、P3、P5 必须保持覆盖、阻挡和未注入，P2、P4 必须保持开口、离子进入和形成示意注入区域；
- 每个阶段的 `materialStates` 都必须保持 `present`，不得把离子注入表达成材料去除；
- 保存后运行 `npm run build`，构建成功即可在 `/ion-implantation` 看到更新。

若覆盖区出现注入、开口区没有注入或材料被标记为去除，构建会停止并明确指出阶段和位置，例如：

```text
Invalid ion implantation content "content/ion-implantation.md": implant mapping mismatch at P2 in implantedRegions: only P2 and P4 may contain implanted regions
```

修复该内容文档并重新执行 `npm run build` 即可恢复。

## 编辑晶圆制造循环内容

只修改 [`content/wafer-fabrication-cycle.md`](content/wafer-fabrication-cycle.md)：

- YAML 元数据包含标题、简化边界、六个有序节点、并列加工分支、回环关系、审核状态和来源；
- Markdown 正文是页面顶部的核心定义；
- `stages` 必须保持“薄膜 → 光刻 → 并列加工选择 → 去胶清理 → 量测检查 → 根据下一层重复”的顺序；
- `processingChoice.presentation` 必须保持 `parallel`，刻蚀和离子注入不得被表达成固定串行步骤；
- 只有薄膜沉积、光刻、刻蚀、离子注入、去胶清洗和量测检查六个已存在页面可以作为链接目标，重复节点不得包含路由；
- `loop` 必须保持从 `repeat` 返回 `thinFilm`；
- 保存后运行 `npm run build`，构建成功即可在 `/wafer-fabrication-cycle` 看到更新。

若两个加工分支被串行化、静态节点出现路由或回环被移除，构建会停止并明确指出节点或链接问题，例如：

```text
Invalid wafer fabrication cycle content "content/wafer-fabrication-cycle.md": stages[2].presentation must remain "parallel"; etching and ion implantation must not be serialized
```

修复该内容文档并重新执行 `npm run build` 即可恢复。

## 编辑薄膜沉积内容

只修改 [`content/thin-film-deposition.md`](content/thin-film-deposition.md)：

- YAML 元数据包含标题、理想化范围、四个有序状态、五类概念边界、审核状态和来源；
- Markdown 正文是页面顶部的核心定义；
- `stages` 必须保持“待成膜表面 → 物质到达 → 薄层形成 → 交给光刻”的顺序；
- 沉积必须保持增加材料，光刻必须保持建立位置选择，刻蚀必须保持去除材料，光刻胶必须保持临时感光掩蔽层；
- 保存后运行 `npm run build`，构建成功即可在 `/thin-film-deposition` 看到更新。

若步骤乱序或把沉积写成材料去除，构建会停止并明确指出文档和字段，例如：

```text
Invalid thin-film deposition content "content/thin-film-deposition.md": concepts.deposition.code must remain "adds_material" to preserve the process-role boundary
```

修复该内容文档并重新执行 `npm run build` 即可恢复。

## 编辑量测与检查内容

只修改 [`content/metrology-inspection.md`](content/metrology-inspection.md)：

- YAML 元数据包含标题、共同输入、两个并列观察分支、证据汇合、四类概念边界、审核状态和来源；
- Markdown 正文是页面顶部的核心定义；
- `split.presentation` 必须保持 `parallel`，量测与检查不得被表达成固定串行步骤；
- 量测必须保持数值证据角色，检查必须保持异常定位证据角色，结果必须汇合到记录、比较和判断支持；
- 保存后运行 `npm run build`，构建成功即可在 `/metrology-inspection` 看到更新。

若分支缺失、职责颠倒或汇合方向变成自动处置，构建会停止并明确指出文档和字段，例如：

```text
Invalid metrology and inspection content "content/metrology-inspection.md": branches[0].roleCode must remain "quantitative_evidence" to preserve the metrology evidence role
```

修复该内容文档并重新执行 `npm run build` 即可恢复。

## 编辑晶圆测试内容

只修改 [`content/wafer-testing.md`](content/wafer-testing.md)：

- YAML 元数据包含标题、四个有序状态、探针和信号方向、简化晶圆图、概念边界、审核状态和来源；
- Markdown 正文是页面顶部的核心定义；
- `stages` 必须保持“完整未切割晶圆 → 探针接触 → 施加信号并读取响应 → 记录到简化晶圆图”的顺序；
- 四个阶段的 `waferState` 都必须保持 `intact_uncut`，信号必须从测试机进入裸片并把响应带回测试机；
- 晶圆图只记录概念状态，必须保留一个当前结果位置，并保持非生产数据、非物理墨点和非自动处置边界；
- 保存后运行 `npm run build`，构建成功即可在 `/wafer-testing` 看到更新。

若晶圆提前切割、探针接触或信号方向错误、结果变成自动处置，构建会停止并明确指出文档和字段，例如：

```text
Invalid wafer testing content "content/wafer-testing.md": stages[2].signalState must remain "tester_to_die_and_response_back" to preserve the tester-to-die signal and die-to-tester response direction
```

修复该内容文档并重新执行 `npm run build` 即可恢复。

## 编辑切割与封装内容

只修改 [`content/dicing-packaging.md`](content/dicing-packaging.md)：

- YAML 元数据包含标题、五个有序对象状态、切割方向、固定关系、外部连接、保护结构、概念边界、审核状态和来源；
- Markdown 正文是页面顶部的核心定义；
- `stages` 必须保持“晶圆目标位置 → 切割中的晶圆 → 单颗裸片 → 已固定裸片 → 具有外部连接和保护结构的封装器件”的顺序；
- 裸片必须沿晶圆切割道完成分离后才能固定，外部连接必须从已固定裸片通向封装外部端子，保护结构只能在最后一步出现；
- 最终状态必须保持等待第 09 阶段封装后成品测试，不得把完成封装写成已经通过成品测试；
- 保存后运行 `npm run build`，构建成功即可在 `/dicing-packaging` 看到更新。

若步骤乱序、裸片提前进入封装、连接方向错误或保护结构提前出现，构建会停止并明确指出文档和字段，例如：

```text
Invalid dicing and packaging content "content/dicing-packaging.md": stages[3].connectionState must remain "die_to_package_external_terminals"
```

修复该内容文档并重新执行 `npm run build` 即可恢复。

## 编辑成品测试内容

只修改 [`content/final-testing.md`](content/final-testing.md)：

- YAML 元数据包含标题、四个有序测试状态、封装器件对象、测试接口、输入与返回方向、结果记录、概念边界、审核状态和来源；
- Markdown 正文是页面顶部的核心定义；
- `stages` 必须保持“封装器件进入 → 外部端子连接测试接口 → 测试系统输入且器件返回响应 → 测量并记录当前结果”的顺序；
- 四个阶段的 `objectState` 必须保持具有外部端子的封装器件，不得回退成完整晶圆、未封装裸片或晶圆探针测试；
- 信号必须从测试系统经外部端子进入器件，响应必须沿相反方向返回测试系统；
- 最终状态只记录当前测试结果，不得改写为自动出货批准、分档或生产处置；
- 保存后运行 `npm run build`，构建成功即可在 `/final-testing` 看到更新。

若步骤乱序、对象状态或信号方向错误，构建会停止并明确指出文档和字段，例如：

```text
Invalid final testing content "content/final-testing.md": stages[2].responseState must remain "device_to_test_system_through_external_terminals"
```

修复该内容文档并重新执行 `npm run build` 即可恢复。

## 编辑系统集成内容

只修改 [`content/system-integration.md`](content/system-integration.md)：

- YAML 元数据包含标题、十阶段路线终点、四个有序系统状态、板级连接、供电与信号、其他器件数据交换、软硬件协作、概念边界、审核状态和来源；
- Markdown 正文是页面顶部的核心定义；
- `stages` 必须保持“封装芯片进入 → 外部端子连接电路板或模组 → 获得电源和必要信号并与其他器件交换数据 → 软硬件协作呈现终端功能”的顺序；
- 当前对象必须从具有外部端子的封装芯片开始，不能回退成晶圆或裸片，也不能把芯片、电路板或模组、完整终端设备视为同一个对象；
- 最终功能必须来自硬件和软件协作，不得声明一颗芯片单独就是完整手机、汽车或服务器；
- `endpoint.code` 必须保持 `ten_stage_route_endpoint`，本页不提供下一阶段入口；
- 保存后运行 `npm run build`，构建成功即可在 `/system-integration` 看到更新。

若步骤乱序、对象回退、连接或供电方向错误、跳过其他器件或软硬件协作，构建会停止并明确指出文档和字段，例如：

```text
Invalid system integration content "content/system-integration.md": stages[2].collaborationState must remain "chip_exchanges_data_with_other_devices"
```

修复该内容文档并重新执行 `npm run build` 即可恢复。

## 编辑掩模版内容

只修改 [`content/photomask.md`](content/photomask.md)：

- YAML 元数据包含标题、简化范围、五个固定位置、四层映射、角色边界、审核状态和来源；
- Markdown 正文是页面顶部的核心定义；
- `stages` 必须保持“设计目标 → 掩模布局 → 通过的光 → 光刻胶曝光”的顺序；
- 每个位置必须满足“目标位置＝透光位置＝光通过位置＝曝光位置”；
- 保存后运行 `npm run build`，构建成功即可在 `/photomask` 看到更新。

若透光位置与最终曝光位置不一致，构建会停止并明确指出具体位置，例如：

```text
Invalid photomask content "content/photomask.md": mapping mismatch at P2: passed light positions must match photoresist exposure positions
```

修复该内容文档并重新执行 `npm run build` 即可恢复。
