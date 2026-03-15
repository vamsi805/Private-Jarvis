package com.jarvismobile.assistant

import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.service.voice.VoiceInteractionSession
import android.service.voice.VoiceInteractionSessionService
import android.util.Log

class VoiceInteractionSessionService : VoiceInteractionSessionService() {
    
    companion object {
        private const val TAG = "JarvisSessionService"
    }
    
    override fun onCreate(): super.onCreate()
    
    override fun onStartSession(
        token: IBinder?,
        args: Bundle?
    ): VoiceInteractionSession? {
        Log.d(TAG, "onStartSession: args=$args")
        
        // Create and return our custom session
        return JarvisVoiceSession(this, token, args)
    }
    
    override fun onGetSupportedVoiceInteractions(): List<Intent> {
        return super.onGetSupportedVoiceInteractions()
    }
}

class JarvisVoiceSession(
    context: Context,
    private val token: IBinder?,
    private val args: Bundle?
) : VoiceInteractionSession(context) {
    
    companion object {
        private const val TAG = "JarvisVoiceSession"
    }
    
    override fun onCreate(): super.onCreate()
    
    override fun onStartInput(inputAttribute: android.view.inputmethod.EditorInfo?, restarting: Boolean) {
        super.onStartInput(inputAttribute, restarting)
        
        // Get the text being edited
        val text = inputAttribute?.text
        Log.d(TAG, "onStartInput: text=$text, restarting=$restarting")
    }
    
    override fun onStartInputView(): super.onStartInputView()
    
    override fun onGetContentVisibility(): Int {
        return VISIBILITY_MASK_SHOW
    }
    
    override fun onHandleAssist(
        inputContext: android.os.Bundle?,
        args: android.os.Bundle?
    ): Boolean {
        Log.d(TAG, "onHandleAssist")
        
        // Get assist data - this is where screen context comes in
        val text = inputContext?.getCharSequence(android.content.ClipDescription.MIMETYPE_TEXT_EDITABLE)
        Log.d(TAG, "Assist text: $text")
        
        // Get current app info
        val appWindowToken = inputContext?.getBinder("window_token")
        
        return true
    }
    
    override fun onHandleAssistLink(): Boolean {
        Log.d(TAG, "onHandleAssistLink")
        return false
    }
    
    override fun onDestroy(): super.onDestroy()
}
