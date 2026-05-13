const asyncHandler = require('express-async-handler');
const GeneratedContent = require('../models/GeneratedContent');
const archiver = require('archiver');

/**
 * Build filter query for exports
 */
const buildQuery = (userId, { type, platform, dateRange }) => {
  const query = { user: userId };
  if (type && type !== 'all') query.type = type;
  if (platform && platform !== 'all') query.platform = platform;
  if (dateRange === '7days') query.createdAt = { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) };
  if (dateRange === '30days') query.createdAt = { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) };
  return query;
};

/**
 * @route   GET /api/export/markdown
 * @desc    Export content as Markdown
 * @access  Private
 */
const exportMarkdown = asyncHandler(async (req, res) => {
  const content = await GeneratedContent.find(buildQuery(req.user._id, req.query)).sort({ createdAt: -1 }).lean();

  if (content.length === 0) {
    res.status(404);
    throw new Error('No content found to export');
  }

  let md = `# SocialFlow AI - Content Export\n`;
  md += `**Exported:** ${new Date().toLocaleDateString()}\n`;
  md += `**Total Items:** ${content.length}\n\n---\n\n`;

  content.forEach((item, i) => {
    md += `## ${i + 1}. ${item.title}\n\n`;
    md += `- **Platform:** ${item.platform}\n`;
    md += `- **Type:** ${item.type}\n`;
    md += `- **Status:** ${item.status}\n`;
    md += `- **Date:** ${new Date(item.createdAt).toLocaleDateString()}\n\n`;

    if (item.content?.captions?.length) {
      md += `### Captions\n\n`;
      item.content.captions.forEach((c, j) => {
        md += `**Caption ${j + 1}** (${c.engagement} Engagement):\n\`\`\`\n${c.text}\n\`\`\`\n\n`;
      });
    }
    if (item.content?.hashtags?.length) {
      md += `### Hashtags\n\n${item.content.hashtags.join(' ')}\n\n`;
    }
    if (item.content?.threads?.length) {
      md += `### Twitter Thread\n\n`;
      item.content.threads.forEach(t => md += `${t}\n\n`);
    }
    if (item.preview) md += `**Preview:** ${item.preview}\n\n`;
    md += `---\n\n`;
  });

  res.setHeader('Content-Type', 'text/markdown');
  res.setHeader('Content-Disposition', `attachment; filename="socialflow-export-${Date.now()}.md"`);
  res.send(md);
});

/**
 * @route   GET /api/export/json
 * @desc    Export content as JSON
 * @access  Private
 */
