package com.jarvismobile.assistant

import android.accessibilityservice.AccessibilityService
import android.content.ComponentName
import android.content.Intent
import android.os.Bundle
import android.service.voice.VoiceInteractionService
import android.service.voice.VoiceInteractionSession
import android.view.textservice.SpellCheckerSession
import com.facebook.react.ReactApplication
import com.facebook.react.ReactNativeHost

class JarvisVoiceInteractionService : VoiceInteractionService() {
    
    override fun onCreate(): super.onCreate()
    
    override fun onReady(): super.onReady()
    
    override fun onLaunchVoiceAssistantFromKeyguard(): Boolean {
        startAssistantActivity(null)
        return true
    }
    
    override fun onGetActiveWordSuggestions(
        text: CharSequence?,
        bundle: Bundle?,
        suggestions: MutableList<android.view.textservice.SuggestionsInfo>?
    ): Boolean {
        return false
    }
    
    override fun onGetSupportedVoiceInteractions(): List<Intent> {
        val intents = ArrayList<Intent>()
        
        // Support for starting from assist button
        val assistIntent = Intent(Intent.ACTION_ASSIST).apply {
            addCategory(Intent.CATEGORY_ASSISTANT)
            setPackage(packageName)
        }
        intents.add(assistIntent)
        
        return intents
    }
    
    private fun startAssistantActivity(extras: Bundle?) {
        val intent = Intent(this, JarvisAssistantActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP)
            if (extras != null) {
                putExtras(extras)
            }
        }
        startActivity(intent)
    }
    
    override fun onStartShell(
        intent: Intent?,
        startFlags: Int,
        appInfo: ComponentName?,
        listener: Intent?
    ): Boolean {
        return true
    }
}
