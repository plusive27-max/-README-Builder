// Keep the current markdown string so copy/download can use it
let currentMarkdown = "";

// Grab elements
const form = document.getElementById("readme-form");
const renderedPane = document.getElementById("preview-rendered");
const rawPane = document.querySelector("#preview-raw code");
const tabButtons = document.querySelectorAll(".preview-tabs .tab");
const copyButton = document.getElementById("copy-markdown");
const downloadButton = document.getElementById("download-markdown");
const templateSelect = document.getElementById("template");

// --- 0. Template definitions ---
const TEMPLATES = {
  "web-app": {
    shortDescription:
      "Modern web application boilerplate with a focus on DX and performance.",
    longDescription:
      "This project is a starter kit for building modern web applications. It includes sensible defaults for tooling, testing, and deployment so you can focus on shipping features.",
    features: [
      "Instant dev server with hot reload",
      "Production-ready build pipeline",
      "ESLint + Prettier preconfigured",
      "Basic routing and layout structure"
    ],
    installation: [
      "git clone https://github.com/your-username/your-repo.git",
      "cd your-repo",
      "npm install",
      "npm run dev"
    ],
    usage:
      "```bash\nnpm run dev   # start dev server\nnpm run build # create production build\nnpm run preview # preview production build\n```",
    techStack: ["TypeScript", "React", "Vite"],
    contributing:
      "Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.",
    roadmap: ["[ ] Add authentication", "[ ] Add e2e tests"]
  },
  cli: {
    shortDescription:
      "A tiny command-line tool for automating common development tasks.",
    longDescription:
      "This CLI is designed to reduce repetitive work in your workflow. It comes with sensible defaults but is fully configurable.",
    features: [
      "Zero-config default behaviour",
      "Config file support",
      "Verbose logging and dry-run mode",
      "Cross-platform binaries"
    ],
    installation: [
      "# Global install",
      "npm install -g my-cli",
      "",
      "# Or use npx",
      "npx my-cli"
    ],
    usage:
      "```bash\n# See available commands\nmy-cli --help\n\n# Initialize a new project\nmy-cli init my-app\n\n# Run in verbose mode\nmy-cli run --verbose\n```",
    techStack: ["Node.js"],
    contributing:
      "If you have ideas for new commands or flags, open an issue or submit a PR.",
    roadmap: ["[ ] Homebrew formula", "[ ] Shell completions"]
  },
  library: {
    shortDescription:
      "Lightweight, well‑tested library for solving X in your applications.",
    longDescription:
      "This package aims to provide a small, focused API for handling X without pulling in heavy dependencies. It is framework‑agnostic and tree‑shakeable.",
    features: [
      "Tiny bundle size",
      "Zero runtime configuration",
      "TypeScript typings included",
      "Extensive test coverage"
    ],
    installation: ["npm install your-library", "# or", "yarn add your-library"],
    usage:
      "```ts\nimport { doThing } from \"your-library\";\n\nconst result = doThing(\"input\");\nconsole.log(result);\n```",
    techStack: ["TypeScript"],
    contributing:
      "Please open an issue describing the change you'd like to make. Make sure to add tests for new behaviour.",
    roadmap: ["[ ] Add more examples", "[ ] Publish benchmarks"]
  }
};

// Helper: set a textarea/input value
function setField(id, value) {
  const el = document.getElementById(id);
  if (!el) return;
  el.value = value;
}

// 1. Read form data into a plain object
function getFormData() {
  const data = new FormData(form);
  return {
    projectName: (data.get("projectName") || "").trim(),
    shortDescription: (data.get("shortDescription") || "").trim(),
    longDescription: (data.get("longDescription") || "").trim(),
    features: (data.get("features") || "")
      .split("\n")
      .map(s => s.trim())
      .filter(Boolean),
    installation: (data.get("installation") || "")
      .split("\n")
      .map(s => s.trim())
      .filter(Boolean),
    usage: (data.get("usage") || "").trim(),
    techStack: (data.get("techStack") || "")
      .split(",")
      .map(s => s.trim())
      .filter(Boolean),
    license: data.get("license") || "",
    contributing: (data.get("contributing") || "").trim(),
    roadmap: (data.get("roadmap") || "")
      .split("\n")
      .map(s => s.trim())
      .filter(Boolean),
    githubUser: (document.getElementById("githubUser")?.value || "").trim(),
    npmPackage: (document.getElementById("npmPackage")?.value || "").trim()
  };
}

// 2. Build shields.io badges from checked options
function buildBadges() {
  const repo = (document.getElementById("githubUser")?.value || "").trim();
  const npm = (document.getElementById("npmPackage")?.value || "").trim();
  const checked = [...document.querySelectorAll("input[name='badge']:checked")]
    .map(el => el.value);

  if (!checked.length) return "";

  const badges = [];

  checked.forEach(type => {
    switch (type) {
      case "license":
        if (repo)
          badges.push(
            `![License](https://img.shields.io/github/license/${repo}?style=flat-square)`
          );
        break;
      case "stars":
        if (repo)
          badges.push(
            `![GitHub Stars](https://img.shields.io/github/stars/${repo}?style=flat-square)`
          );
        break;
      case "issues":
        if (repo)
          badges.push(
            `![Open Issues](https://img.shields.io/github/issues/${repo}?style=flat-square)`
          );
        break;
      case "forks":
        if (repo)
          badges.push(
            `![Forks](https://img.shields.io/github/forks/${repo}?style=flat-square)`
          );
        break;
      case "npm":
        if (npm)
          badges.push(
            `![npm](https://img.shields.io/npm/v/${npm}?style=flat-square)`
          );
        break;
      case "last-commit":
        if (repo)
          badges.push(
            `![Last Commit](https://img.shields.io/github/last-commit/${repo}?style=flat-square)`
          );
        break;
    }
  });

  return badges.join(" ");
}

