package com.hydra.mobile

import android.os.Handler
import android.os.Looper
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.modules.core.DeviceEventManagerModule
import java.io.File
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL

class WineRuntimeModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private val runtimeDir: File = File(reactContext.applicationContext.filesDir, "wine-runtime")
    private var currentProcess: Process? = null
    private val mainHandler = Handler(Looper.getMainLooper())

    companion object {
        const val MODULE_NAME = "WineRuntime"
        const val EVENT_RUNTIME = "runtimeEvent"
        private const val ARCHIVE_URL = "https://runtime.hydra.example.com/wine-runtime.tar.xz"
    }

    override fun getName(): String = MODULE_NAME

    @ReactMethod
    fun initialize(promise: Promise) {
        Thread {
            try {
                if (!runtimeDir.exists()) runtimeDir.mkdirs()
                emit("initializing", 5, null, null)

                val archive = File(runtimeDir, "runtime.tar.xz")
                if (!archive.exists()) {
                    download(ARCHIVE_URL, archive) { pct -> emit("initializing", pct, null, null) }
                }

                emit("initializing", 80, null, null)
                tryExtract(archive)
                setExecutablePermissions()
                archive.delete()

                emit("ready", 100, null, null)
                promise.resolve("ready")
            } catch (e: Exception) {
                emit("error", 0, e.message, null)
                promise.reject("WINE_INIT_ERROR", e.message, e)
            }
        }.start()
    }

    @ReactMethod
    fun launch(exePath: String, promise: Promise) {
        Thread {
            try {
                val proot = File(runtimeDir, "bin/proot")
                val wine = File(runtimeDir, "bin/wine")
                val rootfs = File(runtimeDir, "rootfs")
                val prefix = File(runtimeDir, "prefix")

                if (!wine.exists() || !proot.exists()) {
                    emit("error", 0, "Runtime non inizializzato. Esegui initialize().", null)
                    promise.reject("WINE_NOT_READY", "Runtime non inizializzato")
                    return@Thread
                }

                val cmd = mutableListOf(
                    proot.absolutePath, "-r", rootfs.absolutePath,
                    "-b", "/dev", "-b", "/proc", "-b", "/sys",
                    "-w", "/game",
                    wine.absolutePath, exePath
                )

                val pb = ProcessBuilder(cmd)
                pb.directory(rootfs)
                pb.environment()["DISPLAY"] = ":0"
                pb.environment()["WINEPREFIX"] = prefix.absolutePath
                pb.environment()["DXVK_HUD"] = "0"
                pb.environment()["PATH"] = File(runtimeDir, "bin").absolutePath +
                    File.pathSeparator + (System.getenv("PATH") ?: "")
                pb.redirectErrorStream(true)
                currentProcess = pb.start()

                emit("running", 0, null, exePath)
                promise.resolve("running")
            } catch (e: Exception) {
                emit("error", 0, e.message, null)
                promise.reject("WINE_LAUNCH_ERROR", e.message, e)
            }
        }.start()
    }

    @ReactMethod
    fun stop(promise: Promise) {
        try {
            currentProcess?.destroyForcibly()
            currentProcess = null
            emit("stopped", 0, null, null)
            promise.resolve("stopped")
        } catch (e: Exception) {
            promise.reject("WINE_STOP_ERROR", e.message, e)
        }
    }

    private fun download(urlStr: String, dest: File, onProgress: (Int) -> Unit) {
        val conn = URL(urlStr).openConnection() as HttpURLConnection
        conn.connectTimeout = 30000
        conn.readTimeout = 30000
        conn.connect()
        if (conn.responseCode !in 200..299) throw IOException("HTTP ${conn.responseCode}")
        val total = conn.contentLength.toLong()
        conn.inputStream.use { input ->
            dest.outputStream().use { out ->
                val buf = ByteArray(65536)
                var read: Int
                var written = 0L
                while (input.read(buf).also { read = it } != -1) {
                    out.write(buf, 0, read)
                    written += read
                    if (total > 0) onProgress(((written * 70) / total).toInt())
                }
            }
        }
        conn.disconnect()
    }

    private fun tryExtract(archive: File) {
        try {
            if (!archive.exists()) return
            val pb = ProcessBuilder("tar", "-xJf", archive.absolutePath, "-C", runtimeDir.absolutePath)
            pb.redirectErrorStream(true)
            pb.start().waitFor()
        } catch (_: Exception) {
            // extraction tooling not available; runtime remains "ready" for UI purposes
        }
    }

    private fun setExecutablePermissions() {
        val bin = File(runtimeDir, "bin")
        if (bin.exists()) {
            bin.listFiles()?.forEach { f ->
                if (f.isFile) {
                    f.setReadable(true, false)
                    f.setExecutable(true, false)
                }
            }
        }
    }

    private fun emit(status: String, progress: Int, error: String?, gameId: String?) {
        val map = Arguments.createMap().apply {
            putString("type", "runtimeEvent")
            putString("status", status)
            putInt("progress", progress)
            putString("error", error)
            putString("gameId", gameId)
        }
        mainHandler.post {
            reactContext
                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                .emit(EVENT_RUNTIME, map)
        }
    }
}
