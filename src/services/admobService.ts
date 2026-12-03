import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import {
  AdMob,
  BannerAdPluginEvents,
  BannerAdPosition,
  BannerAdSize,
  InterstitialAdPluginEvents,
  MaxAdContentRating,
  type AdMobBannerSize,
  type AdMobError,
} from '@capacitor-community/admob';

export interface NativeAdMobConfig {
  isTesting: boolean;
  bannerAdUnitId: string;
  interstitialAdUnitId: string;
}

interface AdMobConfigPluginInterface {
  getConfig(): Promise<NativeAdMobConfig>;
}

const AdMobConfig = registerPlugin<AdMobConfigPluginInterface>('AdMobConfig');

// Official Google AdMob test unit IDs (used in debug/development builds)
export const TEST_ADMOB_CONFIG: NativeAdMobConfig = {
  isTesting: true,
  bannerAdUnitId: 'ca-app-pub-3940256099942544/9214589741',
  interstitialAdUnitId: 'ca-app-pub-3940256099942544/1033173712',
};

// Production AdMob unit IDs for release Android builds
export const PRODUCTION_ADMOB_CONFIG: NativeAdMobConfig = {
  isTesting: false,
  bannerAdUnitId: 'ca-app-pub-9580341378631539/4054507959',
  interstitialAdUnitId: 'ca-app-pub-9580341378631539/2167370354',
};

type BannerListener = (heightDp: number) => void;

class AdMobManager {
  private initialized = false;
  private initPromise: Promise<boolean> | null = null;
  private config: NativeAdMobConfig = TEST_ADMOB_CONFIG;

  private bannerActive = false;
  private bannerLoading = false;
  private bannerHeightDp = 0;
  private bannerRetryCount = 0;
  private bannerRetryTimer: number | null = null;
  private bannerListeners = new Set<BannerListener>();

  private interstitialReady = false;
  private interstitialLoading = false;
  private interstitialShowing = false;
  private interstitialRetryCount = 0;
  private interstitialRetryTimer: number | null = null;
  private lastShownGameKey: string | null = null;
  private dismissResolver: (() => void) | null = null;

  private pluginHandles: PluginListenerHandle[] = [];
  private lifecycleBound = false;

  public isNativeAndroid(): boolean {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  }

  public getBannerHeightDp(): number {
    return this.bannerHeightDp;
  }

  public subscribeBannerHeight(listener: BannerListener): () => void {
    this.bannerListeners.add(listener);
    listener(this.bannerHeightDp);
    return () => {
      this.bannerListeners.delete(listener);
    };
  }

  private emitBannerHeight(heightDp: number) {
    const normalized = Math.max(0, Math.round(heightDp));
    if (this.bannerHeightDp !== normalized) {
      this.bannerHeightDp = normalized;
      for (const listener of this.bannerListeners) {
        listener(normalized);
      }
    }
  }

  private async resolveConfig(): Promise<NativeAdMobConfig> {
    if (this.isNativeAndroid()) {
      try {
        const nativeCfg = await AdMobConfig.getConfig();
        if (nativeCfg?.bannerAdUnitId && nativeCfg?.interstitialAdUnitId) {
          return nativeCfg;
        }
      } catch (err) {
        console.warn('[AdMob] Native AdMobConfig lookup failed, falling back to test config.', err);
      }
      return TEST_ADMOB_CONFIG;
    }

    const modeOverride = import.meta.env.VITE_ADMOB_MODE;
    if (modeOverride === 'test') {
      return TEST_ADMOB_CONFIG;
    }
    if (modeOverride === 'production') {
      return PRODUCTION_ADMOB_CONFIG;
    }

    return TEST_ADMOB_CONFIG;
  }

  public async initialize(): Promise<boolean> {
    if (!this.isNativeAndroid()) {
      return false;
    }
    if (this.initialized) {
      return true;
    }
    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = (async () => {
      try {
        this.config = await this.resolveConfig();
        console.info(
          `[AdMob] Initializing Google Mobile Ads SDK (mode=${this.config.isTesting ? 'TEST' : 'PRODUCTION'})`,
        );

        await AdMob.initialize({
          initializeForTesting: this.config.isTesting,
          maxAdContentRating: MaxAdContentRating.General,
          tagForChildDirectedTreatment: false,
          tagForUnderAgeOfConsent: false,
        });

        await this.attachPluginListeners();
        this.bindLifecycleHandlers();

        // Reserve adaptive banner height immediately before the ad arrives so UI never jumps
        try {
          const adaptiveSize = await AdMob.getAdaptiveBannerSize();
          if (adaptiveSize?.height > 0) {
            this.emitBannerHeight(adaptiveSize.height);
          } else {
            this.emitBannerHeight(60);
          }
        } catch {
          this.emitBannerHeight(60);
        }

        this.initialized = true;
        return true;
      } catch (err) {
        console.error('[AdMob] Failed to initialize Google Mobile Ads SDK:', err);
        this.initPromise = null;
        return false;
      }
    })();

    return this.initPromise;
  }

