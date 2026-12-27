package com.freshlyhub.admin;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/**
 * Shows the admin panel, which is packed into the app as a static site under assets/web.
 *
 * The panel is served from a made-up https address that never leaves the phone: every request to it is answered
 * from the app's own files, so the panel works with no connection and keeps its saved data between launches.
 */
public class MainActivity extends Activity {
    /** Reserved by Google for content served from inside an app. It does not resolve to a real server. */
    private static final String HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOST + "/";
    private static final String ROOT = "web";
    /** Each detail page is exported once under this id and served for every record. See apps/admin/src/lib/export.ts. */
    private static final String ANY_ID = "_";
    private static final int PICK_FILE = 1;

    private static final Map<String, String> TYPES = new HashMap<>();

    static {
        TYPES.put("html", "text/html");
        TYPES.put("js", "text/javascript");
        TYPES.put("css", "text/css");
        TYPES.put("json", "application/json");
        TYPES.put("map", "application/json");
        // The pages' data files. The panel only accepts them as plain text.
        TYPES.put("txt", "text/plain");
        TYPES.put("svg", "image/svg+xml");
        TYPES.put("png", "image/png");
        TYPES.put("jpg", "image/jpeg");
        TYPES.put("jpeg", "image/jpeg");
        TYPES.put("webp", "image/webp");
        TYPES.put("gif", "image/gif");
        TYPES.put("ico", "image/x-icon");
        TYPES.put("woff2", "font/woff2");
        TYPES.put("woff", "font/woff");
        TYPES.put("ttf", "font/ttf");
    }

    private WebView web;
    private ValueCallback<Uri[]> filePicker;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(getColor(R.color.canvas));
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.canvas));
        root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);

        // Recent Android draws apps behind the status and navigation bars. Keep the panel clear of them and of the keyboard.
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return WindowInsets.CONSUMED;
            }
            view.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(), insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets.consumeSystemWindowInsets();
        });

        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        // The panel saves its demo data in the browser's local storage.
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setSupportZoom(false);
        settings.setMediaPlaybackRequiresUserGesture(true);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (!HOST.equals(url.getHost())) return null;
                return serve(url.getPath());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (HOST.equals(url.getHost())) return false;
                // Phone numbers, email addresses and outside websites open in their own apps.
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, url));
                } catch (ActivityNotFoundException ignored) {
                    // No app on this phone can open the link. Stay on the page.
                }
                return true;
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (filePicker != null) filePicker.onReceiveValue(null);
                filePicker = callback;
                try {
                    startActivityForResult(params.createIntent(), PICK_FILE);
                } catch (ActivityNotFoundException e) {
                    filePicker = null;
                    callback.onReceiveValue(null);
                }
                return true;
            }
        });

        if (savedInstanceState == null) web.loadUrl(HOME);
        else web.restoreState(savedInstanceState);
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        web.saveState(outState);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != PICK_FILE || filePicker == null) return;
        filePicker.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(resultCode, data));
        filePicker = null;
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    /** Answers a request for a page or file of the panel from the app's own files. */
    private WebResourceResponse serve(String path) {
        if (path == null || path.isEmpty()) path = "/";
        String file = find(path);
        int status = 200;
        if (file == null) {
            file = "404.html";
            status = 404;
        }
        try {
            InputStream body = getAssets().open(ROOT + "/" + file);
            String type = TYPES.get(extension(file));
            if (type == null) type = "application/octet-stream";
            boolean text = type.startsWith("text/") || type.endsWith("json") || type.endsWith("xml");
            Map<String, String> headers = new HashMap<>();
            headers.put("Cache-Control", "no-cache");
            return new WebResourceResponse(type, text ? "utf-8" : null, status, status == 200 ? "OK" : "Not Found", headers, body);
        } catch (IOException e) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<>(), null);
        }
    }

    /**
     * Maps an address to a file of the export: "/orders" is orders.html, "/" is index.html.
     * An address with a record id in it, such as "/orders/FH-481043", has no file of its own,
     * so the id is swapped for the placeholder the page was exported under.
     */
    private String find(String path) {
        String clean = path.startsWith("/") ? path.substring(1) : path;
        String exact = match(clean);
        if (exact != null) return exact;

        String[] parts = clean.split("/");
        for (int i = parts.length - 1; i >= 1; i--) {
            String part = parts[i];
            // A page's data parts ("__next....txt") are file names, never record ids.
            if (part.startsWith("__next.")) continue;
            // Keep an ending such as ".txt" on the last part: "/orders/FH-481043.txt" is the data file of that page.
            int dot = i == parts.length - 1 ? part.lastIndexOf('.') : -1;
            String swapped = dot > 0 ? ANY_ID + part.substring(dot) : ANY_ID;
            if (swapped.equals(part)) continue;
            String[] copy = parts.clone();
            copy[i] = swapped;
            String found = match(String.join("/", copy));
            if (found != null) return found;
        }
        return null;
    }

    private String match(String clean) {
        if (clean.isEmpty() || clean.endsWith("/")) return exists(clean + "index.html") ? clean + "index.html" : null;
        if (exists(clean)) return clean;
        if (exists(clean + ".html")) return clean + ".html";
        if (exists(clean + "/index.html")) return clean + "/index.html";
        return null;
    }

    private boolean exists(String file) {
        if (file.contains("..")) return false;
        try (InputStream in = getAssets().open(ROOT + "/" + file)) {
            return true;
        } catch (IOException e) {
            // Missing, or a folder.
            return false;
        }
    }

    private static String extension(String file) {
        int dot = file.lastIndexOf('.');
        return dot < 0 ? "" : file.substring(dot + 1).toLowerCase();
    }
}
