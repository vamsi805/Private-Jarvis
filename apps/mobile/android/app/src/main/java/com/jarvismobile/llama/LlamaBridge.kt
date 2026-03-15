package com.jarvismobile.llama

import com.facebook.react.bridge.*
import kotlinx.coroutines.*
import org.json.JSONObject

class LlamaBridge(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {
    private var modelLoaded = false
    private var currentModelPath: String? = null
    private val scope = CoroutineScope(Dispatchers.Default + SupervisorJob())
    
    override fun getName(): String = "LlamaBridge"
    
    @ReactMethod
    fun loadModel(modelPath: String, promise: Promise) {
        scope.launch {
            try {
                System.loadLibrary("llama")
                val result = nativeLoadModel(modelPath)
                if (result == 0) {
                    modelLoaded = true
                    currentModelPath = modelPath
                    promise.resolve(true)
                } else {
                    promise.reject("LOAD_ERROR", "Failed to load model: $result")
                }
            } catch (e: Exception) {
                promise.reject("LOAD_ERROR", e.message)
            }
        }
    }
    
    @ReactMethod
    fun unloadModel(promise: Promise) {
        scope.launch {
            try {
                nativeUnloadModel()
                modelLoaded = false
                currentModelPath = null
                promise.resolve(true)
            } catch (e: Exception) {
                promise.reject("UNLOAD_ERROR", e.message)
            }
        }
    }
    
    @ReactMethod
    fun generate(prompt: String, options: ReadableMap, promise: Promise) {
        if (!modelLoaded) {
            promise.reject("NOT_LOADED", "No model loaded")
            return
        }
        
        scope.launch {
            try {
                val maxTokens = options.getInt("max_tokens")
                val temperature = options.getDouble("temperature").toFloat()
                val stream = options.getBoolean("stream")
                
                val result = nativeGenerate(prompt, maxTokens, temperature)
                promise.resolve(result)
            } catch (e: Exception) {
                promise.reject("GENERATE_ERROR", e.message)
            }
        }
    }
    
    @ReactMethod
    fun generateStreaming(prompt: String, options: ReadableMap, eventName: String) {
        if (!modelLoaded) {
            return
        }
        
        scope.launch {
            try {
                val maxTokens = options.getInt("max_tokens")
                val temperature = options.getDouble("temperature").toFloat()
                
                nativeGenerateStreaming(prompt, maxTokens, temperature) { chunk ->
                    sendEvent(eventName, Arguments.createMap().apply {
                        putString("token", chunk)
                    })
                }
            } catch (e: Exception) {
                sendEvent(eventName, Arguments.createMap().apply {
                    putString("error", e.message)
                })
            }
        }
    }
    
    @ReactMethod
    fun isModelLoaded(promise: Promise) {
        promise.resolve(modelLoaded)
    }
    
    @ReactMethod
    fun getModelInfo(promise: Promise) {
        if (!modelLoaded) {
            promise.resolve(null)
            return
        }
        
        try {
            val info = JSONObject().apply {
                put("path", currentModelPath)
                put("loaded", modelLoaded)
                put("contextSize", nativeGetContextSize())
                put("vocabSize", nativeGetVocabSize())
            }
            promise.resolve(info.toString())
        } catch (e: Exception) {
            promise.reject("INFO_ERROR", e.message)
        }
    }
    
    @ReactMethod
    fun addListener(eventName: String) {
    }
    
    @ReactMethod
    fun removeListeners(count: Int) {
    }
    
    private fun sendEvent(eventName: String, params: WritableMap) {
        reactApplicationContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit(eventName, params)
    }
    
    private external fun nativeLoadModel(path: String): Int
    private external fun nativeUnloadModel(): Int
    private external fun nativeGenerate(prompt: String, maxTokens: Int, temperature: Float): String
    private external fun nativeGenerateStreaming(prompt: String, maxTokens: Int, temperature: Float, callback: (String) -> Unit)
    private external fun nativeGetContextSize(): Int
    private external fun nativeGetVocabSize(): Int
}