const exportJSON = asyncHandler(async (req, res) => {
  const content = await GeneratedContent.find(buildQuery(req.user._id, req.query)).sort({ createdAt: -1 }).lean();

  if (content.length === 0) {
    res.status(404);
    throw new Error('No content found to export');
  }

  const exportData = {
    exportedAt: new Date().toISOString(),
    exportedBy: req.user.name,
    totalItems: content.length,
    content: content.map(item => ({
      id: item._id,
      title: item.title,
      type: item.type,
      platform: item.platform,
      status: item.status,
      tags: item.tags,
      content: item.content,
      preview: item.preview,
      brief: item.brief,
      createdAt: item.createdAt,
    })),
  };

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename="socialflow-export-${Date.now()}.json"`);
  res.json(exportData);
});

/**
 * @route   GET /api/export/pdf
 * @desc    Export content as formatted text (PDF-ready)
 * @access  Private
 */
const exportPDF = asyncHandler(async (req, res) => {
  const content = await GeneratedContent.find(buildQuery(req.user._id, req.query)).sort({ createdAt: -1 }).lean();

  if (content.length === 0) {
    res.status(404);
    throw new Error('No content found to export');
  }

  // Generate HTML that can be printed as PDF
  let html = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>SocialFlow AI Export</title>
<style>
  body { font-family: 'Segoe UI', sans-serif; max-width: 800px; margin: 0 auto; padding: 40px; color: #0F172A; }
  h1 { color: #6366F1; border-bottom: 3px solid #6366F1; padding-bottom: 12px; }
  h2 { color: #374151; margin-top: 32px; border-left: 4px solid #6366F1; padding-left: 12px; }
  h3 { color: #6366F1; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px; }
  .meta { background: #F5F7FF; padding: 12px 16px; border-radius: 8px; margin-bottom: 24px; font-size: 13px; }
  .meta span { margin-right: 20px; color: #6B7280; }
  .content-box { background: #F9FAFB; border: 1px solid #E5E7EB; border-radius: 8px; padding: 16px; margin: 12px 0; font-size: 14px; line-height: 1.7; white-space: pre-wrap; }
  .hashtags { display: flex; flex-wrap: wrap; gap: 6px; }
  .hashtag { background: #EEF2FF; color: #6366F1; padding: 3px 10px; border-radius: 20px; font-size: 12px; font-weight: 500; }
  .divider { border: none; border-top: 1px solid #E5E7EB; margin: 28px 0; }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 600; text-transform: uppercase; }
  .badge-draft { background: #FEF3C7; color: #D97706; }
  .badge-published { background: #D1FAE5; color: #059669; }
  @media print { body { padding: 20px; } }
</style>
</head>
<body>
<h1>SocialFlow AI — Content Export</h1>
<div class="meta">
  <span><strong>Date:</strong> ${new Date().toLocaleDateString()}</span>
  <span><strong>Total Items:</strong> ${content.length}</span>
  <span><strong>Exported by:</strong> ${req.user.name}</span>
</div>
`;

  content.forEach((item, i) => {
    html += `<h2>${i + 1}. ${item.title}</h2>`;
    html += `<div class="meta">
      <span>Platform: <strong>${item.platform}</strong></span>
      <span>Type: <strong>${item.type}</strong></span>
      <span>Date: <strong>${new Date(item.createdAt).toLocaleDateString()}</strong></span>
      <span class="badge badge-${item.status}">${item.status}</span>
    </div>`;

    if (item.content?.captions?.length) {
      html += `<h3>Captions</h3>`;
      item.content.captions.forEach((c, j) => {
        html += `<p><strong>Caption ${j + 1}</strong> — ${c.engagement || ''} Engagement</p>`;
        html += `<div class="content-box">${c.text}</div>`;
      });
    }
    if (item.content?.hashtags?.length) {
      html += `<h3>Hashtags</h3><div class="hashtags">`;
      item.content.hashtags.forEach(h => html += `<span class="hashtag">${h}</span>`);
      html += `</div>`;
    }
    if (item.content?.threads?.length) {
      html += `<h3>Twitter Thread</h3>`;
      item.content.threads.forEach(t => html += `<div class="content-box">${t}</div>`);
    }
    html += `<hr class="divider">`;
  });

  html += `</body></html>`;

  res.setHeader('Content-Type', 'text/html');
  res.setHeader('Content-Disposition', `attachment; filename="socialflow-export-${Date.now()}.html"`);
  res.send(html);
});

/**
 * @route   GET /api/export/zip
 * @desc    Export all content as ZIP archive
 * @access  Private
 */
const exportZIP = asyncHandler(async (req, res) => {
  const content = await GeneratedContent.find(buildQuery(req.user._id, req.query)).sort({ createdAt: -1 }).lean();

  if (content.length === 0) {
    res.status(404);
    throw new Error('No content found to export');
  }

  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', `attachment; filename="socialflow-export-${Date.now()}.zip"`);

  const archive = archiver('zip', { zlib: { level: 9 } });
  archive.pipe(res);

  // Add JSON file
  archive.append(JSON.stringify(content, null, 2), { name: 'content.json' });

  // Add Markdown file
  let md = `# SocialFlow AI Export\n\nDate: ${new Date().toLocaleDateString()}\nTotal: ${content.length} items\n\n---\n\n`;
  content.forEach((item, i) => {
    md += `## ${i + 1}. ${item.title}\n\nPlatform: ${item.platform} | Type: ${item.type}\n\n`;
    if (item.preview) md += `${item.preview}\n\n`;
    md += `---\n\n`;
  });
  archive.append(md, { name: 'content.md' });

  // Add per-platform folders
  const byPlatform = {};
  content.forEach(item => {
    if (!byPlatform[item.platform]) byPlatform[item.platform] = [];
    byPlatform[item.platform].push(item);
  });

  Object.entries(byPlatform).forEach(([platform, items]) => {
    let txt = items.map((item, i) => `${i + 1}. ${item.title}\n${item.preview || ''}\n---\n`).join('\n');
    archive.append(txt, { name: `${platform}/content.txt` });
  });

  archive.finalize();
});

module.exports = { exportMarkdown, exportJSON, exportPDF, exportZIP };