  private async attachPluginListeners() {
    if (this.pluginHandles.length > 0) return;

    const handles = await Promise.all([
      AdMob.addListener(BannerAdPluginEvents.SizeChanged, (info: AdMobBannerSize) => {
        if (typeof info?.height === 'number' && info.height >= 0) {
          this.emitBannerHeight(info.height);
        }
      }),
      AdMob.addListener(BannerAdPluginEvents.Loaded, () => {
        this.bannerLoading = false;
        this.bannerActive = true;
        this.bannerRetryCount = 0;
        console.info('[AdMob][Banner] Banner ad loaded.');
      }),
      AdMob.addListener(BannerAdPluginEvents.FailedToLoad, (error: AdMobError) => {
        this.bannerLoading = false;
        this.bannerActive = false;
        console.error(
          `[AdMob][Banner] Failed to load (code=${error?.code ?? 'unknown'}): ${error?.message ?? 'Unknown error'}`,
        );
        this.scheduleBannerRetry();
      }),
      AdMob.addListener(InterstitialAdPluginEvents.Loaded, () => {
        this.interstitialLoading = false;
        this.interstitialReady = true;
        this.interstitialRetryCount = 0;
        console.info('[AdMob][Interstitial] Interstitial ad preloaded and ready.');
      }),
      AdMob.addListener(InterstitialAdPluginEvents.FailedToLoad, (error: AdMobError) => {
        this.interstitialLoading = false;
        this.interstitialReady = false;
        console.error(
          `[AdMob][Interstitial] Failed to load (code=${error?.code ?? 'unknown'}): ${error?.message ?? 'Unknown error'}`,
        );
        this.scheduleInterstitialRetry();
      }),
      AdMob.addListener(InterstitialAdPluginEvents.Showed, () => {
        this.interstitialReady = false;
        this.interstitialShowing = true;
        console.info('[AdMob][Interstitial] Interstitial ad displayed.');
      }),
      AdMob.addListener(InterstitialAdPluginEvents.FailedToShow, (error: AdMobError) => {
        this.interstitialReady = false;
        this.interstitialShowing = false;
        console.error(
          `[AdMob][Interstitial] Failed to show (code=${error?.code ?? 'unknown'}): ${error?.message ?? 'Unknown error'}`,
        );
        this.resolvePendingDismiss();
        void this.preloadInterstitial();
      }),
      AdMob.addListener(InterstitialAdPluginEvents.Dismissed, () => {
        this.interstitialReady = false;
        this.interstitialShowing = false;
        console.info('[AdMob][Interstitial] Interstitial dismissed by user.');
        this.resolvePendingDismiss();
        void this.preloadInterstitial();
      }),
    ]);

    this.pluginHandles.push(...handles);
  }

  private resolvePendingDismiss() {
    if (this.dismissResolver) {
      const resolve = this.dismissResolver;
      this.dismissResolver = null;
      resolve();
    }
  }

  private bindLifecycleHandlers() {
    if (this.lifecycleBound || typeof document === 'undefined' || typeof window === 'undefined') {
      return;
    }
    this.lifecycleBound = true;

    document.addEventListener('visibilitychange', () => {
      if (!this.isNativeAndroid() || !this.initialized) return;
      if (document.visibilityState === 'hidden') {
        if (this.bannerActive) {
          void AdMob.hideBanner().catch(() => {});
        }
      } else if (document.visibilityState === 'visible') {
        if (this.bannerActive) {
          void AdMob.resumeBanner().catch(() => {
            void this.showBottomBanner();
          });
        } else {
          void this.showBottomBanner();
        }
        if (!this.interstitialReady && !this.interstitialLoading && !this.interstitialShowing) {
          void this.preloadInterstitial();
        }
      }
    });

    window.addEventListener('online', () => {
      if (!this.isNativeAndroid() || !this.initialized) return;
      if (!this.bannerActive && !this.bannerLoading) {
        this.bannerRetryCount = 0;
        void this.showBottomBanner();
      }
      if (!this.interstitialReady && !this.interstitialLoading && !this.interstitialShowing) {
        this.interstitialRetryCount = 0;
        void this.preloadInterstitial();
      }
    });
  }

