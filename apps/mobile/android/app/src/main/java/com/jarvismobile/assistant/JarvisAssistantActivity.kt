package com.jarvismobile.assistant

import android.app.Activity
import android.content.Intent
import android.os.Bundle
import android.view.WindowManager
import com.facebook.react.ReactInstanceManager
import com.facebook.react.ReactRootView
import com.facebook.react.common.LifecycleState
import com.facebook.react.shell.MainReactPackage

class JarvisAssistantActivity : Activity() {
    
    private lateinit var reactRootView: ReactRootView
    private lateinit var reactInstanceManager: ReactInstanceManager
    
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        
        // Make assistant appear as an overlay
        window.addFlags(
            WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON or
            WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN or
            WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS
        )
        
        // Show over lock screen and other activities
        window.addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED)
        
        initializeReact()
    }
    
    private fun initializeReact() {
        reactRootView = ReactRootView(this)
        
        val packages = listOf(MainReactPackage())
        
        reactInstanceManager = ReactInstanceManager.builder()
            .setApplication(application)
            .setBundleAssetName("index.android.bundle")
            .setJSMainModulePath("index")
            .addPackages(packages)
            .setUseDeveloperSupport(false)
            .setInitialLifecycleState(LifecycleState.RESUMED)
            .build()
        
        reactRootView.startReactApplication(reactInstanceManager, "JarvisMobile", null)
        
        setContentView(reactRootView)
    }
    
    override fun onDestroy() {
        super.onDestroy()
        reactInstanceManager.destroy()
    }
}
