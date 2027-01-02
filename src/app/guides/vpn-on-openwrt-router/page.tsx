// src/app/guides/vpn-on-openwrt-router/page.tsx
//
// Sources, read on 02.01.2027: downloads.openwrt.org (25.12.7 recommended,
// 24.10.8 still gets fixes), profiles.json of 25.12.7 for mediatek/filogic,
// qualcommax/ipq807x, rockchip/armv8, bcm27xx and x86/64 (the models named
// below), the openwrt/packages and openwrt/luci repositories (sing-box,
// xray-core, luci-proto-wireguard). About Kovra the guide says what /router
// says (src/i18n/router.ts): tried in virtual machines, not on a physical
// router. None of the models below was tried with Kovra, and the text says so.
import type { Metadata } from "next";
import Link from "next/link";
import GuideArticle from "@/components/GuideArticle";
import type { FaqItem } from "@/lib/faq-items";
import { ogImageUrl } from "@/lib/og-url";
import { buildGuideMetadata } from "@/lib/guides";
import { ROUTER_MENU } from "@/i18n/router";
import { ROUTER_CHECK_COMMAND, ROUTER_INSTALL_COMMAND } from "@/lib/kovra-router";
import { PLAN_PRICES, usd } from "@/lib/plan-prices";

const SLUG = "vpn-on-openwrt-router";
const OG = ogImageUrl("VPN on an OpenWrt Router", "VLESS + REALITY for the whole home");

export const metadata: Metadata = buildGuideMetadata(SLUG, OG);

const FAQ: FaqItem[] = [
  {
    q: "Do the devices at home need a VPN app if the router runs one?",
    a: "No. Everything connected to the router's home network uses the router's VPN, including a TV, a console or a speaker that cannot run an app. A phone needs its own app only for the time it is away from home.",
  },
  {
    q: "Can I run VLESS + REALITY on the firmware my router came with?",
    a: "Kovra's router program needs OpenWrt itself, 24.10 or newer, not the maker's firmware. Keenetic, MIPS and 32-bit ARM routers are not supported.",
  },
  {
    q: "What happens to the home internet if the VPN cannot connect?",
    a: "With Kovra on the router the home goes back to the ordinary internet after 45 seconds, and for a few seconds while the router starts. If you turn on Strict mode, there is no internet without Kovra instead.",
  },
  {
    q: "Will a router VPN be slower than an app on a laptop?",
    a: "Often, yes. The router's processor encrypts the traffic of the whole home, and it is weaker than a laptop's. We have not measured Kovra on a physical router, so we do not quote a speed.",
  },
  {
    q: "How much is Kovra for a router?",
    a: `The router plan covers one router and everything connected to it: ${usd(PLAN_PRICES.router[1].total)} for 1 month, ${usd(PLAN_PRICES.router[6].total)} for 6 months or ${usd(PLAN_PRICES.router[12].total)} for 12 months, paid once. Plans for devices do not cover a router.`,
  },
];

