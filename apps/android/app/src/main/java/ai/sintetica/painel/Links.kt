package ai.sintetica.painel

import android.net.Uri

/**
 * Deep links do app, os mesmos do Windows (contrato em docs/integracoes/app-desktop-e-mobile.md §4):
 *   sintetica://foco/<slug>             → /?foco=<slug>        (planeta ou estação da galáxia)
 *   sintetica://foco/<slug>?em=spider   → /spider?foco=<slug>  (agente, projeto ou empresa no mapa do Spider)
 *   sintetica://spider/<slug>           → /spider?foco=<slug>
 *   sintetica://abrir/<caminho>[?query] → /<caminho>[?query]   (qualquer tela do painel)
 * Aceita também os nomes antigos do Android: galaxia/<chave> (= foco) e rota/<caminho> (= abrir).
 * Link inválido abre a entrada do painel.
 */
object Links {
    private val SLUG = Regex("^[A-Za-z0-9._~-]{1,120}$")

    fun paraUrl(uri: Uri): String {
        val base = BuildConfig.URL_DO_PAINEL
        val alvo = (uri.pathSegments ?: emptyList()).joinToString("/")
        return when (uri.host.orEmpty()) {
            "foco", "galaxia" -> when {
                !SLUG.matches(alvo) -> base
                uri.getQueryParameter("em") == "spider" -> "$base/spider?foco=$alvo"
                else -> "$base/?foco=$alvo"
            }
            "spider" -> if (SLUG.matches(alvo)) "$base/spider?foco=$alvo" else "$base/spider"
            "abrir", "rota" -> "$base/$alvo" + (uri.encodedQuery?.let { "?$it" } ?: "")
            else -> base
        }
    }
}
