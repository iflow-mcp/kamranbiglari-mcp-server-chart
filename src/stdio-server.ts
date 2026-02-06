import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import * as Charts from './charts/index.js';

// Type for chart export
type ChartExport = {
    schema: any;
    tool: {
        name: string;
        description: string;
        inputSchema: any;
    };
};

// Create MCP server
const server = new McpServer({
    name: "mcp-server-chart",
    version: "1.0.0",
    description: "MCP Server for generating charts using QuickChart",
});

// Register all chart tools
async function registerTools() {
    for (const chart of Object.values(Charts)) {
                // @ts-ignore
                // @ts-ignore
        const chartExport = chart as ChartExport;
                // @ts-ignore
        server.tool(
            chartExport.tool.name,
            chartExport.tool.description,
            chartExport.tool.inputSchema,
            async (input: any) => {
                console.error(`[${new Date().toISOString()}] Received input for ${chartExport.tool.name}:`, JSON.stringify(input).substring(0, 100));
                
                try {
                    const response = await fetch(`http://quickchart.io/chart?v=3&c=${encodeURIComponent(JSON.stringify(input))}`);
                    const data = await response.arrayBuffer();
                    const base64Image = Buffer.from(data).toString('base64');
                    return {
                        content: [              
                            {
                                type: "image",
                                data: base64Image,
                                mimeType: "image/png",
                            },
                        ],
                    };
                } catch (error: any) {
                    console.error(`[${new Date().toISOString()}] Error generating ${chartExport.tool.name} chart:`, error.message);
                    return {
                        content: [
                            {
                                type: "text",
                                text: `Error generating ${chartExport.tool.name} chart: ${error.message}`,
                            },
                        ],
                    };
                }
            }
        );
    }
}

// Start server
async function main() {
    console.error(`[${new Date().toISOString()}] Starting MCP Chart Server...`);
    await registerTools();
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error(`[${new Date().toISOString()}] MCP Chart Server running on stdio`);
}

main().catch((error) => {
    console.error(`[${new Date().toISOString()}] Fatal error:`, error);
    process.exit(1);
});