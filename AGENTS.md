<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Design

Read `docs/design-framework.md` before changing anything people see: colours, type, layout, components, motion or wording. Values live in `src/app/tokens.css`; use `var(--ef-…)`. If a change sets a new rule or value, update both in the same commit.
