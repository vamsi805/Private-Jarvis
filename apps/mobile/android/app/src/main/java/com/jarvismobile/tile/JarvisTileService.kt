package com.jarvismobile.tile

import android.app.PendingIntent
import android.content.Intent
import android.os.Build
import android.service.quicksettings.Tile
import android.service.quicksettings.TileService
import com.jarvismobile.assistant.JarvisAssistantActivity

class JarvisTileService : TileService() {

    companion object {
        const val TILE_LABEL = "Jarvis"
    }

    override fun onStartListening() {
        super.onStartListening()

        qsTile?.apply {
            state = Tile.STATE_ACTIVE
            label = TILE_LABEL
            updateTile()
        }
    }

    override fun onClick() {
        super.onClick()

        val intent = Intent(this, JarvisAssistantActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            putExtra("source", "quick_settings")
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            startActivityAndCollapse(intent)
        } else {
            val pendingIntent = PendingIntent.getActivity(
                this,
                0,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            startActivityAndCollapse(pendingIntent)
        }
    }

    override fun onStopListening() {
        super.onStopListening()
        qsTile?.apply {
            state = Tile.STATE_INACTIVE
            updateTile()
        }
    }
}
