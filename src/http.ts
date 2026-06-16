import type { Server } from "node:http";
import { randomUUID } from "node:crypto";
import type { Request, Response } from "express";
import { createMcpExpressApp } from "@modelcontextprotocol/sdk/server/express.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { isInitializeRequest } from "@modelcontextprotocol/sdk/types.js";
import { createServer } from "./server.js";

const app = createMcpExpressApp();
const preferredPort = Number(process.env.PORT || 3000);
const streamableTransports = new Map<string, StreamableHTTPServerTransport>();
const legacySseTransports = new Map<string, SSEServerTransport>();

type JsonRpcErrorBody = {
  jsonrpc: "2.0";
  error: {
    code: number;
    message: string;
  };
  id: null;
};

function jsonRpcError(message: string, code = -32000): JsonRpcErrorBody {
  return {
    jsonrpc: "2.0",
    error: { code, message },
    id: null,
  };
}

type SessionTransport = {
  sessionId?: string;
  onclose?: (() => void) | undefined;
};

function registerSessionCleanup<T extends SessionTransport>(sessions: Map<string, T>, transport: T) {
  transport.onclose = () => {
    const sessionId = transport.sessionId;
    if (sessionId) {
      sessions.delete(sessionId);
    }
  };
}

function readSessionId(headerValue: unknown): string | undefined {
  return typeof headerValue === "string" ? headerValue : undefined;
}

function requireStreamableTransport(req: Request, res: Response): StreamableHTTPServerTransport | undefined {
  const sessionId = readSessionId(req.headers["mcp-session-id"]);
  if (!sessionId) {
    res.status(400).send("Missing mcp-session-id header");
    return;
  }

  const transport = streamableTransports.get(sessionId);
  if (!transport) {
    res.status(404).send("Session not found");
    return;
  }

  return transport;
}

async function createStreamableTransport() {
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: () => randomUUID(),
    onsessioninitialized: (sessionId) => {
      streamableTransports.set(sessionId, transport);
    },
  });

  registerSessionCleanup(streamableTransports, transport);

  const server = createServer();
  await server.connect(transport);
  return transport;
}

app.post("/mcp", async (req, res) => {
  try {
    const sessionId = readSessionId(req.headers["mcp-session-id"]);
    let transport = sessionId ? streamableTransports.get(sessionId) : undefined;

    if (!transport && isInitializeRequest(req.body)) {
      transport = await createStreamableTransport();
    }

    if (!transport) {
      res.status(400).json(jsonRpcError("Bad Request: No valid session ID provided"));
      return;
    }

    await transport.handleRequest(req, res, req.body);
  } catch (error) {
    console.error("Failed to handle Streamable HTTP POST request:", error);
    if (!res.headersSent) {
      res.status(500).json(jsonRpcError("Internal server error", -32603));
    }
  }
});

app.get("/mcp", async (req, res) => {
  const transport = requireStreamableTransport(req, res);
  if (!transport) {
    return;
  }

  try {
    await transport.handleRequest(req, res);
  } catch (error) {
    console.error("Failed to establish Streamable HTTP SSE stream:", error);
    if (!res.headersSent) {
      res.status(500).send("Failed to establish stream");
    }
  }
});

app.delete("/mcp", async (req, res) => {
  const transport = requireStreamableTransport(req, res);
  if (!transport) {
    return;
  }

  try {
    await transport.handleRequest(req, res);
  } catch (error) {
    console.error("Failed to terminate Streamable HTTP session:", error);
    if (!res.headersSent) {
      res.status(500).send("Failed to terminate session");
    }
  }
});

app.get("/sse", async (_req, res) => {
  try {
    const transport = new SSEServerTransport("/messages", res);
    const sessionId = transport.sessionId;
    legacySseTransports.set(sessionId, transport);

    registerSessionCleanup(legacySseTransports, transport);

    const server = createServer();
    await server.connect(transport);
  } catch (error) {
    console.error("Failed to establish legacy SSE stream:", error);
    if (!res.headersSent) {
      res.status(500).send("Failed to establish legacy SSE stream");
    }
  }
});

app.post("/messages", async (req, res) => {
  const sessionId = typeof req.query.sessionId === "string" ? req.query.sessionId : undefined;
  if (!sessionId) {
    res.status(400).json({ error: "缺少 sessionId" });
    return;
  }

  const transport = legacySseTransports.get(sessionId);
  if (!transport) {
    res.status(404).json({ error: "未找到对应会话" });
    return;
  }

  try {
    await transport.handlePostMessage(req, res, req.body);
  } catch (error) {
    console.error("Failed to handle legacy SSE message:", error);
    if (!res.headersSent) {
      res.status(500).json({ error: "处理消息失败" });
    }
  }
});

function listen(port: number): Promise<Server> {
  return new Promise((resolve, reject) => {
    const server = app.listen(port, () => {
      console.log(`Tax search MCP Streamable HTTP server is listening on http://localhost:${port}/mcp`);
      console.log(`Legacy SSE compatibility endpoint is available at http://localhost:${port}/sse`);
      resolve(server);
    });

    server.on("error", (error: NodeJS.ErrnoException) => {
      reject(error);
    });
  });
}

async function start() {
  try {
    await listen(preferredPort);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EADDRINUSE") {
      throw error;
    }

    const fallbackPort = preferredPort + 1;
    console.warn(`Port ${preferredPort} is in use, retrying on port ${fallbackPort}.`);
    await listen(fallbackPort);
  }
}

start().catch((error) => {
  console.error("Failed to start MCP HTTP server:", error);
  process.exit(1);
});
