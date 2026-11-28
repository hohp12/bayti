package om.bayti.home;

import android.app.Notification;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONObject;

/* Keeps notifications that look like bank transactions, only on this phone, until the app reads them */
public class BankListener extends NotificationListenerService {
    private static final Pattern MONEY = Pattern.compile("(?i)(omr|r\\.o|\\bro\\b|ر\\.?\\s?ع|ريال|debit|credit|purchase|خصم|شراء|سحب|إيداع|ايداع)");

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        try {
            if (sbn.getPackageName().equals(getPackageName())) return;
            Bundle ex = sbn.getNotification().extras;
            CharSequence ti = ex.getCharSequence(Notification.EXTRA_TITLE);
            CharSequence tx = ex.getCharSequence(Notification.EXTRA_BIG_TEXT);
            if (tx == null) tx = ex.getCharSequence(Notification.EXTRA_TEXT);
            if (tx == null) return;
            String text = (ti != null ? ti + ": " : "") + tx;
            if (!MONEY.matcher(text).find() || !text.matches("(?s).*\\d.*")) return;
            SharedPreferences sp = getSharedPreferences("bayti_bank", MODE_PRIVATE);
            JSONArray q = new JSONArray(sp.getString("q", "[]"));
            JSONObject o = new JSONObject();
            o.put("type", "bank");
            o.put("pkg", sbn.getPackageName());
            o.put("text", text);
            o.put("at", sbn.getPostTime());
            q.put(o);
            while (q.length() > 200) q.remove(0);
            sp.edit().putString("q", q.toString()).apply();
        } catch (Exception e) { /* ignore */ }
    }
}
