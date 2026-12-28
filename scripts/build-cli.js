// Stages the npm package (the `agent-standup` command, no editor needed) in dist-cli/ from the same sources as the VS Code extension.
//   node scripts/build-cli.js            → dist-cli/ (then: cd dist-cli && npm pack      or      npm publish --access public)
// The extension keeps the name "agent-standup" (its Marketplace identity); the npm package is scoped because the unscoped npm name belongs to another project.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(root, 'dist-cli'), pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const NAME = process.env.CLI_PACKAGE_NAME || '@double_geste/agent-standup';
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const cp = (rel) => fs.cpSync(path.join(root, rel), path.join(out, rel), { recursive: true });
['server.js', 'boards.js', 'steps.js', 'codex.js', 'vibe.js', 'antigravity.js', 'cursor.js', 'ask.js', 'limits.js', 'reply.js', 'kokoro.js', 'kokoro-worker.js', 'supertonic-worker.js', 'zh-g2p.js', 'demo.js', 'LICENSE', 'CHANGELOG.md', 'public', 'bin', 'examples/cats', 'examples/vampire'].forEach(cp);   // the cat pack and the free vampire ship with the command too
fs.mkdirSync(path.join(out, 'media'), { recursive: true }); fs.copyFileSync(path.join(root, 'media/icon.png'), path.join(out, 'media/icon.png'));
const cli = {
  name: NAME, version: pkg.version, description: 'Your Claude Code, Codex and Mistral Vibe agents as a live video call, from the terminal: a local page in your browser, plus one-line status for status bars. Free, open source, zero token cost.',
  bin: { 'agent-standup': 'bin/agent-standup.js' }, main: 'server.js', files: ['bin', 'server.js', 'boards.js', 'steps.js', 'codex.js', 'vibe.js', 'antigravity.js', 'cursor.js', 'ask.js', 'limits.js', 'reply.js', 'kokoro.js', 'kokoro-worker.js', 'supertonic-worker.js', 'zh-g2p.js', 'demo.js', 'public', 'examples', 'media', 'LICENSE', 'README.md', 'CHANGELOG.md'], license: 'MIT',
  engines: { node: '>=18' }, repository: { type: 'git', url: String(pkg.repository.url).replace(/^(git\+)?/, 'git+') }, homepage: pkg.homepage, bugs: pkg.bugs, keywords: ['claude-code', 'claude', 'codex', 'agents', 'sub-agents', 'monitoring', 'viewer', 'statusline', 'standup'],
  author: 'Double Geste', publishConfig: { access: 'public' },
};
fs.writeFileSync(path.join(out, 'package.json'), JSON.stringify(cli, null, 2) + '\n');
fs.writeFileSync(path.join(out, 'README.md'), `# Agent Standup (command line)

Your Claude Code, Codex and Mistral Vibe sessions as a live team call, without any editor. Free, MIT, and by default it never calls Claude: it reads the session files Claude Code, Codex, Mistral Vibe and Cowork already write, and calls Claude only to translate a call held in another language (French, Spanish or Brazilian Portuguese, or German, Danish, Japanese, Korean or Chinese once you say yes), or for the optional jokes.

\`\`\`bash
npx ${NAME}            # then open http://localhost:4747   (add --open to open it for you)
npx ${NAME} status     # ✋ 1 needs you · ⚙ 3 working
\`\`\`

Install once for status bars (faster than npx): \`npm i -g ${NAME}\`

- **Claude Code status line**: in \`~/.claude/settings.json\` add \`{ "statusLine": { "type": "command", "command": "agent-standup statusline" } }\`
- **tmux**: \`set -g status-right '#(agent-standup status --here)'\`
- **Anything else**: \`agent-standup status --json\`

Full documentation, the VS Code extension, the desktop app and the demo: ${pkg.homepage} · ${String(pkg.repository.url).replace(/\\.git$/, '')}

Unofficial: not affiliated with Anthropic, OpenAI or Mistral AI.
`);
console.log(`staged ${NAME}@${pkg.version} in dist-cli/`);
