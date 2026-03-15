package com.jarvismobile.receiver

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import com.jarvismobile.assistant.JarvisAssistantActivity

class NotificationActionReceiver : BroadcastReceiver() {

    companion object {
        const val ACTION_OPEN_ASSISTANT = "com.jarvismobile.ACTION_OPEN_ASSISTANT"
        const val ACTION_CANCEL = "com.jarvismobile.ACTION_CANCEL"
    }

    override fun onReceive(context: Context, intent: Intent) {
        when (intent.action) {
            ACTION_OPEN_ASSISTANT -> {
                val assistantIntent = Intent(context, JarvisAssistantActivity::class.java).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    putExtra("source", "notification_action")
                }
                context.startActivity(assistantIntent)
            }
            ACTION_CANCEL -> {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    val notificationManager = context.getSystemService(Context.NOTIFICATION_SERVICE) as android.app.NotificationManager
                    notificationManager.cancelAll()
                }
            }
        }
    }
}
