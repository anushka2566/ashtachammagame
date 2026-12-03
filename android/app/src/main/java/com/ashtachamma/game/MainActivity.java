package com.ashtachamma.game;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(AdMobConfigPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
