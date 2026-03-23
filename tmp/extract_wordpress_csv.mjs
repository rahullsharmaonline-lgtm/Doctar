import fs from "node:fs/promises";
import path from "node:path";
import ts from "typescript";

const repoRoot = "d:/SixHealth-main";

const sourceConfigs = [
  {
    file: "src/data/articles.ts",
    variables: ["sampleArticles"],
    extract(values) {
      return (values.sampleArticles || []).map((article) => ({
        title: article.title,
        slug: article.slug || article.id,
        content: article.content || article.excerpt,
      }));
    },
  },
  {
    file: "src/data/asthmaArticles.ts",
    variables: ["asthmaSections"],
    extract(values) {
      return flattenSectionArticles(values.asthmaSections);
    },
  },
  {
    file: "src/data/breastCancerSections.ts",
    variables: ["breastCancerSections"],
    extract(values) {
      return flattenSectionArticles(values.breastCancerSections, { contentKeys: ["content", "preview"] });
    },
  },
  {
    file: "src/data/EyeHealth.ts",
    variables: [
      "editorsPicks",
      "correctiveEyeSurgery",
      "managingVisionPrescriptions",
      "homeRemedies",
      "moreTopReads",
      "navigatingEyeSymptoms",
    ],
    extract(values) {
      return [
        ...flattenSimpleArticles(values.editorsPicks),
        ...flattenSimpleArticles(values.correctiveEyeSurgery),
        ...flattenSimpleArticles(values.managingVisionPrescriptions),
        ...flattenSimpleArticles(values.homeRemedies),
        ...flattenSimpleArticles(values.moreTopReads),
        ...flattenSimpleArticles(values.navigatingEyeSymptoms),
      ];
    },
  },
  {
    file: "src/data/DigestiveHealth.ts",
    variables: ["digestiveHealthData"],
    extract(values) {
      const data = values.digestiveHealthData || [];
      const articles = [];
      for (const section of data) {
        if (!Array.isArray(section)) {
          continue;
        }
        for (const item of section) {
          if (!Array.isArray(item) || item.length < 2) {
            continue;
          }
          const [title, content] = item;
          articles.push({ title, slug: slugify(title), content });
        }
      }
      return articles;
    },
  },
  {
    file: "src/data/menopauseSectionsDetailed.ts",
    variables: ["menopauseSectionsDetailed"],
    extract(values) {
      return flattenSectionArticles(values.menopauseSectionsDetailed, { slugFromTitle: true });
    },
  },
  {
    file: "src/data/msSectionsDetailed.ts",
    variables: ["msSectionsDetailed"],
    extract(values) {
      return flattenSectionArticles(values.msSectionsDetailed, { slugFromTitle: true });
    },
  },
  {
    file: "src/pages/Asthma.tsx",
    variables: ["sections"],
    extract(values) {
      return flattenSectionArticles(values.sections);
    },
  },
  {
    file: "src/pages/alzheimers-disease.tsx",
    variables: ["sections", "careGuideContent", "memoryCareContent", "nursingHomeContent"],
    extract(values) {
      const articles = flattenSectionArticles(values.sections, { slugKey: "id", slugFromTitle: true });
      for (const key of ["careGuideContent", "memoryCareContent", "nursingHomeContent"]) {
        const item = values[key];
        if (!item || !item.title) {
          continue;
        }
        articles.push({
          title: item.title,
          slug: slugify(item.title),
          content: alzheimersContentToMarkdown(item),
        });
      }
      return articles;
    },
  },
  {
    file: "src/pages/COPD.tsx",
    variables: ["sections"],
    extract(values) {
      return flattenSectionArticles(values.sections, { slugKey: "id", slugFromTitle: true });
    },
  },
  {
    file: "src/pages/EyeHealth.tsx",
    variables: ["sections"],
    extract(values) {
      return flattenSectionArticles(values.sections, { slugKey: "id", slugFromTitle: true });
    },
  },
  {
    file: "src/pages/MentalHealth.tsx",
    variables: ["sections"],
    extract(values) {
      return flattenSectionArticles(values.sections, { slugKey: "id", slugFromTitle: true });
    },
  },
  {
    file: "src/pages/Migraine.tsx",
    variables: ["migraineSectionsDetailed"],
    extract(values) {
      return flattenSectionArticles(values.migraineSectionsDetailed, { slugKey: "id", slugFromTitle: true });
    },
  },
  {
    file: "src/pages/Pneumonia.tsx",
    variables: ["sections"],
    extract(values) {
      return flattenSectionArticles(values.sections, { slugKey: "id", slugFromTitle: true });
    },
  },
  {
    file: "src/pages/RespiratoryHealth.tsx",
    variables: ["sections"],
    extract(values) {
      return flattenSectionArticles(values.sections, { slugKey: "id", slugFromTitle: true });
    },
  },
  {
    file: "src/pages/SelfCare.tsx",
    variables: ["sections"],
    extract(values) {
      return flattenSectionArticles(values.sections, { slugKey: "id", slugFromTitle: true });
    },
  },
  {
    file: "src/pages/StressManagement.tsx",
    variables: ["sections"],
    extract(values) {
      return flattenSectionArticles(values.sections, { slugKey: "id", slugFromTitle: true });
    },
  },
  {
    file: "src/pages/multiple-sclerosis.tsx",
    variables: ["msSectionsDetailed"],
    extract(values) {
      return flattenSectionArticles(values.msSectionsDetailed, { slugFromTitle: true });
    },
  },
];

function slugify(value) {
  return String(value || "post")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") || "post";
}

function flattenSimpleArticles(items) {
  return (items || []).map((article) => ({
    title: article.title,
    slug: article.slug || article.id || slugify(article.title),
    content: article.content || article.excerpt,
  }));
}

