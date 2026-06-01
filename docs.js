const escapeHtml = value => value.replace(/[&<>"]/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[char]));
const slugify = value => value.replace(/^\d+\.\s*/,"").replace(/[^\p{L}\p{N}]+/gu,"-").replace(/^-|-$/g,"").toLowerCase();
const DOC_ASSETS = {
  "assets/设置页面.png": "assets/settings.png",
  "assets/格式清洗功能演示.gif": "assets/format-cleaning.gif",
  "assets/轮盘翻译功能演示.gif": "assets/prompt-wheel.gif",
  "assets/历史记录.png": "assets/history.png",
};
const DOC_LINKS = {
  "使用教程.md": "guide.html",
  "配置教程.md": "configuration.html",
};

function inline(value) {
  return value
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, src) => `<img src="${DOC_ASSETS[src] || src}" alt="${alt}">`)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, text, href) => {
      const mappedHref = DOC_LINKS[href] || href;
      return `<a href="${mappedHref}"${/^https?:/.test(mappedHref) ? ' target="_blank" rel="noreferrer"' : ""}>${text}</a>`;
    })
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}

function renderMarkdown(markdown) {
  const lines = markdown.replace(/\r/g, "").split("\n");
  let html = "", i = 0;
  const headings = [];
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith("```")) {
      const type = line.slice(3);
      const block = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) block.push(lines[i++]);
      html += `<pre><code data-type="${escapeHtml(type)}">${escapeHtml(block.join("\n"))}</code></pre>`;
      i++;
      continue;
    }
    if (line.startsWith("|") && i + 1 < lines.length && /^\|[\s:|-]+\|$/.test(lines[i + 1])) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith("|")) rows.push(lines[i++].split("|").slice(1, -1).map(cell => cell.trim()));
      html += `<table><thead><tr>${rows[0].map(cell => `<th>${inline(cell)}</th>`).join("")}</tr></thead><tbody>${rows.slice(2).map(row => `<tr>${row.map(cell => `<td>${inline(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
      continue;
    }
    if (/^>\s?/.test(line)) {
      const quote = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) quote.push(lines[i++].replace(/^>\s?/, ""));
      html += `<blockquote>${quote.map(item => `<p>${inline(item)}</p>`).join("")}</blockquote>`;
      continue;
    }
    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      const level = heading[1].length;
      const id = slugify(heading[2]);
      headings.push({level, id, text: heading[2]});
      html += `<h${level} id="${id}">${inline(heading[2])}</h${level}>`;
      i++;
      continue;
    }
    if (/^[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) items.push(lines[i++].replace(/^[-*]\s+/, ""));
      html += `<ul>${items.map(item => `<li>${inline(item)}</li>`).join("")}</ul>`;
      continue;
    }
    if (/^\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) items.push(lines[i++].replace(/^\d+\.\s+/, ""));
      html += `<ol>${items.map(item => `<li>${inline(item)}</li>`).join("")}</ol>`;
      continue;
    }
    if (!line.trim()) { i++; continue; }
    const para = [line];
    i++;
    while (i < lines.length && lines[i].trim() && !/^(#{1,3})\s|^```|^>\s?|^[-*]\s+|^\d+\.\s+|^\|/.test(lines[i])) para.push(lines[i++]);
    html += `<p>${inline(para.join(" "))}</p>`;
  }
  return {html, headings};
}

function loadDoc() {
  const mount = document.querySelector("[data-doc-key]");
  if (!mount) return;
  const markdown = window.NEATCOPY_DOCS && window.NEATCOPY_DOCS[mount.dataset.docKey];
  if (!markdown) {
    mount.innerHTML = "<p>教程加载失败，请确认 docs/content.js 文件存在。</p>";
    return;
  }
  const rendered = renderMarkdown(markdown);
  mount.innerHTML = rendered.html;
  document.querySelector(".toc").innerHTML = rendered.headings.filter(heading => heading.level === 2).map(heading => `<a href="#${heading.id}">${heading.text}</a>`).join("");
}

loadDoc();