export default function Page() {
  return (
    <GuideArticle slug={SLUG} faq={FAQ}>
      <p>
        A VPN on the router covers the devices that cannot run a VPN app: the
        TV, the console, the work laptop you may not install anything on. You
        set it up once and the whole home network goes through it. The price
        is that the router&apos;s processor does all the work, and that the
        router has to run software that can do it. On home routers that
        usually means OpenWrt.
      </p>

      <h2>Check the router first</h2>
      <p>
        Three things decide whether a VLESS + REALITY program will run: the
        system, the processor and the free space. If OpenWrt is already
        installed, one line over SSH answers all three:
      </p>
      <pre>
        <code>{ROUTER_CHECK_COMMAND}</code>
      </pre>
      <ul>
        <li>
          <strong>System.</strong> As of January 2027{" "}
          <a href="https://downloads.openwrt.org/" rel="noopener">
            OpenWrt recommends 25.12
          </a>
          , and 24.10 still gets limited fixes. Kovra needs one of these two.
        </li>
        <li>
          <strong>Processor.</strong> <code>aarch64</code> or{" "}
          <code>x86_64</code> in the answer is what you want. With{" "}
          <code>mips</code> or <code>armv7</code> Kovra will not run.
        </li>
        <li>
          <strong>Free space.</strong> Kovra needs about 16 MB in the
          Available column.
        </li>
      </ul>

      <h2>Routers with a 64-bit build of OpenWrt</h2>
      <p>
        If you are choosing a router, these models have an official build of
        OpenWrt 25.12 for a 64-bit processor. The list comes from
        OpenWrt&apos;s own download server. We have not tried Kovra on any of
        them, so check the exact hardware version and the free space before
        you buy.
      </p>
      <div className="gd-table-scroll">
        <table>
          <thead>
            <tr>
              <th>Family</th>
              <th>Examples</th>
              <th>OpenWrt target</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Wi-Fi 6 routers on MediaTek Filogic</td>
              <td>
                GL.iNet GL-MT6000 and GL-MT3000, ASUS TUF-AX4200 and
                TUF-AX6000, Cudy WR3000 v1, Xiaomi AX3000T, OpenWrt One
              </td>
              <td>
                <a
                  href="https://downloads.openwrt.org/releases/25.12.7/targets/mediatek/filogic/"
                  rel="noopener"
                >
                  mediatek/filogic
                </a>
              </td>
            </tr>
            <tr>
              <td>Wi-Fi 6 routers on Qualcomm IPQ807x</td>
              <td>Dynalink DL-WRX36, Xiaomi AX3600, Redmi AX6</td>
              <td>qualcommax/ipq807x</td>
            </tr>
            <tr>
              <td>Small boards</td>
              <td>FriendlyARM NanoPi R2S to R6S, Raspberry Pi 4 and 5</td>
              <td>rockchip/armv8, bcm27xx</td>
            </tr>
            <tr>
              <td>Mini PCs</td>
              <td>Any PC with a 64-bit Intel or AMD processor</td>
              <td>x86/64</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Three ways to do it</h2>
      <div className="gd-table-scroll">
        <table>
          <thead>
            <tr>
              <th></th>
              <th>WireGuard</th>
              <th>sing-box or Xray by hand</th>
              <th>A provider&apos;s own program</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Where it comes from</td>
              <td>
                OpenWrt&apos;s own packages, with a{" "}
                <a
                  href="https://openwrt.org/docs/guide-user/services/vpn/wireguard/client"
                  rel="noopener"
                >
                  guide in its wiki
                </a>
              </td>
              <td>
                The OpenWrt package feed:{" "}
                <a href="https://github.com/openwrt/packages/tree/master/net/sing-box" rel="noopener">
                  sing-box
                </a>{" "}
                and{" "}
                <a href="https://github.com/openwrt/packages/tree/master/net/xray-core" rel="noopener">
                  xray-core
                </a>
              </td>
              <td>The provider&apos;s site</td>
            </tr>
            <tr>
              <td>VLESS + REALITY</td>
              <td>No</td>
              <td>Yes</td>
              <td>Depends on the provider; Kovra, yes</td>
            </tr>
            <tr>
              <td>What you write yourself</td>
              <td>Keys and a few fields in the router&apos;s page</td>
              <td>The config, the routing rules, the DNS part</td>
              <td>Nothing: a command and a sign-in code</td>
            </tr>
            <tr>
              <td>Load on the processor</td>
              <td>Lowest: it works inside the kernel</td>
              <td>Higher: an ordinary program</td>
              <td>Higher, for the same reason</td>
            </tr>
            <tr>
              <td>Choose it when</td>
              <td>Your network does not block VPNs</td>
              <td>You have your own server and like full control</td>
              <td>WireGuard is blocked and you want it to just work</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        If WireGuard connects on your line, it is a good choice for a router
        and you may not need anything else. VLESS + REALITY earns its extra
        load on networks that recognise and drop WireGuard and OpenVPN. Why
        that happens is in{" "}
        <Link href="/guides/wireguard-vs-openvpn-vs-vless">
          WireGuard vs OpenVPN vs VLESS
        </Link>
        .
      </p>

      <h2>Setting up Kovra on OpenWrt</h2>
      <ol>
        <li>
          In your Kovra account buy the router plan, add a device and choose{" "}
          <strong>Router</strong>.
        </li>
        <li>
          On a computer at home open a terminal and connect to the router, by
          default <code>ssh root@192.168.1.1</code>. The password is the one
          of the router&apos;s page.
        </li>
        <li>
          Run the install command there. It picks the files for your
          processor, checks their sums and installs them. If the router does
          not fit, it says why and changes nothing.
          <pre>
            <code>{ROUTER_INSTALL_COMMAND}</code>
          </pre>
        </li>
        <li>
          Take a sign-in code in your account. On the router&apos;s page open{" "}
          <strong>{ROUTER_MENU}</strong>, enter the code and press{" "}
          <strong>Sign in</strong>. The code works once, for ten minutes.
        </li>
        <li>
          Choose a country or leave <strong>Auto</strong>, then press{" "}
          <strong>Turn on</strong>.
        </li>
      </ol>
      <p>
        The files, their checksums and the way to remove everything are on the
        page <Link href="/router">Kovra on your router</Link>.
      </p>

      <h2>What changes at home</h2>
      <ul>
        <li>
          Every device on the home network goes through the VPN, by cable and
          by Wi-Fi. A guest network keeps going out directly, which is a handy
          place for a device that should not use the VPN.
        </li>
        <li>
          Banking apps and local services will see the country you picked. If
          one of them objects, put that device on the guest network.
        </li>
        <li>
          Ping from home devices to the internet gets no answer while Kovra is
          on. Ordinary TCP and UDP connections go through.
        </li>
        <li>
          An upgrade of OpenWrt removes Kovra, and the home goes out directly,
          with Strict mode too, until you run the same command again. The
          sign-in stays.
        </li>
      </ul>

      <h2>What we have not tested</h2>
      <p>
        Kovra for routers came out on 1 January 2027. We ran it on OpenWrt
        24.10.8 and 25.12.7 for ARM64 in virtual machines, with real
        connections to our servers. We have not run it on a physical router
        yet, and on x86-64 we only checked that the programs start. So we do
        not promise a speed or name a model as tested. If it misbehaves on
        yours, <Link href="/support">write to us</Link>.
      </p>

      <h2>When an app is the better choice</h2>
      <p>
        If you only need the VPN on a phone and a laptop, skip the router. An
        app works outside the home too, and it does not slow down everyone
        else. Kovra has{" "}
        <Link href="/apps">its own app for iPhone, Mac, Windows and Linux</Link>
        .
      </p>
    </GuideArticle>
  );
}
