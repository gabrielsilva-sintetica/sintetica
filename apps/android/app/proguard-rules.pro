# A ponte JS (@JavascriptInterface) é chamada pelo painel por nome.
-keepclassmembers class ai.sintetica.painel.PonteDoApp {
    @android.webkit.JavascriptInterface <methods>;
}
