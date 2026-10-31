package ai.sintetica.painel

import android.Manifest
import android.annotation.SuppressLint
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.net.ConnectivityManager
import android.net.Network
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.view.View
import android.view.ViewGroup
import android.webkit.CookieManager
import android.webkit.PermissionRequest
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.activity.OnBackPressedCallback
import androidx.activity.ComponentActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat

/**
 * Casco leve do Painel A2A: uma WebView em tela cheia que carrega o painel de produção (a fonte da verdade) e
 * acrescenta o que o navegador não dá: voz do Vega sem pergunta repetida, notificações, deep links, botão voltar
 * sensato, barras na cor do painel, reserva offline e recuperação se o processo da WebView cair.
 */
class MainActivity : ComponentActivity() {
    private lateinit var raiz: FrameLayout
    private var web: WebView? = null
    private var pedidoDeMicrofone: PermissionRequest? = null
    private var rede: ConnectivityManager.NetworkCallback? = null
    private var offline = false

    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, false)
        raiz = FrameLayout(this).apply { setBackgroundColor(0xFF000000.toInt()) }
        setContentView(raiz)
        // As barras do sistema ficam pretas, como o painel; o conteúdo só se afasta delas.
        ViewCompat.setOnApplyWindowInsetsListener(raiz) { v, insets ->
            val barras = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            val teclado = insets.getInsets(WindowInsetsCompat.Type.ime())
            v.setPadding(barras.left, barras.top, barras.right, maxOf(barras.bottom, teclado.bottom))
            WindowInsetsCompat.CONSUMED
        }
        WindowInsetsControllerCompat(window, raiz).apply {
            isAppearanceLightStatusBars = false
            isAppearanceLightNavigationBars = false
        }

        criarWebView()
        AvisosWorker.agendar(this)
        pedirNotificacoes()

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                val w = web
                when {
                    w != null && !offline && w.canGoBack() -> w.goBack()
                    else -> moveTaskToBack(true) // sai para a tela inicial sem matar a sessão nem o estado do painel
                }
            }
        })

        if (savedInstanceState == null) abrir(intent) else web?.restoreState(savedInstanceState)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        abrir(intent)
    }

    // ---------------------------------------------------------------- WebView
    @SuppressLint("SetJavaScriptEnabled")
    private fun criarWebView() {
        web?.let {
            raiz.removeView(it)
            it.destroy()
        }
        val w = WebView(this)
        w.setBackgroundColor(0xFF000000.toInt())
        w.layoutParams = FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
        w.setLayerType(View.LAYER_TYPE_HARDWARE, null)
        w.overScrollMode = View.OVER_SCROLL_NEVER
        w.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            mediaPlaybackRequiresUserGesture = false // sons da plataforma e voz do Vega
            cacheMode = WebSettings.LOAD_DEFAULT
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            allowFileAccess = false
            allowContentAccess = false
            setSupportMultipleWindows(false)
            useWideViewPort = true
            loadWithOverviewMode = false
            builtInZoomControls = false
            setSupportZoom(false)
            // O painel reconhece o app por este sufixo (e por window.__SINTETICA_APP__, injetado pela ponte).
            userAgentString = "$userAgentString SinteticaApp/android/${BuildConfig.VERSION_NAME}"
        }
        CookieManager.getInstance().apply {
            setAcceptCookie(true)
            setAcceptThirdPartyCookies(w, true)
        }
        w.addJavascriptInterface(PonteDoApp(this), "SinteticaNativo")
        w.webViewClient = ClienteWeb()
        w.webChromeClient = ClienteChrome()
        web = w
        raiz.addView(w, 0)
    }

    private inner class ClienteWeb : WebViewClient() {
        override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
            val uri = request.url
            if (uri.host == Uri.parse(BuildConfig.URL_DO_PAINEL).host) return false
            if (uri.scheme == "sintetica") {
                view.loadUrl(Links.paraUrl(uri), PonteDoApp.CABECALHOS)
                return true
            }
            if (uri.scheme == "file") return false // a página offline do app
            // Qualquer outro endereço (Drive, GitHub, login do Google...) abre no navegador do aparelho.
            runCatching { startActivity(Intent(Intent.ACTION_VIEW, uri)) }
            return true
        }

        override fun onPageStarted(view: WebView, url: String, favicon: Bitmap?) {
            // window.__SINTETICA_APP__ antes do código do painel (contrato app-desktop-e-mobile).
            view.evaluateJavascript(PonteDoApp.scriptDeIdentidade(), null)
        }

        override fun onPageFinished(view: WebView, url: String) {
            if (!url.startsWith("file:")) offline = false
            CookieManager.getInstance().flush() // sessão persistente
        }

        override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
            if (request.isForMainFrame) mostrarOffline()
        }

        override fun onReceivedHttpError(view: WebView, request: WebResourceRequest, errorResponse: android.webkit.WebResourceResponse) {
            if (request.isForMainFrame && errorResponse.statusCode >= 500) mostrarOffline()
        }

        // Se o processo da WebView morrer (memória), recria em vez de travar o app inteiro.
        override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
            val url = view.url?.takeUnless { it.startsWith("file:") } ?: BuildConfig.URL_DO_PAINEL
            criarWebView()
            web?.loadUrl(url, PonteDoApp.CABECALHOS)
            return true
        }
    }

    private inner class ClienteChrome : WebChromeClient() {
        // Voz do Vega: concede o microfone só ao próprio painel, pedindo a permissão do Android uma vez.
        override fun onPermissionRequest(request: PermissionRequest) {
            val doPainel = request.origin.host == Uri.parse(BuildConfig.URL_DO_PAINEL).host
            val querAudio = request.resources.contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE)
            if (!doPainel) {
                request.deny()
                return
            }
            if (!querAudio) {
                request.grant(request.resources)
                return
            }
            if (ContextCompat.checkSelfPermission(this@MainActivity, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                request.grant(request.resources)
            } else {
                pedidoDeMicrofone = request
                ActivityCompat.requestPermissions(this@MainActivity, arrayOf(Manifest.permission.RECORD_AUDIO), COD_MICROFONE)
            }
        }
    }

    override fun onRequestPermissionsResult(code: Int, permissions: Array<String>, grants: IntArray) {
        super.onRequestPermissionsResult(code, permissions, grants)
        if (code == COD_MICROFONE) {
            val pedido = pedidoDeMicrofone
            pedidoDeMicrofone = null
            if (grants.firstOrNull() == PackageManager.PERMISSION_GRANTED) pedido?.grant(pedido.resources) else pedido?.deny()
        }
    }

    private fun pedirNotificacoes() {
        if (Build.VERSION.SDK_INT >= 33 &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) {
            ActivityCompat.requestPermissions(this, arrayOf(Manifest.permission.POST_NOTIFICATIONS), COD_NOTIFICACOES)
        }
    }

    // ---------------------------------------------------------------- navegação e deep links
    private fun abrir(i: Intent?) {
        val alvo = i?.data?.takeIf { it.scheme == "sintetica" }?.let { Links.paraUrl(it) }
            ?: i?.getStringExtra(EXTRA_ROTA)?.let { BuildConfig.URL_DO_PAINEL + it }
            ?: BuildConfig.URL_DO_PAINEL
        web?.loadUrl(alvo, PonteDoApp.CABECALHOS)
    }

    private fun mostrarOffline() {
        if (offline) return
        offline = true
        val destino = web?.url?.takeUnless { it.startsWith("file:") } ?: BuildConfig.URL_DO_PAINEL
        web?.loadUrl("file:///android_asset/offline.html?destino=" + Uri.encode(destino))
    }

    // Volta a tentar sozinho quando a rede volta (a página offline também tem o botão).
    private fun observarRede() {
        val cm = getSystemService(ConnectivityManager::class.java) ?: return
        val cb = object : ConnectivityManager.NetworkCallback() {
            override fun onAvailable(network: Network) {
                runOnUiThread {
                    val atual = web?.url ?: return@runOnUiThread
                    if (offline && atual.startsWith("file:")) {
                        val destino = Uri.parse(atual).getQueryParameter("destino") ?: BuildConfig.URL_DO_PAINEL
                        offline = false
                        web?.loadUrl(destino, PonteDoApp.CABECALHOS)
                    }
                }
            }
        }
        cm.registerDefaultNetworkCallback(cb)
        rede = cb
    }

    // ---------------------------------------------------------------- ciclo de vida
    override fun onStart() {
        super.onStart()
        if (rede == null) observarRede()
    }

    override fun onStop() {
        rede?.let { runCatching { getSystemService(ConnectivityManager::class.java)?.unregisterNetworkCallback(it) } }
        rede = null
        CookieManager.getInstance().flush()
        super.onStop()
    }

    override fun onResume() {
        super.onResume()
        web?.onResume()
        web?.resumeTimers()
        Thread { runCatching { Atualizador.verificar(applicationContext) }.onFailure { android.util.Log.w("SinteticaUpdate", it) } }.start()
    }

    override fun onPause() {
        web?.onPause()
        CookieManager.getInstance().flush()
        super.onPause()
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        web?.saveState(outState)
    }

    override fun onDestroy() {
        web?.let {
            raiz.removeView(it)
            it.destroy()
        }
        web = null
        super.onDestroy()
    }

    /** Tela cheia imersiva (barras escondidas) para as visualizações; chamada pela ponte. */
    fun imersivo(ligado: Boolean) {
        val c = WindowInsetsControllerCompat(window, raiz)
        if (ligado) {
            c.hide(WindowInsetsCompat.Type.systemBars())
            c.systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        } else {
            c.show(WindowInsetsCompat.Type.systemBars())
        }
    }

    /** Resposta assíncrona da ponte para a página (promessas de window.__SINTETICA_APP__). */
    fun executarJs(js: String) {
        runOnUiThread { web?.evaluateJavascript(js, null) }
    }

    companion object {
        const val EXTRA_ROTA = "rota"
        private const val COD_MICROFONE = 10
        private const val COD_NOTIFICACOES = 11
    }
}
