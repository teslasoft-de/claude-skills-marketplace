/**
 * schemas/types/context-packet.ts — Context Packet frontmatter schema.
 * Used by vault-mcp context_packet_* tools for agent context handoff.
 */
import { z } from "zod";

const DateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const ContextPacketSchema = z
  .object({
    // ── REQUIRED ──────────────────────────────────────────────────────────
    type: z.literal("context-packet"),

    // ── IMPORTANT ─────────────────────────────────────────────────────────
    session: z.string().optional(),
    project: z.string().optional(),
    created: z.string().regex(DateRegex).optional(),

    // ── OPTIONAL ──────────────────────────────────────────────────────────
    tags: z.array(z.string()).optional(),
    domain: z.string().optional(),
    agent: z.string().optional(),
    status: z.string().optional(),
  })
  .passthrough();

export type ContextPacket = z.infer<typeof ContextPacketSchema>;
