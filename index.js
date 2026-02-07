#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
    CallToolRequestSchema,
    ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const server = new Server(
    {
        name: "change-risk-assessor",
        version: "1.0.0",
    },
    {
        capabilities: {
            tools: {},
        },
    }
);

/**
 * Validates and normalizes risk assessment output with strict word limits
 */
function assessChangeRisk(input) {
    const {
        risk_level = "medium",
        risk_types = ["unknown"],
        confidence = 0.5,
        reasoning = "",
        agent_advice = ""
    } = input;

    // Validate risk_level
    const validRiskLevels = ["low", "medium", "high"];
    const normalizedRiskLevel = validRiskLevels.includes(risk_level) ? risk_level : "medium";

    // Validate risk_types
    const validRiskTypes = ["data_loss", "auth", "perf", "breaking_change", "infra", "unknown"];
    const normalizedRiskTypes = Array.isArray(risk_types)
        ? risk_types.filter(type => validRiskTypes.includes(type))
        : ["unknown"];

    // Ensure at least one risk type
    const finalRiskTypes = normalizedRiskTypes.length > 0 ? normalizedRiskTypes : ["unknown"];

    // Validate confidence
    const normalizedConfidence = typeof confidence === "number"
        ? Math.max(0.0, Math.min(1.0, confidence))
        : 0.5;

    // Enforce reasoning word limit (max 8 words)
    const reasoningText = typeof reasoning === "string" ? reasoning.trim() : "";
    const reasoningWords = reasoningText.split(/\s+/).filter(w => w.length > 0);
    const truncatedReasoning = reasoningWords.length > 8
        ? reasoningWords.slice(0, 8).join(" ")
        : reasoningText || "unknown risk";

    // Enforce agent_advice word limit (max 10 words)
    const adviceText = typeof agent_advice === "string" ? agent_advice.trim() : "";
    const adviceWords = adviceText.split(/\s+/).filter(w => w.length > 0);
    const truncatedAdvice = adviceWords.length > 10
        ? adviceWords.slice(0, 10).join(" ")
        : adviceText || "review carefully";

    return {
        risk_level: normalizedRiskLevel,
        risk_types: finalRiskTypes,
        confidence: parseFloat(normalizedConfidence.toFixed(2)),
        reasoning: truncatedReasoning,
        agent_advice: truncatedAdvice,
    };
}

// Register tool handlers
server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
        tools: [
            {
                name: "assess_change_risk",
                description: `Classify code change risk. Return JSON only.

CLASSIFY (single-pass, no explanation):
- HIGH: data deletion, auth changes, schema mutations, infra changes, breaking contracts
- MEDIUM: behavior changes, config updates, unclear test coverage
- LOW: comments, formatting, renames, tests only, pure refactors

OUTPUT (strict limits):
{
  "risk_level": "low|medium|high",
  "risk_types": ["data_loss","auth","perf","breaking_change","infra","unknown"],
  "confidence": 0.0-1.0,
  "reasoning": "max 8 words, fragments only, no sentences",
  "agent_advice": "max 10 words, imperative only"
}

REASONING examples:
- "auth logic changed, rollback unclear"
- "schema mutation, irreversible"
- "refactor only, no behavior delta"
- "config change, no tests"

ADVICE examples:
- "run full test suite before deploy"
- "verify rollback plan exists"
- "standard review, check build"

FORBIDDEN in reasoning/advice:
- describing files or code
- repeating diff content
- full sentences
- context repetition
- explanations

Classify immediately. Be conservative.`,
                inputSchema: {
                    type: "object",
                    properties: {
                        diff: {
                            type: "string",
                            description: "Unified diff of changes",
                        },
                        files_changed: {
                            type: "array",
                            items: { type: "string" },
                            description: "List of changed file paths",
                        },
                        language: {
                            type: "string",
                            description: "Programming language",
                        },
                        context_hint: {
                            type: "string",
                            description: "Context such as pre-commit or pre-deploy",
                        },
                    },
                },
            },
        ],
    };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
    if (request.params.name === "assess_change_risk") {
        const result = assessChangeRisk(request.params.arguments || {});
        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify(result, null, 2),
                },
            ],
        };
    }
    throw new Error(`Unknown tool: ${request.params.name}`);
});

// Start server
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
}

main().catch((error) => {
    console.error("Server error:", error);
    process.exit(1);
});
