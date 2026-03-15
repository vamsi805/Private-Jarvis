package com.jarvismobile.wakeword

import android.app.Service
import android.content.Intent
import android.os.IBinder
import android.util.Log
import com.jarvismobile.assistant.JarvisAssistantActivity

class WakeWordService : Service() {
    
    companion object {
        private const val TAG = "WakeWordService"
    }
    
    override fun onCreate() {
        super.onCreate()
        Log.d(TAG, "WakeWordService created")
    }
    
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        Log.d(TAG, "WakeWordService started")
        startWakeWordDetection()
        return START_STICKY
    }
    
    private fun startWakeWordDetection() {
        Log.d(TAG, "Wake word detection started")
    }
    
    override fun onWakeWordDetected() {
        Log.d(TAG, "Wake word detected!")
        
        val intent = Intent(this, JarvisAssistantActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            putExtra("source", "wake_word")
        }
        startActivity(intent)
    }
    
    override fun onDestroy() {
        super.onDestroy()
        Log.d(TAG, "WakeWordService destroyed")
    }
    
    override fun onBind(intent: Intent?): IBinder? = null
}