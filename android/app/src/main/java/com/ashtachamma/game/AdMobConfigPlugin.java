package com.ashtachamma.game;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "AdMobConfig")
public class AdMobConfigPlugin extends Plugin {

    @PluginMethod
    public void getConfig(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("isTesting", BuildConfig.USE_TEST_ADS);
        ret.put("bannerAdUnitId", BuildConfig.ADMOB_BANNER_ID);
        ret.put("interstitialAdUnitId", BuildConfig.ADMOB_INTERSTITIAL_ID);
        call.resolve(ret);
    }
}
