// Build the 10-slide deck for the DuckDB tool presentation.
// Run: node build_slides.js  (writes DuckDB_Presentation.pptx)

const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const {
  FaServer, FaDatabase, FaFileCsv, FaFileCode, FaTable,
  FaBolt, FaCubes, FaProjectDiagram, FaPython, FaDocker,
  FaCheckCircle, FaTerminal, FaGithub, FaBookOpen, FaLink,
  FaBullseye, FaCog, FaPlug, FaLayerGroup,
} = require("react-icons/fa");

// --- Palette --------------------------------------------------------------
const C = {
  dark:    "1E2127",   // charcoal background
  darkAlt: "2A2D35",   // card on dark
  light:   "FAFAFA",   // off-white background
  card:    "FFFFFF",
  border:  "E2E2E5",
  text:    "1E2127",
  muted:   "64748B",
  accent:  "F0BB00",   // DuckDB yellow
  accent2: "0D6B7D",   // teal — secondary
  green:   "10B981",
};

// --- Icon helper ----------------------------------------------------------
function iconSvg(IconComponent, color = "#1E2127", size = 256) {
  return ReactDOMServer.renderToStaticMarkup(
    React.createElement(IconComponent, { color, size: String(size) })
  );
}
async function iconPng(IconComponent, color, size = 256) {
  const svg = iconSvg(IconComponent, color, size);
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}

// Convenience text shortcuts
const T = (s, opts) => ({ text: s, options: opts || {} });

