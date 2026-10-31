package ai.sintetica.painel

import android.content.Context
import android.webkit.CookieManager
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.NetworkType
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.TimeUnit

/**
 * Avisos do painel mesmo com o app fechado: a cada 15 min (o mínimo do Android) lê GET /api/notices com a sessão
 * do app e mostra como notificação o que for novo. Sem Firebase e sem serviço em primeiro plano, para o app
 * continuar leve. Na primeira leitura só registra o que já existe (não despeja o histórico no aparelho).
 */
class AvisosWorker(ctx: Context, params: WorkerParameters) : CoroutineWorker(ctx, params) {
    override suspend fun doWork(): Result {
        runCatching { Atualizador.verificar(applicationContext) } // APK novo, mesmo sem sessão
        val cookie = CookieManager.getInstance().getCookie(BuildConfig.URL_DO_PAINEL) ?: return Result.success() // sem sessão
        val texto = runCatching { buscar(cookie) }.getOrNull() ?: return Result.retry()
        val prefs = applicationContext.getSharedPreferences("avisos", Context.MODE_PRIVATE)
        val primeira = !prefs.contains("vistos")
        val vistos = prefs.getStringSet("vistos", emptySet())!!.toMutableSet()
        val raiz = JSONObject(texto)
        val itens = (raiz.optJSONObject("data") ?: raiz).optJSONArray("items") ?: return Result.success()
        for (i in 0 until itens.length()) {
            val n = itens.getJSONObject(i)
            val id = n.optString("id")
            if (id.isEmpty() || id in vistos) continue
            vistos += id
            val tipo = n.optString("kind")
            if (primeira || !n.optBoolean("active", true) || tipo == "update_started") continue
            Avisos.mostrar(applicationContext, n.optString("title", "Aviso do painel"), n.optString("body", ""), null)
        }
        // guarda só os ids recentes para o conjunto não crescer sem fim
        prefs.edit().putStringSet("vistos", vistos.toList().takeLast(200).toSet()).apply()
        return Result.success()
    }

    private fun buscar(cookie: String): String? {
        val c = URL(BuildConfig.URL_DO_PAINEL + "/api/notices?hours=2").openConnection() as HttpURLConnection
        return try {
            c.setRequestProperty("Cookie", cookie)
            c.setRequestProperty("Accept", "application/json")
            c.connectTimeout = 10_000
            c.readTimeout = 15_000
            if (c.responseCode == 200) c.inputStream.bufferedReader().use { it.readText() } else null
        } finally {
            c.disconnect()
        }
    }

    companion object {
        fun agendar(ctx: Context) {
            Avisos.criarCanal(ctx)
            val pedido = PeriodicWorkRequestBuilder<AvisosWorker>(15, TimeUnit.MINUTES)
                .setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build())
                .build()
            WorkManager.getInstance(ctx).enqueueUniquePeriodicWork("avisos", ExistingPeriodicWorkPolicy.KEEP, pedido)
        }
    }
}
