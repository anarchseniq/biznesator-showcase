/**
 * Real-Time Collaborative Editing (CRDT)
 * --------------------------------------
 * Excerpt from the Biznesator platform (server side).
 *
 * Documents are edited live by multiple users at once. The transport is a
 * Hocuspocus WebSocket server; the data model is a Yjs CRDT, so concurrent
 * edits merge without conflicts and without a central lock.
 *
 * Two things make this excerpt interesting:
 *
 *   1. Auth is reused, not reinvented — the same JWT + access-control layer
 *      that guards the REST API also authorizes each socket, and READ-only
 *      collaborators get a read-only connection automatically.
 *
 *   2. Zero-migration onboarding — the first time a document is opened
 *      collaboratively, its existing rich-text JSON is transparently
 *      converted into a Yjs document and persisted, so legacy content
 *      "just works" without a batch migration.
 *
 * NOTE: Trimmed, self-contained excerpt for portfolio purposes.
 */

import { Hocuspocus } from "@hocuspocus/server";
import { Database } from "@hocuspocus/extension-database";
import * as Y from "yjs";

import { verifyToken } from "./auth";
import { checkResourceAccess, type ResourceType } from "./access-control";

/** Document names arrive as "DOCUMENT:<id>" / "STRATEGY_SPACE_DOCUMENT:<id>". */
function parseDocumentName(
  name: string,
): { resourceType: ResourceType; resourceId: string } | null {
  const [type, id, ...rest] = name.split(":");
  if (!id || rest.length) return null;
  const valid: ResourceType[] = [
    "STRATEGY_SPACE",
    "DOCUMENT",
    "DOCUMENT_FOLDER",
    "STRATEGY_SPACE_DOCUMENT",
    "STRATEGY_SPACE_FOLDER",
  ];
  return valid.includes(type as ResourceType)
    ? { resourceType: type as ResourceType, resourceId: id }
    : null;
}

export const collaborationServer = new Hocuspocus({
  /** Validate the document name before any auth data is available. */
  async onConnect({ documentName }: any) {
    if (!parseDocumentName(documentName)) {
      throw new Error("Invalid document name");
    }
  },

  /** Authenticate the JWT and authorize against the shared access layer. */
  async onAuthenticate(data: any) {
    const { token, documentName, connectionConfig } = data;
    if (!token) throw new Error("Authentication required");

    const { userId, email } = verifyToken(token);
    const parsed = parseDocumentName(documentName)!;

    const access = await checkResourceAccess(
      userId,
      parsed.resourceType,
      parsed.resourceId,
      "READ",
    );
    if (!access.allowed) throw new Error("Access denied");

    // Downgrade the socket to read-only for viewers.
    if (access.permission === "READ" && connectionConfig) {
      connectionConfig.readOnly = true;
    }

    return { user: { id: userId, email } };
  },

  extensions: [
    new Database({
      /** Load persisted CRDT state, migrating legacy JSON on first open. */
      async fetch({ documentName }) {
        const parsed = parseDocumentName(documentName);
        if (!parsed) return null;

        const stored = await loadCollaborationState(parsed);
        if (stored) return stored;

        const legacy = await loadLegacyRichText(parsed);
        if (!legacy) return null;

        const state = Y.encodeStateAsUpdate(richTextJsonToYDoc(legacy));
        await saveCollaborationState(parsed, Buffer.from(state));
        return state;
      },

      /** Persist the merged CRDT state on every debounced change. */
      async store({ documentName, state }) {
        const parsed = parseDocumentName(documentName);
        if (parsed) await saveCollaborationState(parsed, Buffer.from(state));
      },
    }),
  ],
});

/** Convert a rich-text JSON tree into an equivalent Yjs XML document. */
function richTextJsonToYDoc(json: any): Y.Doc {
  const doc = new Y.Doc();
  const fragment = doc.getXmlFragment("default");
  if (json?.type === "doc" && Array.isArray(json.content)) {
    fragment.push(json.content.map(nodeToXml).filter(Boolean) as Y.XmlElement[]);
  }
  return doc;
}

function nodeToXml(node: any): Y.XmlElement | Y.XmlText | null {
  if (!node?.type) return null;
  if (node.type === "text") {
    const text = new Y.XmlText();
    if (node.text) text.insert(0, node.text);
    return text;
  }
  const el = new Y.XmlElement(node.type);
  for (const [k, v] of Object.entries(node.attrs ?? {})) {
    if (v != null) el.setAttribute(k, v as string);
  }
  const children = (node.content ?? []).map(nodeToXml).filter(Boolean);
  if (children.length) el.push(children as Y.XmlElement[]);
  return el;
}

// Persistence helpers are backed by the database layer and are omitted from
// this excerpt.
declare function loadCollaborationState(r: {
  resourceType: ResourceType;
  resourceId: string;
}): Promise<Uint8Array | null>;
declare function saveCollaborationState(
  r: { resourceType: ResourceType; resourceId: string },
  state: Buffer,
): Promise<void>;
declare function loadLegacyRichText(r: {
  resourceType: ResourceType;
  resourceId: string;
}): Promise<any | null>;
