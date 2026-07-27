import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { access, readFile, writeFile } from "node:fs/promises";
import test from "node:test";

const expectedMainFlow = [
  "基础支撑",
  "设计支撑",
  "芯片设计",
  "晶圆制造",
  "封装与测试",
  "芯片产品",
  "终端应用",
];

const expectedSupportSystems = [
  "半导体材料",
  "半导体设备",
  "掩模 / 零部件 / 厂务",
];

const expectedChipBirthStages = [
  "为什么要设计这颗芯片",
  "如何把需求变成电路",
  "为什么需要验证",
  "如何形成芯片版图",
  "晶圆从哪里来",
  "如何一层层制造晶体管和互连",
  "为什么要测试晶圆",
  "如何切割和封装",
  "如何进行成品测试",
  "芯片如何进入终端设备",
];

async function render(pathname = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(new URL(pathname, "http://localhost/"), {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the complete semiconductor value-chain overview", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<html[^>]*lang="zh-CN"/i);
  assert.match(html, /半导体产业链一级总图/);

  const mainFlowStart = html.indexOf('<ol class="main-flow">');
  const mainFlowEnd = html.indexOf("</ol>", mainFlowStart);
  assert.notEqual(mainFlowStart, -1);
  assert.notEqual(mainFlowEnd, -1);
  const mainFlowHtml = html.slice(mainFlowStart, mainFlowEnd);

  const positions = expectedMainFlow.map((label) => {
    const position = mainFlowHtml.indexOf(label);
    assert.notEqual(position, -1, `missing main-flow node: ${label}`);
    return position;
  });

  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));

  for (const label of expectedSupportSystems) {
    assert.match(html, new RegExp(label.replaceAll("/", "\\/")));
  }

  assert.match(html, /跨环节支撑体系/);
  assert.match(html, /支撑作用方向/);
  assert.match(html, /接收支撑/);
  assert.match(html, /半导体材料支撑晶圆制造和封装与测试/);
  assert.match(html, /半导体设备支撑晶圆制造和封装与测试/);
  assert.match(html, /掩模 \/ 零部件 \/ 厂务支撑晶圆制造/);
});

test("labels the page as an unreviewed prototype without empty feature entry points", async () => {
  const response = await render();
  const html = await response.text();

  assert.match(html, /概念原型/);
  assert.match(html, /知识内容待审核/);
  assert.match(html, /原型 \/ 待审核，不作为正式知识发布/);
  assert.equal((html.match(/<a\b/gi) ?? []).length, 1);
  assert.match(html, /<a[^>]*href="\/chip-birth"[^>]*>/i);
  assert.match(html, /一颗芯片的诞生/);
  assert.doesNotMatch(html, /<button\b|<input\b/i);
  assert.doesNotMatch(
    html,
    /搜索|学习路径|3D|详情页|点击查看|即将上线/,
  );
  assert.doesNotMatch(html, /codex-preview|Your site is taking shape/);
});