// 3. Build a README.md string from form data
function buildReadme(data) {
  const tocEnabled = document.getElementById("toc")?.checked || false;

  // Collect sections as { heading, content }
  const sections = [];

  if (data.techStack.length) {
    sections.push({
      heading: "Tech Stack",
      content: data.techStack.map(t => `- ${t}`).join("\n")
    });
  }

  if (data.features.length) {
    sections.push({
      heading: "Features",
      content: data.features.map(f => `- ${f}`).join("\n")
    });
  }

  if (data.installation.length) {
    sections.push({
      heading: "Installation",
      content: "```bash\n" + data.installation.join("\n") + "\n```"
    });
  }

  if (data.usage) {
    sections.push({
      heading: "Usage",
      content: data.usage
    });
  }

  if (data.roadmap.length) {
    sections.push({
      heading: "Roadmap",
      content: data.roadmap.map(item => `- ${item}`).join("\n")
    });
  }

  if (data.contributing) {
    sections.push({
      heading: "Contributing",
      content: data.contributing
    });
  }

  if (data.license) {
    sections.push({
      heading: "License",
      content: `This project is licensed under the ${data.license} license.`
    });
  }

  // --- Build final markdown ---
  const lines = [];

  // Title
  if (data.projectName) {
    lines.push(`# ${data.projectName}`, "");
  }

  // Badges (right under title)
  const badges = buildBadges();
  if (badges) {
    lines.push(badges, "");
  }

  // Short description
  if (data.shortDescription) {
    lines.push(data.shortDescription, "");
  }

  // Long description
  if (data.longDescription) {
    lines.push(data.longDescription, "");
  }

  // Table of Contents (after intro, before sections)
  if (tocEnabled && sections.length) {
    lines.push("## Table of Contents", "");
    sections.forEach(s => {
      const anchor = s.heading
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9\-]/g, "");
      lines.push(`- [${s.heading}](#${anchor})`);
    });
    lines.push("");
  }

  // Sections
  sections.forEach(s => {
    lines.push(`## ${s.heading}`, "");
    lines.push(s.content, "");
  });

  return lines.join("\n");
}

// 4. Update preview panes
function updatePreview() {
  const data = getFormData();
  currentMarkdown = buildReadme(data);

  if (!currentMarkdown.trim()) {
    renderedPane.innerHTML =
      "<p>Start filling the form to see the README preview here.</p>";
    rawPane.textContent = "";
    return;
  }

  renderedPane.innerHTML = marked.parse(currentMarkdown);
  rawPane.textContent = currentMarkdown;
}

// 5. Tabs switching
tabButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    const tab = btn.getAttribute("data-tab");
    tabButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    document
      .querySelectorAll(".preview-pane")
      .forEach(pane => pane.classList.remove("active"));
    if (tab === "rendered") {
      document.getElementById("preview-rendered").classList.add("active");
    } else {
      document.getElementById("preview-raw").classList.add("active");
    }
  });
});

// 6. Copy markdown
copyButton.addEventListener("click", async () => {
  if (!currentMarkdown.trim()) return;
  try {
    await navigator.clipboard.writeText(currentMarkdown);
    copyButton.textContent = "Copied!";
    setTimeout(() => (copyButton.textContent = "Copy Markdown"), 1200);
  } catch (err) {
    console.error("Copy failed", err);
  }
});

// 7. Download README.md
downloadButton.addEventListener("click", () => {
  if (!currentMarkdown.trim()) return;
  const blob = new Blob([currentMarkdown], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "README.md";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

// 8. Live updates as user types or ticks checkboxes
form.addEventListener("input", updatePreview);
form.addEventListener("change", updatePreview);

// 9. Template change handler
templateSelect.addEventListener("change", e => {
  const key = e.target.value;
  if (!key) return;
  applyTemplate(key);
});

// 10. Apply template
function applyTemplate(templateKey) {
  if (!templateKey || !TEMPLATES[templateKey]) return;

  const hasContent =
    document.getElementById("projectName").value.trim() ||
    document.getElementById("shortDescription").value.trim() ||
    document.getElementById("longDescription").value.trim();

  if (hasContent) {
    const proceed = window.confirm(
      "Applying a template will overwrite existing content in the fields. Continue?"
    );
    if (!proceed) {
      templateSelect.value = "";
      return;
    }
  }

  const tpl = TEMPLATES[templateKey];

  setField("shortDescription", tpl.shortDescription || "");
  setField("longDescription", tpl.longDescription || "");
  setField("features", (tpl.features || []).join("\n"));
  setField("installation", (tpl.installation || []).join("\n"));
  setField("usage", tpl.usage || "");
  setField("techStack", (tpl.techStack || []).join(", "));
  setField("contributing", tpl.contributing || "");
  setField("roadmap", (tpl.roadmap || []).join("\n"));

  updatePreview();
}

// Initial render
updatePreview();