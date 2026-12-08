package com.tehnocell.platform

import android.annotation.SuppressLint
import android.app.AlertDialog
import android.os.Build
import com.google.firebase.FirebaseApp
import com.google.firebase.messaging.FirebaseMessaging
import org.json.JSONObject
import android.Manifest
import android.content.pm.PackageManager
import android.webkit.PermissionRequest
import android.webkit.JavascriptInterface
import androidx.core.content.ContextCompat
import android.app.DownloadManager
import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.os.Environment
import android.webkit.CookieManager
import android.webkit.DownloadListener
import android.webkit.URLUtil
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat

// Открываем только саму платформу, а не главную страницу сайта компании.
private const val PLATFORM_URL =
    "https://technosotrudnik.github.io/tehnocell-indostri/platform.html"

class MainActivity : ComponentActivity() {
    private lateinit var webView: WebView
    private var uploadCallback: ValueCallback<Array<Uri>>? = null
    private var pendingWebPermissionRequest: PermissionRequest? = null

    private val notificationPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { }

    private var previousAudioMode = AudioManager.MODE_NORMAL
    private var callAudioFocusRequest: AudioFocusRequest? = null
    private val callAudioFocusListener = AudioManager.OnAudioFocusChangeListener { }

    private fun prepareCallAudio(): Boolean {
        val audioManager = getSystemService(Context.AUDIO_SERVICE) as AudioManager
        if (callAudioFocusRequest == null) {
            previousAudioMode = audioManager.mode
            callAudioFocusRequest = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
                .setAudioAttributes(
                    AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_VOICE_COMMUNICATION)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                        .build()
                )
                .setOnAudioFocusChangeListener(callAudioFocusListener)
                .setAcceptsDelayedFocusGain(false)
                .build()
        }
        val focusRequest = callAudioFocusRequest ?: return false
        val focusGranted = audioManager.requestAudioFocus(focusRequest) ==
            AudioManager.AUDIOFOCUS_REQUEST_GRANTED
        // Put Android's audio stack into communication mode before Chromium opens the mic.
        // Even if another app declines to release audio focus, still attempt the call.
        audioManager.mode = AudioManager.MODE_IN_COMMUNICATION
        return focusGranted
    }

    private fun releaseCallAudio() {
        val audioManager = getSystemService(Context.AUDIO_SERVICE) as AudioManager
        callAudioFocusRequest?.let { audioManager.abandonAudioFocusRequest(it) }
        callAudioFocusRequest = null
        audioManager.mode = previousAudioMode
    }

    private inner class CallAudioBridge {
        @JavascriptInterface
        fun prepareCallAudio(): Boolean = runCatching { this@MainActivity.prepareCallAudio() }
            .getOrDefault(false)

        @JavascriptInterface
        fun releaseCallAudio() {
            runCatching { this@MainActivity.releaseCallAudio() }
        }
    }

    private val webMediaPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { grants ->
        val request = pendingWebPermissionRequest
        pendingWebPermissionRequest = null
        if (request == null) return@registerForActivityResult

        val resources = request.resources.filter {
            it == PermissionRequest.RESOURCE_AUDIO_CAPTURE ||
                it == PermissionRequest.RESOURCE_VIDEO_CAPTURE
        }
        val allRequestedResourcesSupported = resources.size == request.resources.size
        val allPermissionsGranted = grants.values.all { it } &&
            resources.all { resource ->
                val permission = if (resource == PermissionRequest.RESOURCE_AUDIO_CAPTURE) {
                    Manifest.permission.RECORD_AUDIO
                } else {
                    Manifest.permission.CAMERA
                }
                checkSelfPermission(permission) == PackageManager.PERMISSION_GRANTED
            }

        if (allRequestedResourcesSupported && resources.isNotEmpty() && allPermissionsGranted) {
            request.grant(resources.toTypedArray())
        } else {
            request.deny()
        }
    }

    private val filePicker = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        val callback = uploadCallback
        uploadCallback = null
        if (callback == null) return@registerForActivityResult

        val data = result.data
        val selected = if (result.resultCode == RESULT_OK && data != null) {
            val clip = data.clipData
            when {
                clip != null -> Array(clip.itemCount) { clip.getItemAt(it).uri }
                data.data != null -> arrayOf(data.data!!)
                else -> null
            }
        } else null
        callback.onReceiveValue(selected)
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        window.statusBarColor = android.graphics.Color.TRANSPARENT
        window.navigationBarColor = android.graphics.Color.TRANSPARENT
        WindowCompat.setDecorFitsSystemWindows(window, false)
        WindowInsetsControllerCompat(window, window.decorView).apply {
            isAppearanceLightStatusBars = false
            isAppearanceLightNavigationBars = false
        }

        webView = WebView(this).apply {
            setBackgroundColor(android.graphics.Color.rgb(8, 8, 8))
            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                databaseEnabled = true
                loadsImagesAutomatically = true
                javaScriptCanOpenWindowsAutomatically = false
                setSupportMultipleWindows(false)
                allowFileAccess = false
                allowContentAccess = true
                useWideViewPort = true
                loadWithOverviewMode = false
                mediaPlaybackRequiresUserGesture = false
                mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
                setSupportZoom(false)
                builtInZoomControls = false
                displayZoomControls = false
                cacheMode = WebSettings.LOAD_DEFAULT
                safeBrowsingEnabled = true
            }

            webViewClient = object : WebViewClient() {
                override fun onPageFinished(view: WebView, url: String) {
                    super.onPageFinished(view, url)
                    // App-only presentation: hide the company-site shortcut and ENNIE mini launcher.
                    // The website files and their behavior remain untouched.
                    val appOnlyCss = """
                        (function(){
                          var id="tehnocell-android-app-overrides";
                          var style=document.getElementById(id);
                          if(!style){style=document.createElement("style");style.id=id;(document.head||document.documentElement).appendChild(style);}
                          style.textContent="a.top-btn[href$='index.html']{display:none!important}#ennie-everywhere-root{display:none!important}.ee-launch,.ee-panel,.ee-cinematic{display:none!important}";
                          if(!window.__tcAndroidOverrideObserver){
                            window.__tcAndroidOverrideObserver=new MutationObserver(function(){
                              var root=document.getElementById("ennie-everywhere-root");
                              if(root)root.style.setProperty("display","none","important");
                            });
                            window.__tcAndroidOverrideObserver.observe(document.documentElement,{childList:true,subtree:true});
                          }
                        })();
                    """.trimIndent()
                    view.evaluateJavascript(appOnlyCss, null)
                    prepareNativePush(view)
                    dispatchPendingPushNavigation(view)
                }

                override fun shouldOverrideUrlLoading(
                    view: WebView,
                    request: WebResourceRequest
                ): Boolean {
                    val uri = request.url
                    return when {
                        uri.scheme.equals("https", ignoreCase = true) &&
                            uri.host.equals("technosotrudnik.github.io", ignoreCase = true) -> false
                        uri.scheme.equals("tel", ignoreCase = true) ||
                            uri.scheme.equals("mailto", ignoreCase = true) -> {
                            runCatching { startActivity(Intent(Intent.ACTION_VIEW, uri)) }
                            true
                        }
                        uri.scheme.equals("https", ignoreCase = true) ||
                            uri.scheme.equals("http", ignoreCase = true) -> {
                            runCatching { startActivity(Intent(Intent.ACTION_VIEW, uri)) }
                            true
                        }
                        else -> true
                    }
                }
            }

            webChromeClient = object : WebChromeClient() {
                override fun onPermissionRequest(request: PermissionRequest) {
                    val origin = request.origin
                    val trustedOrigin = origin.scheme.equals("https", ignoreCase = true) &&
                        origin.host.equals("technosotrudnik.github.io", ignoreCase = true)
                    val resources = request.resources.filter {
                        it == PermissionRequest.RESOURCE_AUDIO_CAPTURE ||
                            it == PermissionRequest.RESOURCE_VIDEO_CAPTURE
                    }
                    if (!trustedOrigin || resources.isEmpty() || resources.size != request.resources.size) {
                        request.deny()
                        return
                    }

                    pendingWebPermissionRequest?.deny()
                    val requiredPermissions = buildList {
                        if (PermissionRequest.RESOURCE_AUDIO_CAPTURE in resources) {
                            add(Manifest.permission.RECORD_AUDIO)
                        }
                        if (PermissionRequest.RESOURCE_VIDEO_CAPTURE in resources) {
                            add(Manifest.permission.CAMERA)
                        }
                    }.distinct()

                    if (requiredPermissions.all {
                            checkSelfPermission(it) == PackageManager.PERMISSION_GRANTED
                        }) {
                        request.grant(resources.toTypedArray())
                    } else {
                        pendingWebPermissionRequest = request
                        try {
                            webMediaPermissionLauncher.launch(requiredPermissions.toTypedArray())
                        } catch (_: Exception) {
                            pendingWebPermissionRequest = null
                            request.deny()
                        }
                    }
                }

                override fun onPermissionRequestCanceled(request: PermissionRequest) {
                    if (pendingWebPermissionRequest === request) {
                        pendingWebPermissionRequest = null
                    }
                }

                override fun onShowFileChooser(
                    view: WebView?,
                    callback: ValueCallback<Array<Uri>>?,
                    params: FileChooserParams?
                ): Boolean {
                    uploadCallback?.onReceiveValue(null)
                    uploadCallback = callback ?: return false

                    val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
                        addCategory(Intent.CATEGORY_OPENABLE)
                        type = "*/*"
                        putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true)
                        putExtra(
                            Intent.EXTRA_MIME_TYPES,
                            arrayOf(
                                "image/*", "video/*", "audio/*", "application/pdf",
                                "text/*",
                                "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                            )
                        )
                    }
                    return try {
                        filePicker.launch(intent)
                        true
                    } catch (_: Exception) {
                        uploadCallback?.onReceiveValue(null)
                        uploadCallback = null
                        false
                    }
                }
            }

            setDownloadListener(DownloadListener { url, userAgent, contentDisposition, mimeType, _ ->
                runCatching {
                    val request = DownloadManager.Request(Uri.parse(url)).apply {
                        setMimeType(mimeType)
                        addRequestHeader("User-Agent", userAgent)
                        CookieManager.getInstance().getCookie(url)?.let {
                            addRequestHeader("Cookie", it)
                        }
                        setTitle(URLUtil.guessFileName(url, contentDisposition, mimeType))
                        setDescription("Загрузка из TEHNOCELL Platform")
                        setNotificationVisibility(
                            DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED
                        )
                        setDestinationInExternalPublicDir(
                            Environment.DIRECTORY_DOWNLOADS,
                            URLUtil.guessFileName(url, contentDisposition, mimeType)
                        )
                    }
                    (getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager)
                        .enqueue(request)
                    Toast.makeText(this@MainActivity, "Загрузка началась", Toast.LENGTH_SHORT).show()
                }.onFailure {
                    Toast.makeText(this@MainActivity, "Не удалось начать загрузку", Toast.LENGTH_SHORT).show()
                }
            })
        }

        webView.addJavascriptInterface(CallAudioBridge(), "TCAndroidAudio")

        val root = FrameLayout(this).apply {
            setBackgroundColor(android.graphics.Color.rgb(8, 8, 8))
            ViewCompat.setOnApplyWindowInsetsListener(this) { view, insets ->
                val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
                view.setPadding(0, bars.top, 0, bars.bottom)
                insets
            }
            addView(
                webView,
                FrameLayout.LayoutParams(
                    FrameLayout.LayoutParams.MATCH_PARENT,
                    FrameLayout.LayoutParams.MATCH_PARENT
                )
            )
        }
        setContentView(root)

        // Не очищаем cookies, авторизацию и DOM-хранилище между запусками.
        CookieManager.getInstance().apply {
            setAcceptCookie(true)
            setAcceptThirdPartyCookies(webView, true)
        }

        if (savedInstanceState == null) {
            webView.loadUrl(PLATFORM_URL)
        } else {
            webView.restoreState(savedInstanceState)
        }

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (webView.canGoBack()) webView.goBack() else finish()
            }
        })
    }

    private fun prepareNativePush(view: WebView) {
        if (FirebaseApp.getApps(this).isEmpty()) return

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) {
            val prefs = getSharedPreferences("tc_push", MODE_PRIVATE)
            if (!prefs.getBoolean("permission_prompted", false)) {
                prefs.edit().putBoolean("permission_prompted", true).apply()
                AlertDialog.Builder(this)
                    .setTitle("Уведомления TEHNOCELL")
                    .setMessage("Разрешить уведомления о новых сообщениях и важных событиях?")
                    .setNegativeButton("Не сейчас", null)
                    .setPositiveButton("Разрешить") { _, _ ->
                        notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
                    }
                    .show()
            }
        }

        FirebaseMessaging.getInstance().token
            .addOnSuccessListener { token ->
                val safeToken = JSONObject.quote(token)
                view.evaluateJavascript(
                    "window.dispatchEvent(new CustomEvent('tc-native-push-token',{detail:$safeToken}));",
                    null
                )
            }
    }

    private fun dispatchPendingPushNavigation(view: WebView) {
        val messageId = intent?.getStringExtra("tc_message_id") ?: return
        val payload = JSONObject().apply {
            put("message_id", messageId)
            put("sender_id", intent?.getStringExtra("tc_sender_id") ?: "")
            put("conversation_id", intent?.getStringExtra("tc_conversation_id") ?: "")
        }
        intent?.removeExtra("tc_message_id")
        intent?.removeExtra("tc_sender_id")
        intent?.removeExtra("tc_conversation_id")
        val safePayload = JSONObject.quote(payload.toString())
        view.evaluateJavascript(
            "window.dispatchEvent(new CustomEvent('tc-open-chat-from-push',{detail:JSON.parse($safePayload)}));",
            null
        )
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        if (::webView.isInitialized) {
            webView.post { dispatchPendingPushNavigation(webView) }
        }
    }

    override fun onSaveInstanceState(outState: Bundle) {
        if (::webView.isInitialized) webView.saveState(outState)
        super.onSaveInstanceState(outState)
    }

    override fun onResume() {
        super.onResume()
        if (::webView.isInitialized) webView.onResume()
    }

    override fun onPause() {
        if (::webView.isInitialized) {
            webView.onPause()
            CookieManager.getInstance().flush()
        }
        super.onPause()
    }

    override fun onDestroy() {
        uploadCallback?.onReceiveValue(null)
        uploadCallback = null
        pendingWebPermissionRequest?.deny()
        pendingWebPermissionRequest = null
        releaseCallAudio()
        if (::webView.isInitialized) {
            webView.stopLoading()
            webView.destroy()
        }
        super.onDestroy()
    }
}
