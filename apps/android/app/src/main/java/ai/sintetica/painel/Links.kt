package ai.sintetica.painel

import android.net.Uri

/**
 * Deep links do app (contrato em docs/integracoes/app-android.md):
 *   sintetica://foco/<slug>    → /spider?foco=<slug>   (agente, projeto ou empresa no mapa do Spider)
 *   sintetica://spider/<slug>  → /spider?foco=<slug>
 *   sintetica://galaxia/<chave>→ /?foco=<chave>        (planeta ou estação da galáxia)
 *   sintetica://rota/<caminho> → /<caminho>            (qualquer tela do painel)
 */
object Links {
    fun paraUrl(uri: Uri): String {
        val base = BuildConfig.URL_DO_PAINEL
        val alvo = (uri.pathSegments ?: emptyList()).joinToString("/").ifEmpty { "" }
        val tipo = uri.host.orEmpty()
        return when (tipo) {
            "foco", "spider" -> "$base/spider" + if (alvo.isEmpty()) "" else "?foco=" + Uri.encode(alvo)
            "galaxia" -> "$base/" + if (alvo.isEmpty()) "" else "?foco=" + Uri.encode(alvo)
            "rota" -> "$base/$alvo" + (uri.query?.let { "?$it" } ?: "")
            else -> base
        }
    }
}
