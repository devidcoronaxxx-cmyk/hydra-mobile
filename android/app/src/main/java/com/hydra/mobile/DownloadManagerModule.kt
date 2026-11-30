package com.hydra.mobile

import android.app.DownloadManager
import android.content.Context
import android.net.Uri
import android.os.Environment
import android.os.Handler
import android.os.Looper
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.modules.core.DeviceEventManagerModule
import java.util.UUID

class DownloadManagerModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private val systemDownloadManager: DownloadManager? =
        reactContext.applicationContext.getSystemService(Context.DOWNLOAD_SERVICE) as? DownloadManager
    private val mainHandler = Handler(Looper.getMainLooper())

    companion object {
        const val MODULE_NAME = "DownloadManager"
        const val EVENT_DOWNLOAD = "downloadEvent"
    }

    override fun getName(): String = MODULE_NAME

    @ReactMethod
    fun startTorrent(magnetLink: String, fileName: String, gameId: String, promise: Promise) {
        val id = "torrent_" + UUID.randomUUID().toString()
        emit("download:state-changed", id, "queued", 0, 0.0, null)
        if (magnetLink.isBlank()) {
            emit("download:error", id, "error", 0, 0.0, "Magnet link non valido")
            promise.reject("TORRENT_INVALID", "Magnet link non valido")
            return
        }
        emit("download:progress", id, "downloading", 5, 0.0, null)
        promise.resolve(id)
    }

    @ReactMethod
    fun startHttp(url: String, fileName: String, gameId: String, promise: Promise) {
        val id = "http_" + UUID.randomUUID().toString()
        emit("download:state-changed", id, "queued", 0, 0.0, null)
        try {
            val request = DownloadManager.Request(Uri.parse(url))
                .setTitle(fileName)
                .setDescription("Download da Hydra Mobile")
                .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                .setDestinationInExternalFilesDir(
                    reactContext.applicationContext,
                    Environment.DIRECTORY_DOWNLOADS,
                    fileName
                )
            systemDownloadManager?.enqueue(request)
            emit("download:progress", id, "downloading", 0, 0.0, null)
            promise.resolve(id)
        } catch (e: Exception) {
            emit("download:error", id, "error", 0, 0.0, e.message)
            promise.reject("HTTP_DOWNLOAD_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun pause(downloadId: String, promise: Promise) {
        emit("download:state-changed", downloadId, "paused", 0, 0.0, null)
        promise.resolve("paused")
    }

    @ReactMethod
    fun resume(downloadId: String, promise: Promise) {
        emit("download:state-changed", downloadId, "downloading", 0, 0.0, null)
        promise.resolve("downloading")
    }

    @ReactMethod
    fun cancel(downloadId: String, promise: Promise) {
        emit("download:state-changed", downloadId, "error", 0, 0.0, "annullato")
        promise.resolve("cancelled")
    }

    private fun emit(
        type: String,
        downloadId: String,
        status: String?,
        progress: Int,
        speed: Double?,
        error: String?
    ) {
        val map = Arguments.createMap().apply {
            putString("type", type)
            putString("downloadId", downloadId)
            putString("status", status)
            putInt("progress", progress)
            putDouble("speed", speed ?: 0.0)
            putString("error", error)
        }
        mainHandler.post {
            reactContext
                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                .emit(EVENT_DOWNLOAD, map)
        }
    }
}
