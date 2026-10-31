package ai.sintetica.painel

import org.junit.Assert.assertEquals
import org.junit.Test

/** Tabela §4 de docs/integracoes/app-desktop-e-mobile.md, sobre a parte pura de Links. */
class LinksTest {
    private val b = "https://painel.exemplo"
    private fun m(host: String, vararg seg: String, q: String? = null) = Links.montar(b, host, seg.toList(), q)

    @Test fun foco() = assertEquals("$b/spider?foco=edwin", m("foco", "edwin"))
    @Test fun spider() = assertEquals("$b/spider?foco=edwin", m("spider", "edwin"))
    @Test fun galaxia() = assertEquals("$b/?foco=sintetica", m("galaxia", "sintetica"))
    @Test fun rotaComCaminho() = assertEquals("$b/clientes/comercial", m("rota", "clientes", "comercial"))
    @Test fun abrirEhSinonimoDeRota() = assertEquals(m("rota", "clientes", "comercial"), m("abrir", "clientes", "comercial"))
    @Test fun rotaComQuery() = assertEquals("$b/spider?a=1&b=2", m("rota", "spider", q = "a=1&b=2"))
    @Test fun slugComPontoTilNoTracoSublinhado() = assertEquals("$b/spider?foco=a.b_c~d-1", m("foco", "a.b_c~d-1"))
    @Test fun slugInvalidoAbreSemFoco() {
        assertEquals("$b/spider", m("foco", "a b"))
        assertEquals("$b/spider", m("foco", "a", "b"))
        assertEquals("$b/", m("galaxia", "x".repeat(121)))
    }
    @Test fun slugDe120Vale() = assertEquals("$b/spider?foco=${"x".repeat(120)}", m("foco", "x".repeat(120)))
    @Test fun focoSemSlug() = assertEquals("$b/spider", Links.montar(b, "foco", emptyList(), null))
    @Test fun hostDesconhecidoVaiParaABase() = assertEquals(b, m("outro", "x"))
}
