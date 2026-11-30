import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

let pathname = "/student";
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));
vi.mock("@/app/actions/chat", () => ({ chatFetchAction: vi.fn(), chatSendAction: vi.fn() }));

import { ChatWidget } from "./chat-widget";

describe("ChatWidget", () => {
  it("shows a closed 'Chat with us' button on the dashboard", () => {
    pathname = "/student";
    const html = renderToStaticMarkup(createElement(ChatWidget));
    expect(html).toContain("Chat with us");
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain('role="dialog"');
  });
  it("is hidden on the Messages page, which is already the full chat", () => {
    pathname = "/student/messages";
    expect(renderToStaticMarkup(createElement(ChatWidget))).toBe("");
  });
});
