package om.bayti.home;

import android.content.Intent;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(BaytiNativePlugin.class);
        super.onCreate(savedInstanceState);
        BaytiNativePlugin.takeIntent(this, getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        BaytiNativePlugin.takeIntent(this, intent);
    }
}
