// Placetta's MCP server tools, resources and prompts (src/mcpServer.ts) and the argument checker (src/toolArgs.ts), for
// the mcp function. Built by `npm run build:agent` into supabase/functions/mcp/tools.js.
export { TOOLS, PUBLIC_TOOLS, ORDER_TOOLS, CHATGPT_HIDDEN, CHATGPT_OMIT, SCOPES, ToolError, runMcpTool, page, PROMPTS, RESOURCE_TEMPLATES, listResources, readResource, resourceScope, getPrompt } from "../mcpServer";
export { checkArgs } from "../toolArgs";
// The open places database (src/geo/gazetteer.ts): fetched from the site once per isolate, so the server reads places as
// the app and the tests do. Without it the readers fall back on the lists typed by hand.
export { preloadGazetteer } from "../geo/gazetteer";
