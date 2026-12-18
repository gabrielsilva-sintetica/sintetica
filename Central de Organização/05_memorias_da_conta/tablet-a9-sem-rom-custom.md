---
name: tablet-a9-sem-rom-custom
description: "Galaxy Tab A9+ do Gabriel (SM-X210) está em One UI 8 binary C — bootloader não desbloqueia, ROM custom inviável"
metadata:
  node_type: memory
  type: project
  originSessionId: d88b7d75-ee0f-4b32-989a-a06d67c64991
  modified: 2026-10-28T01:06:17.341Z
---

Tablet SM-X210 (gta9pwifi, CSC ZTO), verificado via ADB em 2026-10-27: firmware X210XXSCEZG1, Android 16, One UI 8.0, binary C (12), bootloader travado, sem propriedades de OEM Unlock (`sys.oem_unlock_allowed` e `ro.oem_unlock_supported` vazios). Downgrade para binary 9 é bloqueado pelo anti-rollback, então o guia de LineageOS GSI via Odin não se aplica.

**Why:** a One UI 8 (binary 10+) removeu o OEM Unlock; tentar seguir guias de ROM custom só gasta tempo ou arrisca o aparelho.
**How to apply:** para deixar o tablet leve para o A2A, use debloat sem root via ADB (`pm uninstall --user 0`, reversível) + PWAs, não ROM custom. Debloat feito em 2026-10-27: 89 pacotes removidos (Samsung, Google extras, Microsoft, Netflix, Spotify, Galaxy Store), animações em 0; Play Store/GMS/launcher/Chrome mantidos; volta com `adb shell cmd package install-existing <pacote>`. Pesquisa de destrava (out/2026): nenhum método para o SM-X210 em One UI 8. Auto Blocker (Bloqueador automático) precisa estar desligado para a depuração USB funcionar. Ver [[sintetica-contexto-mapa]].
