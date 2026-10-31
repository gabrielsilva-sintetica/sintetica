package ai.sintetica.painel

import android.net.Uri

/**
 * Deep links do app, a mesma tabela do Windows (contrato em docs/integracoes/app-desktop-e-mobile.md §4):
 *   sintetica://foco/<slug>              → /spider?foco=<slug>  (agente, projeto ou empresa no mapa do Spider)
 *   sintetica://spider/<slug>            → /spider?foco=<slug>
 *   sintetica://galaxia/<chave>          → /?foco=<chave>       (planeta ou estação da galáxia)
 *   sintetica://rota/<caminho>[?query]   → /<caminho>[?query]   (qualquer tela do painel)
 *   sintetica://abrir/<caminho>[?query]  → sinônimo de rota
 * Slug inválido abre a tela do tipo sem foco.
 */
object Links {
    private val SLUG = Regex("^[A-Za-z0-9._~-]{1,120}$")

    fun paraUrl(uri: Uri): String =
        montar(BuildConfig.URL_DO_PAINEL, uri.host.orEmpty(), uri.pathSegments ?: emptyList(), uri.encodedQuery)

    /** Parte pura (JVM, sem Android): é a que o teste unitário cobre. */
    internal fun montar(base: String, host: String, segmentos: List<String>, queryCodificada: String?): String {
        val alvo = segmentos.joinToString("/")
        val foco = if (SLUG.matches(alvo)) "?foco=$alvo" else ""
        return when (host) {
            "foco", "spider" -> "$base/spider$foco"
            "galaxia" -> "$base/$foco"
            "rota", "abrir" -> "$base/$alvo" + (queryCodificada?.let { "?$it" } ?: "")
            else -> base
        }
    }
}
