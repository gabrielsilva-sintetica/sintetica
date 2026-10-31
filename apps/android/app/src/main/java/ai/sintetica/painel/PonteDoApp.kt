package ai.sintetica.painel

import android.content.Intent
import android.net.Uri
import android.webkit.JavascriptInterface
import org.json.JSONObject

/**
 * Ponte entre o painel e o Android (window.SinteticaNativo). Só o painel de produção roda na WebView, e links de
 * fora abrem no navegador, então a ponte não recebe código de terceiros. A página usa o objeto do contrato,
 * window.__SINTETICA_APP__ (mesmos nomes do Windows), montado por scriptDeIdentidade() sobre esta ponte.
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

    /** Procura o APK novo agora, fora da thread da página; responde pela promessa `id` com o estado do contrato. */
    @JavascriptInterface
    fun buscarAtualizacao(id: String) {
        Thread {
            val estado = runCatching { Atualizador.verificar(ctx.applicationContext, forcar = true) }.getOrDefault("erro")
            ctx.executarJs("window.__SINTETICA_APP__&&window.__SINTETICA_APP__._responder(${JSONObject.quote(id)},${JSONObject.quote(estado)})")
        }.start()
    }

    companion object {
        /** Cabeçalho do contrato nas cargas que o app faz (o WebView não deixa pôr em toda sub-requisição). */
        val CABECALHOS = mapOf("X-Sintetica-App" to "android/${BuildConfig.VERSION_NAME}")

        /**
         * window.__SINTETICA_APP__ (contrato app-desktop-e-mobile §2): contrato, plataforma, versao, notificar,
         * telaCheia, buscarAtualizacao, abrirExterno; build e nativo a mais. tentarAgora fica ausente (a tela offline
         * do Android tem o próprio botão).
         */
        fun scriptDeIdentidade(): String = """
            (function(){
              if (window.__SINTETICA_APP__) return;
              var n = window.SinteticaNativo, pend = {}, seq = 0;
              window.__SINTETICA_APP__ = {
                contrato: 1, plataforma: 'android', versao: '${BuildConfig.VERSION_NAME}', build: ${BuildConfig.VERSION_CODE}, nativo: true,
                notificar: function(o){ o = o || {}; n.notificar(String(o.titulo || ''), String(o.corpo || ''), o.rota ? String(o.rota) : null); return Promise.resolve(true); },
                telaCheia: function(ligar){ n.imersivo(ligar !== false); return Promise.resolve(true); },
                abrirExterno: function(url){ n.abrirNoNavegador(String(url || '')); return Promise.resolve(true); },
                buscarAtualizacao: function(){ var id = 'a' + (++seq); return new Promise(function(r){ pend[id] = r; n.buscarAtualizacao(id); }); },
                _responder: function(id, estado){ var r = pend[id]; delete pend[id]; if (r) r({ estado: estado }); }
              };
            })();
        """.trimIndent()
    }
}
