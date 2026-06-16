#!/usr/bin/env node
const mode = process.argv[2] ?? "stdio";
switch (mode) {
    case "stdio":
        await import("./stdio.js");
        break;
    case "http":
        await import("./http.js");
        break;
    case "sse":
        await import("./sse.js");
        break;
    case "-h":
    case "--help":
        console.log(`Usage:
  tax-search-mcp              Start stdio MCP server
  tax-search-mcp stdio        Start stdio MCP server
  tax-search-mcp http         Start Streamable HTTP server
  tax-search-mcp sse          Start legacy SSE-compatible HTTP server

Environment:
  PORT=3000                   HTTP server port
`);
        break;
    default:
        console.error(`Unknown mode: ${mode}`);
        console.error("Run `tax-search-mcp --help` for usage.");
        process.exit(1);
}
export {};
//# sourceMappingURL=cli.js.map