function flattenSectionArticles(sections, options = {}) {
  const contentKeys = options.contentKeys || ["content", "excerpt", "preview"];
  const slugKey = options.slugKey || "slug";
  const slugFromTitle = Boolean(options.slugFromTitle);
  const rows = [];

  for (const section of sections || []) {
    for (const article of section?.articles || []) {
      const title = article?.title;
      const slug = article?.[slugKey] || (slugFromTitle ? slugify(title) : article?.id) || slugify(title);
      let content = "";
      for (const key of contentKeys) {
        if (article?.[key]) {
          content = article[key];
          break;
        }
      }
      rows.push({ title, slug, content });
    }
  }

  return rows;
}

function alzheimersContentToMarkdown(item) {
  const parts = [];

  if (item.intro) {
    parts.push(item.intro);
  }

  if (Array.isArray(item.keyTakeaways) && item.keyTakeaways.length > 0) {
    parts.push("## Key Takeaways\n\n" + item.keyTakeaways.map((point) => `- ${point}`).join("\n"));
  }

  for (const section of item.sections || []) {
    const sectionParts = [`## ${section.title}`];
    if (section.content) {
      sectionParts.push(section.content);
    }
    for (const subsection of section.subsections || []) {
      sectionParts.push(`### ${subsection.subtitle}`);
      sectionParts.push(subsection.text || "");
    }
    parts.push(sectionParts.join("\n\n"));
  }

  if (item.takeaway) {
    parts.push(`## Takeaway\n\n${item.takeaway}`);
  }

  return parts.filter(Boolean).join("\n\n");
}

function evaluateNode(node) {
  if (!node) {
    return undefined;
  }

  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    return node.text;
  }

  if (ts.isNumericLiteral(node)) {
    return Number(node.text);
  }

  if (node.kind === ts.SyntaxKind.TrueKeyword) {
    return true;
  }

  if (node.kind === ts.SyntaxKind.FalseKeyword) {
    return false;
  }

  if (node.kind === ts.SyntaxKind.NullKeyword) {
    return null;
  }

  if (ts.isTemplateExpression(node)) {
    let output = node.head.text;
    for (const span of node.templateSpans) {
      const expr = evaluateNode(span.expression);
      output += String(expr ?? "") + span.literal.text;
    }
    return output;
  }

  if (
    ts.isParenthesizedExpression(node) ||
    ts.isAsExpression(node) ||
    ts.isTypeAssertionExpression(node) ||
    (typeof ts.isSatisfiesExpression === "function" && ts.isSatisfiesExpression(node))
  ) {
    return evaluateNode(node.expression);
  }

  if (ts.isArrayLiteralExpression(node)) {
    return node.elements.map((element) => evaluateNode(element));
  }

  if (ts.isObjectLiteralExpression(node)) {
    const value = {};
    for (const property of node.properties) {
      if (ts.isPropertyAssignment(property)) {
        const key = getPropertyName(property.name);
        value[key] = evaluateNode(property.initializer);
      } else if (ts.isShorthandPropertyAssignment(property)) {
        value[property.name.text] = property.name.text;
      }
    }
    return value;
  }

  if (ts.isIdentifier(node)) {
    return { __identifier: node.text };
  }

  return undefined;
}

function getPropertyName(nameNode) {
  if (ts.isIdentifier(nameNode) || ts.isStringLiteral(nameNode) || ts.isNumericLiteral(nameNode)) {
    return nameNode.text;
  }
  return nameNode.getText();
}

async function loadVariables(relativeFilePath, variableNames) {
  const filePath = path.join(repoRoot, relativeFilePath);
  const sourceText = await fs.readFile(filePath, "utf8");
  const sourceFile = ts.createSourceFile(filePath, sourceText, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const values = {};

  const visit = (node) => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && variableNames.includes(node.name.text)) {
      values[node.name.text] = evaluateNode(node.initializer);
    }
    ts.forEachChild(node, visit);
  };

  visit(sourceFile);
  return values;
}

function normalizeArticle(row) {
  const title = String(row?.title || "Untitled Post").trim() || "Untitled Post";
  const slug = slugify(row?.slug || title);
  const rawContent = String(row?.content || "").trim();
  const content = rawContent || `Placeholder content for ${title}.`;

  return {
    post_title: title,
    post_content: content,
    post_name: slug,
    post_type: "post",
  };
}

function escapeCsv(value) {
  const stringValue = String(value ?? "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  return `"${stringValue.replace(/"/g, '""')}"`;
}

function scoreRow(row) {
  return row.post_content.length;
}

async function main() {
  const collected = [];

  for (const config of sourceConfigs) {
    const values = await loadVariables(config.file, config.variables);
    const rows = config.extract(values) || [];
    for (const row of rows) {
      collected.push({ ...normalizeArticle(row), _source: config.file });
    }
  }

  const byKey = new Map();

  for (const row of collected) {
    const key = row.post_name;
    const existing = byKey.get(key);
    if (!existing || scoreRow(row) > scoreRow(existing)) {
      byKey.set(key, row);
    }
  }

  const ordered = [...byKey.values()]
    .sort((left, right) => left.post_title.localeCompare(right.post_title))
    .map(({ post_title, post_content, post_name, post_type }) => ({ post_title, post_content, post_name, post_type }));

  const lines = [
    "post_title,post_content,post_name,post_type",
    ...ordered.map((row) => [row.post_title, row.post_content, row.post_name, row.post_type].map(escapeCsv).join(",")),
  ];

  const outPath = path.join(repoRoot, "tmp", "wordpress-import.csv");
  await fs.writeFile(outPath, lines.join("\n"), "utf8");
  console.log(`Wrote ${ordered.length} posts to ${outPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});