(async () => {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";    // 13.3 x 7.5
  pres.author = "Osmancan Cetin";
  pres.title  = "DuckDB — Applied Data Engineering";

  const W = 13.3, H = 7.5;

  // pre-render icons we will reuse
  const iconWhite     = (Comp) => iconPng(Comp, "#FFFFFF", 256);
  const iconDark      = (Comp) => iconPng(Comp, "#1E2127", 256);
  const iconAccent    = (Comp) => iconPng(Comp, "#F0BB00", 256);
  const iconTeal      = (Comp) => iconPng(Comp, "#0D6B7D", 256);

  // =========================================================
  //  SLIDE 1 — COVER
  // =========================================================
  {
    const s = pres.addSlide();
    s.background = { color: C.dark };

    // accent yellow square in top-left as a motif
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.7, y: 0.7, w: 0.45, h: 0.45,
      fill: { color: C.accent }, line: { color: C.accent, width: 0 },
    });
    s.addText("YZV 322E · APPLIED DATA ENGINEERING", {
      x: 1.3, y: 0.7, w: 10, h: 0.45,
      fontSize: 13, fontFace: "Calibri", color: "9A9DA5", bold: true,
      charSpacing: 4, valign: "middle", margin: 0,
    });

    // BIG title
    s.addText("DuckDB", {
      x: 0.7, y: 2.2, w: 12, h: 1.6,
      fontSize: 100, fontFace: "Georgia", color: C.accent, bold: true,
      margin: 0,
    });

    s.addText("An embedded analytical engine for modern data pipelines", {
      x: 0.75, y: 3.85, w: 12, h: 0.7,
      fontSize: 24, fontFace: "Calibri", color: "E5E5EA", italic: true,
      margin: 0,
    });

    // thin yellow rule
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.75, y: 5.15, w: 1.6, h: 0.05,
      fill: { color: C.accent }, line: { color: C.accent, width: 0 },
    });

    // presenter info block
    s.addText([
      T("Osmancan Çetin",        { fontSize: 22, color: "FFFFFF", bold: true, breakLine: true }),
      T("Student ID 150230728",  { fontSize: 16, color: "B5B7BD", breakLine: true }),
      T(" ",                     { fontSize: 8,  breakLine: true }),
      T("Individual Tool Presentation", { fontSize: 14, color: "B5B7BD", breakLine: true }),
      T("İstanbul Technical University · 1 May 2026", { fontSize: 14, color: "B5B7BD" }),
    ], { x: 0.75, y: 5.4, w: 12, h: 1.7, fontFace: "Calibri", margin: 0 });

    // bottom-right footer
    s.addText("Spring 2026 · Dr. Mehmet Tunçel", {
      x: W - 4.5, y: H - 0.55, w: 4.2, h: 0.35,
      fontSize: 11, color: "8A8D95", fontFace: "Calibri", align: "right",
    });
  }

  // =========================================================
  //  SLIDE 2 — WHAT IS IT?
  // =========================================================
  {
    const s = pres.addSlide();
    s.background = { color: C.light };

    // page label
    s.addText("01 / 10", {
      x: W - 1.3, y: 0.45, w: 1, h: 0.3,
      fontSize: 11, color: C.muted, align: "right", fontFace: "Calibri",
    });

    s.addText("What is DuckDB?", {
      x: 0.7, y: 0.6, w: 12, h: 0.9,
      fontSize: 40, fontFace: "Georgia", color: C.text, bold: true, margin: 0,
    });
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.7, y: 1.55, w: 0.7, h: 0.06,
      fill: { color: C.accent }, line: { color: C.accent, width: 0 },
    });

    // big definition paragraph
    s.addText(
      "An in-process, columnar OLAP database engine — \"SQLite for analytics.\" " +
      "It runs inside your Python process with no server or daemon, " +
      "queries Parquet, CSV, and JSON files natively, and can attach " +
      "remote PostgreSQL databases through extensions.",
      {
        x: 0.7, y: 2.0, w: 12, h: 1.6,
        fontSize: 20, fontFace: "Calibri", color: C.text, margin: 0,
      }
    );

    // four metadata cards
    const card = async (x, label, value, IconComp) => {
      s.addShape(pres.shapes.RECTANGLE, {
        x, y: 4.3, w: 2.85, h: 2.4,
        fill: { color: C.card },
        line: { color: C.border, width: 1 },
      });
      // accent strip on top
      s.addShape(pres.shapes.RECTANGLE, {
        x, y: 4.3, w: 2.85, h: 0.12,
        fill: { color: C.accent }, line: { color: C.accent, width: 0 },
      });
      s.addImage({ data: await iconAccent(IconComp), x: x + 0.3, y: 4.6, w: 0.55, h: 0.55 });
      s.addText(label, {
        x: x + 0.3, y: 5.3, w: 2.4, h: 0.3,
        fontSize: 11, color: C.muted, charSpacing: 3, bold: true,
        fontFace: "Calibri", margin: 0,
      });
      s.addText(value, {
        x: x + 0.3, y: 5.6, w: 2.4, h: 1.0,
        fontSize: 22, color: C.text, bold: true, fontFace: "Calibri", margin: 0,
      });
    };
    await card(0.7,  "RELEASED",   "2019",          FaBolt);
    await card(3.85, "MAINTAINER", "DuckDB Labs\n(CWI Amsterdam)", FaCubes);
    await card(7.0,  "LICENSE",    "MIT",           FaCheckCircle);
    await card(10.15, "MODEL",     "In-process\ncolumnar OLAP", FaServer);
  }

  // =========================================================
  //  SLIDE 3 — PROBLEM & ALTERNATIVES (combines slides 3-4)
  // =========================================================
  {
    const s = pres.addSlide();
    s.background = { color: C.light };

    s.addText("02 / 10", {
      x: W - 1.3, y: 0.45, w: 1, h: 0.3,
      fontSize: 11, color: C.muted, align: "right", fontFace: "Calibri",
    });

    s.addText("The gap DuckDB fills", {
      x: 0.7, y: 0.6, w: 12, h: 0.9,
      fontSize: 36, fontFace: "Georgia", color: C.text, bold: true, margin: 0,
    });
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.7, y: 1.55, w: 0.7, h: 0.06,
      fill: { color: C.accent }, line: { color: C.accent, width: 0 },
    });

    s.addText(
      "Before DuckDB, local analytics on file-based data forced you to choose " +
      "between three imperfect tools. DuckDB closes that gap by combining the " +
      "embedding model of SQLite with the columnar engine of a real OLAP database.",
      {
        x: 0.7, y: 2.0, w: 12, h: 1.0,
        fontSize: 16, fontFace: "Calibri", color: C.muted, margin: 0,
      }
    );

    // Comparison table
    const tableData = [
      [
        { text: "Tool",         options: { bold: true, color: "FFFFFF", fill: { color: C.dark }, align: "left" } },
        { text: "Workload",     options: { bold: true, color: "FFFFFF", fill: { color: C.dark } } },
        { text: "Storage model",options: { bold: true, color: "FFFFFF", fill: { color: C.dark } } },
        { text: "Deployment",   options: { bold: true, color: "FFFFFF", fill: { color: C.dark } } },
        { text: "Multi-thread", options: { bold: true, color: "FFFFFF", fill: { color: C.dark } } },
      ],
      ["SQLite",     "OLTP",                    "Row-store",   "In-process",        "No"],
      ["PostgreSQL", "OLTP / mixed",            "Row-store",   "Client-server",     "Per-connection"],
      ["Pandas",     "Ad-hoc analytics",        "In-memory df","Python lib",        "Single-thread*"],
      [
        { text: "DuckDB",          options: { bold: true, fill: { color: "FFF6D9" } } },
        { text: "OLAP / analytics",options: { fill: { color: "FFF6D9" } } },
        { text: "Columnar",        options: { fill: { color: "FFF6D9" } } },
        { text: "In-process",      options: { fill: { color: "FFF6D9" } } },
        { text: "Yes (vectorised)",options: { fill: { color: "FFF6D9" }, bold: true, color: C.accent2 } },
      ],
    ];

    s.addTable(tableData, {
      x: 0.7, y: 3.4, w: 11.9, h: 2.8,
      colW: [2.1, 2.7, 2.5, 2.5, 2.1],
      rowH: 0.55,
      fontFace: "Calibri", fontSize: 14, color: C.text,
      border: { type: "solid", pt: 1, color: C.border },
      align: "left", valign: "middle",
    });

    s.addText("* mostly; some operations release the GIL but the API model is single-threaded.", {
      x: 0.7, y: 6.6, w: 12, h: 0.3,
      fontSize: 11, color: C.muted, italic: true, fontFace: "Calibri",
    });
  }

  // =========================================================
  //  SLIDE 4 — USE CASES
  // =========================================================
  {
    const s = pres.addSlide();
    s.background = { color: C.light };

    s.addText("03 / 10", {
      x: W - 1.3, y: 0.45, w: 1, h: 0.3,
      fontSize: 11, color: C.muted, align: "right", fontFace: "Calibri",
    });

    s.addText("Where DuckDB shines", {
      x: 0.7, y: 0.6, w: 12, h: 0.9,
      fontSize: 36, fontFace: "Georgia", color: C.text, bold: true, margin: 0,
    });
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.7, y: 1.55, w: 0.7, h: 0.06,
      fill: { color: C.accent }, line: { color: C.accent, width: 0 },
    });

    // 4 use-case cards in 2x2 grid
    const useCases = [
      {
        icon: FaFileCsv,
        title: "Local OLAP on files",
        desc: "Query Parquet, CSV, JSON directly with SQL — no import, no schema definition step.",
      },
      {
        icon: FaPython,
        title: "Pandas accelerator",
        desc: "Drop-in replacement for groupby / join / window operations on medium data, often 10–100× faster.",
      },
      {
        icon: FaProjectDiagram,
        title: "Federated queries",
        desc: "Join CSV, Parquet, and PostgreSQL in one SQL query via the postgres extension.",
      },
      {
        icon: FaCubes,
        title: "Embedded in apps",
        desc: "Notebooks, CLIs, Airflow tasks, scientific tools — anywhere SQLite would go, but for analytics.",
      },
    ];

    const grid = [
      { x: 0.7,  y: 2.1 },
      { x: 7.0,  y: 2.1 },
      { x: 0.7,  y: 4.7 },
      { x: 7.0,  y: 4.7 },
    ];

    for (let i = 0; i < useCases.length; i++) {
      const uc = useCases[i];
      const { x, y } = grid[i];
      const cardW = 5.6, cardH = 2.4;

      s.addShape(pres.shapes.RECTANGLE, {
        x, y, w: cardW, h: cardH,
        fill: { color: C.card },
        line: { color: C.border, width: 1 },
      });
      s.addShape(pres.shapes.RECTANGLE, {
        x, y, w: 0.1, h: cardH,
        fill: { color: C.accent }, line: { color: C.accent, width: 0 },
      });

      s.addImage({
        data: await iconAccent(uc.icon),
        x: x + 0.35, y: y + 0.3, w: 0.6, h: 0.6,
      });
      s.addText(uc.title, {
        x: x + 1.1, y: y + 0.3, w: cardW - 1.4, h: 0.6,
        fontSize: 19, bold: true, color: C.text, fontFace: "Calibri",
        valign: "middle", margin: 0,
      });
      s.addText(uc.desc, {
        x: x + 0.35, y: y + 1.05, w: cardW - 0.6, h: 1.25,
        fontSize: 14, color: C.muted, fontFace: "Calibri", margin: 0,
      });
    }
  }

  // =========================================================
  //  SLIDE 5 — COURSE CONNECTION
  // =========================================================
  {
    const s = pres.addSlide();
    s.background = { color: C.light };

    s.addText("04 / 10", {
      x: W - 1.3, y: 0.45, w: 1, h: 0.3,
      fontSize: 11, color: C.muted, align: "right", fontFace: "Calibri",
    });

    s.addText("Where it fits in YZV 322E", {
      x: 0.7, y: 0.6, w: 12, h: 0.9,
      fontSize: 36, fontFace: "Georgia", color: C.text, bold: true, margin: 0,
    });
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.7, y: 1.55, w: 0.7, h: 0.06,
      fill: { color: C.accent }, line: { color: C.accent, width: 0 },
    });

    s.addText(
      "DuckDB is a Python ETL tool that bridges three other core tools of the course:",
      {
        x: 0.7, y: 2.0, w: 12, h: 0.5,
        fontSize: 16, color: C.muted, fontFace: "Calibri", margin: 0,
      }
    );

    // Diagram: 3 source boxes on the left, DuckDB center, output box right
    // Source boxes
    const srcBoxes = [
      { y: 3.0, label: "Docker",      sub: "containerised stack",    icon: FaDocker, color: C.accent2 },
      { y: 4.2, label: "PostgreSQL",  sub: "operational customers",   icon: FaDatabase, color: C.accent2 },
      { y: 5.4, label: "Python ETL",  sub: "Pandas / Parquet / CSV",  icon: FaPython,  color: C.accent2 },
    ];

    for (const b of srcBoxes) {
      s.addShape(pres.shapes.RECTANGLE, {
        x: 0.7, y: b.y, w: 3.6, h: 1.0,
        fill: { color: C.card }, line: { color: C.border, width: 1 },
      });
      s.addImage({
        data: await iconTeal(b.icon),
        x: 0.95, y: b.y + 0.25, w: 0.5, h: 0.5,
      });
      s.addText(b.label, {
        x: 1.6, y: b.y + 0.15, w: 2.5, h: 0.4,
        fontSize: 16, bold: true, color: C.text, fontFace: "Calibri", margin: 0,
      });
      s.addText(b.sub, {
        x: 1.6, y: b.y + 0.55, w: 2.5, h: 0.35,
        fontSize: 11, color: C.muted, fontFace: "Calibri", margin: 0,
      });

      // arrow line to center
      s.addShape(pres.shapes.LINE, {
        x: 4.3, y: b.y + 0.5, w: 1.8, h: 0,
        line: { color: C.muted, width: 1.5, endArrowType: "triangle" },
      });
    }

    // Center DuckDB box
    s.addShape(pres.shapes.RECTANGLE, {
      x: 6.1, y: 3.6, w: 3.6, h: 2.8,
      fill: { color: C.dark }, line: { color: C.dark, width: 0 },
    });
    s.addShape(pres.shapes.RECTANGLE, {
      x: 6.1, y: 3.6, w: 3.6, h: 0.15,
      fill: { color: C.accent }, line: { color: C.accent, width: 0 },
    });
    s.addImage({
      data: await iconAccent(FaBolt),
      x: 7.55, y: 3.95, w: 0.7, h: 0.7,
    });
    s.addText("DuckDB", {
      x: 6.1, y: 4.7, w: 3.6, h: 0.6,
      fontSize: 26, bold: true, color: C.accent,
      align: "center", fontFace: "Georgia", margin: 0,
    });
    s.addText("federated SQL\nin one process", {
      x: 6.1, y: 5.3, w: 3.6, h: 0.9,
      fontSize: 13, color: "C5C7CC", align: "center", italic: true,
      fontFace: "Calibri", margin: 0,
    });

    // Right arrow
    s.addShape(pres.shapes.LINE, {
      x: 9.7, y: 5.0, w: 1.4, h: 0,
      line: { color: C.muted, width: 1.5, endArrowType: "triangle" },
    });

    // Output box
    s.addShape(pres.shapes.RECTANGLE, {
      x: 11.1, y: 4.45, w: 2.0, h: 1.1,
      fill: { color: C.card }, line: { color: C.border, width: 1 },
    });
    s.addImage({
      data: await iconTeal(FaTable),
      x: 11.95, y: 4.6, w: 0.4, h: 0.4,
    });
    s.addText("Parquet result", {
      x: 11.1, y: 5.05, w: 2.0, h: 0.4,
      fontSize: 12, bold: true, color: C.text,
      align: "center", fontFace: "Calibri", margin: 0,
    });

    // tag at bottom: "Optional Airflow wrapper"
    s.addText(
      "Optional next step: wrap this script in an Airflow PythonOperator task — DuckDB stays the in-process transform layer.",
      { x: 0.7, y: 6.7, w: 12, h: 0.45,
        fontSize: 12, color: C.muted, italic: true, fontFace: "Calibri", margin: 0 }
    );
  }

  // =========================================================
  //  SLIDE 6 — SETUP
  // =========================================================
  {
    const s = pres.addSlide();
    s.background = { color: C.light };

    s.addText("05 / 10", {
      x: W - 1.3, y: 0.45, w: 1, h: 0.3,
      fontSize: 11, color: C.muted, align: "right", fontFace: "Calibri",
    });

    s.addText("Two-step setup", {
      x: 0.7, y: 0.6, w: 12, h: 0.9,
      fontSize: 36, fontFace: "Georgia", color: C.text, bold: true, margin: 0,
    });
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.7, y: 1.55, w: 0.7, h: 0.06,
      fill: { color: C.accent }, line: { color: C.accent, width: 0 },
    });
    s.addText(
      "Postgres in a container, DuckDB as a Python library — that's it. " +
      "No DuckDB server to manage.",
      { x: 0.7, y: 2.0, w: 12, h: 0.6,
        fontSize: 16, color: C.muted, fontFace: "Calibri", margin: 0 }
    );

    // Two side-by-side panels
    const panel = async (x, num, title, IconComp, code) => {
      // step circle
      s.addShape(pres.shapes.OVAL, {
        x: x, y: 2.9, w: 0.55, h: 0.55,
        fill: { color: C.accent }, line: { color: C.accent, width: 0 },
      });
      s.addText(num, {
        x: x, y: 2.9, w: 0.55, h: 0.55,
        fontSize: 18, bold: true, color: C.dark,
        align: "center", valign: "middle", fontFace: "Calibri", margin: 0,
      });
      s.addText(title, {
        x: x + 0.7, y: 2.9, w: 5.0, h: 0.55,
        fontSize: 22, bold: true, color: C.text,
        valign: "middle", fontFace: "Calibri", margin: 0,
      });

      // code panel
      s.addShape(pres.shapes.RECTANGLE, {
        x, y: 3.7, w: 5.9, h: 3.3,
        fill: { color: C.dark }, line: { color: C.dark, width: 0 },
      });
      s.addImage({
        data: await iconAccent(IconComp),
        x: x + 5.25, y: 3.85, w: 0.5, h: 0.5,
      });
      s.addText(code, {
        x: x + 0.3, y: 3.9, w: 5.3, h: 3.0,
        fontSize: 14, fontFace: "Consolas", color: "E5E5EA",
        margin: 0, valign: "top",
      });
    };

    await panel(
      0.7, "1", "Start PostgreSQL", FaDocker,
      "$ cp .env.example .env\n" +
      "$ docker compose up -d\n\n" +
      "✓ postgres:16-alpine\n" +
      "✓ customers table seeded\n" +
      "  (1,000 rows, 5 countries)"
    );
    await panel(
      6.7, "2", "Install DuckDB", FaPython,
      "$ python -m venv .venv\n" +
      "$ source .venv/bin/activate\n" +
      "$ pip install -r requirements.txt\n\n" +
      "$ python scripts/generate_data.py\n" +
      "$ python scripts/duckdb_demo.py"
    );
  }

  // =========================================================
  //  SLIDE 7 — THE FEDERATED QUERY
  // =========================================================
  {
    const s = pres.addSlide();
    s.background = { color: C.light };

    s.addText("06 / 10", {
      x: W - 1.3, y: 0.45, w: 1, h: 0.3,
      fontSize: 11, color: C.muted, align: "right", fontFace: "Calibri",
    });

    s.addText("One SQL query, three storage formats", {
      x: 0.7, y: 0.6, w: 12, h: 0.9,
      fontSize: 32, fontFace: "Georgia", color: C.text, bold: true, margin: 0,
    });
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.7, y: 1.55, w: 0.7, h: 0.06,
      fill: { color: C.accent }, line: { color: C.accent, width: 0 },
    });

    // SQL code panel
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.7, y: 2.0, w: 8.3, h: 5.0,
      fill: { color: C.dark }, line: { color: C.dark, width: 0 },
    });
    s.addText("federated_query.sql", {
      x: 0.95, y: 2.1, w: 7, h: 0.35,
      fontSize: 11, color: "9CA3AF", italic: true, fontFace: "Consolas", margin: 0,
    });

    const sqlText = [
      T("INSTALL postgres; LOAD postgres;\n",                           { color: "F0BB00" }),
      T("ATTACH 'host=… dbname=demo …' AS pg (TYPE postgres);\n\n",     { color: "E5E5EA" }),
      T("WITH joined AS (\n",                                           { color: "F0BB00" }),
      T("  SELECT c.country, p.category,\n",                            { color: "E5E5EA" }),
      T("         o.quantity * p.unit_price AS revenue\n",              { color: "E5E5EA" }),
      T("  FROM   ",                                                    { color: "F0BB00" }),
      T("read_csv_auto('data/orders.csv')",                             { color: "9FE0FF" }),
      T("      o\n",                                                    { color: "E5E5EA" }),
      T("  JOIN   ",                                                    { color: "F0BB00" }),
      T("read_parquet('data/products.parquet')",                        { color: "9FE0FF" }),
      T(" p\n",                                                         { color: "E5E5EA" }),
      T("         USING(product_id)\n",                                 { color: "E5E5EA" }),
      T("  JOIN   ",                                                    { color: "F0BB00" }),
      T("pg.public.customers",                                          { color: "9FE0FF" }),
      T("                       c\n",                                   { color: "E5E5EA" }),
      T("         USING(customer_id)\n",                                { color: "E5E5EA" }),
      T(")\n",                                                          { color: "F0BB00" }),
      T("SELECT country, category,\n",                                  { color: "F0BB00" }),
      T("       COUNT(*) AS orders,\n",                                 { color: "E5E5EA" }),
      T("       SUM(revenue) AS revenue\n",                             { color: "E5E5EA" }),
      T("FROM   joined\n",                                              { color: "F0BB00" }),
      T("GROUP  BY country, category\n",                                { color: "F0BB00" }),
      T("ORDER  BY revenue DESC LIMIT 10;",                             { color: "F0BB00" }),
    ];
    s.addText(sqlText, {
      x: 0.95, y: 2.55, w: 7.8, h: 4.4,
      fontSize: 12, fontFace: "Consolas", margin: 0, valign: "top",
    });

    // Right side: source legend
    s.addText("Three sources, one engine", {
      x: 9.3, y: 2.1, w: 4.0, h: 0.5,
      fontSize: 16, bold: true, color: C.text, fontFace: "Calibri", margin: 0,
    });

    const legend = [
      { color: "9FE0FF", label: "CSV file",    desc: "50,000 orders" },
      { color: "9FE0FF", label: "Parquet file",desc: "50 products"   },
      { color: "9FE0FF", label: "Postgres",    desc: "1,000 customers (Docker)" },
    ];
    let yL = 2.85;
    for (const l of legend) {
      s.addShape(pres.shapes.RECTANGLE, {
        x: 9.3, y: yL, w: 0.18, h: 0.4,
        fill: { color: l.color }, line: { color: l.color, width: 0 },
      });
      s.addText(l.label, {
        x: 9.65, y: yL - 0.03, w: 3.5, h: 0.3,
        fontSize: 14, bold: true, color: C.text, fontFace: "Calibri", margin: 0,
      });
      s.addText(l.desc, {
        x: 9.65, y: yL + 0.22, w: 3.5, h: 0.3,
        fontSize: 12, color: C.muted, fontFace: "Calibri", margin: 0,
      });
      yL += 0.85;
    }

    // big stat callout
    s.addShape(pres.shapes.RECTANGLE, {
      x: 9.3, y: 5.6, w: 3.7, h: 1.4,
      fill: { color: C.accent }, line: { color: C.accent, width: 0 },
    });
    s.addText("69 ms", {
      x: 9.3, y: 5.65, w: 3.7, h: 0.85,
      fontSize: 44, bold: true, color: C.dark,
      fontFace: "Georgia", align: "center", margin: 0,
    });
    s.addText("end-to-end query", {
      x: 9.3, y: 6.5, w: 3.7, h: 0.4,
      fontSize: 13, color: C.dark, align: "center",
      fontFace: "Calibri", margin: 0,
    });
  }

  // =========================================================
  //  SLIDE 8 — DEMO OUTPUT (screenshot)
  // =========================================================
  {
    const s = pres.addSlide();
    s.background = { color: C.light };

    s.addText("07 / 10", {
      x: W - 1.3, y: 0.45, w: 1, h: 0.3,
      fontSize: 11, color: C.muted, align: "right", fontFace: "Calibri",
    });

    s.addText("Demo output", {
      x: 0.7, y: 0.6, w: 12, h: 0.9,
      fontSize: 36, fontFace: "Georgia", color: C.text, bold: true, margin: 0,
    });
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.7, y: 1.55, w: 0.7, h: 0.06,
      fill: { color: C.accent }, line: { color: C.accent, width: 0 },
    });

    s.addText("50,000 orders × 50 products × 1,000 customers, joined and aggregated in a single SQL pass.", {
      x: 0.7, y: 2.0, w: 12, h: 0.5,
      fontSize: 15, color: C.muted, italic: true, fontFace: "Calibri", margin: 0,
    });

    // Screenshot (preserve aspect)
    // Original is 754 x 1050, place on the left
    const imgW = 3.5, imgH = imgW * (1050 / 754);
    s.addImage({
      path: "docs/expected_output.png",
      x: 0.7, y: 2.6, w: imgW, h: Math.min(imgH, 4.6),
    });

    // takeaways on the right
    const tx = 4.6;
    s.addText("What this proves", {
      x: tx, y: 2.7, w: 8, h: 0.45,
      fontSize: 18, bold: true, color: C.text, fontFace: "Calibri", margin: 0,
    });

    const takeaways = [
      { stat: "3",     unit: "data sources", desc: "CSV, Parquet, and PostgreSQL queried as one logical schema." },
      { stat: "0",     unit: "ETL copies",    desc: "No staging table, no temp file — DuckDB reads in place." },
      { stat: "69 ms", unit: "query time",    desc: "Vectorised columnar engine on a laptop CPU." },
      { stat: "1",     unit: "Python file",   desc: "The whole pipeline fits in a single 100-line script." },
    ];

    let yT = 3.3;
    for (const t of takeaways) {
      s.addText(t.stat, {
        x: tx, y: yT, w: 2.4, h: 0.6,
        fontSize: 28, bold: true, color: C.accent2,
        fontFace: "Georgia", margin: 0,
      });
      s.addText(t.unit, {
        x: tx, y: yT + 0.55, w: 2.4, h: 0.3,
        fontSize: 11, color: C.muted, charSpacing: 2, bold: true,
        fontFace: "Calibri", margin: 0,
      });
      s.addText(t.desc, {
        x: tx + 2.5, y: yT + 0.05, w: 6.2, h: 0.85,
        fontSize: 13, color: C.text, fontFace: "Calibri", margin: 0,
      });
      yT += 0.95;
    }
  }

  // =========================================================
  //  SLIDE 9 — REPOSITORY OVERVIEW
  // =========================================================
  {
    const s = pres.addSlide();
    s.background = { color: C.light };

    s.addText("08 / 10", {
      x: W - 1.3, y: 0.45, w: 1, h: 0.3,
      fontSize: 11, color: C.muted, align: "right", fontFace: "Calibri",
    });

    s.addText("Reproducible repository", {
      x: 0.7, y: 0.6, w: 12, h: 0.9,
      fontSize: 36, fontFace: "Georgia", color: C.text, bold: true, margin: 0,
    });
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.7, y: 1.55, w: 0.7, h: 0.06,
      fill: { color: C.accent }, line: { color: C.accent, width: 0 },
    });
    s.addText(
      "Anyone with Docker and Python can clone, run, and reproduce the demo with three commands.",
      { x: 0.7, y: 2.0, w: 12, h: 0.5,
        fontSize: 16, color: C.muted, fontFace: "Calibri", margin: 0 }
    );

    // Tree on left
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.7, y: 2.7, w: 6.0, h: 4.2,
      fill: { color: C.dark }, line: { color: C.dark, width: 0 },
    });
    s.addText([
      T("duckdb-demo/\n",                          { color: C.accent, bold: true }),
      T("├── README.md\n",                         { color: "E5E5EA" }),
      T("├── docker-compose.yml\n",                { color: "E5E5EA" }),
      T("├── .env.example\n",                      { color: "9CA3AF" }),
      T("├── requirements.txt\n",                  { color: "E5E5EA" }),
      T("├── AI_USAGE.md\n",                       { color: "9CA3AF" }),
      T("├── sql/\n",                              { color: "E5E5EA" }),
      T("│   └── 01_seed_customers.sql\n",         { color: "9FE0FF" }),
      T("├── scripts/\n",                          { color: "E5E5EA" }),
      T("│   ├── generate_data.py\n",              { color: "9FE0FF" }),
      T("│   └── duckdb_demo.py\n",                { color: "F0BB00", bold: true }),
      T("├── data/         ", { color: "E5E5EA" }),
      T("(generated)\n",      { color: "9CA3AF", italic: true }),
      T("└── output/       ", { color: "E5E5EA" }),
      T("(generated)",        { color: "9CA3AF", italic: true }),
    ], {
      x: 0.95, y: 2.85, w: 5.6, h: 4.0,
      fontSize: 14, fontFace: "Consolas", margin: 0, valign: "top",
    });

    // commands on right
    s.addText("Three-command run", {
      x: 7.0, y: 2.7, w: 6, h: 0.4,
      fontSize: 18, bold: true, color: C.text, fontFace: "Calibri", margin: 0,
    });
    const cmds = [
      { n: "1", c: "docker compose up -d" },
      { n: "2", c: "python scripts/generate_data.py" },
      { n: "3", c: "python scripts/duckdb_demo.py" },
    ];
    let yC = 3.25;
    for (const cmd of cmds) {
      s.addShape(pres.shapes.OVAL, {
        x: 7.0, y: yC, w: 0.4, h: 0.4,
        fill: { color: C.accent }, line: { color: C.accent, width: 0 },
      });
      s.addText(cmd.n, {
        x: 7.0, y: yC, w: 0.4, h: 0.4,
        fontSize: 14, bold: true, color: C.dark,
        align: "center", valign: "middle", fontFace: "Calibri", margin: 0,
      });
      s.addShape(pres.shapes.RECTANGLE, {
        x: 7.55, y: yC, w: 5.6, h: 0.4,
        fill: { color: C.dark }, line: { color: C.dark, width: 0 },
      });
      s.addText("$ " + cmd.c, {
        x: 7.7, y: yC, w: 5.4, h: 0.4,
        fontSize: 13, color: "E5E5EA", fontFace: "Consolas",
        valign: "middle", margin: 0,
      });
      yC += 0.65;
    }

    // GitHub box
    s.addShape(pres.shapes.RECTANGLE, {
      x: 7.0, y: 5.5, w: 6.1, h: 1.4,
      fill: { color: C.card }, line: { color: C.border, width: 1 },
    });
    s.addImage({
      data: await iconDark(FaGithub),
      x: 7.25, y: 5.75, w: 0.9, h: 0.9,
    });
    s.addText("Repository", {
      x: 8.4, y: 5.65, w: 4.6, h: 0.35,
      fontSize: 11, color: C.muted, charSpacing: 3, bold: true,
      fontFace: "Calibri", margin: 0,
    });
    s.addText("github.com/<your-user>/duckdb-demo", {
      x: 8.4, y: 6.0, w: 4.6, h: 0.7,
      fontSize: 16, color: C.text, bold: true,
      fontFace: "Consolas", margin: 0,
    });
  }

  // =========================================================
  //  SLIDE 10 — REFERENCES
  // =========================================================
  {
    const s = pres.addSlide();
    s.background = { color: C.dark };

    // motif
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.7, y: 0.7, w: 0.45, h: 0.45,
      fill: { color: C.accent }, line: { color: C.accent, width: 0 },
    });
    s.addText("09 / 10", {
      x: W - 1.3, y: 0.7, w: 1, h: 0.3,
      fontSize: 11, color: "8A8D95", align: "right", fontFace: "Calibri",
    });

    s.addText("References", {
      x: 0.7, y: 1.5, w: 12, h: 1.0,
      fontSize: 48, fontFace: "Georgia", color: C.accent, bold: true, margin: 0,
    });
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.7, y: 2.6, w: 1.0, h: 0.06,
      fill: { color: C.accent }, line: { color: C.accent, width: 0 },
    });

    const refs = [
      { label: "DuckDB official documentation",   url: "duckdb.org/docs/" },
      { label: "PostgreSQL extension",            url: "duckdb.org/docs/extensions/postgres" },
      { label: "DuckDB Foundation",               url: "duckdb.org/foundation/" },
      { label: "Raasveldt & Mühleisen, SIGMOD 2019", url: "duckdb.org/pdf/SIGMOD2019-demo-duckdb.pdf" },
      { label: "PostgreSQL Docker image",         url: "hub.docker.com/_/postgres" },
    ];

    let yR = 3.15;
    for (const r of refs) {
      s.addImage({
        data: await iconAccent(FaLink),
        x: 0.7, y: yR + 0.05, w: 0.32, h: 0.32,
      });
      s.addText(r.label, {
        x: 1.2, y: yR, w: 7.5, h: 0.45,
        fontSize: 17, bold: true, color: "FFFFFF", fontFace: "Calibri",
        valign: "middle", margin: 0,
      });
      s.addText(r.url, {
        x: 8.7, y: yR, w: 4.4, h: 0.45,
        fontSize: 14, color: "F0BB00", italic: true, fontFace: "Consolas",
        valign: "middle", align: "right", margin: 0,
      });
      yR += 0.55;
    }

    // Thank you
    s.addText("Thank you  —  questions welcome.", {
      x: 0.7, y: H - 1.0, w: 12, h: 0.5,
      fontSize: 18, color: "C5C7CC", italic: true,
      fontFace: "Calibri", margin: 0,
    });
  }

  await pres.writeFile({ fileName: "DuckDB_Presentation.pptx" });
  console.log("✓ wrote DuckDB_Presentation.pptx");
})();
