# Third-Party Notices

This project (`luci-theme-airwork`) incorporates or is built for the following open-source components:

## 1. Alibaba PuHuiTi 3.0 Fonts (Subset WOFF2)
- Files:
  - `htdocs/luci-static/airwork/fonts/AlibabaPuHuiTi-Regular.woff2`
  - `htdocs/luci-static/airwork/fonts/AlibabaPuHuiTi-SemiBold.woff2`
- Copyright: Alibaba (China) Co., Ltd.
- License: Alibaba PuHuiTi Font License (perpetual, worldwide, royalty-free permission for personal and commercial use).

## 2. OpenWrt LuCI Framework
- Project: https://github.com/openwrt/luci
- License: Apache License 2.0
- `luci-theme-airwork` uses standard LuCI ucode template hooks (`header.ut`, `footer.ut`, `sysauth.ut`), `luci-base` RPC/UI APIs (`L.ui`, `L.rpc`), and `luci.mk` packaging conventions.

## 3. Optional MiSans typeface

An installation with all four original MiSans WOFF2 files in its theme fonts directory uses MiSans for the user interface. The public package contains no MiSans files. MiSans is copyright Beijing Xiaomi Mobile Software Co., Ltd. and subject to the [MiSans license](https://hyperos.mi.com/font/zh/download/).

## 4. QR Code Generator for JavaScript

[QR Code Generator 2.0.4](https://www.npmjs.com/package/qrcode-generator/v/2.0.4) by Kazuhiko Arase is bundled in `htdocs/luci-static/airwork/qr-encoder.js`. The wrapper uses the UTF-8 encoder and draws to a local canvas.

Copyright (c) 2009 Kazuhiko Arase

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
