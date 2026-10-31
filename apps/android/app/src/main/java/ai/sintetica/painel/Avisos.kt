package ai.sintetica.painel

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat

/** Notificações do painel no aparelho (canal único "Avisos do painel"). */
object Avisos {
    private const val CANAL = "avisos"

    fun criarCanal(ctx: Context) {
        val m = ctx.getSystemService(NotificationManager::class.java)
        if (m.getNotificationChannel(CANAL) == null) {
            m.createNotificationChannel(
                NotificationChannel(CANAL, ctx.getString(R.string.canal_avisos), NotificationManager.IMPORTANCE_DEFAULT),
            )
        }
    }

    fun mostrar(ctx: Context, titulo: String, corpo: String, rota: String?) {
        if (ContextCompat.checkSelfPermission(ctx, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED &&
            android.os.Build.VERSION.SDK_INT >= 33
        ) return
        criarCanal(ctx)
        val abrir = Intent(ctx, MainActivity::class.java)
            .setAction(Intent.ACTION_VIEW)
            .setData(Uri.parse("sintetica://rota/" + (rota ?: "").trimStart('/')))
            .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP)
        val toque = PendingIntent.getActivity(
            ctx, (titulo + corpo).hashCode(), abrir, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )
        val n = NotificationCompat.Builder(ctx, CANAL)
            .setSmallIcon(R.drawable.ic_notificacao)
            .setContentTitle(titulo)
            .setContentText(corpo)
            .setStyle(NotificationCompat.BigTextStyle().bigText(corpo))
            .setColor(0xFFB05CFF.toInt())
            .setAutoCancel(true)
            .setContentIntent(toque)
            .build()
        NotificationManagerCompat.from(ctx).notify((titulo + corpo).hashCode(), n)
    }

    /** Notificação que abre uma tela do sistema (atualização do app). */
    fun mostrarComIntent(ctx: Context, titulo: String, corpo: String, abrir: Intent) {
        if (android.os.Build.VERSION.SDK_INT >= 33 &&
            ContextCompat.checkSelfPermission(ctx, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) return
        criarCanal(ctx)
        val toque = PendingIntent.getActivity(
            ctx, 7001, abrir.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )
        val n = NotificationCompat.Builder(ctx, CANAL)
            .setSmallIcon(R.drawable.ic_notificacao)
            .setContentTitle(titulo)
            .setContentText(corpo)
            .setColor(0xFFB05CFF.toInt())
            .setAutoCancel(true)
            .setContentIntent(toque)
            .build()
        NotificationManagerCompat.from(ctx).notify(7001, n)
    }
}
