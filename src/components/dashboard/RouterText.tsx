// src/components/dashboard/RouterText.tsx
// A sentence about the router with its two fixed names in it, the same in
// every language: `{menu}` is where Kovra's page is in the router's menu,
// `{cmd}` the command that asks for the code instead of the page. Neither is
// ever broken across two lines.
import { Fragment } from "react";

export const ROUTER_MENU = "Services - Kovra";
export const ROUTER_LOGIN_COMMAND = "kovra-router login";

export function RouterText({ text }: { text: string }) {
  return text.split(/(\{menu\}|\{cmd\})/).map((part, i) =>
    part === "{menu}" ? (
      <span key={i} className="kc-nowrap">
        {ROUTER_MENU}
      </span>
    ) : part === "{cmd}" ? (
      <code key={i} className="kc-router-cmd">
        {ROUTER_LOGIN_COMMAND}
      </code>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}
