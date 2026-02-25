#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const API_KEY = process.env.BLS_API_KEY || "";
const server = new McpServer({ name: "mcp-bls", version: "1.0.0" });

async function bls(seriesIds: string[], startYear?: string, endYear?: string) {
  const body: any = { seriesid: seriesIds, registrationkey: API_KEY || undefined };
  if (startYear) body.startyear = startYear;
  if (endYear) body.endyear = endYear;
  const res = await fetch("https://api.bls.gov/publicAPI/v2/timeseries/data/", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`BLS API ${res.status}: ${await res.text()}`);
  return res.json();
}

server.tool("get_series", "Get BLS time series data by series ID", {
  series_ids: z.array(z.string()).describe("BLS series IDs (e.g., ['CUUR0000SA0'] for CPI-U)"),
  start_year: z.string().optional().describe("Start year (e.g., '2020')"),
  end_year: z.string().optional().describe("End year (e.g., '2024')"),
}, async ({ series_ids, start_year, end_year }) => {
  const data = await bls(series_ids, start_year, end_year);
  return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
});

server.tool("unemployment_rate", "Get US unemployment rate (U-3)", {
  start_year: z.string().optional(),
  end_year: z.string().optional(),
}, async ({ start_year, end_year }) => {
  const data = await bls(["LNS14000000"], start_year, end_year);
  const series = data.Results?.series?.[0]?.data || [];
  return { content: [{ type: "text", text: JSON.stringify(series, null, 2) }] };
});

server.tool("cpi", "Get Consumer Price Index (CPI-U, All Urban Consumers)", {
  start_year: z.string().optional(),
  end_year: z.string().optional(),
}, async ({ start_year, end_year }) => {
  const data = await bls(["CUUR0000SA0"], start_year, end_year);
  const series = data.Results?.series?.[0]?.data || [];
  return { content: [{ type: "text", text: JSON.stringify(series, null, 2) }] };
});

server.tool("nonfarm_payrolls", "Get total nonfarm employment (jobs report)", {
  start_year: z.string().optional(),
  end_year: z.string().optional(),
}, async ({ start_year, end_year }) => {
  const data = await bls(["CES0000000001"], start_year, end_year);
  const series = data.Results?.series?.[0]?.data || [];
  return { content: [{ type: "text", text: JSON.stringify(series, null, 2) }] };
});

server.tool("average_hourly_earnings", "Get average hourly earnings of all employees", {
  start_year: z.string().optional(),
  end_year: z.string().optional(),
}, async ({ start_year, end_year }) => {
  const data = await bls(["CES0500000003"], start_year, end_year);
  const series = data.Results?.series?.[0]?.data || [];
  return { content: [{ type: "text", text: JSON.stringify(series, null, 2) }] };
});

server.tool("ppi", "Get Producer Price Index (all commodities)", {
  start_year: z.string().optional(),
  end_year: z.string().optional(),
}, async ({ start_year, end_year }) => {
  const data = await bls(["WPUFD49104"], start_year, end_year);
  const series = data.Results?.series?.[0]?.data || [];
  return { content: [{ type: "text", text: JSON.stringify(series, null, 2) }] };
});

server.tool("jolts_openings", "Get JOLTS job openings (total nonfarm)", {
  start_year: z.string().optional(),
  end_year: z.string().optional(),
}, async ({ start_year, end_year }) => {
  const data = await bls(["JTS000000000000000JOL"], start_year, end_year);
  const series = data.Results?.series?.[0]?.data || [];
  return { content: [{ type: "text", text: JSON.stringify(series, null, 2) }] };
});

const transport = new StdioServerTransport();
await server.connect(transport);
