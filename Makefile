# Copyright (C) 2026 tanjiu90
# Licensed under the Apache License, Version 2.0

include $(TOPDIR)/rules.mk

PKG_NAME:=luci-theme-airwork
PKG_VERSION:=2.0.0
PKG_RELEASE:=1
PKG_LICENSE:=Apache-2.0
PKG_MAINTAINER:=tanjiu90 <tanjiu90@users.noreply.github.com>

LUCI_TITLE:=Airwork - Surface-First Light & Dark Workbench Theme
LUCI_DEPENDS:=+luci-base
LUCI_PKGARCH:=all

ifneq ($(wildcard $(CURDIR)/../../luci.mk),)
include ../../luci.mk
else ifneq ($(wildcard $(TOPDIR)/feeds/luci/luci.mk),)
include $(TOPDIR)/feeds/luci/luci.mk
else
include ../../luci.mk
endif

# call BuildPackage - OpenWrt buildroot signature