test("renders the complete chip-birth journey in the approved order", async () => {
  const response = await render("/chip-birth");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /一颗芯片的诞生/);
  assert.match(html, /路线起点/);
  assert.match(html, /路线终点/);
  assert.match(html, /前进方向/);
  assert.match(html, /原型 \/ 待审核/);

  const journeyStart = html.indexOf('<ol class="journey-stages">');
  const journeyEnd = html.indexOf("</ol>", journeyStart);
  assert.notEqual(journeyStart, -1);
  assert.notEqual(journeyEnd, -1);
  const journeyHtml = html.slice(journeyStart, journeyEnd);

  const positions = expectedChipBirthStages.map((label) => {
    const position = journeyHtml.indexOf(label);
    assert.notEqual(position, -1, `missing journey stage: ${label}`);
    return position;
  });

  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
  assert.equal((journeyHtml.match(/data-stage="/g) ?? []).length, 10);
  assert.match(journeyHtml, /data-stage="01"/);
  assert.match(journeyHtml, /data-stage="10"/);
  assert.equal((journeyHtml.match(/class="stage-number"/g) ?? []).length, 10);
  assert.equal((journeyHtml.match(/class="stage-copy"/g) ?? []).length, 10);
  assert.equal((journeyHtml.match(/<h3>/g) ?? []).length, 10);
  assert.equal((journeyHtml.match(/<p>/g) ?? []).length, 10);
  assert.equal((journeyHtml.match(/<a\b/gi) ?? []).length, 6);
  assert.match(journeyHtml, /<a[^>]*href="\/lithography"[^>]*>/i);
  assert.match(
    journeyHtml,
    /<a[^>]*href="\/wafer-fabrication-cycle"[^>]*>/i,
  );

  const stageSixStart = journeyHtml.indexOf('data-stage="06"');
  const stageSevenStart = journeyHtml.indexOf('data-stage="07"');
  assert.notEqual(stageSixStart, -1);
  assert.notEqual(stageSevenStart, -1);
  const stageSixHtml = journeyHtml.slice(stageSixStart, stageSevenStart);
  assert.match(stageSixHtml, /晶圆制造/);
  assert.match(stageSixHtml, /光刻 30 秒理解/);
  assert.match(stageSixHtml, /href="\/lithography"/);
  assert.match(stageSixHtml, /晶圆制造循环总览/);
  assert.equal(
    (stageSixHtml.match(/href="\/wafer-fabrication-cycle"/g) ?? []).length,
    1,
  );

  const stageEightStart = journeyHtml.indexOf('data-stage="08"');
  assert.notEqual(stageEightStart, -1);
  const stageSevenHtml = journeyHtml.slice(stageSevenStart, stageEightStart);
  assert.match(stageSevenHtml, /晶圆测试/);
  assert.match(stageSevenHtml, /晶圆测试 30 秒理解/);
  assert.equal((stageSevenHtml.match(/<a\b/gi) ?? []).length, 1);
  assert.equal(
    (stageSevenHtml.match(/href="\/wafer-testing"/g) ?? []).length,
    1,
  );

  const stageNineStart = journeyHtml.indexOf('data-stage="09"');
  assert.notEqual(stageNineStart, -1);
  const stageEightHtml = journeyHtml.slice(stageEightStart, stageNineStart);
  assert.match(stageEightHtml, /切割与封装/);
  assert.match(stageEightHtml, /切割与封装 30 秒理解/);
  assert.equal((stageEightHtml.match(/<a\b/gi) ?? []).length, 1);
  assert.equal(
    (stageEightHtml.match(/href="\/dicing-packaging"/g) ?? []).length,
    1,
  );

  const stageTenStart = journeyHtml.indexOf('data-stage="10"');
  assert.notEqual(stageTenStart, -1);
  const stageNineHtml = journeyHtml.slice(stageNineStart, stageTenStart);
  assert.match(stageNineHtml, /成品测试/);
  assert.match(stageNineHtml, /成品测试 30 秒理解/);
  assert.match(
    stageNineHtml,
    /成品测试测量并记录封装器件的功能和性能是否符合当前测试要求，为后续判断提供依据；完整可靠性验证、出货批准和终端设备验证不在此步骤完成。/,
  );
  assert.doesNotMatch(
    stageNineHtml,
    /确认封装后的功能、性能和可靠性是否达到出货标准|筛除运输使用前的潜在缺陷/,
  );
  assert.equal((stageNineHtml.match(/<a\b/gi) ?? []).length, 1);
  assert.equal(
    (stageNineHtml.match(/href="\/final-testing"/g) ?? []).length,
    1,
  );

  const stageTenHtml = journeyHtml.slice(stageTenStart);
  assert.match(stageTenHtml, /系统集成/);
  assert.match(stageTenHtml, /芯片进入终端设备 30 秒理解/);
  assert.equal((stageTenHtml.match(/<a\b/gi) ?? []).length, 1);
  assert.equal(
    (stageTenHtml.match(/href="\/system-integration"/g) ?? []).length,
    1,
  );
  assert.doesNotMatch(stageTenHtml, /<button\b/i);

  assert.doesNotMatch(journeyHtml, /<button\b|<input\b/i);
  assert.doesNotMatch(
    html,
    /搜索|学习进度|完成状态|收藏|3D|点击查看|展开详情/,
  );
});

test("renders the lithography sample with the approved explanation and sequence", async () => {
  const response = await render("/lithography");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /光刻/);
  assert.match(html, /Lithography/);
  assert.match(html, /所属位置/);
  assert.match(html, /06 \/ 晶圆制造/);
  assert.match(html, /概念原型/);
  assert.match(html, /知识待人工审核/);
  assert.match(html, /原型 \/ 待人工审核/);
  assert.match(html, /把设计图形转移为晶圆表面的光刻胶图形/);
  assert.match(html, /曝光只改变光刻胶后续显影的行为/);
  assert.match(html, /并不会直接在硅中刻出结构/);
  assert.match(html, /简化示意/);
  assert.match(html, /正性光刻胶/);
  assert.match(html, /不代表全部光刻工艺/);

  const processStart = html.indexOf('<ol class="lithography-steps">');
  const processEnd = html.indexOf("</ol>", processStart);
  assert.notEqual(processStart, -1);
  assert.notEqual(processEnd, -1);
  const processHtml = html.slice(processStart, processEnd);

  const expectedSteps = [
    "涂覆光刻胶",
    "掩模与曝光",
    "曝光改变显影行为",
    "显影留下胶图形",
  ];
  const positions = expectedSteps.map((label) => {
    const position = processHtml.indexOf(label);
    assert.notEqual(position, -1, `missing lithography step: ${label}`);
    return position;
  });

  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
  assert.equal(
    (processHtml.match(/data-lithography-step="/g) ?? []).length,
    4,
  );
  assert.match(processHtml, /曝光设备/);
  assert.match(processHtml, /掩模版/);
  assert.match(processHtml, /显影液/);
  assert.match(html, /图形化光刻胶/);
  assert.match(html, /不是已经刻好的硅结构/);

  for (const relation of [
    "光刻曝光设备",
    "光刻胶",
    "掩模 / 掩模版",
    "刻蚀或离子注入",
  ]) {
    assert.match(html, new RegExp(relation.replaceAll("/", "\\/")));
  }

  const relationsStart = html.indexOf('<div class="relation-grid">');
  const relationsEnd = html.indexOf("</div>", relationsStart);
  assert.notEqual(relationsStart, -1);
  assert.notEqual(relationsEnd, -1);
  const relationsHtml = html.slice(relationsStart, relationsEnd);
  assert.equal(
    (relationsHtml.match(/class="relation-card(?:\s|")/g) ?? []).length,
    4,
  );
  assert.equal((relationsHtml.match(/<a\b/gi) ?? []).length, 5);
  assert.match(
    relationsHtml,
    /<a[^>]*data-relation="equipment"[^>]*href="\/lithography-equipment"/i,
  );
  assert.match(
    relationsHtml,
    /<a[^>]*data-relation="material"[^>]*href="\/photoresist"/i,
  );
  assert.match(
    relationsHtml,
    /<a[^>]*data-relation="patternCarrier"[^>]*href="\/photomask"/i,
  );
  assert.match(
    relationsHtml,
    /<article[^>]*data-relation="nextProcess"/i,
  );
  assert.equal((relationsHtml.match(/href="\/etching"/g) ?? []).length, 1);
  assert.equal(
    (relationsHtml.match(/href="\/ion-implantation"/g) ?? []).length,
    1,
  );
  assert.match(relationsHtml, /进入刻蚀示例/);
  assert.match(relationsHtml, /进入离子注入示例/);
  assert.doesNotMatch(html, /离子注入仍未开放/);

  const sourceStart = html.indexOf('<section class="source-section"');
  const sourceEnd = html.indexOf("</section>", sourceStart);
  assert.notEqual(sourceStart, -1);
  assert.notEqual(sourceEnd, -1);
  const sourceHtml = html.slice(sourceStart, sourceEnd);
  assert.equal((sourceHtml.match(/class="source-card"/g) ?? []).length, 3);
  assert.equal((sourceHtml.match(/访问日期：2026-07-27/g) ?? []).length, 3);
  assert.equal((sourceHtml.match(/href="https:\/\//g) ?? []).length, 3);
  assert.match(sourceHtml, /ASML/);
  assert.match(sourceHtml, /Cornell NanoScale Facility/);
  assert.match(sourceHtml, /University of Houston Nanofabrication Facility/);
  assert.match(sourceHtml, /Lithography principles/);
  assert.match(sourceHtml, /Photolithography/);
  assert.doesNotMatch(html, /<button\b|<input\b/i);
  assert.doesNotMatch(
    html,
    /学习进度|完成状态|收藏|3D|互动动画|DUV|EUV|数据库|知识图谱/,
  );
});

test("renders the lithography equipment action chain from its content source", async () => {
  const response = await render("/lithography-equipment");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /光刻曝光设备/);
  assert.match(html, /Lithography exposure system/);
  assert.match(html, /晶圆制造 \/ 光刻/);
  assert.match(html, /概念原型/);
  assert.match(html, /知识待人工审核/);
  assert.match(html, /原型 \/ 待人工审核/);
  assert.match(html, /光刻是一项把设计图形转移为晶圆表面光刻胶图形的工艺/);
  assert.match(html, /光刻曝光设备是其中执行曝光与成像环节的工具/);

  const chainStart = html.indexOf('<ol class="equipment-chain-list">');
  const chainEnd = html.indexOf("</ol>", chainStart);
  assert.notEqual(chainStart, -1);
  assert.notEqual(chainEnd, -1);
  const chainHtml = html.slice(chainStart, chainEnd);
  const expectedChain = [
    "光源",
    "掩模 / 掩模版",
    "投影光学系统",
    "晶圆台及光刻胶",
  ];
  const positions = expectedChain.map((label) => {
    const position = chainHtml.indexOf(label);
    assert.notEqual(position, -1, `missing equipment chain item: ${label}`);
    return position;
  });

  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
  assert.equal((chainHtml.match(/data-equipment-chain="/g) ?? []).length, 4);
  assert.match(html, /01 → 02 → 03 → 04/);
  assert.match(chainHtml, /提供曝光所需的光/);
  assert.match(chainHtml, /承载需要转移的设计图形/);
  assert.match(chainHtml, /将掩模图形成像到晶圆表面/);
  assert.match(chainHtml, /晶圆台承载、移动并对准晶圆/);
  assert.match(chainHtml, /光刻胶接收选择性曝光/);
  assert.match(html, /曝光改变光刻胶，不是直接刻硅/);
  assert.match(html, /后续刻蚀或离子注入等工艺/);

  const sourceStart = html.indexOf('<section class="source-section"');
  const sourceEnd = html.indexOf("</section>", sourceStart);
  assert.notEqual(sourceStart, -1);
  assert.notEqual(sourceEnd, -1);
  const sourceHtml = html.slice(sourceStart, sourceEnd);
  assert.equal((sourceHtml.match(/class="source-card"/g) ?? []).length, 3);
  assert.equal((sourceHtml.match(/访问日期：2026-07-27/g) ?? []).length, 3);
  assert.match(sourceHtml, /ASML/);
  assert.match(sourceHtml, /Cornell NanoScale Facility/);
  assert.match(sourceHtml, /Lithography principles/);
  assert.match(sourceHtml, /Mechanics &amp; mechatronics|Mechanics & mechatronics/);
  assert.doesNotMatch(
    html,
    /DUV|EUV|浸没式|步进式|扫描式|设备型号|价格|市场份额|3D|动画|数据库|CMS/,
  );
});

test("renders the positive and negative photoresist comparison from its content source", async () => {
  const response = await render("/photoresist");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /光刻胶/);
  assert.match(html, /Photoresist/);
  assert.match(html, /晶圆制造 \/ 光刻/);
  assert.match(html, /概念原型/);
  assert.match(html, /知识待人工审核/);
  assert.match(html, /原型 \/ 待人工审核/);
  assert.match(html, /涂覆在晶圆表面的感光材料/);
  assert.match(html, /曝光会改变它在显影液中的溶解行为/);
  assert.match(html, /临时胶图形/);
  assert.match(html, /不是构成最终芯片结构/);
  assert.match(html, /不代表所有材料体系和工艺条件/);

  const comparisonStart = html.indexOf(
    '<div class="resist-comparison-grid">',
  );
  const comparisonEnd = html.indexOf("</div>", comparisonStart);
  assert.notEqual(comparisonStart, -1);
  assert.notEqual(comparisonEnd, -1);

  const positiveStart = html.indexOf(
    'data-photoresist-comparison="positive"',
    comparisonStart,
  );
  const negativeStart = html.indexOf(
    'data-photoresist-comparison="negative"',
    comparisonStart,
  );
  assert.notEqual(positiveStart, -1);
  assert.notEqual(negativeStart, -1);
  assert.ok(positiveStart < negativeStart);
  const positiveHtml = html.slice(positiveStart, negativeStart);
  const negativeHtml = html.slice(negativeStart);

  assert.match(positiveHtml, /正性光刻胶/);
  assert.match(positiveHtml, /曝光区域去除，未曝光区域保留/);
  assert.deepEqual(
    [...positiveHtml.matchAll(/data-result="([^"]+)"/g)].map(
      (match) => match[1],
    ),
    ["retained", "removed", "retained", "removed", "retained"],
  );
  assert.match(negativeHtml, /负性光刻胶/);
  assert.match(negativeHtml, /曝光区域通常保留，未曝光区域去除/);
  assert.deepEqual(
    [...negativeHtml.matchAll(/data-result="([^"]+)"/g)]
      .slice(0, 5)
      .map((match) => match[1]),
    ["removed", "retained", "removed", "retained", "removed"],
  );

  assert.equal(
    (html.match(/data-photoresist-comparison="/g) ?? []).length,
    2,
  );
  assert.equal((html.match(/data-exposure="exposed"/g) ?? []).length, 4);
  assert.equal((html.match(/data-exposure="unexposed"/g) ?? []).length, 6);
  assert.equal((html.match(/data-result="retained"/g) ?? []).length, 5);
  assert.equal((html.match(/data-result="removed"/g) ?? []).length, 5);
  assert.match(html, /同一曝光图形/);
  assert.match(html, /显影 ↓/);
  assert.match(html, /去除 ↓/);

  const sourceStart = html.indexOf('<section class="source-section"');
  const sourceEnd = html.indexOf("</section>", sourceStart);
  assert.notEqual(sourceStart, -1);
  assert.notEqual(sourceEnd, -1);
  const sourceHtml = html.slice(sourceStart, sourceEnd);
  assert.equal((sourceHtml.match(/class="source-card"/g) ?? []).length, 3);
  assert.equal((sourceHtml.match(/访问日期：2026-07-27/g) ?? []).length, 3);
  assert.equal((sourceHtml.match(/href="https:\/\//g) ?? []).length, 3);
  assert.match(sourceHtml, /Stanford Nanofabrication Facility/);
  assert.match(sourceHtml, /Washington University in St. Louis/);
  assert.match(sourceHtml, /Cornell NanoScale Facility/);
  assert.doesNotMatch(html, /<button\b|<input\b/i);
  assert.doesNotMatch(
    html,
    /旋涂转速|烘烤温度|曝光剂量|显影时间|产品牌号|市场份额|3D|动画|模拟器|数据库|CMS/,
  );
});

test("renders the photomask position mapping from its content source", async () => {
  const response = await render("/photomask");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /掩模 \/ 掩模版/);
  assert.match(html, /Photomask \/ Reticle/);
  assert.match(html, /晶圆制造 \/ 光刻/);
  assert.match(html, /概念原型/);
  assert.match(html, /知识待人工审核/);
  assert.match(html, /原型 \/ 待人工审核/);
  assert.match(html, /曝光环节中的物理图形载体/);
  assert.match(html, /透光与遮光区域/);
  assert.match(html, /曝光设备对准并成像到光刻胶/);
  assert.match(html, /不是曝光设备，也不是最终芯片结构/);
  assert.match(html, /简化透射式示意/);
  assert.match(html, /不代表EUV等所有光刻系统/);

  const mappingStart = html.indexOf('<ol class="photomask-stage-list">');
  const mappingEnd = html.indexOf("</ol>", mappingStart);
  assert.notEqual(mappingStart, -1);
  assert.notEqual(mappingEnd, -1);
  const mappingHtml = html.slice(mappingStart, mappingEnd);

  const expectedStages = [
    ["designTarget", "设计目标位置"],
    ["maskLayout", "掩模透光 / 遮光布局"],
    ["passedLight", "通过掩模后的光"],
    ["resistExposure", "光刻胶曝光位置"],
  ];
  const stagePositions = expectedStages.map(([kind, title]) => {
    const position = mappingHtml.indexOf(
      `data-photomask-stage="${kind}"`,
    );
    assert.notEqual(position, -1, `missing photomask stage: ${title}`);
    assert.match(mappingHtml.slice(position), new RegExp(title.replace("/", "\\/")));
    return position;
  });
  assert.deepEqual(
    stagePositions,
    [...stagePositions].sort((a, b) => a - b),
  );
  assert.equal((mappingHtml.match(/data-photomask-stage="/g) ?? []).length, 4);
  assert.match(html, /图形编码到掩模 ↓/);
  assert.match(html, /曝光设备负责对准和成像 ↓/);
  assert.match(html, /通过的光到达对应胶面位置 ↓/);

  const stateSequence = (kind) => {
    const start = mappingHtml.indexOf(`data-photomask-stage="${kind}"`);
    const nextStarts = expectedStages
      .map(([nextKind]) =>
        mappingHtml.indexOf(`data-photomask-stage="${nextKind}"`, start + 1),
      )
      .filter((position) => position > start);
    const end = nextStarts.length ? Math.min(...nextStarts) : mappingHtml.length;
    return [
      ...mappingHtml
        .slice(start, end)
        .matchAll(/data-mapping-state="([^"]+)"/g),
    ].map((match) => match[1]);
  };

  assert.deepEqual(stateSequence("designTarget"), [
    "background",
    "target",
    "background",
    "target",
    "background",
  ]);
  assert.deepEqual(stateSequence("maskLayout"), [
    "opaque",
    "clear",
    "opaque",
    "clear",
    "opaque",
  ]);
  assert.deepEqual(stateSequence("passedLight"), [
    "blocked",
    "passed",
    "blocked",
    "passed",
    "blocked",
  ]);
  assert.deepEqual(stateSequence("resistExposure"), [
    "unexposed",
    "exposed",
    "unexposed",
    "exposed",
    "unexposed",
  ]);
  for (const position of ["P1", "P2", "P3", "P4", "P5"]) {
    assert.equal(
      (mappingHtml.match(new RegExp(`data-position="${position}"`, "g")) ?? [])
        .length,
      4,
    );
  }

  const sourceStart = html.indexOf('<section class="source-section"');
  const sourceEnd = html.indexOf("</section>", sourceStart);
  assert.notEqual(sourceStart, -1);
  assert.notEqual(sourceEnd, -1);
  const sourceHtml = html.slice(sourceStart, sourceEnd);
  assert.equal((sourceHtml.match(/class="source-card"/g) ?? []).length, 3);
  assert.equal((sourceHtml.match(/访问日期：2026-07-27/g) ?? []).length, 3);
  assert.equal((sourceHtml.match(/href="https:\/\//g) ?? []).length, 3);
  assert.match(sourceHtml, /University of Houston Nanofabrication Facility/);
  assert.match(sourceHtml, /Washington University in St. Louis/);
  assert.match(sourceHtml, /ASML/);
  assert.doesNotMatch(html, /<button\b|<input\b/i);
  assert.doesNotMatch(
    html,
    /反射式掩模|多层结构|OPC|相移掩模|多重图形化|计算光刻|掩模清洗|缺陷控制|市场数据|3D|动画|仿真|数据库|CMS/,
  );
});

test("renders the etching cross-section mapping from its content source", async () => {
  const response = await render("/etching");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /刻蚀/);
  assert.match(html, /Etching/);
  assert.match(html, /晶圆制造 \/ 光刻之后/);
  assert.match(html, /概念原型/);
  assert.match(html, /知识待人工审核/);
  assert.match(html, /原型 \/ 待人工审核/);
  assert.match(html, /选择性去除材料的加工过程/);
  assert.match(html, /图形化光刻胶具有覆盖区和开口区/);
  assert.match(html, /刻蚀时充当临时保护层/);
  assert.match(html, /开口暴露下方材料/);
  assert.match(html, /胶层覆盖位置的材料保留/);
  assert.match(html, /理想化选择性刻蚀示意/);
  assert.match(html, /不代表全部材料、设备和工艺条件/);
  assert.match(html, /曝光掩模版与刻蚀保护层不是同一角色/);
  assert.match(html, /物理掩模版在曝光时/);
  assert.match(html, /光刻胶不是最终材料结构/);

  const mappingStart = html.indexOf('<ol class="etching-stage-list">');
  const mappingEnd = html.indexOf("</ol>", mappingStart);
  assert.notEqual(mappingStart, -1);
  assert.notEqual(mappingEnd, -1);
  const mappingHtml = html.slice(mappingStart, mappingEnd);

  const expectedStages = [
    ["resistPattern", "刻蚀前的图形化光刻胶"],
    ["materialExposure", "下层材料的暴露位置"],
    ["etchDirection", "刻蚀作用方向"],
    ["materialResult", "刻蚀后的材料结果"],
  ];
  const stagePositions = expectedStages.map(([kind, title]) => {
    const position = mappingHtml.indexOf(`data-etching-stage="${kind}"`);
    assert.notEqual(position, -1, `missing etching stage: ${title}`);
    assert.match(mappingHtml.slice(position), new RegExp(title));
    return position;
  });
  assert.deepEqual(
    stagePositions,
    [...stagePositions].sort((a, b) => a - b),
  );
  assert.equal((mappingHtml.match(/data-etching-stage="/g) ?? []).length, 4);
  assert.match(html, /胶层开口暴露对应下层材料 ↓/);
  assert.match(html, /刻蚀作用沿开口指向材料 ↓/);
  assert.match(html, /理想化结果：暴露位置被去除 ↓/);

  const stateSequence = (kind) => {
    const start = mappingHtml.indexOf(`data-etching-stage="${kind}"`);
    const nextStarts = expectedStages
      .map(([nextKind]) =>
        mappingHtml.indexOf(`data-etching-stage="${nextKind}"`, start + 1),
      )
      .filter((position) => position > start);
    const end = nextStarts.length ? Math.min(...nextStarts) : mappingHtml.length;
    return [
      ...mappingHtml
        .slice(start, end)
        .matchAll(/data-etching-state="([^"]+)"/g),
    ].map((match) => match[1]);
  };

  assert.deepEqual(stateSequence("resistPattern"), [
    "covered",
    "opening",
    "covered",
    "opening",
    "covered",
  ]);
  assert.deepEqual(stateSequence("materialExposure"), [
    "protected",
    "exposed",
    "protected",
    "exposed",
    "protected",
  ]);
  assert.deepEqual(stateSequence("etchDirection"), [
    "shielded",
    "etching",
    "shielded",
    "etching",
    "shielded",
  ]);
  assert.deepEqual(stateSequence("materialResult"), [
    "retained",
    "removed",
    "retained",
    "removed",
    "retained",
  ]);
  for (const position of ["P1", "P2", "P3", "P4", "P5"]) {
    assert.equal(
      (mappingHtml.match(new RegExp(`data-position="${position}"`, "g")) ?? [])
        .length,
      4,
    );
  }

  const sourceStart = html.indexOf('<section class="source-section"');
  const sourceEnd = html.indexOf("</section>", sourceStart);
  assert.notEqual(sourceStart, -1);
  assert.notEqual(sourceEnd, -1);
  const sourceHtml = html.slice(sourceStart, sourceEnd);
  assert.equal((sourceHtml.match(/class="source-card"/g) ?? []).length, 2);
  assert.equal((sourceHtml.match(/访问日期：2026-07-27/g) ?? []).length, 2);
  assert.equal((sourceHtml.match(/href="https:\/\//g) ?? []).length, 2);
  assert.match(sourceHtml, /Georgia Institute of Technology/);
  assert.match(sourceHtml, /Arizona State University NanoFab/);
  assert.equal(
    (html.match(/href="\/resist-removal-cleaning"/g) ?? []).length,
    1,
  );
  assert.match(html, /继续：去胶与清洗/);
  assert.doesNotMatch(html, /<button\b|<input\b/i);
  assert.doesNotMatch(
    html,
    /湿法刻蚀与干法刻蚀|各向同性|各向异性|选择比|刻蚀速率|终点检测|RIE|ICP|等离子体|离子轰击|气体参数|压力参数|功率参数|去胶配方|清洗配方|3D|动画|模拟器|数据库|CMS/,
  );
});

test("renders resist removal and cleaning without changing the etched pattern", async () => {
  const response = await render("/resist-removal-cleaning");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /去胶与清洗/);
  assert.match(html, /Resist removal &amp; cleaning|Resist removal & cleaning/);
  assert.match(html, /晶圆制造 \/ 刻蚀之后/);
  assert.match(html, /概念原型/);
  assert.match(html, /知识待人工审核/);
  assert.match(html, /原型 \/ 待人工审核/);
  assert.match(html, /去胶把它从表面移除/);
  assert.match(html, /清洗处理简化表示的残留或污染物/);
  assert.match(html, /不会把已经去除的材料恢复出来/);
  assert.match(html, /P1、P3、P5 保留而 P2、P4 已去除/);
  assert.match(html, /理想化顺序/);
  assert.match(
    html,
    /不代表所有材料、去胶方法、清洗方法或实际配方/,
  );
  assert.match(html, /刻蚀、去胶与清洗改变的对象不同/);

  const mappingStart = html.indexOf('<ol class="cleanup-stage-list">');
  const mappingEnd = html.indexOf("</ol>", mappingStart);
  assert.notEqual(mappingStart, -1);
  assert.notEqual(mappingEnd, -1);
  const mappingHtml = html.slice(mappingStart, mappingEnd);

  const expectedStages = [
    ["afterEtch", "刻蚀完成"],
    ["afterStrip", "去胶后"],
    ["afterClean", "清洗后"],
    ["processReady", "准备后续工艺"],
  ];
  const stagePositions = expectedStages.map(([kind, title]) => {
    const position = mappingHtml.indexOf(`data-cleanup-stage="${kind}"`);
    assert.notEqual(position, -1, `missing cleanup stage: ${title}`);
    assert.match(mappingHtml.slice(position), new RegExp(title));
    return position;
  });
  assert.deepEqual(
    stagePositions,
    [...stagePositions].sort((a, b) => a - b),
  );
  assert.equal((mappingHtml.match(/data-cleanup-stage="/g) ?? []).length, 4);
  assert.match(html, /去胶：移除已经完成使命的临时光刻胶 ↓/);
  assert.match(html, /清洗：处理简化表示的表面残留 ↓/);
  assert.match(html, /材料图形保持不变，准备后续工艺 ↓/);

  const stateSequence = (kind, attribute) => {
    const start = mappingHtml.indexOf(`data-cleanup-stage="${kind}"`);
    const nextStarts = expectedStages
      .map(([nextKind]) =>
        mappingHtml.indexOf(`data-cleanup-stage="${nextKind}"`, start + 1),
      )
      .filter((position) => position > start);
    const end = nextStarts.length ? Math.min(...nextStarts) : mappingHtml.length;
    return [
      ...mappingHtml
        .slice(start, end)
        .matchAll(new RegExp(`${attribute}="([^"]+)"`, "g")),
    ].map((match) => match[1]);
  };
  const materialPattern = [
    "retained",
    "removed",
    "retained",
    "removed",
    "retained",
  ];
  for (const [kind] of expectedStages) {
    assert.deepEqual(
      stateSequence(kind, "data-material-state"),
      materialPattern,
    );
  }
  assert.deepEqual(stateSequence("afterEtch", "data-resist-state"), [
    "resistPresent",
    "resistAbsent",
    "resistPresent",
    "resistAbsent",
    "resistPresent",
  ]);
  for (const kind of ["afterStrip", "afterClean", "processReady"]) {
    assert.deepEqual(
      stateSequence(kind, "data-resist-state"),
      Array(5).fill("resistAbsent"),
    );
  }
  for (const kind of ["afterEtch", "afterStrip"]) {
    assert.deepEqual(
      stateSequence(kind, "data-residue-state"),
      Array(5).fill("residuePresent"),
    );
  }
  for (const kind of ["afterClean", "processReady"]) {
    assert.deepEqual(
      stateSequence(kind, "data-residue-state"),
      Array(5).fill("residueAbsent"),
    );
  }
  for (const position of ["P1", "P2", "P3", "P4", "P5"]) {
    assert.equal(
      (mappingHtml.match(new RegExp(`data-position="${position}"`, "g")) ?? [])
        .length,
      4,
    );
  }

  const sourceStart = html.indexOf('<section class="source-section"');
  const sourceEnd = html.indexOf("</section>", sourceStart);
  assert.notEqual(sourceStart, -1);
  assert.notEqual(sourceEnd, -1);
  const sourceHtml = html.slice(sourceStart, sourceEnd);
  assert.equal((sourceHtml.match(/class="source-card"/g) ?? []).length, 2);
  assert.equal((sourceHtml.match(/访问日期：2026-07-27/g) ?? []).length, 2);
  assert.equal((sourceHtml.match(/href="https:\/\//g) ?? []).length, 2);
  assert.match(sourceHtml, /Occupational Safety and Health Administration/);
  assert.match(sourceHtml, /Stanford Nanofabrication Facility/);
  assert.doesNotMatch(html, /<button\b|<input\b/i);
  assert.doesNotMatch(
    html,
    /离子注入|湿法|干法|灰化|溶剂去胶|配方参数|化学机理|设备厂商|CMP|量测|缺陷检测|3D|动画|模拟器|数据库|搜索|CMS/,
  );
});

test("renders ion implantation only through mask openings without removing material", async () => {
  const response = await render("/ion-implantation");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /离子注入/);
  assert.match(html, /Ion implantation/);
  assert.match(html, /晶圆制造 \/ 光刻之后/);
  assert.match(html, /概念原型/);
  assert.match(html, /知识待人工审核/);
  assert.match(html, /原型 \/ 待人工审核/);
  assert.match(html, /离子在覆盖区被阻挡/);
  assert.match(html, /只从开口进入材料表面下方/);
  assert.match(html, /不会像刻蚀那样移除晶圆材料/);
  assert.match(html, /所有位置的晶圆材料始终连续存在/);
  assert.match(html, /理想化位置示意/);
  assert.match(html, /刻蚀去除材料，离子注入改变性质/);
  assert.match(html, /曝光掩模版不等于注入掩蔽层/);
  assert.match(html, /物理掩模版在曝光时携带并投影图形/);
  assert.match(html, /实际注入后的材料通常还需要退火等后续处理/);
  assert.match(html, /本页只停留在理想化注入区域/);

  const mappingStart = html.indexOf('<ol class="implant-stage-list">');
  const mappingEnd = html.indexOf("</ol>", mappingStart);
  assert.notEqual(mappingStart, -1);
  assert.notEqual(mappingEnd, -1);
  const mappingHtml = html.slice(mappingStart, mappingEnd);

  const expectedStages = [
    ["maskPattern", "掩蔽层留下选择窗口"],
    ["ionPath", "离子被选择性放行"],
    ["implantedRegions", "选定位置形成注入区域"],
    ["materialContinuity", "材料保持连续"],
  ];
  const stagePositions = expectedStages.map(([kind, title]) => {
    const position = mappingHtml.indexOf(`data-ion-stage="${kind}"`);
    assert.notEqual(position, -1, `missing ion implantation stage: ${title}`);
    assert.match(mappingHtml.slice(position), new RegExp(title));
    return position;
  });
  assert.deepEqual(
    stagePositions,
    [...stagePositions].sort((a, b) => a - b),
  );
  assert.equal((mappingHtml.match(/data-ion-stage="/g) ?? []).length, 4);
  assert.match(
    html,
    /离子束朝向晶圆表面，覆盖区阻挡、开口区放行 ↓/,
  );
  assert.match(html, /离子只在 P2、P4 进入表面下方 ↓/);
  assert.match(html, /注入区域形成，但晶圆材料没有被移除 ↓/);

  const stateSequence = (kind, attribute) => {
    const start = mappingHtml.indexOf(`data-ion-stage="${kind}"`);
    const nextStarts = expectedStages
      .map(([nextKind]) =>
        mappingHtml.indexOf(`data-ion-stage="${nextKind}"`, start + 1),
      )
      .filter((position) => position > start);
    const end = nextStarts.length ? Math.min(...nextStarts) : mappingHtml.length;
    return [
      ...mappingHtml
        .slice(start, end)
        .matchAll(new RegExp(`${attribute}="([^"]+)"`, "g")),
    ].map((match) => match[1]);
  };
  const maskPattern = ["covered", "opening", "covered", "opening", "covered"];
  const implantPattern = [
    "unimplanted",
    "implanted",
    "unimplanted",
    "implanted",
    "unimplanted",
  ];
  for (const [kind] of expectedStages) {
    assert.deepEqual(
      stateSequence(kind, "data-mask-state"),
      maskPattern,
    );
    assert.deepEqual(
      stateSequence(kind, "data-material-state"),
      Array(5).fill("present"),
    );
  }
  assert.deepEqual(stateSequence("maskPattern", "data-ion-state"), [
    "notApplied",
    "notApplied",
    "notApplied",
    "notApplied",
    "notApplied",
  ]);
  assert.deepEqual(stateSequence("ionPath", "data-ion-state"), [
    "blocked",
    "entering",
    "blocked",
    "entering",
    "blocked",
  ]);
  for (const kind of ["implantedRegions", "materialContinuity"]) {
    assert.deepEqual(stateSequence(kind, "data-ion-state"), [
      "blocked",
      "entered",
      "blocked",
      "entered",
      "blocked",
    ]);
    assert.deepEqual(
      stateSequence(kind, "data-implant-state"),
      implantPattern,
    );
  }
  assert.deepEqual(
    stateSequence("ionPath", "data-implant-state"),
    Array(5).fill("unimplanted"),
  );
  assert.doesNotMatch(mappingHtml, /data-material-state="removed"/);
  for (const position of ["P1", "P2", "P3", "P4", "P5"]) {
    assert.equal(
      (mappingHtml.match(new RegExp(`data-position="${position}"`, "g")) ?? [])
        .length,
      4,
    );
  }

  const sourceStart = html.indexOf('<section class="source-section"');
  const sourceEnd = html.indexOf("</section>", sourceStart);
  assert.notEqual(sourceStart, -1);
  assert.notEqual(sourceEnd, -1);
  const sourceHtml = html.slice(sourceStart, sourceEnd);
  assert.equal((sourceHtml.match(/class="source-card"/g) ?? []).length, 2);
  assert.equal((sourceHtml.match(/访问日期：2026-07-27/g) ?? []).length, 2);
  assert.equal((sourceHtml.match(/href="https:\/\//g) ?? []).length, 2);
  assert.match(sourceHtml, /Intel/);
  assert.match(sourceHtml, /Occupational Safety and Health Administration/);
  assert.doesNotMatch(html, /href="\/[^"]*anneal/i);
  assert.doesNotMatch(html, /<button\b|<input\b/i);
  assert.doesNotMatch(
    html,
    /剂量值|能量值|束流值|注入角度|具体掺杂元素|P 型|N 型|PN 结|晶体管结构|离子注入机结构|产品比较|厂商比较|3D|动画|模拟器|数据库|搜索|CMS/,
  );
});

test("renders the wafer fabrication cycle with parallel processing branches and a return loop", async () => {
  const response = await render("/wafer-fabrication-cycle");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /晶圆制造循环/);
  assert.match(html, /Wafer fabrication cycle/);
  assert.match(html, /一颗芯片的诞生 \/ 06 晶圆制造/);
  assert.match(html, /概念原型/);
  assert.match(html, /知识待人工审核/);
  assert.match(html, /原型 \/ 待人工审核/);
  assert.match(html, /晶圆制造不是一次完成整个芯片/);
  assert.match(html, /后续层需要新的材料和图形时/);
  assert.match(html, /不是晶圆厂的固定流程配方/);

  const cycleStart = html.indexOf('<ol class="cycle-stage-list">');
  const cycleEnd = html.indexOf("</ol>", cycleStart);
  assert.notEqual(cycleStart, -1);
  assert.notEqual(cycleEnd, -1);
  const cycleHtml = html.slice(cycleStart, cycleEnd);

  const expectedStages = [
    ["thinFilm", "薄膜沉积"],
    ["lithography", "光刻形成选择窗口"],
    ["processingChoice", "选择这一层的加工方式"],
    ["cleanup", "移除临时掩蔽并按需清理"],
    ["inspection", "量测与检查"],
    ["repeat", "根据下一层需要重复"],
  ];
  const stagePositions = expectedStages.map(([kind, title]) => {
    const position = cycleHtml.indexOf(`data-cycle-stage="${kind}"`);
    assert.notEqual(position, -1, `missing wafer cycle stage: ${title}`);
    assert.match(cycleHtml.slice(position), new RegExp(title));
    return position;
  });
  assert.deepEqual(
    stagePositions,
    [...stagePositions].sort((a, b) => a - b),
  );
  assert.equal((cycleHtml.match(/data-cycle-stage="/g) ?? []).length, 6);
  assert.equal((cycleHtml.match(/class="cycle-connector"/g) ?? []).length, 5);
  assert.match(cycleHtml, /形成可被图形化的表面 ↓/);
  assert.match(cycleHtml, /光刻窗口交给该层需要的加工分支 ↓/);
  assert.match(cycleHtml, /完成所选分支后/);
  assert.match(cycleHtml, /根据下一层需要决定是否回环 ↓/);

  const branchStart = cycleHtml.indexOf(
    'data-cycle-stage="processingChoice"',
  );
  const cleanupStart = cycleHtml.indexOf(
    'data-cycle-stage="cleanup"',
    branchStart,
  );
  assert.notEqual(branchStart, -1);
  assert.notEqual(cleanupStart, -1);
  const branchHtml = cycleHtml.slice(branchStart, cleanupStart);
  assert.match(branchHtml, /data-branch-presentation="parallel"/);
  assert.equal((branchHtml.match(/data-cycle-branch="/g) ?? []).length, 2);
  assert.match(branchHtml, /data-cycle-branch="etching"/);
  assert.match(branchHtml, /data-cycle-branch="ionImplantation"/);
  assert.match(branchHtml, /同一加工位置的两种可能分支/);
  assert.match(branchHtml, /不表示先刻蚀再离子注入/);
  assert.equal((branchHtml.match(/href="\/etching"/g) ?? []).length, 1);
  assert.equal(
    (branchHtml.match(/href="\/ion-implantation"/g) ?? []).length,
    1,
  );

  const internalTargets = [
    ...cycleHtml.matchAll(/href="(\/[^"]+)"/g),
  ].map((match) => match[1]);
  assert.deepEqual(internalTargets, [
    "/thin-film-deposition",
    "/lithography",
    "/etching",
    "/ion-implantation",
    "/resist-removal-cleaning",
    "/metrology-inspection",
  ]);
  assert.equal(
    (cycleHtml.match(/href="\/thin-film-deposition"/g) ?? []).length,
    1,
  );
  assert.match(cycleHtml, /进入薄膜沉积 30 秒理解/);
  assert.match(cycleHtml, /进入光刻 30 秒理解/);
  assert.match(cycleHtml, /进入刻蚀示例/);
  assert.match(cycleHtml, /进入离子注入示例/);
  assert.match(cycleHtml, /浏览去胶与清洗示例/);
  assert.match(cycleHtml, /进入量测与检查 30 秒理解/);
  assert.equal(
    (cycleHtml.match(/href="\/metrology-inspection"/g) ?? []).length,
    1,
  );
  assert.match(cycleHtml, /当前仅沿刻蚀分支实现的可浏览示例/);
  assert.match(cycleHtml, /不代表全部离子注入后处理/);

  for (const staticKind of ["repeat"]) {
    const start = cycleHtml.indexOf(`data-cycle-stage="${staticKind}"`);
    const laterStarts = expectedStages
      .map(([kind]) =>
        cycleHtml.indexOf(`data-cycle-stage="${kind}"`, start + 1),
      )
      .filter((position) => position > start);
    const end = laterStarts.length ? Math.min(...laterStarts) : cycleHtml.length;
    const staticHtml = cycleHtml.slice(start, end);
    assert.match(staticHtml, /data-node-type="static"/);
    assert.doesNotMatch(staticHtml, /<a\b|<button\b/i);
  }

  const inspectionStart = cycleHtml.indexOf(
    'data-cycle-stage="inspection"',
  );
  const repeatStart = cycleHtml.indexOf(
    'data-cycle-stage="repeat"',
    inspectionStart,
  );
  const inspectionHtml = cycleHtml.slice(inspectionStart, repeatStart);
  assert.match(inspectionHtml, /data-node-type="linked"/);
  assert.equal((inspectionHtml.match(/<a\b/gi) ?? []).length, 1);
  assert.match(inspectionHtml, /href="\/metrology-inspection"/);

  assert.match(html, /data-cycle-loop="repeat-to-thinFilm"/);
  assert.match(html, /06 → 01/);
  assert.match(html, /回到薄膜沉积开始下一轮/);
  assert.match(html, /实际流程会随器件、材料和层次变化/);
  assert.match(html, /不是每一层都执行完全相同的步骤/);
  assert.match(html, /CMP、退火等工艺可能按具体结构插入/);
  assert.match(html, /不定义真实晶圆厂配方或固定制造合同/);
  assert.doesNotMatch(html, /href="\/(?:cmp|anneal)/i);
  assert.doesNotMatch(html, /<button\b|<input\b/i);
  assert.doesNotMatch(
    html,
    /可拖拽|缩放|筛选|自动布局|学习进度|3D|动画|模拟器|数据库|搜索|CMS/,
  );

  const sourceStart = html.indexOf('<section class="source-section"');
  const sourceEnd = html.indexOf("</section>", sourceStart);
  assert.notEqual(sourceStart, -1);
  assert.notEqual(sourceEnd, -1);
  const sourceHtml = html.slice(sourceStart, sourceEnd);
  assert.equal((sourceHtml.match(/class="source-card"/g) ?? []).length, 2);
  assert.equal((sourceHtml.match(/访问日期：2026-07-27/g) ?? []).length, 2);
  assert.equal((sourceHtml.match(/href="https:\/\//g) ?? []).length, 2);
  assert.match(sourceHtml, /ASML/);
  assert.match(sourceHtml, /Intel/);
  assert.match(sourceHtml, /How microchips are made/);
  assert.match(
    sourceHtml,
    /From Sand to Silicon — The Making of a Chip/,
  );
});

test("renders metrology and inspection as parallel evidence branches that converge", async () => {
  const response = await render("/metrology-inspection");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /量测与检查/);
  assert.match(html, /Metrology &amp; inspection/);
  assert.match(html, /晶圆制造循环 \/ 05 量测与检查/);
  assert.match(html, /概念原型/);
  assert.match(html, /知识待人工审核/);
  assert.match(html, /原型 \/ 待人工审核/);
  assert.match(html, /当前层等待确认/);
  assert.match(html, /同位并列观察，不表示先后顺序/);
  assert.match(html, /不是固定的“先量测、再检查”配方/);

  assert.match(
    html,
    /data-observation-input="layer_waiting_for_confirmation"/,
  );
  assert.match(html, /data-branch-presentation="parallel"/);
  assert.equal((html.match(/data-observation-branch="/g) ?? []).length, 2);
  assert.match(html, /data-observation-branch="metrology"/);
  assert.match(html, /data-observation-branch="inspection"/);
  assert.deepEqual(
    [...html.matchAll(/data-evidence-role="([^"]+)"/g)].map(
      (match) => match[1],
    ),
    ["quantitative_evidence", "anomaly_evidence"],
  );
  assert.match(html, /data-question-role="value_and_deviation"/);
  assert.match(html, /数值是多少、偏差多大/);
  assert.match(html, /data-evidence-type="comparable_values"/);
  assert.match(html, /尺寸、位置或表面状态等可比较的数值证据/);
  assert.match(html, /data-question-role="possible_anomaly_location"/);
  assert.match(html, /哪里可能存在异常/);
  assert.match(html, /data-evidence-type="located_observations"/);
  assert.match(html, /异常、颗粒或图形缺陷等现象/);

  assert.match(
    html,
    /data-convergence="record_compare_support_judgment"/,
  );
  assert.match(html, /记录并与预期比较/);
  assert.match(html, /为继续、关注或进一步处理提供依据/);
  assert.deepEqual(
    [...html.matchAll(/data-outcome="([^"]+)"/g)].map((match) => match[1]),
    ["continue", "attention", "further_handling"],
  );

  for (const boundary of [
    "does_not_auto_fix",
    "not_auto_release_rework_yield",
    "not_electrical_final_reliability_test",
    "may_occur_across_process_steps",
  ]) {
    assert.match(html, new RegExp(`data-boundary="${boundary}"`));
  }
  assert.match(html, /不会自行改变或修复晶圆上的结构/);
  assert.match(html, /不执行自动放行、返工或良率判断/);
  assert.match(html, /不等同于晶圆电性测试、成品测试或可靠性测试/);
  assert.match(html, /可能穿插于多个制造环节/);

  const sourceStart = html.indexOf('<section class="source-section"');
  const sourceEnd = html.indexOf("</section>", sourceStart);
  const sourceHtml = html.slice(sourceStart, sourceEnd);
  assert.equal((sourceHtml.match(/class="source-card"/g) ?? []).length, 2);
  assert.equal((sourceHtml.match(/访问日期：2026-07-27/g) ?? []).length, 2);
  assert.match(sourceHtml, /ASML/);
  assert.match(sourceHtml, /KLA/);
  assert.match(sourceHtml, /Measuring accuracy — Lithography principles/);
  assert.match(
    sourceHtml,
    /2024 Conflict Minerals Report — Appendix B Product Overview/,
  );
  assert.equal((html.match(/<a\b/gi) ?? []).length, 2);
  assert.doesNotMatch(html, /<button\b|<input\b/i);
  assert.doesNotMatch(
    html,
    /设备详情|厂商详情|控制图|SPC|缺陷分类库|交互式晶圆图|3D|动画|模拟器|数据库|搜索|CMS/,
  );
});

test("keeps metrology and inspection knowledge in its single Markdown source", async () => {
  const [page, contentSource, parser, prebuild] = await Promise.all([
    readFile(
      new URL("../app/metrology-inspection/page.tsx", import.meta.url),
      "utf8",
    ),
    readFile(
      new URL("../content/metrology-inspection.md", import.meta.url),
      "utf8",
    ),
    readFile(
      new URL(
        "../content/metrology-inspection-content.mjs",
        import.meta.url,
      ),
      "utf8",
    ),
    readFile(new URL("../scripts/prebuild.mjs", import.meta.url), "utf8"),
  ]);

  assert.match(page, /metrology-inspection\.md\?raw/);
  assert.match(page, /parseMetrologyInspectionDocument/);
  assert.match(page, /data-observation-branch=\{branch\.kind\}/);
  assert.match(page, /data-evidence-role=\{branch\.roleCode\}/);
  assert.doesNotMatch(
    page,
    /数值是多少、偏差多大|哪里可能存在异常|不会自动修复晶圆|Appendix B Product Overview/,
  );
  assert.match(contentSource, /id: metrology-inspection/);
  assert.match(contentSource, /presentation: parallel/);
  assert.match(contentSource, /roleCode: quantitative_evidence/);
  assert.match(contentSource, /roleCode: anomaly_evidence/);
  assert.match(contentSource, /code: record_compare_support_judgment/);
  assert.match(contentSource, /reviewCode: pending_human_review/);
  assert.equal((contentSource.match(/accessedAt:/g) ?? []).length, 2);
  assert.match(parser, /expectedBranches/);
  assert.match(parser, /expectedBoundaries/);
  assert.match(prebuild, /parseMetrologyInspectionDocument/);
  assert.match(prebuild, /content\/metrology-inspection\.md/);
});

test("renders wafer testing as four ordered states on an intact wafer", async () => {
  const response = await render("/wafer-testing");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /晶圆测试/);
  assert.match(html, /Wafer testing/);
  assert.match(html, /一颗芯片的诞生 \/ 07 晶圆测试/);
  assert.match(html, /概念原型/);
  assert.match(html, /知识待人工审核/);
  assert.match(html, /原型 \/ 待人工审核/);
  assert.match(html, /晶圆尚未切割时/);
  assert.match(html, /晶圆上的裸片/);

  const processStart = html.indexOf('<ol class="wafer-testing-stage-list">');
  const processEnd = html.indexOf("</ol>", processStart);
  assert.notEqual(processStart, -1);
  assert.notEqual(processEnd, -1);
  const processHtml = html.slice(processStart, processEnd);
  const expectedStages = [
    [
      "intactWafer",
      "多颗裸片仍在完整晶圆上",
      "not_contacting",
      "not_applied",
      "unrecorded",
    ],
    [
      "probeContact",
      "探针接触当前裸片",
      "contacting_current_die",
      "not_applied",
      "unrecorded",
    ],
    [
      "electricalTest",
      "施加电信号并读取响应",
      "contacting_current_die",
      "tester_to_die_and_response_back",
      "response_observed",
    ],
    [
      "waferMapRecord",
      "当前结果记录到简化晶圆图",
      "contact_complete",
      "test_complete",
      "recorded_to_simplified_wafer_map",
    ],
  ];
  const positions = expectedStages.map(
    ([kind, title, probeState, signalState, resultState]) => {
      const position = processHtml.indexOf(
        `data-wafer-testing-stage="${kind}"`,
      );
      assert.notEqual(position, -1, `missing wafer testing stage: ${title}`);
      const stageHtml = processHtml.slice(position);
      assert.match(stageHtml, new RegExp(title));
      assert.match(stageHtml, /data-wafer-state="intact_uncut"/);
      assert.match(
        stageHtml,
        new RegExp(`data-probe-state="${probeState}"`),
      );
      assert.match(
        stageHtml,
        new RegExp(`data-signal-state="${signalState}"`),
      );
      assert.match(
        stageHtml,
        new RegExp(`data-result-state="${resultState}"`),
      );
      return position;
    },
  );
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
  assert.equal(
    (processHtml.match(/data-wafer-testing-stage="/g) ?? []).length,
    4,
  );
  assert.equal(
    (processHtml.match(/class="wafer-testing-connector"/g) ?? []).length,
    3,
  );
  assert.match(processHtml, /完整晶圆移动到探针接触位置/);
  assert.match(processHtml, /施加信号并读取响应/);
  assert.match(processHtml, /记录到简化晶圆图/);
  assert.doesNotMatch(processHtml, /data-wafer-state="(?:diced|singulated)"/);

  assert.equal((html.match(/data-map-state="/g) ?? []).length, 16);
  assert.equal((html.match(/data-map-state="current_pass"/g) ?? []).length, 1);
  assert.match(html, /data-map-state="passed"/);
  assert.match(html, /data-map-state="pending"/);
  assert.match(html, /data-map-state="unrecorded"/);
  assert.match(html, /通过当前测试/);
  assert.match(html, /未通过或待处理/);
  assert.match(html, /尚未记录/);
  assert.match(html, /当前记录位置/);

  const expectedBoundaries = [
    "metrology_inspection_vs_electrical_test",
    "before_dicing_and_packaging",
    "final_test_after_packaging",
    "not_full_reliability_guarantee",
    "does_not_auto_fix",
    "not_production_data",
    "not_physical_ink_mark",
    "not_automatic_yield_release_disposition",
  ];
  assert.deepEqual(
    [...html.matchAll(/data-boundary="([^"]+)"/g)].map((match) => match[1]),
    expectedBoundaries,
  );
  assert.match(html, /量测与检查主要取得尺寸、位置、表面或缺陷证据/);
  assert.match(html, /向裸片施加电信号并读取电气响应/);
  assert.match(html, /发生在切割和封装之前/);
  assert.match(html, /成品测试位于封装之后/);
  assert.match(html, /当前通过不等于完整可靠性保证/);
  assert.match(html, /测试结果不会自动修复裸片/);
  assert.match(html, /不是实际生产数据/);
  assert.match(html, /不代表物理墨点标记/);
  assert.match(html, /不是自动良率或处置系统/);

  const sourceStart = html.indexOf('<section class="source-section"');
  const sourceEnd = html.indexOf("</section>", sourceStart);
  const sourceHtml = html.slice(sourceStart, sourceEnd);
  assert.equal((sourceHtml.match(/class="source-card"/g) ?? []).length, 3);
  assert.equal((sourceHtml.match(/访问日期：2026-07-27/g) ?? []).length, 3);
  assert.equal((sourceHtml.match(/href="https:\/\//g) ?? []).length, 3);
  assert.match(sourceHtml, /Advantest/);
  assert.match(sourceHtml, /Intel/);
  assert.match(sourceHtml, /What Is ATE \(Automated Test Equipment\)\?/);
  assert.match(
    sourceHtml,
    /Transistors to Transformations — From Sand to Circuits/,
  );
  assert.equal((html.match(/<a\b/gi) ?? []).length, 3);
  assert.doesNotMatch(html, /<button\b|<input\b|<canvas\b|<svg\b/i);
  assert.doesNotMatch(
    html,
    /href="\/(?:dicing|packaging|final-test|probe-card|tester|wat|cp|ft)/i,
  );
});

test("keeps wafer testing knowledge in its single Markdown source", async () => {
  const [page, contentSource, parser, prebuild] = await Promise.all([
    readFile(new URL("../app/wafer-testing/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../content/wafer-testing.md", import.meta.url), "utf8"),
    readFile(
      new URL("../content/wafer-testing-content.mjs", import.meta.url),
      "utf8",
    ),
    readFile(new URL("../scripts/prebuild.mjs", import.meta.url), "utf8"),
  ]);

  assert.match(page, /wafer-testing\.md\?raw/);
  assert.match(page, /parseWaferTestingDocument/);
  assert.match(page, /data-wafer-testing-stage=\{stage\.kind\}/);
  assert.match(page, /data-signal-state=\{stage\.signalState\}/);
  assert.doesNotMatch(
    page,
    /晶圆测试是在晶圆尚未切割时|探针接触当前裸片|施加电信号并读取响应|不是实际生产数据|Transistors to Transformations/,
  );
  assert.match(contentSource, /id: wafer-testing/);
  assert.match(contentSource, /kind: intactWafer/);
  assert.match(contentSource, /kind: probeContact/);
  assert.match(contentSource, /kind: electricalTest/);
  assert.match(contentSource, /kind: waferMapRecord/);
  assert.match(contentSource, /signalState: tester_to_die_and_response_back/);
  assert.match(
    contentSource,
    /resultState: recorded_to_simplified_wafer_map/,
  );
  assert.match(contentSource, /reviewCode: pending_human_review/);
  assert.equal((contentSource.match(/accessedAt:/g) ?? []).length, 3);
  assert.match(parser, /expectedStages/);
  assert.match(parser, /expectedBoundaries/);
  assert.match(prebuild, /parseWaferTestingDocument/);
  assert.match(prebuild, /content\/wafer-testing\.md/);
});

test("renders the thin-film deposition sample as an ordered add-material handoff", async () => {
  const response = await render("/thin-film-deposition");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /薄膜沉积/);
  assert.match(html, /Thin-film deposition/);
  assert.match(html, /晶圆制造循环 \/ 01 薄膜沉积/);
  assert.match(html, /概念原型/);
  assert.match(html, /知识待人工审核/);
  assert.match(html, /原型 \/ 待人工审核/);
  assert.match(html, /把成膜物质增加到晶圆表面/);
  assert.match(html, /形成一层供后续加工使用的理想化薄层/);
  assert.match(html, /仍需由光刻建立位置选择/);
  assert.match(html, /不代表所有材料、表面和成膜方法/);

  const processStart = html.indexOf('<ol class="deposition-stage-list">');
  const processEnd = html.indexOf("</ol>", processStart);
  assert.notEqual(processStart, -1);
  assert.notEqual(processEnd, -1);
  const processHtml = html.slice(processStart, processEnd);

  const expectedStages = [
    ["readySurface", "待成膜的晶圆表面", "base_only"],
    [
      "materialArrival",
      "成膜物质到达表面",
      "material_approaching_surface",
    ],
    [
      "thinLayer",
      "理想化连续薄层形成",
      "material_added_as_thin_layer",
    ],
    [
      "lithographyHandoff",
      "交给光刻建立位置选择",
      "thin_layer_ready_for_position_selection",
    ],
  ];
  const stagePositions = expectedStages.map(([kind, title, materialState]) => {
    const position = processHtml.indexOf(`data-deposition-stage="${kind}"`);
    assert.notEqual(position, -1, `missing deposition stage: ${title}`);
    const stageHtml = processHtml.slice(position);
    assert.match(stageHtml, new RegExp(title));
    assert.match(stageHtml, new RegExp(`data-material-state="${materialState}"`));
    return position;
  });
  assert.deepEqual(
    stagePositions,
    [...stagePositions].sort((a, b) => a - b),
  );
  assert.equal(
    (processHtml.match(/data-deposition-stage="/g) ?? []).length,
    4,
  );
  assert.equal(
    (processHtml.match(/class="deposition-connector"/g) ?? []).length,
    3,
  );
  assert.match(processHtml, /成膜物质朝晶圆表面到达/);
  assert.match(processHtml, /材料留在表面/);
  assert.match(processHtml, /薄层交给后续光刻建立位置选择/);

  const expectedConceptRoles = [
    "adds_material",
    "thin_layer",
    "selects_positions",
    "removes_material",
    "temporary_photosensitive_mask",
  ];
  assert.deepEqual(
    [...html.matchAll(/data-concept-role="([^"]+)"/g)].map(
      (match) => match[1],
    ),
    expectedConceptRoles,
  );
  assert.match(html, /沉积：向表面增加材料/);
  assert.match(html, /结果：得到待图形化薄层/);
  assert.match(html, /光刻：建立选择位置/);
  assert.match(html, /刻蚀：选择性去除材料/);
  assert.match(html, /光刻胶：临时感光掩蔽层/);
  assert.match(html, /不代表晶圆上的所有功能薄膜/);
  assert.match(html, /图中薄层厚度、颗粒大小和间距均为阅读示意/);
  assert.match(html, /当前页面不定义设备、材料、配方、参数或膜性能指标/);

  const sourceStart = html.indexOf('<section class="source-section"');
  const sourceEnd = html.indexOf("</section>", sourceStart);
  assert.notEqual(sourceStart, -1);
  assert.notEqual(sourceEnd, -1);
  const sourceHtml = html.slice(sourceStart, sourceEnd);
  assert.equal((sourceHtml.match(/class="source-card"/g) ?? []).length, 2);
  assert.equal((sourceHtml.match(/访问日期：2026-07-27/g) ?? []).length, 2);
  assert.equal((sourceHtml.match(/href="https:\/\//g) ?? []).length, 2);
  assert.match(sourceHtml, /ASML/);
  assert.match(sourceHtml, /Occupational Safety and Health Administration/);
  assert.match(sourceHtml, /6 crucial steps in semiconductor manufacturing/);
  assert.match(sourceHtml, /Semiconductor Device Fabrication/);

  assert.equal((html.match(/<a\b/gi) ?? []).length, 2);
  assert.doesNotMatch(html, /<button\b|<input\b/i);
  assert.doesNotMatch(
    html,
    /CVD|PVD|ALD|外延|氧化分类|沉积设备|材料厂商|工艺参数页面|膜厚教学|均匀性教学|台阶覆盖率|应力教学|CMP 入口|退火入口|量测检查入口|3D|动画|粒子模拟|模拟器|数据库|搜索|CMS/,
  );
});

test("keeps thin-film deposition knowledge in its single Markdown source", async () => {
  const [page, contentSource, parser, prebuild] = await Promise.all([
    readFile(
      new URL("../app/thin-film-deposition/page.tsx", import.meta.url),
      "utf8",
    ),
    readFile(
      new URL("../content/thin-film-deposition.md", import.meta.url),
      "utf8",
    ),
    readFile(
      new URL(
        "../content/thin-film-deposition-content.mjs",
        import.meta.url,
      ),
      "utf8",
    ),
    readFile(new URL("../scripts/prebuild.mjs", import.meta.url), "utf8"),
  ]);

  assert.match(page, /thin-film-deposition\.md\?raw/);
  assert.match(page, /parseThinFilmDepositionDocument/);
  assert.match(page, /data-deposition-stage=\{stage\.kind\}/);
  assert.match(page, /data-material-state=\{stage\.materialState\}/);
  assert.doesNotMatch(
    page,
    /把成膜物质增加到晶圆表面|理想化连续薄层形成|沉积：向表面增加材料|光刻：建立选择位置|刻蚀：选择性去除材料|Semiconductor Device Fabrication/,
  );
  assert.match(contentSource, /id: thin-film-deposition/);
  assert.match(contentSource, /kind: readySurface/);
  assert.match(contentSource, /kind: materialArrival/);
  assert.match(contentSource, /kind: thinLayer/);
  assert.match(contentSource, /kind: lithographyHandoff/);
  assert.match(contentSource, /code: adds_material/);
  assert.match(contentSource, /code: selects_positions/);
  assert.match(contentSource, /code: removes_material/);
  assert.match(contentSource, /reviewCode: pending_human_review/);
  assert.equal((contentSource.match(/accessedAt:/g) ?? []).length, 2);
  assert.match(parser, /expectedStages/);
  assert.match(parser, /expectedConcepts/);
  assert.match(prebuild, /parseThinFilmDepositionDocument/);
  assert.match(prebuild, /content\/thin-film-deposition\.md/);
});

test("keeps semantic and visual distinctions in source", async () => {
  const [
    page,
    journeyPage,
    lithographyPage,
    equipmentPage,
    photoresistPage,
    photomaskPage,
    etchingPage,
    cleanupPage,
    implantPage,
    cyclePage,
    lithographyContent,
    equipmentContent,
    photoresistContent,
    photomaskContent,
    etchingContent,
    cleanupContent,
    implantContent,
    cycleContent,
    css,
    layout,
  ] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/chip-birth/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/lithography/page.tsx", import.meta.url), "utf8"),
    readFile(
      new URL("../app/lithography-equipment/page.tsx", import.meta.url),
      "utf8",
    ),
    readFile(new URL("../app/photoresist/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/photomask/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/etching/page.tsx", import.meta.url), "utf8"),
    readFile(
      new URL("../app/resist-removal-cleaning/page.tsx", import.meta.url),
      "utf8",
    ),
    readFile(new URL("../app/ion-implantation/page.tsx", import.meta.url), "utf8"),
    readFile(
      new URL("../app/wafer-fabrication-cycle/page.tsx", import.meta.url),
      "utf8",
    ),
    readFile(new URL("../content/lithography.md", import.meta.url), "utf8"),
    readFile(
      new URL("../content/lithography-equipment.md", import.meta.url),
      "utf8",
    ),
    readFile(new URL("../content/photoresist.md", import.meta.url), "utf8"),
    readFile(new URL("../content/photomask.md", import.meta.url), "utf8"),
    readFile(new URL("../content/etching.md", import.meta.url), "utf8"),
    readFile(
      new URL("../content/resist-removal-cleaning.md", import.meta.url),
      "utf8",
    ),
    readFile(new URL("../content/ion-implantation.md", import.meta.url), "utf8"),
    readFile(
      new URL("../content/wafer-fabrication-cycle.md", import.meta.url),
      "utf8",
    ),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
  ]);

  assert.match(page, /<ol className="main-flow">/);
  assert.match(page, /<section className="support-zone"/);
  assert.match(page, /className="target-chip"/);
  assert.match(page, /aria-label=\{`\$\{system\.title\}支撑/);
  assert.match(css, /\.main-flow\s*\{[^}]*grid-template-columns:\s*repeat\(7/m);
  assert.match(css, /\.support-zone\s*\{[^}]*border:\s*1px dashed/m);
  assert.match(css, /\.flow-node:not\(:last-child\)::after/);
  assert.match(css, /\.target-chip b/);
  assert.match(journeyPage, /<ol className="journey-stages">/);
  assert.match(journeyPage, /href="\/lithography"/);
  assert.match(journeyPage, /href="\/wafer-fabrication-cycle"/);
  assert.match(css, /\.journey-stage:not\(:last-child\)::after/);
  assert.match(lithographyPage, /<ol className="lithography-steps">/);
  assert.match(lithographyPage, /className="resist-layer resist-changed"/);
  assert.match(lithographyPage, /className="resist-layer resist-pattern"/);
  assert.doesNotMatch(lithographyPage, /<svg\b|<canvas\b|<img\b/i);
  assert.match(lithographyPage, /lithography\.md\?raw/);
  assert.match(lithographyPage, /parseLithographyDocument/);
  assert.doesNotMatch(
    lithographyPage,
    /光刻借助掩模版|涂覆光刻胶|控制光与成像|Lithography principles/,
  );
  assert.match(lithographyContent, /id: lithography/);
  assert.match(lithographyContent, /光刻借助掩模版/);
  assert.match(lithographyContent, /kind: equipment/);
  assert.match(lithographyContent, /kind: nextProcess/);
  assert.match(lithographyContent, /reviewCode: pending_human_review/);
  assert.equal((lithographyContent.match(/accessedAt:/g) ?? []).length, 3);
  assert.match(equipmentPage, /lithography-equipment\.md\?raw/);
  assert.match(equipmentPage, /parseLithographyEquipmentDocument/);
  assert.match(equipmentPage, /<ol className="equipment-chain-list">/);
  assert.doesNotMatch(
    equipmentPage,
    /光刻是一项把设计图形|提供曝光所需的光|承载需要转移的设计图形|Lithography principles/,
  );
  assert.match(equipmentContent, /id: lithography-equipment/);
  assert.match(equipmentContent, /kind: lightSource/);
  assert.match(equipmentContent, /kind: waferStageAndResist/);
  assert.match(equipmentContent, /reviewCode: pending_human_review/);
  assert.equal((equipmentContent.match(/accessedAt:/g) ?? []).length, 3);
  assert.match(photoresistPage, /photoresist\.md\?raw/);
  assert.match(photoresistPage, /parsePhotoresistDocument/);
  assert.match(
    photoresistPage,
    /data-photoresist-comparison=\{comparison\.kind\}/,
  );
  assert.doesNotMatch(
    photoresistPage,
    /涂覆在晶圆表面的感光材料|曝光区域去除|曝光区域通常保留|Microfabrication Technology/,
  );
  assert.match(photoresistContent, /id: photoresist/);
  assert.match(photoresistContent, /kind: positive/);
  assert.match(photoresistContent, /kind: negative/);
  assert.match(photoresistContent, /reviewCode: pending_human_review/);
  assert.equal((photoresistContent.match(/accessedAt:/g) ?? []).length, 3);
  assert.match(photomaskPage, /photomask\.md\?raw/);
  assert.match(photomaskPage, /parsePhotomaskDocument/);
  assert.match(photomaskPage, /data-photomask-stage=\{stage\.kind\}/);
  assert.doesNotMatch(
    photomaskPage,
    /曝光环节中的物理图形载体|只有透光位置让光继续传播|Lithography principles/,
  );
  assert.match(photomaskContent, /id: photomask/);
  assert.match(photomaskContent, /kind: designTarget/);
  assert.match(photomaskContent, /kind: maskLayout/);
  assert.match(photomaskContent, /kind: resistExposure/);
  assert.match(photomaskContent, /reviewCode: pending_human_review/);
  assert.equal((photomaskContent.match(/accessedAt:/g) ?? []).length, 3);
  assert.match(etchingPage, /etching\.md\?raw/);
  assert.match(etchingPage, /parseEtchingDocument/);
  assert.match(etchingPage, /data-etching-stage=\{stage\.kind\}/);
  assert.doesNotMatch(
    etchingPage,
    /选择性去除材料的加工过程|胶层开口使 P2 和 P4|Microfabrication — Etch/,
  );
  assert.match(etchingContent, /id: etching/);
  assert.match(etchingContent, /kind: resistPattern/);
  assert.match(etchingContent, /kind: materialExposure/);
  assert.match(etchingContent, /kind: etchDirection/);
  assert.match(etchingContent, /kind: materialResult/);
  assert.match(etchingContent, /reviewCode: pending_human_review/);
  assert.equal((etchingContent.match(/accessedAt:/g) ?? []).length, 2);
  assert.match(etchingPage, /href="\/resist-removal-cleaning"/);
  assert.match(etchingContent, /title: 继续：去胶与清洗/);
  assert.match(cleanupPage, /resist-removal-cleaning\.md\?raw/);
  assert.match(cleanupPage, /parseResistRemovalCleaningDocument/);
  assert.match(cleanupPage, /data-cleanup-stage=\{stage\.kind\}/);
  assert.doesNotMatch(
    cleanupPage,
    /去胶把它从表面移除|已经完成保护使命的光刻胶|Semiconductor Device Fabrication/,
  );
  assert.match(cleanupContent, /id: resist-removal-cleaning/);
  assert.match(cleanupContent, /kind: afterEtch/);
  assert.match(cleanupContent, /kind: afterStrip/);
  assert.match(cleanupContent, /kind: afterClean/);
  assert.match(cleanupContent, /kind: processReady/);
  assert.match(cleanupContent, /reviewCode: pending_human_review/);
  assert.equal((cleanupContent.match(/accessedAt:/g) ?? []).length, 2);
  assert.match(lithographyPage, /href="\/etching"/);
  assert.match(lithographyPage, /href="\/ion-implantation"/);
  assert.doesNotMatch(lithographyPage, /离子注入仍未开放/);
  assert.match(implantPage, /ion-implantation\.md\?raw/);
  assert.match(implantPage, /parseIonImplantationDocument/);
  assert.match(implantPage, /data-ion-stage=\{stage\.kind\}/);
  assert.doesNotMatch(
    implantPage,
    /离子在覆盖区被阻挡|刻蚀去除材料|实际注入后的材料通常还需要退火|From Sand to Silicon/,
  );
  assert.match(implantContent, /id: ion-implantation/);
  assert.match(implantContent, /kind: maskPattern/);
  assert.match(implantContent, /kind: ionPath/);
  assert.match(implantContent, /kind: implantedRegions/);
  assert.match(implantContent, /kind: materialContinuity/);
  assert.match(implantContent, /reviewCode: pending_human_review/);
  assert.equal((implantContent.match(/accessedAt:/g) ?? []).length, 2);
  assert.match(cyclePage, /wafer-fabrication-cycle\.md\?raw/);
  assert.match(cyclePage, /parseWaferFabricationCycleDocument/);
  assert.match(cyclePage, /data-cycle-stage=\{stage\.kind\}/);
  assert.match(cyclePage, /data-cycle-branch=\{branch\.kind\}/);
  assert.match(cyclePage, /data-cycle-loop=/);
  assert.doesNotMatch(
    cyclePage,
    /晶圆制造不是一次完成整个芯片|薄膜沉积|不表示先刻蚀再离子注入|How microchips are made/,
  );
  assert.match(cycleContent, /id: wafer-fabrication-cycle/);
  assert.match(cycleContent, /kind: thinFilm/);
  assert.match(cycleContent, /kind: processingChoice/);
  assert.match(cycleContent, /presentation: parallel/);
  assert.match(cycleContent, /kind: inspection/);
  assert.match(cycleContent, /kind: repeat/);
  assert.match(cycleContent, /from: repeat/);
  assert.match(cycleContent, /to: thinFilm/);
  assert.match(cycleContent, /reviewCode: pending_human_review/);
  assert.equal((cycleContent.match(/accessedAt:/g) ?? []).length, 2);
  assert.match(css, /\.lithography-steps\s*\{[^}]*grid-template-columns/m);
  assert.match(css, /\.lithography-steps > li:not\(:last-child\)::after/);
  assert.match(css, /\.equipment-chain-list\s*\{[^}]*grid-template-columns/m);
  assert.match(
    css,
    /\.equipment-chain-list > li:not\(:last-child\)::after/,
  );
  assert.match(css, /\.resist-comparison-grid\s*\{[^}]*grid-template-columns/m);
  assert.match(css, /\.comparison-result-row \.is-retained/);
  assert.match(css, /\.comparison-result-row \.is-removed/);
  assert.match(css, /\.mapping-position-grid\s*\{[^}]*grid-template-columns/m);
  assert.match(css, /\.mapping-maskLayout \.is-clear/);
  assert.match(css, /\.mapping-maskLayout \.is-opaque/);
  assert.match(css, /\.mapping-resistExposure \.is-exposed/);
  assert.match(css, /\.etching-position-grid\s*\{[^}]*grid-template-columns/m);
  assert.match(css, /\.etching-resistPattern \.is-covered/);
  assert.match(css, /\.etching-resistPattern \.is-opening/);
  assert.match(css, /\.etching-materialResult \.is-retained/);
  assert.match(css, /\.etching-materialResult \.is-removed/);
  assert.match(css, /\.cleanup-position-grid\s*\{[^}]*grid-template-columns/m);
  assert.match(css, /\.cleanup-resist\.is-resistPresent/);
  assert.match(css, /\.cleanup-resist\.is-resistAbsent/);
  assert.match(css, /\.cleanup-residue\.is-residuePresent/);
  assert.match(css, /\.cleanup-residue\.is-residueAbsent/);
  assert.match(css, /\.cleanup-material\.is-retained/);
  assert.match(css, /\.cleanup-material\.is-removed/);
  assert.match(css, /\.implant-position-grid\s*\{[^}]*grid-template-columns/m);
  assert.match(css, /\.implant-mask\.is-covered/);
  assert.match(css, /\.implant-mask\.is-opening/);
  assert.match(css, /\.implant-ion\.is-blocked/);
  assert.match(css, /\.implant-ion\.is-entering/);
  assert.match(css, /\.implant-result\.is-implanted/);
  assert.match(css, /\.implant-material\.is-present/);
  assert.match(css, /\.cycle-stage-list/);
  assert.match(css, /\.cycle-branch-grid\s*\{[^}]*grid-template-columns/m);
  assert.match(css, /\.cycle-connector::before/);
  assert.match(css, /\.cycle-return/);
  assert.match(layout, /<html lang="zh-CN">/);
});

test("keeps only the minimal local vinext worker configuration", async () => {
  const [viteConfig, worker, packageJson] = await Promise.all([
    readFile(new URL("../vite.config.ts", import.meta.url), "utf8"),
    readFile(new URL("../worker/index.ts", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);

  await assert.rejects(access(new URL("../.openai/hosting.json", import.meta.url)));
  await assert.rejects(
    access(new URL("../build/sites-vite-plugin.ts", import.meta.url)),
  );
  await assert.rejects(access(new URL("../dist/.openai/", import.meta.url)));
  await assert.rejects(
    access(new URL("../dist/.openai/hosting.json", import.meta.url)),
  );

  assert.match(worker, /vinext\/server\/app-router-entry/);
  assert.doesNotMatch(worker, /image-optimization|IMAGES|D1Database|R2/);
  assert.doesNotMatch(viteConfig, /hosting\.json|sites\(|d1|r2|database_id/);
  assert.doesNotMatch(packageJson, /"wrangler"\s*:/);
});

test("build uses the content source and rejects incomplete lithography documents", async () => {
  const contentUrl = new URL("../content/lithography.md", import.meta.url);
  const projectUrl = new URL("../", import.meta.url);
  const original = await readFile(contentUrl, "utf8");

  const runBuild = () =>
    spawnSync("npm", ["run", "build"], {
      cwd: projectUrl,
      encoding: "utf8",
      env: process.env,
      maxBuffer: 10 * 1024 * 1024,
    });
  const outputFor = (result) => `${result.stdout ?? ""}\n${result.stderr ?? ""}`;

  try {
    const changedTitle = "光刻内容链路测试";
    const changed = original.replace(
      "  zh: 光刻\n",
      `  zh: ${changedTitle}\n`,
    );
    assert.notEqual(changed, original);
    await writeFile(contentUrl, changed, "utf8");

    const changedBuild = runBuild();
    assert.equal(changedBuild.status, 0, outputFor(changedBuild));
    const changedResponse = await render("/lithography");
    assert.equal(changedResponse.status, 200);
    assert.match(await changedResponse.text(), new RegExp(changedTitle));

    const missingTitle = original.replace("  en: Lithography\n", "");
    assert.notEqual(missingTitle, original);
    await writeFile(contentUrl, missingTitle, "utf8");

    const missingTitleBuild = runBuild();
    assert.notEqual(missingTitleBuild.status, 0);
    assert.match(outputFor(missingTitleBuild), /content\/lithography\.md/);
    assert.match(outputFor(missingTitleBuild), /title\.en is required/);
    await assert.rejects(
      access(new URL("../dist/server/index.js", import.meta.url)),
    );

    const missingSources = original.replace("\nsources:\n", "\nmissingSources:\n");
    assert.notEqual(missingSources, original);
    await writeFile(contentUrl, missingSources, "utf8");

    const missingSourcesBuild = runBuild();
    assert.notEqual(missingSourcesBuild.status, 0);
    assert.match(outputFor(missingSourcesBuild), /content\/lithography\.md/);
    assert.match(outputFor(missingSourcesBuild), /sources is required/);
  } finally {
    await writeFile(contentUrl, original, "utf8");
    const restoredBuild = runBuild();
    assert.equal(restoredBuild.status, 0, outputFor(restoredBuild));
  }
});

test("renders dicing and packaging as five ordered object states", async () => {
  const response = await render("/dicing-packaging");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /切割与封装/);
  assert.match(html, /Dicing &amp; packaging/);
  assert.match(html, /一颗芯片的诞生 \/ 08 切割与封装/);
  assert.match(html, /概念原型/);
  assert.match(html, /知识待人工审核/);
  assert.match(html, /原型 \/ 待人工审核/);
  assert.match(html, /晶圆测试记录对应的目标裸片/);

  const processStart = html.indexOf(
    '<ol class="dicing-packaging-stage-list">',
  );
  const processEnd = html.indexOf("</ol>", processStart);
  assert.notEqual(processStart, -1);
  assert.notEqual(processEnd, -1);
  const processHtml = html.slice(processStart, processEnd);
  const expectedStages = [
    [
      "targetSelection",
      "根据晶圆测试记录识别目标位置",
      "target_position_on_intact_wafer",
      "not_started",
      "not_started",
      "not_started",
      "not_started",
      "not_started",
    ],
    [
      "waferDicing",
      "沿晶圆切割道分离裸片",
      "wafer_during_dicing",
      "along_dicing_streets_to_separate_dies",
      "not_started",
      "not_started",
      "not_started",
      "not_started",
    ],
    [
      "separatedDie",
      "单颗裸片进入固定位置",
      "single_separated_die",
      "die_separated",
      "die_fixed_to_package_carrier",
      "not_started",
      "not_started",
      "not_started",
    ],
    [
      "externalConnection",
      "建立裸片到外部端子的连接",
      "die_fixed_on_package_carrier",
      "complete",
      "die_fixed_to_package_carrier",
      "die_to_package_external_terminals",
      "not_started",
      "not_started",
    ],
    [
      "protectedPackage",
      "形成保护结构，等待成品测试",
      "packaged_device_with_external_connection_and_protection",
      "complete",
      "die_fixed_to_package_carrier",
      "die_to_package_external_terminals",
      "protective_structure_formed",
      "waiting_for_packaged_device_final_test",
    ],
  ];
  const positions = expectedStages.map(
    ([
      kind,
      title,
      objectState,
      dicingState,
      attachmentState,
      connectionState,
      protectionState,
      finalTestState,
    ]) => {
      const position = processHtml.indexOf(
        `data-dicing-packaging-stage="${kind}"`,
      );
      assert.notEqual(
        position,
        -1,
        `missing dicing and packaging stage: ${title}`,
      );
      const stageEnd = processHtml.indexOf(
        'data-dicing-packaging-stage="',
        position + 1,
      );
      const stageHtml = processHtml.slice(
        position,
        stageEnd === -1 ? processHtml.length : stageEnd,
      );
      assert.match(stageHtml, new RegExp(title));
      assert.match(
        stageHtml,
        new RegExp(`data-object-state="${objectState}"`),
      );
      assert.match(
        stageHtml,
        new RegExp(`data-dicing-state="${dicingState}"`),
      );
      assert.match(
        stageHtml,
        new RegExp(`data-attachment-state="${attachmentState}"`),
      );
      assert.match(
        stageHtml,
        new RegExp(`data-connection-state="${connectionState}"`),
      );
      assert.match(
        stageHtml,
        new RegExp(`data-protection-state="${protectionState}"`),
      );
      assert.match(
        stageHtml,
        new RegExp(`data-final-test-state="${finalTestState}"`),
      );
      return position;
    },
  );
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
  assert.equal(
    (processHtml.match(/data-dicing-packaging-stage="/g) ?? []).length,
    5,
  );
  assert.equal(
    (processHtml.match(/class="dicing-packaging-connector"/g) ?? []).length,
    4,
  );
  assert.match(processHtml, /测试记录帮助确定进入后续处理的目标位置/);
  assert.match(processHtml, /沿切割道分离后，得到单颗裸片/);
  assert.match(processHtml, /单颗裸片被固定到基础封装承载结构/);
  assert.match(processHtml, /裸片与外部端子建立通用电气连接/);

  const expectedBoundaries = [
    "wafer_test_guides_selection_not_reliability",
    "dicing_separates_die",
    "packaging_carries_protects_connects",
    "packaging_does_not_repair",
    "neutral_interconnect",
    "final_test_next_stage",
  ];
  assert.deepEqual(
    [...html.matchAll(/data-boundary="([^"]+)"/g)].map((match) => match[1]),
    expectedBoundaries,
  );
  assert.match(html, /当前结果不等于完整可靠性保证/);
  assert.match(html, /切割负责分离裸片/);
  assert.match(html, /封装负责承载、保护和连接/);
  assert.match(html, /封装不会修复裸片/);
  assert.match(html, /不代表引线键合、倒装或其他确定技术/);
  assert.match(html, /不代表已经通过成品测试/);
  assert.match(html, /第 09 阶段/);

  const sourceStart = html.indexOf('<section class="source-section"');
  const sourceEnd = html.indexOf("</section>", sourceStart);
  const sourceHtml = html.slice(sourceStart, sourceEnd);
  assert.equal((sourceHtml.match(/class="source-card"/g) ?? []).length, 2);
  assert.equal((sourceHtml.match(/访问日期：2026-07-27/g) ?? []).length, 2);
  assert.equal((sourceHtml.match(/href="https:\/\//g) ?? []).length, 2);
  assert.match(sourceHtml, /Intel/);
  assert.match(sourceHtml, /Samsung Semiconductor/);
  assert.equal((html.match(/<a\b/gi) ?? []).length, 2);
  assert.doesNotMatch(html, /<button\b|<input\b|<canvas\b|<svg\b/i);
  assert.doesNotMatch(
    html,
    /href="\/(?:final-test|wire-bonding|flip-chip|advanced-packaging|bga|qfn|csp)/i,
  );
});

test("keeps dicing and packaging knowledge in its single Markdown source", async () => {
  const [page, contentSource, parser, prebuild] = await Promise.all([
    readFile(
      new URL("../app/dicing-packaging/page.tsx", import.meta.url),
      "utf8",
    ),
    readFile(
      new URL("../content/dicing-packaging.md", import.meta.url),
      "utf8",
    ),
    readFile(
      new URL("../content/dicing-packaging-content.mjs", import.meta.url),
      "utf8",
    ),
    readFile(new URL("../scripts/prebuild.mjs", import.meta.url), "utf8"),
  ]);

  assert.match(page, /dicing-packaging\.md\?raw/);
  assert.match(page, /parseDicingPackagingDocument/);
  assert.match(page, /data-dicing-packaging-stage=\{stage\.kind\}/);
  assert.match(page, /data-object-state=\{stage\.objectState\}/);
  assert.doesNotMatch(
    page,
    /切割与封装把晶圆测试记录|沿晶圆切割道分离裸片|封装不会修复裸片|Packaging process that protects semiconductors/,
  );
  assert.match(contentSource, /id: dicing-packaging/);
  assert.match(contentSource, /kind: targetSelection/);
  assert.match(contentSource, /kind: waferDicing/);
  assert.match(contentSource, /kind: separatedDie/);
  assert.match(contentSource, /kind: externalConnection/);
  assert.match(contentSource, /kind: protectedPackage/);
  assert.match(
    contentSource,
    /objectState: packaged_device_with_external_connection_and_protection/,
  );
  assert.match(
    contentSource,
    /connectionState: die_to_package_external_terminals/,
  );
  assert.match(contentSource, /reviewCode: pending_human_review/);
  assert.equal((contentSource.match(/accessedAt:/g) ?? []).length, 2);
  assert.match(parser, /expectedStages/);
  assert.match(parser, /expectedBoundaries/);
  assert.match(prebuild, /parseDicingPackagingDocument/);
  assert.match(prebuild, /content\/dicing-packaging\.md/);
});

test("build uses and validates the dicing and packaging content source", async () => {
  const contentUrl = new URL("../content/dicing-packaging.md", import.meta.url);
  const projectUrl = new URL("../", import.meta.url);
  const original = await readFile(contentUrl, "utf8");

  const runBuild = () =>
    spawnSync("npm", ["run", "build"], {
      cwd: projectUrl,
      encoding: "utf8",
      env: process.env,
      maxBuffer: 10 * 1024 * 1024,
    });
  const outputFor = (result) => `${result.stdout ?? ""}\n${result.stderr ?? ""}`;
  const assertInvalidBuild = async (document, errorPattern) => {
    await writeFile(contentUrl, document, "utf8");
    const result = runBuild();
    assert.notEqual(result.status, 0);
    assert.match(outputFor(result), /content\/dicing-packaging\.md/);
    assert.match(outputFor(result), errorPattern);
  };

  try {
    const changedTitle = "切割与封装内容链路测试";
    const changed = original.replace(
      "  zh: 切割与封装\n",
      `  zh: ${changedTitle}\n`,
    );
    assert.notEqual(changed, original);
    await writeFile(contentUrl, changed, "utf8");

    const changedBuild = runBuild();
    assert.equal(changedBuild.status, 0, outputFor(changedBuild));
    const changedResponse = await render("/dicing-packaging");
    assert.equal(changedResponse.status, 200);
    assert.match(await changedResponse.text(), new RegExp(changedTitle));

    await assertInvalidBuild(
      original.replace("  en: Dicing & packaging\n", ""),
      /title\.en is required/,
    );
    await assert.rejects(
      access(new URL("../dist/server/index.js", import.meta.url)),
    );
    await assertInvalidBuild(
      original.replace("    kind: waferDicing\n", "    kind: separatedDie\n"),
      /stages\[1\] must be the ordered waferDicing stage with id 02/,
    );
    await assertInvalidBuild(
      original.replace(
        "    objectState: single_separated_die\n",
        "    objectState: die_fixed_on_package_carrier\n",
      ),
      /stages\[2\]\.objectState must remain "single_separated_die"/,
    );
    await assertInvalidBuild(
      original.replace(
        "    dicingState: die_separated\n",
        "    dicingState: not_separated_before_attachment\n",
      ),
      /stages\[2\]\.dicingState must remain "die_separated"/,
    );
    await assertInvalidBuild(
      original.replace(
        "    connectionState: die_to_package_external_terminals\n",
        "    connectionState: external_terminals_to_unfixed_die\n",
      ),
      /stages\[3\]\.connectionState must remain "die_to_package_external_terminals"/,
    );
    await assertInvalidBuild(
      original.replace(
        "    objectState: die_fixed_on_package_carrier\n    dicingState: complete\n    attachmentState: die_fixed_to_package_carrier\n    connectionState: die_to_package_external_terminals\n    protectionState: not_started\n",
        "    objectState: die_fixed_on_package_carrier\n    dicingState: complete\n    attachmentState: die_fixed_to_package_carrier\n    connectionState: die_to_package_external_terminals\n    protectionState: protective_structure_formed\n",
      ),
      /stages\[3\]\.protectionState must remain "not_started"/,
    );
    await assertInvalidBuild(
      original.replace(
        "    finalTestState: waiting_for_packaged_device_final_test\n",
        "    finalTestState: packaged_device_final_test_passed\n",
      ),
      /stages\[4\]\.finalTestState must remain "waiting_for_packaged_device_final_test"/,
    );
    await assertInvalidBuild(
      original.replace("  code: prototype\n", "  code: reviewed\n"),
      /status\.code must remain "prototype"/,
    );
    await assertInvalidBuild(
      original.replace("\nsources:\n", "\nmissingSources:\n"),
      /sources is required/,
    );

    const samsungSourceStart = original.indexOf(
      "  - organization: Samsung Semiconductor\n",
    );
    const frontMatterEnd = original.lastIndexOf("\n---\n");
    assert.notEqual(samsungSourceStart, -1);
    assert.notEqual(frontMatterEnd, -1);
    const oneSource =
      original.slice(0, samsungSourceStart) + original.slice(frontMatterEnd);
    await assertInvalidBuild(
      oneSource,
      /sources must contain at least two structurally complete sources/,
    );
  } finally {
    await writeFile(contentUrl, original, "utf8");
    const restoredBuild = runBuild();
    assert.equal(restoredBuild.status, 0, outputFor(restoredBuild));
  }
});

test("renders final testing as a packaged-device signal and result sequence", async () => {
  const response = await render("/final-testing");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /成品测试/);
  assert.match(html, /Final testing/);
  assert.match(html, /一颗芯片的诞生 \/ 09 成品测试/);
  assert.match(html, /概念原型/);
  assert.match(html, /知识待人工审核/);
  assert.match(html, /原型 \/ 待人工审核/);
  assert.match(html, /具有外部端子的封装器件/);

  const processStart = html.indexOf(
    '<ol class="final-testing-stage-list">',
  );
  const processEnd = html.indexOf("</ol>", processStart);
  assert.notEqual(processStart, -1);
  assert.notEqual(processEnd, -1);
  const processHtml = html.slice(processStart, processEnd);
  const expectedStages = [
    [
      "packagedDeviceEntry",
      "封装器件进入成品测试",
      "packaged_device_with_external_terminals",
      "not_connected",
      "not_applied",
      "not_observed",
      "unrecorded",
    ],
    [
      "interfaceConnection",
      "外部端子连接测试接口",
      "packaged_device_with_external_terminals",
      "external_terminals_connected_to_test_interface",
      "not_applied",
      "not_observed",
      "unrecorded",
    ],
    [
      "signalExchange",
      "输入信号并返回响应",
      "packaged_device_with_external_terminals",
      "active_test_connection",
      "test_system_to_device_through_external_terminals",
      "device_to_test_system_through_external_terminals",
      "response_observed_not_recorded",
    ],
    [
      "resultRecord",
      "测量响应并记录当前结果",
      "packaged_device_with_external_terminals",
      "test_connection_complete",
      "test_complete",
      "response_measured_and_compared",
      "current_test_result_recorded",
    ],
  ];
  const positions = expectedStages.map(
    ([
      kind,
      title,
      objectState,
      connectionState,
      signalState,
      responseState,
      resultState,
    ]) => {
      const position = processHtml.indexOf(`data-final-testing-stage="${kind}"`);
      assert.notEqual(position, -1, `missing final testing stage: ${title}`);
      const stageEnd = processHtml.indexOf(
        'data-final-testing-stage="',
        position + 1,
      );
      const stageHtml = processHtml.slice(
        position,
        stageEnd === -1 ? processHtml.length : stageEnd,
      );
      assert.match(stageHtml, new RegExp(title));
      assert.match(
        stageHtml,
        new RegExp(`data-object-state="${objectState}"`),
      );
      assert.match(
        stageHtml,
        new RegExp(`data-connection-state="${connectionState}"`),
      );
      assert.match(
        stageHtml,
        new RegExp(`data-signal-state="${signalState}"`),
      );
      assert.match(
        stageHtml,
        new RegExp(`data-response-state="${responseState}"`),
      );
      assert.match(
        stageHtml,
        new RegExp(`data-result-state="${resultState}"`),
      );
      return position;
    },
  );
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
  assert.equal(
    (processHtml.match(/data-final-testing-stage="/g) ?? []).length,
    4,
  );
  assert.equal(
    (processHtml.match(/class="final-testing-connector"/g) ?? []).length,
    3,
  );
  assert.match(processHtml, /封装器件进入成品测试位置/);
  assert.match(processHtml, /外部端子与测试接口建立电气连接/);
  assert.match(processHtml, /测试系统输入信号，器件返回响应/);
  assert.doesNotMatch(
    processHtml,
    /data-object-state="(?:intact_uncut|wafer|bare_die|unpackaged_die)/,
  );
  assert.doesNotMatch(processHtml, /wafer-test-disc|wafer-test-probes/);

  const expectedBoundaries = [
    "post_package_not_wafer_test",
    "electrical_test_not_reliability_validation",
    "result_not_automatic_shipping_approval",
    "not_terminal_device_validation",
    "packaged_object_remains_packaged",
  ];
  assert.deepEqual(
    [...html.matchAll(/data-boundary="([^"]+)"/g)].map((match) => match[1]),
    expectedBoundaries,
  );
  assert.match(html, /与切割前晶圆测试不同/);
  assert.match(html, /不等同于完整可靠性验证/);
  assert.match(html, /形成结果不等于自动获准出货/);
  assert.match(html, /不等同于终端设备验证/);
  assert.match(html, /测试不会把对象变回晶圆/);
  assert.match(html, /不执行自动放行、分档、返工、报废或出货决策/);

  const sourceStart = html.indexOf('<section class="source-section"');
  const sourceEnd = html.indexOf("</section>", sourceStart);
  const sourceHtml = html.slice(sourceStart, sourceEnd);
  assert.equal((sourceHtml.match(/class="source-card"/g) ?? []).length, 2);
  assert.equal((sourceHtml.match(/访问日期：2026-07-27/g) ?? []).length, 2);
  assert.equal((sourceHtml.match(/href="https:\/\//g) ?? []).length, 2);
  assert.match(sourceHtml, /Advantest/);
  assert.match(sourceHtml, /Intel/);
  assert.match(sourceHtml, /What Is ATE \(Automated Test Equipment\)\?/);
  assert.match(sourceHtml, /How Silicon Die Become Chip Packages/);
  assert.equal((html.match(/<a\b/gi) ?? []).length, 2);
  assert.doesNotMatch(html, /<button\b|<input\b|<canvas\b|<svg\b/i);
  assert.doesNotMatch(
    html,
    /href="\/(?:system-integration|reliability|burn-in|binning|ate|handler|socket)/i,
  );
});

test("keeps final testing knowledge in its single Markdown source", async () => {
  const [page, contentSource, parser, prebuild] = await Promise.all([
    readFile(new URL("../app/final-testing/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../content/final-testing.md", import.meta.url), "utf8"),
    readFile(
      new URL("../content/final-testing-content.mjs", import.meta.url),
      "utf8",
    ),
    readFile(new URL("../scripts/prebuild.mjs", import.meta.url), "utf8"),
  ]);

  assert.match(page, /final-testing\.md\?raw/);
  assert.match(page, /parseFinalTestingDocument/);
  assert.match(page, /data-final-testing-stage=\{stage\.kind\}/);
  assert.match(page, /data-signal-state=\{stage\.signalState\}/);
  assert.doesNotMatch(
    page,
    /成品测试从具有外部端子|外部端子连接测试接口|形成结果不等于自动获准出货|How Silicon Die Become Chip Packages/,
  );
  assert.match(contentSource, /id: final-testing/);
  assert.match(contentSource, /kind: packagedDeviceEntry/);
  assert.match(contentSource, /kind: interfaceConnection/);
  assert.match(contentSource, /kind: signalExchange/);
  assert.match(contentSource, /kind: resultRecord/);
  assert.match(
    contentSource,
    /signalState: test_system_to_device_through_external_terminals/,
  );
  assert.match(
    contentSource,
    /responseState: device_to_test_system_through_external_terminals/,
  );
  assert.match(contentSource, /resultState: current_test_result_recorded/);
  assert.match(contentSource, /reviewCode: pending_human_review/);
  assert.equal((contentSource.match(/accessedAt:/g) ?? []).length, 2);
  assert.match(parser, /expectedStages/);
  assert.match(parser, /expectedBoundaries/);
  assert.match(prebuild, /parseFinalTestingDocument/);
  assert.match(prebuild, /content\/final-testing\.md/);
});

test("build uses and validates the final testing content source", async () => {
  const contentUrl = new URL("../content/final-testing.md", import.meta.url);
  const projectUrl = new URL("../", import.meta.url);
  const original = await readFile(contentUrl, "utf8");

  const runBuild = () =>
    spawnSync("npm", ["run", "build"], {
      cwd: projectUrl,
      encoding: "utf8",
      env: process.env,
      maxBuffer: 10 * 1024 * 1024,
    });
  const outputFor = (result) => `${result.stdout ?? ""}\n${result.stderr ?? ""}`;
  const assertInvalidBuild = async (document, errorPattern) => {
    await writeFile(contentUrl, document, "utf8");
    const result = runBuild();
    assert.notEqual(result.status, 0);
    assert.match(outputFor(result), /content\/final-testing\.md/);
    assert.match(outputFor(result), errorPattern);
  };

  try {
    const changedTitle = "成品测试内容链路测试";
    const changed = original.replace(
      "  zh: 成品测试\n",
      `  zh: ${changedTitle}\n`,
    );
    assert.notEqual(changed, original);
    await writeFile(contentUrl, changed, "utf8");

    const changedBuild = runBuild();
    assert.equal(changedBuild.status, 0, outputFor(changedBuild));
    const changedResponse = await render("/final-testing");
    assert.equal(changedResponse.status, 200);
    assert.match(await changedResponse.text(), new RegExp(changedTitle));

    await assertInvalidBuild(
      original.replace("  en: Final testing\n", ""),
      /title\.en is required/,
    );
    await assert.rejects(
      access(new URL("../dist/server/index.js", import.meta.url)),
    );
    await assertInvalidBuild(
      original.replace(
        "    kind: interfaceConnection\n",
        "    kind: signalExchange\n",
      ),
      /stages\[1\] must be the ordered interfaceConnection stage with id 02/,
    );
    await assertInvalidBuild(
      original.replace(
        "    objectState: packaged_device_with_external_terminals\n",
        "    objectState: intact_uncut_wafer\n",
      ),
      /stages\[0\]\.objectState must remain "packaged_device_with_external_terminals"/,
    );
    await assertInvalidBuild(
      original.replace(
        "    connectionState: external_terminals_connected_to_test_interface\n",
        "    connectionState: wafer_probe_contact\n",
      ),
      /stages\[1\]\.connectionState must remain "external_terminals_connected_to_test_interface"/,
    );
    await assertInvalidBuild(
      original.replace(
        "    signalState: test_system_to_device_through_external_terminals\n",
        "    signalState: device_to_test_system_only\n",
      ),
      /stages\[2\]\.signalState must remain "test_system_to_device_through_external_terminals"/,
    );
    await assertInvalidBuild(
      original.replace(
        "    responseState: device_to_test_system_through_external_terminals\n",
        "    responseState: test_system_to_device_through_external_terminals\n",
      ),
      /stages\[2\]\.responseState must remain "device_to_test_system_through_external_terminals"/,
    );
    await assertInvalidBuild(
      original.replace(
        "    resultState: current_test_result_recorded\n",
        "    resultState: automatic_shipping_approved\n",
      ),
      /stages\[3\]\.resultState must remain "current_test_result_recorded"/,
    );
    await assertInvalidBuild(
      original.replace("  code: prototype\n", "  code: reviewed\n"),
      /status\.code must remain "prototype"/,
    );
    await assertInvalidBuild(
      original.replace("\nsources:\n", "\nmissingSources:\n"),
      /sources is required/,
    );

    const intelSourceStart = original.indexOf("  - organization: Intel\n");
    const frontMatterEnd = original.lastIndexOf("\n---\n");
    assert.notEqual(intelSourceStart, -1);
    assert.notEqual(frontMatterEnd, -1);
    const oneSource =
      original.slice(0, intelSourceStart) + original.slice(frontMatterEnd);
    await assertInvalidBuild(
      oneSource,
      /sources must contain at least two structurally complete sources/,
    );
  } finally {
    await writeFile(contentUrl, original, "utf8");
    const restoredBuild = runBuild();
    assert.equal(restoredBuild.status, 0, outputFor(restoredBuild));
  }
});

test("renders system integration as the ten-stage endpoint and four ordered system states", async () => {
  const response = await render("/system-integration");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /芯片进入终端设备/);
  assert.match(html, /System integration/);
  assert.match(html, /一颗芯片的诞生 \/ 10 系统集成/);
  assert.match(html, /十阶段路线终点/);
  assert.match(html, /data-endpoint="ten_stage_route_endpoint"/);
  assert.match(html, /不再提供下一阶段入口/);
  assert.match(html, /概念原型/);
  assert.match(html, /知识待人工审核/);
  assert.match(html, /原型 \/ 待人工审核/);

  const processStart = html.indexOf(
    '<ol class="system-integration-stage-list">',
  );
  const processEnd = html.indexOf("</ol>", processStart);
  assert.notEqual(processStart, -1);
  assert.notEqual(processEnd, -1);
  const processHtml = html.slice(processStart, processEnd);
  const expectedStages = [
    [
      "packagedChipEntry",
      "封装芯片进入系统集成",
      "packaged_chip_entering_system_integration",
      "not_connected",
      "not_supplied",
      "chip_only_not_complete_device",
      "not_formed",
    ],
    [
      "boardModuleConnection",
      "外部端子连接电路板或模组",
      "packaged_chip_on_circuit_board_or_module",
      "external_terminals_to_board_or_module",
      "connection_ready",
      "chip_and_board_or_module_distinct",
      "not_formed",
    ],
    [
      "poweredDataExchange",
      "获得电源和信号并交换数据",
      "packaged_chip_within_hardware_system",
      "active_board_or_module_connection",
      "power_and_necessary_signals_to_chip",
      "chip_exchanges_data_with_other_devices",
      "hardware_capabilities_available",
    ],
    [
      "hardwareSoftwareFunction",
      "软硬件协作呈现终端功能",
      "packaged_chip_as_one_part_of_terminal_system",
      "integrated_hardware_connections",
      "operating_power_signals_and_data",
      "hardware_and_software_cooperate",
      "terminal_function_presented",
    ],
  ];
  const positions = expectedStages.map(
    ([
      kind,
      title,
      objectState,
      connectionState,
      powerSignalState,
      collaborationState,
      functionState,
    ]) => {
      const position = processHtml.indexOf(
        `data-system-integration-stage="${kind}"`,
      );
      assert.notEqual(position, -1, `missing system integration stage: ${title}`);
      const stageEnd = processHtml.indexOf(
        'data-system-integration-stage="',
        position + 1,
      );
      const stageHtml = processHtml.slice(
        position,
        stageEnd === -1 ? processHtml.length : stageEnd,
      );
      assert.match(stageHtml, new RegExp(title));
      assert.match(
        stageHtml,
        new RegExp(`data-object-state="${objectState}"`),
      );
      assert.match(
        stageHtml,
        new RegExp(`data-connection-state="${connectionState}"`),
      );
      assert.match(
        stageHtml,
        new RegExp(`data-power-signal-state="${powerSignalState}"`),
      );
      assert.match(
        stageHtml,
        new RegExp(`data-collaboration-state="${collaborationState}"`),
      );
      assert.match(
        stageHtml,
        new RegExp(`data-function-state="${functionState}"`),
      );
      return position;
    },
  );
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
  assert.equal(
    (processHtml.match(/data-system-integration-stage="/g) ?? []).length,
    4,
  );
  assert.equal(
    (processHtml.match(/class="system-integration-connector"/g) ?? []).length,
    3,
  );
  assert.match(processHtml, /封装芯片进入系统集成位置/);
  assert.match(processHtml, /外部端子连接电路板或模组/);
  assert.match(processHtml, /与其他器件交换数据/);
  assert.match(processHtml, /硬件系统/);
  assert.match(processHtml, /软件/);
  assert.match(processHtml, /终端功能/);
  assert.doesNotMatch(
    processHtml,
    /data-object-state="(?:intact_uncut|wafer|bare_die|unpackaged_die)/,
  );

  const expectedBoundaries = [
    "chip_not_board_or_module",
    "chip_not_complete_terminal_device",
    "final_test_not_system_validation",
    "integration_not_chip_manufacturing",
    "no_system_certification_or_shipping_claim",
  ];
  assert.deepEqual(
    [...html.matchAll(/data-boundary="([^"]+)"/g)].map((match) => match[1]),
    expectedBoundaries,
  );
  assert.match(html, /芯片不等于电路板或模组/);
  assert.match(html, /芯片不等于完整终端设备/);
  assert.match(html, /成品测试不等于系统验证/);
  assert.match(html, /系统集成不是继续制造芯片/);
  assert.match(html, /路线终点不等于认证或出货批准/);
  assert.match(html, /不是完整手机、汽车或服务器/);
  assert.match(html, /不代表完整设备已经通过系统验证、认证或获得出货批准/);

  const sourceStart = html.indexOf('<section class="source-section"');
  const sourceEnd = html.indexOf("</section>", sourceStart);
  const sourceHtml = html.slice(sourceStart, sourceEnd);
  assert.equal((sourceHtml.match(/class="source-card"/g) ?? []).length, 2);
  assert.equal((sourceHtml.match(/访问日期：2026-07-27/g) ?? []).length, 2);
  assert.equal((sourceHtml.match(/href="https:\/\//g) ?? []).length, 2);
  assert.match(sourceHtml, /Intel/);
  assert.match(sourceHtml, /IBM/);
  assert.match(sourceHtml, /How to Choose a Gaming Motherboard/);
  assert.match(sourceHtml, /What is an operating system\?/);
  assert.equal((html.match(/<a\b/gi) ?? []).length, 2);
  assert.doesNotMatch(html, /<button\b|<input\b|<canvas\b|<svg\b/i);
  assert.doesNotMatch(
    html,
    /href="\/(?:application|device|motherboard|module|software|certification|shipping)/i,
  );
});

test("keeps system integration knowledge in its single Markdown source", async () => {
  const [page, contentSource, parser, prebuild] = await Promise.all([
    readFile(
      new URL("../app/system-integration/page.tsx", import.meta.url),
      "utf8",
    ),
    readFile(
      new URL("../content/system-integration.md", import.meta.url),
      "utf8",
    ),
    readFile(
      new URL("../content/system-integration-content.mjs", import.meta.url),
      "utf8",
    ),
    readFile(new URL("../scripts/prebuild.mjs", import.meta.url), "utf8"),
  ]);

  assert.match(page, /system-integration\.md\?raw/);
  assert.match(page, /parseSystemIntegrationDocument/);
  assert.match(page, /data-system-integration-stage=\{stage\.kind\}/);
  assert.match(
    page,
    /data-collaboration-state=\{stage\.collaborationState\}/,
  );
  assert.doesNotMatch(
    page,
    /封装芯片进入终端设备，不是芯片单独变成|外部端子连接电路板或模组|路线终点不等于认证或出货批准|How to Choose a Gaming Motherboard/,
  );
  assert.match(contentSource, /id: system-integration/);
  assert.match(contentSource, /kind: packagedChipEntry/);
  assert.match(contentSource, /kind: boardModuleConnection/);
  assert.match(contentSource, /kind: poweredDataExchange/);
  assert.match(contentSource, /kind: hardwareSoftwareFunction/);
  assert.match(
    contentSource,
    /connectionState: external_terminals_to_board_or_module/,
  );
  assert.match(
    contentSource,
    /powerSignalState: power_and_necessary_signals_to_chip/,
  );
  assert.match(
    contentSource,
    /collaborationState: chip_exchanges_data_with_other_devices/,
  );
  assert.match(
    contentSource,
    /collaborationState: hardware_and_software_cooperate/,
  );
  assert.match(contentSource, /functionState: terminal_function_presented/);
  assert.match(contentSource, /endpoint:\n  code: ten_stage_route_endpoint/);
  assert.match(contentSource, /reviewCode: pending_human_review/);
  assert.equal((contentSource.match(/accessedAt:/g) ?? []).length, 2);
  assert.match(parser, /expectedStages/);
  assert.match(parser, /expectedBoundaries/);
  assert.match(prebuild, /parseSystemIntegrationDocument/);
  assert.match(prebuild, /content\/system-integration\.md/);
});

test("build uses and validates the system integration content source", async () => {
  const contentUrl = new URL("../content/system-integration.md", import.meta.url);
  const projectUrl = new URL("../", import.meta.url);
  const original = await readFile(contentUrl, "utf8");

  const runBuild = () =>
    spawnSync("npm", ["run", "build"], {
      cwd: projectUrl,
      encoding: "utf8",
      env: process.env,
      maxBuffer: 10 * 1024 * 1024,
    });
  const outputFor = (result) => `${result.stdout ?? ""}\n${result.stderr ?? ""}`;
  const assertInvalidBuild = async (document, errorPattern) => {
    await writeFile(contentUrl, document, "utf8");
    const result = runBuild();
    assert.notEqual(result.status, 0);
    assert.match(outputFor(result), /content\/system-integration\.md/);
    assert.match(outputFor(result), errorPattern);
  };

  try {
    const changedTitle = "系统集成内容链路测试";
    const changed = original.replace(
      "  zh: 芯片进入终端设备\n",
      `  zh: ${changedTitle}\n`,
    );
    assert.notEqual(changed, original);
    await writeFile(contentUrl, changed, "utf8");

    const changedBuild = runBuild();
    assert.equal(changedBuild.status, 0, outputFor(changedBuild));
    const changedResponse = await render("/system-integration");
    assert.equal(changedResponse.status, 200);
    assert.match(await changedResponse.text(), new RegExp(changedTitle));

    await assertInvalidBuild(
      original.replace("  en: System integration\n", ""),
      /title\.en is required/,
    );
    await assert.rejects(
      access(new URL("../dist/server/index.js", import.meta.url)),
    );
    await assertInvalidBuild(
      original.replace(
        "    kind: boardModuleConnection\n",
        "    kind: poweredDataExchange\n",
      ),
      /stages\[1\] must be the ordered boardModuleConnection stage with id 02/,
    );
    await assertInvalidBuild(
      original.replace(
        "    objectState: packaged_chip_entering_system_integration\n",
        "    objectState: intact_uncut_wafer\n",
      ),
      /stages\[0\]\.objectState must remain "packaged_chip_entering_system_integration"/,
    );
    await assertInvalidBuild(
      original.replace(
        "    connectionState: external_terminals_to_board_or_module\n",
        "    connectionState: board_or_module_to_external_terminals\n",
      ),
      /stages\[1\]\.connectionState must remain "external_terminals_to_board_or_module"/,
    );
    await assertInvalidBuild(
      original.replace(
        "    powerSignalState: power_and_necessary_signals_to_chip\n",
        "    powerSignalState: chip_generates_all_power_and_signals\n",
      ),
      /stages\[2\]\.powerSignalState must remain "power_and_necessary_signals_to_chip"/,
    );
    await assertInvalidBuild(
      original.replace(
        "    collaborationState: chip_exchanges_data_with_other_devices\n",
        "    collaborationState: chip_operates_alone\n",
      ),
      /stages\[2\]\.collaborationState must remain "chip_exchanges_data_with_other_devices"/,
    );
    await assertInvalidBuild(
      original.replace(
        "    collaborationState: hardware_and_software_cooperate\n",
        "    collaborationState: hardware_only\n",
      ),
      /stages\[3\]\.collaborationState must remain "hardware_and_software_cooperate"/,
    );
    await assertInvalidBuild(
      original.replace(
        "    functionState: terminal_function_presented\n",
        "    functionState: chip_alone_is_complete_device\n",
      ),
      /stages\[3\]\.functionState must remain "terminal_function_presented"/,
    );
    await assertInvalidBuild(
      original.replace(
        "  code: ten_stage_route_endpoint\n",
        "  code: has_next_stage\n",
      ),
      /endpoint\.code must remain "ten_stage_route_endpoint"/,
    );
    await assertInvalidBuild(
      original.replace("  code: prototype\n", "  code: reviewed\n"),
      /status\.code must remain "prototype"/,
    );
    await assertInvalidBuild(
      original.replace("\nsources:\n", "\nmissingSources:\n"),
      /sources is required/,
    );

    const ibmSourceStart = original.indexOf("  - organization: IBM\n");
    const frontMatterEnd = original.lastIndexOf("\n---\n");
    assert.notEqual(ibmSourceStart, -1);
    assert.notEqual(frontMatterEnd, -1);
    const oneSource =
      original.slice(0, ibmSourceStart) + original.slice(frontMatterEnd);
    await assertInvalidBuild(
      oneSource,
      /sources must contain at least two structurally complete sources/,
    );
  } finally {
    await writeFile(contentUrl, original, "utf8");
    const restoredBuild = runBuild();
    assert.equal(restoredBuild.status, 0, outputFor(restoredBuild));
  }
});

test("build uses and validates the lithography equipment content source", async () => {
  const contentUrl = new URL(
    "../content/lithography-equipment.md",
    import.meta.url,
  );
  const projectUrl = new URL("../", import.meta.url);
  const original = await readFile(contentUrl, "utf8");

  const runBuild = () =>
    spawnSync("npm", ["run", "build"], {
      cwd: projectUrl,
      encoding: "utf8",
      env: process.env,
      maxBuffer: 10 * 1024 * 1024,
    });
  const outputFor = (result) => `${result.stdout ?? ""}\n${result.stderr ?? ""}`;
  const assertInvalidBuild = async (document, errorPattern) => {
    await writeFile(contentUrl, document, "utf8");
    const result = runBuild();
    assert.notEqual(result.status, 0);
    assert.match(outputFor(result), /content\/lithography-equipment\.md/);
    assert.match(outputFor(result), errorPattern);
  };

  try {
    const changedTitle = "光刻曝光设备内容链路测试";
    const changed = original.replace(
      "  zh: 光刻曝光设备\n",
      `  zh: ${changedTitle}\n`,
    );
    assert.notEqual(changed, original);
    await writeFile(contentUrl, changed, "utf8");

    const changedBuild = runBuild();
    assert.equal(changedBuild.status, 0, outputFor(changedBuild));
    const changedResponse = await render("/lithography-equipment");
    assert.equal(changedResponse.status, 200);
    assert.match(await changedResponse.text(), new RegExp(changedTitle));

    await assertInvalidBuild(
      original.replace("  en: Lithography exposure system\n", ""),
      /title\.en is required/,
    );
    await assert.rejects(
      access(new URL("../dist/server/index.js", import.meta.url)),
    );

    await assertInvalidBuild(
      original.replace("\nchain:\n", "\nchain: []\nremovedChain:\n"),
      /chain must contain exactly four ordered items/,
    );
    await assertInvalidBuild(
      original.replace("\nstatus:\n", "\nmissingStatus:\n"),
      /status must be an object/,
    );
    await assertInvalidBuild(
      original.replace("\nsources:\n", "\nmissingSources:\n"),
      /sources is required/,
    );
  } finally {
    await writeFile(contentUrl, original, "utf8");
    const restoredBuild = runBuild();
    assert.equal(restoredBuild.status, 0, outputFor(restoredBuild));
  }
});

test("build validates the resist removal and cleaning state invariants", async () => {
  const contentUrl = new URL(
    "../content/resist-removal-cleaning.md",
    import.meta.url,
  );
  const projectUrl = new URL("../", import.meta.url);
  const original = await readFile(contentUrl, "utf8");

  const runBuild = () =>
    spawnSync("npm", ["run", "build"], {
      cwd: projectUrl,
      encoding: "utf8",
      env: process.env,
      maxBuffer: 10 * 1024 * 1024,
    });
  const outputFor = (result) => `${result.stdout ?? ""}\n${result.stderr ?? ""}`;
  const assertInvalidBuild = async (document, errorPattern) => {
    await writeFile(contentUrl, document, "utf8");
    const result = runBuild();
    assert.notEqual(result.status, 0);
    assert.match(outputFor(result), /content\/resist-removal-cleaning\.md/);
    assert.match(outputFor(result), errorPattern);
  };

  try {
    const changedTitle = "去胶清洗内容链路测试";
    const changed = original.replace(
      "  zh: 去胶与清洗\n",
      `  zh: ${changedTitle}\n`,
    );
    assert.notEqual(changed, original);
    await writeFile(contentUrl, changed, "utf8");

    const changedBuild = runBuild();
    assert.equal(changedBuild.status, 0, outputFor(changedBuild));
    const changedResponse = await render("/resist-removal-cleaning");
    assert.equal(changedResponse.status, 200);
    assert.match(await changedResponse.text(), new RegExp(changedTitle));

    await assertInvalidBuild(
      original.replace('  en: "Resist removal & cleaning"\n', ""),
      /title\.en is required/,
    );
    await assert.rejects(
      access(new URL("../dist/server/index.js", import.meta.url)),
    );

    await assertInvalidBuild(
      original.replace("\npositionLabels:\n", "\nmissingPositionLabels:\n"),
      /positionLabels must be an array/,
    );
    await assertInvalidBuild(
      original.replace("\nstages:\n", "\nstages: []\nremovedStages:\n"),
      /stages must contain exactly four ordered cleanup stages/,
    );
    await assertInvalidBuild(
      original.replace("    kind: afterStrip\n", "    kind: afterClean\n"),
      /stages\[1\] must be the ordered afterStrip stage with id 02/,
    );
    await assertInvalidBuild(
      original.replace(
        "    resistStates:\n      - resistAbsent\n      - resistAbsent\n      - resistAbsent\n      - resistAbsent\n      - resistAbsent\n",
        "    resistStates:\n      - resistPresent\n      - resistAbsent\n      - resistAbsent\n      - resistAbsent\n      - resistAbsent\n",
      ),
      /resist mapping mismatch at P1 in afterStrip: all photoresist must be removed/,
    );
    await assertInvalidBuild(
      original.replace(
        "    residueStates:\n      - residueAbsent\n      - residueAbsent\n      - residueAbsent\n      - residueAbsent\n      - residueAbsent\n",
        "    residueStates:\n      - residuePresent\n      - residueAbsent\n      - residueAbsent\n      - residueAbsent\n      - residueAbsent\n",
      ),
      /residue mapping mismatch at P1 after cleaning: all simplified residue must be removed/,
    );
    await assertInvalidBuild(
      original.replace(
        "    materialStates:\n      - retained\n      - removed\n      - retained\n      - removed\n      - retained\n",
        "    materialStates:\n      - retained\n      - retained\n      - retained\n      - removed\n      - retained\n",
      ),
      /material mapping mismatch at P2 in afterEtch: material must remain removed/,
    );
    await assertInvalidBuild(
      original.replace("\nstatus:\n", "\nmissingStatus:\n"),
      /status must be an object/,
    );
    await assertInvalidBuild(
      original.replace("\nsources:\n", "\nmissingSources:\n"),
      /sources is required/,
    );
  } finally {
    await writeFile(contentUrl, original, "utf8");
    const restoredBuild = runBuild();
    assert.equal(restoredBuild.status, 0, outputFor(restoredBuild));
  }
});

test("build validates the ion implantation position invariants", async () => {
  const contentUrl = new URL("../content/ion-implantation.md", import.meta.url);
  const projectUrl = new URL("../", import.meta.url);
  const original = await readFile(contentUrl, "utf8");

  const runBuild = () =>
    spawnSync("npm", ["run", "build"], {
      cwd: projectUrl,
      encoding: "utf8",
      env: process.env,
      maxBuffer: 10 * 1024 * 1024,
    });
  const outputFor = (result) => `${result.stdout ?? ""}\n${result.stderr ?? ""}`;
  const assertInvalidBuild = async (document, errorPattern) => {
    await writeFile(contentUrl, document, "utf8");
    const result = runBuild();
    assert.notEqual(result.status, 0);
    assert.match(outputFor(result), /content\/ion-implantation\.md/);
    assert.match(outputFor(result), errorPattern);
  };

  try {
    const changedTitle = "离子注入内容链路测试";
    const changed = original.replace(
      "  zh: 离子注入\n",
      `  zh: ${changedTitle}\n`,
    );
    assert.notEqual(changed, original);
    await writeFile(contentUrl, changed, "utf8");

    const changedBuild = runBuild();
    assert.equal(changedBuild.status, 0, outputFor(changedBuild));
    const changedResponse = await render("/ion-implantation");
    assert.equal(changedResponse.status, 200);
    assert.match(await changedResponse.text(), new RegExp(changedTitle));

    await assertInvalidBuild(
      original.replace("  en: Ion implantation\n", ""),
      /title\.en is required/,
    );
    await assert.rejects(
      access(new URL("../dist/server/index.js", import.meta.url)),
    );

    await assertInvalidBuild(
      original.replace("\npositionLabels:\n", "\nmissingPositionLabels:\n"),
      /positionLabels must be an array/,
    );
    await assertInvalidBuild(
      original.replace("\nstages:\n", "\nstages: []\nremovedStages:\n"),
      /stages must contain exactly four ordered ion implantation stages/,
    );
    await assertInvalidBuild(
      original.replace(
        "    kind: ionPath\n",
        "    kind: implantedRegions\n",
      ),
      /stages\[1\] must be the ordered ionPath stage with id 02/,
    );
    await assertInvalidBuild(
      original.replace(
        "    maskStates:\n      - covered\n      - opening\n      - covered\n      - opening\n      - covered\n",
        "    maskStates:\n      - covered\n      - covered\n      - covered\n      - opening\n      - covered\n",
      ),
      /mask mapping mismatch at P2 in maskPattern/,
    );
    await assertInvalidBuild(
      original.replace(
        "    ionStates:\n      - blocked\n      - entering\n      - blocked\n      - entering\n      - blocked\n",
        "    ionStates:\n      - blocked\n      - blocked\n      - blocked\n      - entering\n      - blocked\n",
      ),
      /ion mapping mismatch at P2 in ionPath/,
    );
    await assertInvalidBuild(
      original.replace(
        "    implantStates:\n      - unimplanted\n      - implanted\n      - unimplanted\n      - implanted\n      - unimplanted\n",
        "    implantStates:\n      - implanted\n      - implanted\n      - unimplanted\n      - implanted\n      - unimplanted\n",
      ),
      /implant mapping mismatch at P1 in implantedRegions/,
    );
    await assertInvalidBuild(
      original.replace(
        "    implantStates:\n      - unimplanted\n      - implanted\n      - unimplanted\n      - implanted\n      - unimplanted\n",
        "    implantStates:\n      - unimplanted\n      - unimplanted\n      - unimplanted\n      - implanted\n      - unimplanted\n",
      ),
      /implant mapping mismatch at P2 in implantedRegions/,
    );
    await assertInvalidBuild(
      original.replace(
        "    materialStates:\n      - present\n      - present\n      - present\n      - present\n      - present\n",
        "    materialStates:\n      - removed\n      - present\n      - present\n      - present\n      - present\n",
      ),
      /material mapping mismatch at P1 in maskPattern/,
    );
    await assertInvalidBuild(
      original.replace("\nstatus:\n", "\nmissingStatus:\n"),
      /status must be an object/,
    );
    await assertInvalidBuild(
      original.replace("\nsources:\n", "\nmissingSources:\n"),
      /sources is required/,
    );
    await assertInvalidBuild(
      original.replace(
        "\n  - organization: Occupational Safety and Health Administration\n",
        "\nremovedSecondSource:\n  - organization: Occupational Safety and Health Administration\n",
      ),
      /sources must contain at least two structurally complete sources/,
    );
  } finally {
    await writeFile(contentUrl, original, "utf8");
    const restoredBuild = runBuild();
    assert.equal(restoredBuild.status, 0, outputFor(restoredBuild));
  }
});

test("build validates the wafer fabrication cycle structure and link policy", async () => {
  const contentUrl = new URL(
    "../content/wafer-fabrication-cycle.md",
    import.meta.url,
  );
  const projectUrl = new URL("../", import.meta.url);
  const original = await readFile(contentUrl, "utf8");

  const runBuild = () =>
    spawnSync("npm", ["run", "build"], {
      cwd: projectUrl,
      encoding: "utf8",
      env: process.env,
      maxBuffer: 10 * 1024 * 1024,
    });
  const outputFor = (result) => `${result.stdout ?? ""}\n${result.stderr ?? ""}`;
  const assertInvalidBuild = async (document, errorPattern) => {
    await writeFile(contentUrl, document, "utf8");
    const result = runBuild();
    assert.notEqual(result.status, 0);
    assert.match(outputFor(result), /content\/wafer-fabrication-cycle\.md/);
    assert.match(outputFor(result), errorPattern);
  };

  try {
    const changedTitle = "晶圆制造循环内容链路测试";
    const changed = original.replace(
      "  zh: 晶圆制造循环\n",
      `  zh: ${changedTitle}\n`,
    );
    assert.notEqual(changed, original);
    await writeFile(contentUrl, changed, "utf8");

    const changedBuild = runBuild();
    assert.equal(changedBuild.status, 0, outputFor(changedBuild));
    const changedResponse = await render("/wafer-fabrication-cycle");
    assert.equal(changedResponse.status, 200);
    assert.match(await changedResponse.text(), new RegExp(changedTitle));

    await assertInvalidBuild(
      original.replace("  en: Wafer fabrication cycle\n", ""),
      /title\.en is required/,
    );
    await assert.rejects(
      access(new URL("../dist/server/index.js", import.meta.url)),
    );

    await assertInvalidBuild(
      original.replace("\nstages:\n", "\nstages: []\nremovedStages:\n"),
      /stages must contain exactly six ordered wafer fabrication cycle nodes/,
    );
    await assertInvalidBuild(
      original.replace("    kind: thinFilm\n", "    kind: lithography\n"),
      /stages\[0\] must be the ordered thinFilm node with id 01/,
    );
    await assertInvalidBuild(
      original.replace(
        "    presentation: parallel\n",
        "    presentation: sequential\n",
      ),
      /presentation must remain "parallel"; etching and ion implantation must not be serialized/,
    );
    await assertInvalidBuild(
      original.replace(
        "    branches:\n",
        "    removedBranches:\n",
      ),
      /stages\[2\]\.branches must be an array/,
    );
    await assertInvalidBuild(
      original.replace(
        "    target: /lithography\n",
        "    target: /cmp\n",
      ),
      /stages\[1\]\.target must target one of the approved existing pages/,
    );
    await assertInvalidBuild(
      original.replace(
        "    target: /thin-film-deposition\n",
        "    target: /thin-film\n",
      ),
      /stages\[0\]\.target must target one of the approved existing pages/,
    );
    await assertInvalidBuild(
      original.replace(
        "    target: /resist-removal-cleaning\n",
        "    target: /ion-implantation\n",
      ),
      /stages\[3\]\.target must remain "\/resist-removal-cleaning"/,
    );
    await assertInvalidBuild(
      original.replace(
        "    target: /metrology-inspection\n",
        "    target: /lithography\n",
      ),
      /stages\[4\]\.target must remain "\/metrology-inspection"/,
    );
    await assertInvalidBuild(
      original.replace("\nloop:\n", "\nmissingLoop:\n"),
      /loop must be an object/,
    );
    await assertInvalidBuild(
      original.replace("  to: thinFilm\n", "  to: inspection\n"),
      /loop must return from "repeat" to "thinFilm"/,
    );
    await assertInvalidBuild(
      original.replace("\nstatus:\n", "\nmissingStatus:\n"),
      /status must be an object/,
    );
    await assertInvalidBuild(
      original.replace("\nsources:\n", "\nmissingSources:\n"),
      /sources is required/,
    );
    await assertInvalidBuild(
      original.replace(
        "\n  - organization: Intel\n",
        "\nremovedSecondSource:\n  - organization: Intel\n",
      ),
      /sources must contain at least two structurally complete sources/,
    );
  } finally {
    await writeFile(contentUrl, original, "utf8");
    const restoredBuild = runBuild();
    assert.equal(restoredBuild.status, 0, outputFor(restoredBuild));
  }
});

test("build uses and validates the thin-film deposition content source", async () => {
  const contentUrl = new URL(
    "../content/thin-film-deposition.md",
    import.meta.url,
  );
  const projectUrl = new URL("../", import.meta.url);
  const original = await readFile(contentUrl, "utf8");

  const runBuild = () =>
    spawnSync("npm", ["run", "build"], {
      cwd: projectUrl,
      encoding: "utf8",
      env: process.env,
      maxBuffer: 10 * 1024 * 1024,
    });
  const outputFor = (result) => `${result.stdout ?? ""}\n${result.stderr ?? ""}`;
  const assertInvalidBuild = async (document, errorPattern) => {
    await writeFile(contentUrl, document, "utf8");
    const result = runBuild();
    assert.notEqual(result.status, 0);
    assert.match(outputFor(result), /content\/thin-film-deposition\.md/);
    assert.match(outputFor(result), errorPattern);
  };

  try {
    const changedTitle = "薄膜沉积内容链路测试";
    const changed = original.replace(
      "  zh: 薄膜沉积\n",
      `  zh: ${changedTitle}\n`,
    );
    assert.notEqual(changed, original);
    await writeFile(contentUrl, changed, "utf8");

    const changedBuild = runBuild();
    assert.equal(changedBuild.status, 0, outputFor(changedBuild));
    const changedResponse = await render("/thin-film-deposition");
    assert.equal(changedResponse.status, 200);
    assert.match(await changedResponse.text(), new RegExp(changedTitle));

    await assertInvalidBuild(
      original.replace("  en: Thin-film deposition\n", ""),
      /title\.en is required/,
    );
    await assert.rejects(
      access(new URL("../dist/server/index.js", import.meta.url)),
    );

    await assertInvalidBuild(
      original.replace(
        "    kind: readySurface\n",
        "    kind: materialArrival\n",
      ),
      /stages\[0\] must be the ordered readySurface stage with id 01/,
    );
    await assertInvalidBuild(
      original.replace(
        "    materialState: material_added_as_thin_layer\n",
        "    materialState: material_removed_from_surface\n",
      ),
      /stages\[2\]\.materialState must remain "material_added_as_thin_layer"/,
    );
    await assertInvalidBuild(
      original.replace(
        "    code: adds_material\n",
        "    code: removes_material\n",
      ),
      /concepts\.deposition\.code must remain "adds_material"/,
    );
    await assertInvalidBuild(
      original.replace("  code: prototype\n", "  code: reviewed\n"),
      /status\.code must remain "prototype"/,
    );
    await assertInvalidBuild(
      original.replace("\nsources:\n", "\nmissingSources:\n"),
      /sources is required/,
    );
    await assertInvalidBuild(
      original.replace(
        "\n  - organization: Occupational Safety and Health Administration\n",
        "\nremovedSecondSource:\n  - organization: Occupational Safety and Health Administration\n",
      ),
      /sources must contain at least two structurally complete sources/,
    );
  } finally {
    await writeFile(contentUrl, original, "utf8");
    const restoredBuild = runBuild();
    assert.equal(restoredBuild.status, 0, outputFor(restoredBuild));
  }
});

test("build uses and validates the metrology and inspection content source", async () => {
  const contentUrl = new URL(
    "../content/metrology-inspection.md",
    import.meta.url,
  );
  const projectUrl = new URL("../", import.meta.url);
  const original = await readFile(contentUrl, "utf8");

  const runBuild = () =>
    spawnSync("npm", ["run", "build"], {
      cwd: projectUrl,
      encoding: "utf8",
      env: process.env,
      maxBuffer: 10 * 1024 * 1024,
    });
  const outputFor = (result) => `${result.stdout ?? ""}\n${result.stderr ?? ""}`;
  const assertInvalidBuild = async (document, errorPattern) => {
    await writeFile(contentUrl, document, "utf8");
    const result = runBuild();
    assert.notEqual(result.status, 0);
    assert.match(outputFor(result), /content\/metrology-inspection\.md/);
    assert.match(outputFor(result), errorPattern);
  };

  try {
    const changedTitle = "量测与检查内容链路测试";
    const changed = original.replace(
      "  zh: 量测与检查\n",
      `  zh: ${changedTitle}\n`,
    );
    assert.notEqual(changed, original);
    await writeFile(contentUrl, changed, "utf8");

    const changedBuild = runBuild();
    assert.equal(changedBuild.status, 0, outputFor(changedBuild));
    const changedResponse = await render("/metrology-inspection");
    assert.equal(changedResponse.status, 200);
    assert.match(await changedResponse.text(), new RegExp(changedTitle));

    await assertInvalidBuild(
      original.replace("  en: Metrology & inspection\n", ""),
      /title\.en is required/,
    );
    await assert.rejects(
      access(new URL("../dist/server/index.js", import.meta.url)),
    );
    await assertInvalidBuild(
      original.replace("\nbranches:\n", "\nbranches: []\nremovedBranches:\n"),
      /branches must contain exactly the parallel metrology and inspection branches/,
    );
    await assertInvalidBuild(
      original.replace(
        "  presentation: parallel\n",
        "  presentation: sequential\n",
      ),
      /split\.presentation must remain "parallel"; metrology and inspection must not be serialized/,
    );
    await assertInvalidBuild(
      original.replace(
        "    roleCode: quantitative_evidence\n",
        "    roleCode: anomaly_evidence\n",
      ),
      /branches\[0\]\.roleCode must remain "quantitative_evidence"/,
    );
    await assertInvalidBuild(
      original.replace(
        "    roleCode: anomaly_evidence\n",
        "    roleCode: quantitative_evidence\n",
      ),
      /branches\[1\]\.roleCode must remain "anomaly_evidence"/,
    );
    await assertInvalidBuild(
      original.replace(
        "  code: record_compare_support_judgment\n",
        "  code: automatic_release_decision\n",
      ),
      /convergence\.code must remain "record_compare_support_judgment"/,
    );
    await assertInvalidBuild(
      original.replace("  code: prototype\n", "  code: reviewed\n"),
      /status\.code must remain "prototype"/,
    );
    await assertInvalidBuild(
      original.replace("\nsources:\n", "\nmissingSources:\n"),
      /sources is required/,
    );
    await assertInvalidBuild(
      original.replace(
        "\n  - organization: KLA\n",
        "\nremovedSecondSource:\n  - organization: KLA\n",
      ),
      /sources must contain at least two structurally complete sources/,
    );
  } finally {
    await writeFile(contentUrl, original, "utf8");
    const restoredBuild = runBuild();
    assert.equal(restoredBuild.status, 0, outputFor(restoredBuild));
  }
});

test("build uses and validates the wafer testing content source", async () => {
  const contentUrl = new URL("../content/wafer-testing.md", import.meta.url);
  const projectUrl = new URL("../", import.meta.url);
  const original = await readFile(contentUrl, "utf8");

  const runBuild = () =>
    spawnSync("npm", ["run", "build"], {
      cwd: projectUrl,
      encoding: "utf8",
      env: process.env,
      maxBuffer: 10 * 1024 * 1024,
    });
  const outputFor = (result) => `${result.stdout ?? ""}\n${result.stderr ?? ""}`;
  const assertInvalidBuild = async (document, errorPattern) => {
    await writeFile(contentUrl, document, "utf8");
    const result = runBuild();
    assert.notEqual(result.status, 0);
    assert.match(outputFor(result), /content\/wafer-testing\.md/);
    assert.match(outputFor(result), errorPattern);
  };

  try {
    const changedTitle = "晶圆测试内容链路测试";
    const changed = original.replace(
      "  zh: 晶圆测试\n",
      `  zh: ${changedTitle}\n`,
    );
    assert.notEqual(changed, original);
    await writeFile(contentUrl, changed, "utf8");

    const changedBuild = runBuild();
    assert.equal(changedBuild.status, 0, outputFor(changedBuild));
    const changedResponse = await render("/wafer-testing");
    assert.equal(changedResponse.status, 200);
    assert.match(await changedResponse.text(), new RegExp(changedTitle));

    await assertInvalidBuild(
      original.replace("  en: Wafer testing\n", ""),
      /title\.en is required/,
    );
    await assert.rejects(
      access(new URL("../dist/server/index.js", import.meta.url)),
    );
    await assertInvalidBuild(
      original.replace("    kind: probeContact\n", "    kind: electricalTest\n"),
      /stages\[1\] must be the ordered probeContact stage with id 02/,
    );
    await assertInvalidBuild(
      original.replace(
        "    waferState: intact_uncut\n",
        "    waferState: diced_individual_dies\n",
      ),
      /stages\[0\]\.waferState must remain "intact_uncut"/,
    );
    await assertInvalidBuild(
      original.replace(
        "    probeState: contacting_current_die\n",
        "    probeState: not_contacting\n",
      ),
      /stages\[1\]\.probeState must remain "contacting_current_die"/,
    );
    await assertInvalidBuild(
      original.replace(
        "    signalState: tester_to_die_and_response_back\n",
        "    signalState: die_to_tester_only\n",
      ),
      /stages\[2\]\.signalState must remain "tester_to_die_and_response_back"/,
    );
    await assertInvalidBuild(
      original.replace(
        "    resultState: recorded_to_simplified_wafer_map\n",
        "    resultState: automatic_release_decision\n",
      ),
      /stages\[3\]\.resultState must remain "recorded_to_simplified_wafer_map"/,
    );
    await assertInvalidBuild(
      original.replace("    - current_pass\n", "    - passed\n"),
      /waferMap\.cells must contain exactly one current_pass result location/,
    );
    await assertInvalidBuild(
      original.replace(
        "  - code: before_dicing_and_packaging\n",
        "  - code: after_dicing_and_packaging\n",
      ),
      /boundaries\[1\]\.code must remain "before_dicing_and_packaging"/,
    );
    await assertInvalidBuild(
      original.replace("  code: prototype\n", "  code: reviewed\n"),
      /status\.code must remain "prototype"/,
    );
    await assertInvalidBuild(
      original.replace("\nsources:\n", "\nmissingSources:\n"),
      /sources is required/,
    );

    const intelSourceStart = original.indexOf("  - organization: Intel\n");
    assert.notEqual(intelSourceStart, -1);
    const oneSource =
      original.slice(0, original.indexOf("sources:\n") + "sources:\n".length) +
      original.slice(intelSourceStart);
    await assertInvalidBuild(
      oneSource,
      /sources must contain at least two structurally complete sources/,
    );
  } finally {
    await writeFile(contentUrl, original, "utf8");
    const restoredBuild = runBuild();
    assert.equal(restoredBuild.status, 0, outputFor(restoredBuild));
  }
});

test("build uses and validates the photoresist comparison content source", async () => {
  const contentUrl = new URL("../content/photoresist.md", import.meta.url);
  const projectUrl = new URL("../", import.meta.url);
  const original = await readFile(contentUrl, "utf8");

  const runBuild = () =>
    spawnSync("npm", ["run", "build"], {
      cwd: projectUrl,
      encoding: "utf8",
      env: process.env,
      maxBuffer: 10 * 1024 * 1024,
    });
  const outputFor = (result) => `${result.stdout ?? ""}\n${result.stderr ?? ""}`;
  const assertInvalidBuild = async (document, errorPattern) => {
    await writeFile(contentUrl, document, "utf8");
    const result = runBuild();
    assert.notEqual(result.status, 0);
    assert.match(outputFor(result), /content\/photoresist\.md/);
    assert.match(outputFor(result), errorPattern);
  };

  try {
    const changedTitle = "光刻胶内容链路测试";
    const changed = original.replace(
      "  zh: 光刻胶\n",
      `  zh: ${changedTitle}\n`,
    );
    assert.notEqual(changed, original);
    await writeFile(contentUrl, changed, "utf8");

    const changedBuild = runBuild();
    assert.equal(changedBuild.status, 0, outputFor(changedBuild));
    const changedResponse = await render("/photoresist");
    assert.equal(changedResponse.status, 200);
    assert.match(await changedResponse.text(), new RegExp(changedTitle));

    await assertInvalidBuild(
      original.replace("  en: Photoresist\n", ""),
      /title\.en is required/,
    );
    await assert.rejects(
      access(new URL("../dist/server/index.js", import.meta.url)),
    );

    await assertInvalidBuild(
      original.replace("\ncomparisons:\n", "\ncomparisons: []\nremovedComparisons:\n"),
      /comparisons must contain exactly positive and negative photoresist/,
    );
    await assertInvalidBuild(
      original.replace(
        "    results:\n      - retained\n      - removed\n      - retained\n      - removed\n      - retained\n",
        "    results:\n      - removed\n      - retained\n      - removed\n      - retained\n      - removed\n",
      ),
      /wrong retention\/removal direction for positive photoresist/,
    );
    await assertInvalidBuild(
      original.replace("    results:\n", "    missingResults:\n"),
      /comparisons\[0\]\.results must be an array/,
    );
    await assertInvalidBuild(
      original.replace("\nstatus:\n", "\nmissingStatus:\n"),
      /status must be an object/,
    );
    await assertInvalidBuild(
      original.replace("\nsources:\n", "\nmissingSources:\n"),
      /sources is required/,
    );
  } finally {
    await writeFile(contentUrl, original, "utf8");
    const restoredBuild = runBuild();
    assert.equal(restoredBuild.status, 0, outputFor(restoredBuild));
  }
});

test("build uses and validates the photomask position mapping content source", async () => {
  const contentUrl = new URL("../content/photomask.md", import.meta.url);
  const projectUrl = new URL("../", import.meta.url);
  const original = await readFile(contentUrl, "utf8");

  const runBuild = () =>
    spawnSync("npm", ["run", "build"], {
      cwd: projectUrl,
      encoding: "utf8",
      env: process.env,
      maxBuffer: 10 * 1024 * 1024,
    });
  const outputFor = (result) => `${result.stdout ?? ""}\n${result.stderr ?? ""}`;
  const assertInvalidBuild = async (document, errorPattern) => {
    await writeFile(contentUrl, document, "utf8");
    const result = runBuild();
    assert.notEqual(result.status, 0);
    assert.match(outputFor(result), /content\/photomask\.md/);
    assert.match(outputFor(result), errorPattern);
  };

  try {
    const changedTitle = "掩模版内容链路测试";
    const changed = original.replace(
      "  zh: 掩模 / 掩模版\n",
      `  zh: ${changedTitle}\n`,
    );
    assert.notEqual(changed, original);
    await writeFile(contentUrl, changed, "utf8");

    const changedBuild = runBuild();
    assert.equal(changedBuild.status, 0, outputFor(changedBuild));
    const changedResponse = await render("/photomask");
    assert.equal(changedResponse.status, 200);
    assert.match(await changedResponse.text(), new RegExp(changedTitle));

    await assertInvalidBuild(
      original.replace("  en: Photomask / Reticle\n", ""),
      /title\.en is required/,
    );
    await assert.rejects(
      access(new URL("../dist/server/index.js", import.meta.url)),
    );

    await assertInvalidBuild(
      original.replace("\npositionLabels:\n", "\nmissingPositionLabels:\n"),
      /positionLabels must be an array/,
    );
    await assertInvalidBuild(
      original.replace("\nstages:\n", "\nstages: []\nremovedStages:\n"),
      /stages must contain exactly four ordered mapping stages/,
    );
    await assertInvalidBuild(
      original.replace(
        "    states:\n      - opaque\n      - clear\n      - opaque\n      - clear\n      - opaque\n",
        "    states:\n      - clear\n      - clear\n      - opaque\n      - clear\n      - opaque\n",
      ),
      /mapping mismatch at P1: design target positions must map to clear mask positions/,
    );
    await assertInvalidBuild(
      original.replace(
        "    states:\n      - unexposed\n      - exposed\n      - unexposed\n      - exposed\n      - unexposed\n",
        "    states:\n      - unexposed\n      - unexposed\n      - unexposed\n      - exposed\n      - unexposed\n",
      ),
      /mapping mismatch at P2: passed light positions must match photoresist exposure positions/,
    );
    await assertInvalidBuild(
      original.replace("\nstatus:\n", "\nmissingStatus:\n"),
      /status must be an object/,
    );
    await assertInvalidBuild(
      original.replace("\nsources:\n", "\nmissingSources:\n"),
      /sources is required/,
    );
  } finally {
    await writeFile(contentUrl, original, "utf8");
    const restoredBuild = runBuild();
    assert.equal(restoredBuild.status, 0, outputFor(restoredBuild));
  }
});

test("build uses and validates the etching cross-section content source", async () => {
  const contentUrl = new URL("../content/etching.md", import.meta.url);
  const projectUrl = new URL("../", import.meta.url);
  const original = await readFile(contentUrl, "utf8");

  const runBuild = () =>
    spawnSync("npm", ["run", "build"], {
      cwd: projectUrl,
      encoding: "utf8",
      env: process.env,
      maxBuffer: 10 * 1024 * 1024,
    });
  const outputFor = (result) => `${result.stdout ?? ""}\n${result.stderr ?? ""}`;
  const assertInvalidBuild = async (document, errorPattern) => {
    await writeFile(contentUrl, document, "utf8");
    const result = runBuild();
    assert.notEqual(result.status, 0);
    assert.match(outputFor(result), /content\/etching\.md/);
    assert.match(outputFor(result), errorPattern);
  };

  try {
    const changedTitle = "刻蚀内容链路测试";
    const changed = original.replace(
      "  zh: 刻蚀\n",
      `  zh: ${changedTitle}\n`,
    );
    assert.notEqual(changed, original);
    await writeFile(contentUrl, changed, "utf8");

    const changedBuild = runBuild();
    assert.equal(changedBuild.status, 0, outputFor(changedBuild));
    const changedResponse = await render("/etching");
    assert.equal(changedResponse.status, 200);
    assert.match(await changedResponse.text(), new RegExp(changedTitle));

    await assertInvalidBuild(
      original.replace("  en: Etching\n", ""),
      /title\.en is required/,
    );
    await assert.rejects(
      access(new URL("../dist/server/index.js", import.meta.url)),
    );

    await assertInvalidBuild(
      original.replace("\npositionLabels:\n", "\nmissingPositionLabels:\n"),
      /positionLabels must be an array/,
    );
    await assertInvalidBuild(
      original.replace("\nstages:\n", "\nstages: []\nremovedStages:\n"),
      /stages must contain exactly four ordered cross-section mapping stages/,
    );
    await assertInvalidBuild(
      original.replace(
        "    states:\n      - protected\n      - exposed\n      - protected\n      - exposed\n      - protected\n",
        "    states:\n      - exposed\n      - exposed\n      - protected\n      - exposed\n      - protected\n",
      ),
      /mapping mismatch at P1: photoresist openings must match exposed material positions/,
    );
    await assertInvalidBuild(
      original.replace(
        "    states:\n      - retained\n      - removed\n      - retained\n      - removed\n      - retained\n",
        "    states:\n      - retained\n      - retained\n      - retained\n      - removed\n      - retained\n",
      ),
      /mapping mismatch at P2: etch direction positions must match removed material positions/,
    );
    await assertInvalidBuild(
      original.replace("\nstatus:\n", "\nmissingStatus:\n"),
      /status must be an object/,
    );
    await assertInvalidBuild(
      original.replace("\nnextStep:\n", "\nmissingNextStep:\n"),
      /nextStep must be an object/,
    );
    await assertInvalidBuild(
      original.replace("\nsources:\n", "\nmissingSources:\n"),
      /sources is required/,
    );
  } finally {
    await writeFile(contentUrl, original, "utf8");
    const restoredBuild = runBuild();
    assert.equal(restoredBuild.status, 0, outputFor(restoredBuild));
  }
});
