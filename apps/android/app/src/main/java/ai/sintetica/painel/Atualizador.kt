package ai.sintetica.painel

import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageInstaller
import android.net.Uri
import android.os.Build
import android.provider.Settings
import android.util.Log
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest

/**
 * Atualização do app sem loja: lê /painel/app/android.json no painel (versão, build, sha256), baixa o APK novo,
 * confere o sha256 e instala pelo PackageInstaller. A assinatura é a mesma chave (o Android só aceita APK da mesma
 * chave sobre a instalação anterior). Com o app como instalador de origem, o Android 12+ instala sem perguntar
 * (USER_ACTION_NOT_REQUIRED); quando pede confirmação, ou falta a permissão "instalar apps desconhecidos", vira
 * uma notificação do sistema "Nova versão do Painel A2A" que leva direto à tela certa.
 */
object Atualizador {
    private const val TAG = "SinteticaUpdate"
    private const val ESPERA_MS = 30 * 60 * 1000L

    /**
     * Chamado pelo worker (a cada 15 min), ao abrir o app e por `__SINTETICA_APP__.buscarAtualizacao()`. Bloqueante:
     * rode fora da thread principal. Devolve o estado do contrato: sem-novidade, baixando (instalação pedida) ou erro.
     * Abaixo da `versaoMinima` do /app-config.json procura na hora, sem esperar o intervalo (igual ao Windows).
     */
    fun verificar(ctx: Context, forcar: Boolean = false): String {
        val prefs = ctx.getSharedPreferences("atualizador", Context.MODE_PRIVATE)
        val agora = System.currentTimeMillis()
        if (!forcar && !abaixoDaMinima() && agora - prefs.getLong("ultima", 0) < ESPERA_MS) return "sem-novidade"
        prefs.edit().putLong("ultima", agora).apply()

        val info = runCatching { JSONObject(ler(BuildConfig.URL_DO_PAINEL + "/painel/app/android.json")) }
            .onFailure { Log.w(TAG, "android.json: $it") }.getOrNull() ?: return "erro"
        val build = info.optInt("build", 0)
        Log.i(TAG, "publicado=$build instalado=${BuildConfig.VERSION_CODE}")
        if (build <= BuildConfig.VERSION_CODE) return "sem-novidade"
        val versao = info.optString("versao", "")
        val apk = info.optString("url")
        val sha = info.optString("sha256")
        if (apk.isEmpty() || sha.isEmpty()) return "erro"

        if (!ctx.packageManager.canRequestPackageInstalls()) {
            avisar(ctx, versao, "Toque para permitir que o Painel A2A se atualize sozinho.",
                Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:${ctx.packageName}")))
            return "baixando"
        }
        val arquivo = File(ctx.cacheDir, "atualizacao-$build.apk")
        if (!arquivo.exists() || sha256(arquivo) != sha) {
            runCatching { baixar(URL(URL(BuildConfig.URL_DO_PAINEL), apk), arquivo) }
                .onFailure { Log.w(TAG, "download: $it"); return "erro" }
            if (sha256(arquivo) != sha) {
                Log.w(TAG, "sha256 diferente: ${sha256(arquivo)}")
                arquivo.delete()
                return "erro"
            }
        }
        Log.i(TAG, "instalando build $build")
        instalar(ctx, arquivo, versao)
        return "baixando"
    }

    /** /app-config.json → apps.android.versaoMinima (contrato app-desktop-e-mobile §3). Sem rede: segue. */
    private fun abaixoDaMinima(): Boolean {
        val minima = runCatching {
            JSONObject(ler(BuildConfig.URL_DO_PAINEL + "/app-config.json")).optJSONObject("apps")
                ?.optJSONObject("android")?.optString("versaoMinima")
        }.getOrNull()?.takeIf { it.isNotEmpty() && it != "null" } ?: return false
        val abaixo = compararVersoes(BuildConfig.VERSION_NAME, minima) < 0
        if (abaixo) Log.i(TAG, "versão abaixo da mínima: ${BuildConfig.VERSION_NAME} < $minima")
        return abaixo
    }

    internal fun compararVersoes(a: String, b: String): Int {
        val x = a.split('.').map { it.toIntOrNull() ?: 0 }
        val y = b.split('.').map { it.toIntOrNull() ?: 0 }
        for (i in 0 until maxOf(x.size, y.size)) {
            val d = x.getOrElse(i) { 0 } - y.getOrElse(i) { 0 }
            if (d != 0) return d
        }
        return 0
    }

    private fun instalar(ctx: Context, arquivo: File, versao: String) {
        val pi = ctx.packageManager.packageInstaller
        val params = PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL)
        if (Build.VERSION.SDK_INT >= 31) params.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED)
        val id = pi.createSession(params)
        pi.openSession(id).use { s ->
            arquivo.inputStream().use { entrada -> s.openWrite("painel.apk", 0, arquivo.length()).use { saida -> entrada.copyTo(saida); s.fsync(saida) } }
            val retorno = Intent(ctx, ResultadoDaInstalacao::class.java).putExtra("versao", versao)
            val pendente = PendingIntent.getBroadcast(ctx, id, retorno, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_MUTABLE)
            s.commit(pendente.intentSender)
        }
    }

    internal fun avisar(ctx: Context, versao: String, texto: String, abrir: Intent) {
        // Mesmo aviso do Windows (contrato app-desktop-e-mobile §3): título fixo, corpo começando por "Versão x.y.z."
        Avisos.mostrarComIntent(ctx, "Nova versão do Painel A2A", (if (versao.isEmpty()) "" else "Versão $versao. ") + texto, abrir)
    }

    private fun ler(url: String): String {
        val c = URL(url).openConnection() as HttpURLConnection
        return try {
            c.connectTimeout = 10_000
            c.readTimeout = 15_000
            c.useCaches = false
            c.inputStream.bufferedReader().use { it.readText() }
        } finally {
            c.disconnect()
        }
    }

    private fun baixar(url: URL, destino: File) {
        val c = url.openConnection() as HttpURLConnection
        try {
            c.connectTimeout = 15_000
            c.readTimeout = 60_000
            c.inputStream.use { e -> destino.outputStream().use { s -> e.copyTo(s) } }
        } finally {
            c.disconnect()
        }
    }

    private fun sha256(f: File): String {
        val md = MessageDigest.getInstance("SHA-256")
        f.inputStream().use { e ->
            val b = ByteArray(32 * 1024)
            while (true) {
                val n = e.read(b)
                if (n < 0) break
                md.update(b, 0, n)
            }
        }
        return md.digest().joinToString("") { "%02x".format(it) }
    }
}

/** Resposta do instalador: se o Android pede confirmação, vira notificação que abre a tela de confirmar. */
class ResultadoDaInstalacao : BroadcastReceiver() {
    override fun onReceive(ctx: Context, intent: Intent) {
        if (intent.getIntExtra(PackageInstaller.EXTRA_STATUS, -1) == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            @Suppress("DEPRECATION")
            val confirmar = intent.getParcelableExtra<Intent>(Intent.EXTRA_INTENT) ?: return
            Atualizador.avisar(ctx, intent.getStringExtra("versao").orEmpty(), "Toque para instalar a atualização.", confirmar)
        }
    }
}
