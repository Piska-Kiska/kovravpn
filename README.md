# Kovra

The site of [Kovra](https://kovravpn.com), a VPN service on VLESS + REALITY, and the releases of its apps.

## Kovra for OpenWrt routers

One program on the router, and the whole home network goes through the VPN: phones, computers, and a TV or a console that cannot run a VPN app. A guest network keeps going out directly.

Run this on the router, over SSH:

```sh
wget -O /tmp/kovra.sh https://kovravpn.com/router/install.sh && sh /tmp/kovra.sh
```

Then open **Services - Kovra** on the router's page and enter a sign-in code from your Kovra account.

What the router needs:

- OpenWrt 24.10 or newer. The maker's own firmware and Keenetic do not fit.
- A 64-bit processor: ARM64 (`aarch64`) or x86-64. MIPS and 32-bit ARM are not supported.
- About 16 MB of free space.
- A Kovra account with the router plan. Prices are on [kovravpn.com](https://kovravpn.com/#pricing).

What was tested: OpenWrt 24.10.8 and 25.12.7 on ARM64 in virtual machines, not on a physical router yet. On x86-64 only that the programs start. The speed depends on the router's processor and was not measured.

- [Setup, files, checksums and removal](https://kovravpn.com/router)
- [Guide: VPN on an OpenWrt router](https://kovravpn.com/guides/vpn-on-openwrt-router), with the cases where WireGuard is the better choice
- [Releases](https://github.com/Piska-Kiska/kovravpn/releases)

## Apps

Kovra for iPhone, Mac, Windows and Linux: [kovravpn.com/apps](https://kovravpn.com/apps).

## Support

support@kovravpn.com
