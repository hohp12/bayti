package om.bayti.home;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.provider.Settings;
import android.util.Base64;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;

/* Bayti: bank notification queue + content shared from other apps (WhatsApp…) */
@CapacitorPlugin(name = "BaytiNative")
public class BaytiNativePlugin extends Plugin {
    static String sharedText = null, sharedImage = null, sharedMime = null;

    @PluginMethod
    public void getPending(PluginCall call) {
        SharedPreferences sp = getContext().getSharedPreferences("bayti_bank", Context.MODE_PRIVATE);
        String q = sp.getString("q", "[]");
        sp.edit().putString("q", "[]").apply();
        JSObject r = new JSObject();
        try { r.put("items", new JSArray(q)); } catch (Exception e) { r.put("items", new JSArray()); }
        call.resolve(r);
    }

    @PluginMethod
    public void isEnabled(PluginCall call) {
        String s = Settings.Secure.getString(getContext().getContentResolver(), "enabled_notification_listeners");
        JSObject r = new JSObject();
        r.put("enabled", s != null && s.contains(getContext().getPackageName()));
        call.resolve(r);
    }

    @PluginMethod
    public void openSettings(PluginCall call) {
        Intent i = new Intent("android.settings.ACTION_NOTIFICATION_LISTENER_SETTINGS");
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(i);
        call.resolve();
    }

    @PluginMethod
    public void getShared(PluginCall call) {
        JSObject r = new JSObject();
        if (sharedText != null) r.put("text", sharedText);
        if (sharedImage != null) { r.put("image", sharedImage); r.put("mime", sharedMime); }
        sharedText = null; sharedImage = null; sharedMime = null;
        call.resolve(r);
    }

    @SuppressWarnings("deprecation")
    static void takeIntent(Context ctx, Intent intent) {
        if (intent == null || !Intent.ACTION_SEND.equals(intent.getAction())) return;
        String t = intent.getStringExtra(Intent.EXTRA_TEXT);
        if (t != null) sharedText = t;
        Uri u = intent.getParcelableExtra(Intent.EXTRA_STREAM);
        if (u != null) {
            try (InputStream in = ctx.getContentResolver().openInputStream(u)) {
                ByteArrayOutputStream bo = new ByteArrayOutputStream();
                byte[] b = new byte[8192];
                int n, tot = 0;
                while (in != null && (n = in.read(b)) > 0 && tot < 8000000) { bo.write(b, 0, n); tot += n; }
                sharedImage = Base64.encodeToString(bo.toByteArray(), Base64.NO_WRAP);
                sharedMime = ctx.getContentResolver().getType(u);
            } catch (Exception e) { /* ignore */ }
        }
    }
}
