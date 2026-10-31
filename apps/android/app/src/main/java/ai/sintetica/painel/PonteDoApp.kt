package ai.sintetica.painel

import android.content.Intent
import android.net.Uri
import android.webkit.JavascriptInterface

/**
 * Ponte entre o painel e o Android (window.SinteticaNativo). Só o painel de produção roda na WebView, e links de
 * fora abrem no navegador, então a ponte não recebe código de terceiros.
 */
class PonteDoApp(private val ctx: MainActivity) {
    /** Notificação do aparelho a partir do painel (rota opcional, ex. "/spider?foco=edwin" abre ao tocar). */
    @JavascriptInterface
    fun notificar(titulo: String, corpo: String, rota: String?) {
        Avisos.mostrar(ctx, titulo, corpo, rota)
    }

    /** Barras do sistema escondidas (visualizações em tela cheia). */
    @JavascriptInterface
    fun imersivo(ligado: Boolean) {
        ctx.runOnUiThread { ctx.imersivo(ligado) }
    }

    /** Abre um endereço no navegador do aparelho (download do APK novo, por exemplo). */
    @JavascriptInterface
    fun abrirNoNavegador(url: String) {
        runCatching { ctx.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
    }

    @JavascriptInterface
    fun versao(): String = BuildConfig.VERSION_NAME

    companion object {
        /** window.__SINTETICA_APP__ = { plataforma, versao, build } (contrato app-desktop-e-mobile). */
        fun scriptDeIdentidade(): String =
            "window.__SINTETICA_APP__=window.__SINTETICA_APP__||{plataforma:'android',versao:'${BuildConfig.VERSION_NAME}',build:${BuildConfig.VERSION_CODE},nativo:true};"
    }
}