  private scheduleBannerRetry() {
    if (this.bannerRetryTimer !== null) {
      window.clearTimeout(this.bannerRetryTimer);
      this.bannerRetryTimer = null;
    }
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return;
    }
    if (this.bannerRetryCount >= 3) {
      return;
    }
    const delayMs = [15000, 30000, 60000][this.bannerRetryCount] ?? 60000;
    this.bannerRetryCount += 1;
    this.bannerRetryTimer = window.setTimeout(() => {
      this.bannerRetryTimer = null;
      void this.showBottomBanner();
    }, delayMs);
  }

  private scheduleInterstitialRetry() {
    if (this.interstitialRetryTimer !== null) {
      window.clearTimeout(this.interstitialRetryTimer);
      this.interstitialRetryTimer = null;
    }
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return;
    }
    if (this.interstitialRetryCount >= 3) {
      return;
    }
    const delayMs = [15000, 30000, 60000][this.interstitialRetryCount] ?? 60000;
    this.interstitialRetryCount += 1;
    this.interstitialRetryTimer = window.setTimeout(() => {
      this.interstitialRetryTimer = null;
      void this.preloadInterstitial();
    }, delayMs);
  }

  public async showBottomBanner(): Promise<void> {
    if (!this.isNativeAndroid()) return;
    const ready = await this.initialize();
    if (!ready || this.bannerLoading || this.bannerActive) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      console.warn('[AdMob][Banner] Offline - skipping banner request until network returns.');
      return;
    }

    if (this.bannerRetryTimer !== null) {
      window.clearTimeout(this.bannerRetryTimer);
      this.bannerRetryTimer = null;
    }

    this.bannerLoading = true;
    try {
      await AdMob.showBanner({
        adId: this.config.bannerAdUnitId,
        adSize: BannerAdSize.ADAPTIVE_BANNER,
        position: BannerAdPosition.BOTTOM_CENTER,
        margin: 0,
        isTesting: this.config.isTesting,
      });
    } catch (err) {
      this.bannerLoading = false;
      this.bannerActive = false;
      console.error('[AdMob][Banner] showBanner rejected:', err);
      this.scheduleBannerRetry();
    }
  }

  public async preloadInterstitial(): Promise<void> {
    if (!this.isNativeAndroid()) return;
    const ready = await this.initialize();
    if (!ready || this.interstitialLoading || this.interstitialReady || this.interstitialShowing) {
      return;
    }
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      console.warn('[AdMob][Interstitial] Offline - skipping preload until network returns.');
      return;
    }

    if (this.interstitialRetryTimer !== null) {
      window.clearTimeout(this.interstitialRetryTimer);
      this.interstitialRetryTimer = null;
    }

    this.interstitialLoading = true;
    try {
      await AdMob.prepareInterstitial({
        adId: this.config.interstitialAdUnitId,
        isTesting: this.config.isTesting,
        immersiveMode: true,
      });
      this.interstitialReady = true;
      this.interstitialLoading = false;
    } catch (err) {
      this.interstitialReady = false;
      this.interstitialLoading = false;
      console.error('[AdMob][Interstitial] prepareInterstitial rejected:', err);
      this.scheduleInterstitialRetry();
    }
  }

  /**
   * Displays a preloaded interstitial ad strictly once per completed game.
   * Never throws or blocks the result screen if offline or ad is unavailable.
   */
  public async showInterstitialForCompletedGame(gameCompletionKey: string): Promise<void> {
    if (!this.isNativeAndroid()) {
      return;
    }
    if (this.lastShownGameKey === gameCompletionKey) {
      return;
    }
    if (this.interstitialShowing) {
      return;
    }

    this.lastShownGameKey = gameCompletionKey;

    if (!this.interstitialReady) {
      console.info('[AdMob][Interstitial] No interstitial ready at game end; continuing immediately.');
      void this.preloadInterstitial();
      return;
    }

    this.interstitialReady = false;
    this.interstitialShowing = true;

    await new Promise<void>((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(safetyTimeout);
        this.dismissResolver = null;
        resolve();
      };

      // Safety fallback in case Dismissed/FailedToShow event does not fire on an OEM device
      const safetyTimeout = window.setTimeout(() => {
        console.warn('[AdMob][Interstitial] Safety timeout reached; restoring result screen.');
        this.interstitialShowing = false;
        finish();
        void this.preloadInterstitial();
      }, 45000);

      this.dismissResolver = finish;

      AdMob.showInterstitial().catch((err) => {
        console.error('[AdMob][Interstitial] showInterstitial rejected:', err);
        this.interstitialShowing = false;
        finish();
        void this.preloadInterstitial();
      });
    });
  }

  public async destroy(): Promise<void> {
    if (this.bannerRetryTimer !== null) {
      window.clearTimeout(this.bannerRetryTimer);
      this.bannerRetryTimer = null;
    }
    if (this.interstitialRetryTimer !== null) {
      window.clearTimeout(this.interstitialRetryTimer);
      this.interstitialRetryTimer = null;
    }

    if (this.isNativeAndroid() && this.initialized) {
      try {
        await AdMob.removeBanner();
      } catch {
        // Ignore cleanup failures
      }
    }

    this.bannerActive = false;
    this.bannerLoading = false;
    this.emitBannerHeight(0);

    for (const handle of this.pluginHandles) {
      try {
        await handle.remove();
      } catch {
        // Ignore listener removal failures
      }
    }
    this.pluginHandles = [];
  }
}

export const adMobService = new AdMobManager();
