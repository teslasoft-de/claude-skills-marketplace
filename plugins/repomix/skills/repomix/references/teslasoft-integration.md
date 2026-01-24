# Teslasoft Integration

## Common Workflows

**Pack for AI Code Review:**
```bash
cd D:\TeamProjects\Teslasoft\webstatic
bunx repomix --style markdown -o webstatic-codebase.md
```

**Pack TypeScript projects (compressed):**
```bash
bunx repomix --compress --include "src/**/*.ts" --ignore "node_modules/**"
```

**Pack remote repository:**
```bash
bunx repomix --remote teslasoft-de/my-cv --style markdown
```

---

## Repository Paths

**Windows:**
- Teslasoft: `D:\TeamProjects\Teslasoft\`
- AwesomeNodes: `D:\TeamProjects\AwesomeNodes\`

**WSL:**
- Teslasoft: `/mnt/d/TeamProjects/Teslasoft/`
- AwesomeNodes: `/mnt/d/TeamProjects/AwesomeNodes/`

---

## Usage Guidelines

When this skill is invoked:

1. **Prefer bunx** over global installation for consistency
2. **Use compression** for large codebases to reduce tokens
3. **Choose format** based on target (XML for LLMs, Markdown for humans)
4. **Filter files** to include only relevant code
5. **Check security** warnings before sharing output
6. **Consider token limits** of target LLM

---

## Related Skills

- `/teslasoft` - Teslasoft business context and portfolio goals
- `/webstatic` - WebStatic PHP/TypeScript CMS framework context
- `/collab` - Collaboration workflow (auto-refreshes bundles on publish)